/**
 * Unified API layer — all calls go directly to Supabase
 * No Express backend needed
 */
import { supabase } from './supabase'

// ── Auth ──────────────────────────────────────────────────────
export const authApi = {
  async login(username: string, password: string) {
    // Fetch user by username
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .eq('is_active', true)
      .single()

    if (error || !user) throw new Error('Invalid username or password')

    // Verify password using bcrypt via Edge Function or manual check
    const bcrypt = await import('bcryptjs')
    const valid = await bcrypt.compare(password, user.password_hash)
    if (!valid) throw new Error('Invalid username or password')

    // Get assigned classes for ustads
    const { data: assignments } = await supabase
      .from('teacher_assignments')
      .select('class_id')
      .eq('ustad_id', user.id)

    return {
      user: {
        id:                 user.id,
        username:           user.username,
        fullName:           user.full_name,
        fullNameUrdu:       user.full_name_urdu,
        role:               user.role,
        email:              user.email,
        phone:              user.phone,
        mustChangePassword: user.must_change_password,
        lang:               user.lang,
        assignedClasses:    assignments?.map((a: any) => a.class_id) ?? [],
        studentRefId:       user.student_ref_id ?? null,
      },
      token: btoa(user.id + ':' + Date.now()), // local session token
    }
  },

  async changePassword(userId: string, newPassword: string) {
    const bcrypt = await import('bcryptjs')
    const hash = await bcrypt.hash(newPassword, 12)
    const { error } = await supabase
      .from('users')
      .update({ password_hash: hash, must_change_password: false, updated_at: new Date().toISOString() })
      .eq('id', userId)
    if (error) throw new Error(error.message)
  },
}

// ── Dashboard ─────────────────────────────────────────────────
export const dashboardApi = {
  async getAdminStats() {
    const today     = new Date().toISOString().split('T')[0]
    const thisMonth = new Date().toISOString().slice(0, 7)

    const [students, classes, ustads, attendance, progress, upcomingExams, overdueFees] = await Promise.all([
      supabase.from('students').select('id', { count: 'exact', head: true }).eq('enrollment_status', 'active'),
      supabase.from('classes').select('id', { count: 'exact', head: true }).eq('is_active', true),
      supabase.from('users').select('id', { count: 'exact', head: true }).eq('role', 'ustad').eq('is_active', true),
      supabase.from('attendance').select('status').eq('date', today),
      supabase.from('daily_quran_progress').select('id', { count: 'exact', head: true }).eq('date', today),
      supabase.from('exams').select('id', { count: 'exact', head: true }).eq('published', false).gte('date', today),
      supabase.from('fee_invoices').select('id', { count: 'exact', head: true }).in('status', ['pending', 'overdue']).like('month', `${thisMonth}%`),
    ])

    const presentCount  = attendance.data?.filter((a: any) => a.status === 'present').length ?? 0
    const totalStudents = students.count ?? 0
    const pct = totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0

    return {
      totalStudents,
      totalClasses:           classes.count ?? 0,
      totalUstads:            ustads.count ?? 0,
      todayPresentCount:      presentCount,
      todayAttendancePercent: pct,
      recentProgressEntries:  progress.count ?? 0,
      upcomingExams:          upcomingExams.count ?? 0,
      overdueFeesCount:       overdueFees.count ?? 0,
    }
  },
}

// ── Students ──────────────────────────────────────────────────
export const studentsApi = {
  async list(params: { classId?: string; status?: string; search?: string }) {
    let query = supabase
      .from('students')
      .select('*, classes(name)')
      .order('full_name')

    if (params.classId)                    query = query.eq('class_id', params.classId)
    if (params.status && params.status !== 'all') query = query.eq('enrollment_status', params.status)
    if (params.search)                     query = query.ilike('full_name', `%${params.search}%`)

    const { data, error } = await query
    if (error) throw new Error(error.message)
    return (data ?? []).map((s: any) => ({
      ...s,
      fullName:         s.full_name,
      fullNameUrdu:     s.full_name_urdu,
      dateOfBirth:      s.date_of_birth,
      classId:          s.class_id,
      className:        s.classes?.name,
      enrollmentDate:   s.enrollment_date,
      enrollmentStatus: s.enrollment_status,
      guardianName:     s.guardian_name,
      guardianPhone:    s.guardian_phone,
      guardianRelation: s.guardian_relation,
      studentId:        s.student_id,
      createdAt:        s.created_at,
    }))
  },

  async get(id: string) {
    const { data, error } = await supabase
      .from('students')
      .select('*, classes(name)')
      .eq('id', id)
      .single()
    if (error) throw new Error(error.message)
    return {
      ...data,
      fullName:         data.full_name,
      fullNameUrdu:     data.full_name_urdu,
      dateOfBirth:      data.date_of_birth,
      classId:          data.class_id,
      className:        data.classes?.name,
      enrollmentDate:   data.enrollment_date,
      enrollmentStatus: data.enrollment_status,
      guardianName:     data.guardian_name,
      guardianPhone:    data.guardian_phone,
      guardianRelation: data.guardian_relation,
      studentId:        data.student_id,
      createdAt:        data.created_at,
    }
  },

  async admit(body: any) {
    // Get next student sequence
    const { data: seqRow } = await supabase
      .from('settings')
      .select('value')
      .eq('key', 'student_seq')
      .single()
    const next = parseInt(seqRow?.value ?? '0') + 1
    const studentId = `QSM-${String(next).padStart(3, '0')}`

    // Update sequence
    await supabase.from('settings').update({ value: String(next) }).eq('key', 'student_seq')

    // Insert student
    const { data: student, error: sErr } = await supabase.from('students').insert({
      student_id:        studentId,
      full_name:         body.fullName,
      full_name_urdu:    body.fullNameUrdu ?? null,
      date_of_birth:     body.dateOfBirth ?? null,
      gender:            body.gender ?? 'male',
      class_id:          body.classId,
      enrollment_date:   body.enrollmentDate ?? new Date().toISOString().split('T')[0],
      guardian_name:     body.guardianName,
      guardian_phone:    body.guardianPhone ?? null,
      guardian_relation: body.guardianRelation ?? null,
      address:           body.address ?? null,
      notes:             body.notes ?? null,
    }).select().single()
    if (sErr) throw new Error(sErr.message)

    // Create login account
    const bcrypt = await import('bcryptjs')
    const hash = await bcrypt.hash(body.loginPassword, 12)
    await supabase.from('users').insert({
      username:            studentId,
      password_hash:       hash,
      full_name:           body.fullName,
      full_name_urdu:      body.fullNameUrdu ?? null,
      role:                'student',
      must_change_password: false,
      lang:                'en',
      student_ref_id:      student.id,
    })

    return { ...student, studentId, fullName: body.fullName }
  },

  async update(id: string, body: any) {
    const { data, error } = await supabase.from('students').update({
      full_name:         body.fullName,
      full_name_urdu:    body.fullNameUrdu,
      date_of_birth:     body.dateOfBirth,
      gender:            body.gender,
      class_id:          body.classId,
      enrollment_date:   body.enrollmentDate,
      enrollment_status: body.enrollmentStatus ?? 'active',
      guardian_name:     body.guardianName,
      guardian_phone:    body.guardianPhone,
      guardian_relation: body.guardianRelation,
      address:           body.address,
      notes:             body.notes,
      updated_at:        new Date().toISOString(),
    }).eq('id', id).select().single()
    if (error) throw new Error(error.message)
    return data
  },
}

// ── Classes ───────────────────────────────────────────────────
export const classesApi = {
  async list() {
    const { data, error } = await supabase
      .from('classes')
      .select('*, users!classes_assigned_ustad_id_fkey(full_name)')
      .eq('is_active', true)
      .order('name')
    if (error) throw new Error(error.message)

    // Count students per class
    const classIds = (data ?? []).map((c: any) => c.id)
    const { data: counts } = await supabase
      .from('students')
      .select('class_id')
      .in('class_id', classIds)
      .eq('enrollment_status', 'active')

    const countMap: Record<string, number> = {}
    counts?.forEach((s: any) => { countMap[s.class_id] = (countMap[s.class_id] ?? 0) + 1 })

    return (data ?? []).map((c: any) => ({
      id:               c.id,
      name:             c.name,
      nameUrdu:         c.name_urdu,
      type:             c.type,
      assignedUstadId:  c.assigned_ustad_id,
      assignedUstad:    c.users ? { fullName: c.users.full_name } : null,
      studentCount:     countMap[c.id] ?? 0,
      createdAt:        c.created_at,
    }))
  },

  async create(body: any) {
    const { data, error } = await supabase.from('classes').insert({
      name:               body.name,
      name_urdu:          body.nameUrdu ?? null,
      type:               body.type ?? 'general',
      assigned_ustad_id:  body.assignedUstadId ?? null,
      academic_year:      body.academicYear ?? null,
    }).select().single()
    if (error) throw new Error(error.message)
    return data
  },
}

// ── Attendance ────────────────────────────────────────────────
export const attendanceApi = {
  async get(params: { classId?: string; date?: string; studentId?: string }) {
    let query = supabase
      .from('attendance')
      .select('*, students(full_name, student_id), users!attendance_marked_by_fkey(full_name)')
    if (params.classId)   query = query.eq('class_id', params.classId)
    if (params.date)      query = query.eq('date', params.date)
    if (params.studentId) query = query.eq('student_id', params.studentId)
    const { data, error } = await query.order('students(full_name)' as any)
    if (error) throw new Error(error.message)
    return data ?? []
  },

  async saveBulk(classId: string, date: string, records: any[], markedBy: string) {
    const rows = records.map(r => ({
      student_id: r.studentId,
      class_id:   classId,
      date,
      status:     r.status,
      note:       r.note ?? null,
      marked_by:  markedBy,
    }))
    const { data, error } = await supabase
      .from('attendance')
      .upsert(rows, { onConflict: 'student_id,class_id,date' })
      .select()
    if (error) throw new Error(error.message)
    return data ?? []
  },

  async summary(classId: string, month: string) {
    const { data: students } = await supabase
      .from('students')
      .select('id, full_name, student_id')
      .eq('class_id', classId)
      .eq('enrollment_status', 'active')

    const { data: att } = await supabase
      .from('attendance')
      .select('student_id, status')
      .eq('class_id', classId)
      .gte('date', `${month}-01`)
      .lte('date', `${month}-31`)

    return (students ?? []).map((s: any) => {
      const records = att?.filter((a: any) => a.student_id === s.id) ?? []
      return {
        id:             s.id,
        full_name:      s.full_name,
        student_id_code: s.student_id,
        present_days:   records.filter((a: any) => a.status === 'present').length,
        absent_days:    records.filter((a: any) => a.status === 'absent').length,
        late_days:      records.filter((a: any) => a.status === 'late').length,
        leave_days:     records.filter((a: any) => a.status === 'approved_leave').length,
        total_records:  records.length,
      }
    })
  },
}

// ── Quran Progress ────────────────────────────────────────────
export const progressApi = {
  async list(params: { studentId?: string; classId?: string; date?: string }) {
    let query = supabase
      .from('daily_quran_progress')
      .select('*, students(full_name, student_id), users!daily_quran_progress_ustad_id_fkey(full_name)')
      .order('date', { ascending: false })
    if (params.studentId) query = query.eq('student_id', params.studentId)
    if (params.classId)   query = query.eq('class_id', params.classId)
    if (params.date)      query = query.eq('date', params.date)
    const { data, error } = await query
    if (error) throw new Error(error.message)
    return data ?? []
  },

  async save(body: any, ustadId: string) {
    const row = {
      student_id:          body.studentId,
      class_id:            body.classId,
      ustad_id:            ustadId,
      date:                body.date,
      attendance_status:   body.attendanceStatus ?? 'present',
      sabaq_surah:         body.sabaqSurah ?? null,
      sabaq_para:          body.sabaqPara ?? null,
      sabaq_verse_start:   body.sabaqVerseStart ?? null,
      sabaq_verse_end:     body.sabaqVerseEnd ?? null,
      sabaq_assessment:    body.sabaqAssessment ?? null,
      sabqi_portion:       body.sabqiPortion ?? null,
      sabqi_completed:     body.sabqiCompleted ?? false,
      sabqi_assessment:    body.sabqiAssessment ?? null,
      manzil_portion:      body.manzilPortion ?? null,
      manzil_completed:    body.manzilCompleted ?? false,
      manzil_assessment:   body.manzilAssessment ?? null,
      mistakes:            body.mistakes ?? 0,
      fluency:             body.fluency ?? null,
      tajweed:             body.tajweed ?? null,
      ustad_notes:         body.ustadNotes ?? null,
    }
    const { data, error } = await supabase
      .from('daily_quran_progress')
      .upsert(row, { onConflict: 'student_id,class_id,date' })
      .select()
      .single()
    if (error) throw new Error(error.message)
    return data
  },
}

// ── Exams ─────────────────────────────────────────────────────
export const examsApi = {
  async list() {
    const { data, error } = await supabase
      .from('exams')
      .select('*')
      .order('date', { ascending: false })
    if (error) throw new Error(error.message)
    return (data ?? []).map((e: any) => ({
      id:           e.id,
      title:        e.title,
      category:     e.category,
      classId:      e.class_id,
      date:         e.date,
      totalMarks:   e.total_marks,
      passingMarks: e.passing_marks,
      syllabus:     e.syllabus,
      published:    e.published,
      createdBy:    e.created_by,
      createdAt:    e.created_at,
    }))
  },

  async create(body: any, createdBy: string) {
    const { data, error } = await supabase.from('exams').insert({
      title:         body.title,
      category:      body.category ?? 'monthly',
      class_id:      body.classId,
      date:          body.date,
      total_marks:   body.totalMarks ?? 100,
      passing_marks: body.passingMarks ?? 40,
      syllabus:      body.syllabus ?? null,
      created_by:    createdBy,
    }).select().single()
    if (error) throw new Error(error.message)
    return data
  },
}

// ── Fees ──────────────────────────────────────────────────────
export const feesApi = {
  async listInvoices(params: { studentId?: string; status?: string; month?: string } = {}) {
    let query = supabase
      .from('fee_invoices')
      .select('*, students(full_name, student_id)')
      .order('created_at', { ascending: false })
    if (params.studentId) query = query.eq('student_id', params.studentId)
    if (params.status)    query = query.eq('status', params.status)
    if (params.month)     query = query.eq('month', params.month)
    const { data, error } = await query
    if (error) throw new Error(error.message)
    return (data ?? []).map((inv: any) => ({
      id:            inv.id,
      invoiceNumber: inv.invoice_number,
      studentId:     inv.student_id,
      student:       inv.students ? { fullName: inv.students.full_name, studentId: inv.students.student_id } : null,
      month:         inv.month,
      totalAmount:   parseFloat(inv.total_amount),
      paidAmount:    parseFloat(inv.paid_amount),
      balanceDue:    parseFloat(inv.balance_due),
      status:        inv.status,
      dueDate:       inv.due_date,
      createdAt:     inv.created_at,
    }))
  },

  async createInvoice(body: any, createdBy: string) {
    const { data: seqRow } = await supabase.from('settings').select('value').eq('key', 'invoice_seq').single()
    const next = parseInt(seqRow?.value ?? '0') + 1
    const invoiceNumber = `INV-${String(next).padStart(4, '0')}`
    await supabase.from('settings').update({ value: String(next) }).eq('key', 'invoice_seq')

    const { data, error } = await supabase.from('fee_invoices').insert({
      invoice_number: invoiceNumber,
      student_id:     body.studentId,
      month:          body.month ?? null,
      total_amount:   body.totalAmount,
      paid_amount:    0,
      balance_due:    body.totalAmount,
      status:         'pending',
      due_date:       body.dueDate ?? null,
      created_by:     createdBy,
    }).select().single()
    if (error) throw new Error(error.message)

    if (Array.isArray(body.items)) {
      await supabase.from('fee_items').insert(
        body.items.map((item: any) => ({
          invoice_id:  data.id,
          description: item.description,
          amount:      item.amount,
          type:        item.type ?? 'monthly_fee',
        }))
      )
    }
    return data
  },

  async recordPayment(invoiceId: string, body: any, confirmedBy: string) {
    const { data: inv } = await supabase.from('fee_invoices').select('*').eq('id', invoiceId).single()
    if (!inv) throw new Error('Invoice not found')

    const { data: seqRow } = await supabase.from('settings').select('value').eq('key', 'receipt_seq').single()
    const next = parseInt(seqRow?.value ?? '0') + 1
    const receiptNumber = `RCP-${String(next).padStart(4, '0')}`
    await supabase.from('settings').update({ value: String(next) }).eq('key', 'receipt_seq')

    const { data: payment, error } = await supabase.from('payments').insert({
      invoice_id:     invoiceId,
      receipt_number: receiptNumber,
      amount:         body.amount,
      method:         body.method ?? 'cash',
      confirmed_by:   confirmedBy,
      notes:          body.notes ?? null,
    }).select().single()
    if (error) throw new Error(error.message)

    const newPaid    = parseFloat(inv.paid_amount) + parseFloat(body.amount)
    const newBalance = Math.max(0, parseFloat(inv.total_amount) - newPaid)
    const newStatus  = newBalance <= 0 ? 'paid' : newPaid > 0 ? 'partial' : 'pending'
    await supabase.from('fee_invoices').update({ paid_amount: newPaid, balance_due: newBalance, status: newStatus }).eq('id', invoiceId)

    return payment
  },
}

// ── News ──────────────────────────────────────────────────────
export const newsApi = {
  async list() {
    const { data, error } = await supabase
      .from('news_posts')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw new Error(error.message)
    return (data ?? []).map((p: any) => ({
      id:          p.id,
      title:       p.title,
      titleUrdu:   p.title_urdu,
      body:        p.body,
      bodyUrdu:    p.body_urdu,
      category:    p.category,
      isPublic:    p.is_public,
      isPinned:    p.is_pinned,
      publishedAt: p.published_at,
      createdAt:   p.created_at,
    }))
  },

  async create(body: any, createdBy: string) {
    const { data, error } = await supabase.from('news_posts').insert({
      title:        body.title,
      title_urdu:   body.titleUrdu ?? null,
      body:         body.body,
      body_urdu:    body.bodyUrdu ?? null,
      category:     body.category ?? 'general',
      is_public:    body.isPublic ?? true,
      is_pinned:    body.isPinned ?? false,
      published_at: body.publishedAt ? new Date(body.publishedAt).toISOString() : new Date().toISOString(),
      created_by:   createdBy,
    }).select().single()
    if (error) throw new Error(error.message)
    return data
  },
}

// ── Settings ──────────────────────────────────────────────────
export const settingsApi = {
  async get() {
    const { data } = await supabase.from('settings').select('*')
    const map: Record<string, string> = {}
    data?.forEach((s: any) => { map[s.key] = s.value })
    return map
  },
  async set(key: string, value: string) {
    await supabase.from('settings').upsert({ key, value, updated_at: new Date().toISOString() })
  },
}

// ── Student self-service ──────────────────────────────────────
export const studentApi = {
  async getProfile(userId: string) {
    const { data: user } = await supabase.from('users').select('student_ref_id').eq('id', userId).single()
    if (!user?.student_ref_id) return null
    return studentsApi.get(user.student_ref_id)
  },

  async getAttendance(studentId: string) {
    const { data, error } = await supabase
      .from('attendance')
      .select('*')
      .eq('student_id', studentId)
      .order('date', { ascending: false })
    if (error) throw new Error(error.message)
    return data ?? []
  },

  async getProgress(studentId: string) {
    return progressApi.list({ studentId })
  },

  async getFees(studentId: string) {
    return feesApi.listInvoices({ studentId })
  },
}
