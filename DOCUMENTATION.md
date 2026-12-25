# Qasmia — Madrasa Management System
## Mukammal Documentation (Roman Urdu)

---

## 1. App Kya Hai?

Qasmia ek mobile application hai jo madrasa ke liye banai gayi hai. Is app mein:

- **Admin / Super Admin** — poora system manage karta hai
- **Ustad** — apni class ki hazri aur Quran progress record karta hai
- **Student** — apni hazri, fees aur progress dekh sakta hai

App seedha **Supabase** (online database) se connect hoti hai — koi alag server nahi chahiye. Internet hona zaroori hai.

---

## 2. App Install Kaise Karein

### Android Phone Pe

1. `Qasmia.apk` file phone pe bhejo (WhatsApp, USB cable, ya Google Drive se)
2. Phone mein **Settings** kholo
3. **Security** ya **Privacy** mein jao
4. **"Unknown Sources"** ya **"Install Unknown Apps"** enable karo
5. File manager mein `Qasmia.apk` dhundho aur tap karo
6. **Install** dabao
7. Install hone ke baad **Open** karo

---

## 3. Pehli Baar Login

### Super Admin Login
| Field | Value |
|-------|-------|
| Username | `ustad0001` |
| Password | `Qasmia@2026` |

> **Zaroori:** Pehli baar login karne ke baad app aapse naya password set karne ko kahegi. Naya password kam az kam **8 characters** ka hona chahiye.

### Ustads ke Accounts
| Naam | Username | Role |
|------|----------|------|
| Hafiz Rashid | `hafiz_rashid` | Ustad |
| Maulana Tariq | `maulana_tariq` | Ustad |

> Ustads ka password admin set karta hai ya woh khud change kar sakte hain.

---

## 4. Admin / Super Admin Guide

### 4.1 Dashboard
Login karne ke baad Admin Dashboard khulega jisme yeh sab dikhega:
- **Kul Talaba** — active students ki ginti
- **Classez** — total classes aur ustads
- **Aaj ki Hazri** — aaj kitne percent students hazir hain
- **Progress Entries** — aaj ki Quran progress records
- **Upcoming Exams** — agle 7 din ke exams
- **Baqi Fees** — is mahine ki unpaid fees

---

### 4.2 Naya Talib Ilm Daakhil Karna (Admission)

1. **Students** tab pe jao
2. Upar **"Admit"** button dabao
3. Yeh form bharo:

**Talib Ilm ki Maloomat:**
- Poora Naam (English mein) — *zaroori*
- Poora Naam (Urdu mein) — optional
- Date of Birth — optional
- Gender — Male ya Female
- Class — class select karo (Hifz, Nazra, Qaida, etc.)
- Daakhile ki Tarikh — default aaj ki date hai

**Sarparast ki Maloomat:**
- Sarparast ka Naam — *zaroori*
- Phone Number — optional
- Rishta — Father, Mother, etc.
- Pata — optional

**Student Login:**
- Username — **apne aap ban jaata hai** (QSM-001, QSM-002...)
- Password — aap khud set karo (kam az kam 6 characters)
- Yeh password talib ilm ko de do taake woh apni app mein login kar sake

4. **"Admit Student & Create Login"** dabao
5. Success screen pe student ka ID aur login details dikhega — **screenshot le lo ya likh lo**

---

### 4.3 Students List Dekhna

1. **Students** tab kholo
2. Naam ya ID se search kar sakte hain
3. Filter: **Active**, **Withdrawn**, ya **All**
4. Kisi bhi student pe tap karo details dekhne ke liye

---

### 4.4 Classes Manage Karna

1. **Classes** tab kholo
2. Har class mein dikhega:
   - Class ka naam
   - Type (Hifz, Nazra, Qaida, Tajweed)
   - Assigned Ustad ka naam
   - Students ki ginti
3. Nai class add karne ke liye **"Add Class"** dabao

**Available Class Types:**
| Type | Matlab |
|------|--------|
| Hifz | Quran Hifz |
| Nazra | Quran Nazra |
| Qaida | Qaida/Alif Ba |
| Tajweed | Tajweed Rules |
| Islamiat | Islamic Studies |
| General | Aam class |

---

### 4.5 Exams Banana

1. **Exams** tab kholo
2. **"Create"** dabao
3. Bharo:
   - Title — exam ka naam
   - Category — Monthly, Term, Annual, Hifz, etc.
   - Class — kaunsi class ke liye
   - Date — exam ki tarikh
   - Total Marks — default 100
   - Passing Marks — default 40
   - Syllabus — optional
4. **"Create Exam"** dabao

---

### 4.6 Fees Manage Karna

**Invoices List:**
1. **Fees** tab kholo
2. Filter: All, Pending, Overdue, Paid
3. Upar **collected** aur **outstanding** amount dikhti hai

**Payment Lena:**
1. Invoice pe **"Collect"** button dabao
2. Amount enter karo
3. OK dabao — payment record ho jaati hai aur receipt number ban jaata hai

**Invoice Numbers:** INV-0001, INV-0002...
**Receipt Numbers:** RCP-0001, RCP-0002...

---

### 4.7 News / Notices Post Karna

1. **News** tab kholo
2. **"Post"** button dabao
3. Bharo:
   - Title (English) — *zaroori*
   - Title (Urdu) — optional
   - Body/Content (English) — *zaroori*
   - Body/Urdu — optional
   - Category — General, Exam, Holiday, Admission, etc.
   - Publish Date
   - **Public** checkbox — sab dekh saken
   - **Pinned** checkbox — upar pin karo
4. **"Publish Post"** dabao

---

## 5. Ustad Guide

### 5.1 Ustad Dashboard
Login karne ke baad tiles dikhenge:
- Attendance
- Quran Progress
- Exams
- Students
- Fees
- News
- Reports
- Timetable

---

### 5.2 Hazri Lagana (Attendance)

1. **Attendance** tile pe tap karo
2. **Date** select karo (default aaj)
3. **Class** select karo
4. Students ki list load hogi
5. Har student ke saamne 4 buttons hain:
   - ✓ **Green** = Hazir (Present)
   - ✗ **Red** = Ghair Hazir (Absent)
   - 🕐 **Yellow** = Late
   - 📅 **Blue** = Approved Leave
6. Sab ko ek saath mark karne ke liye:
   - **"Mark All Present"** — sab hazir
   - **"Mark All Absent"** — sab ghair hazir
7. **"Save Attendance"** dabao

> Hazri save hone ke baad button green ho jaata hai ✓

---

### 5.3 Quran Progress Record Karna

1. **Quran Progress** tile pe tap karo
2. Pehla student dikhega
3. Upar **arrows** se students ke darmiyan move karo
4. Bharo:

**Sabaq (Naya Sabaq):**
- Surah ka naam
- Para/Juz number
- Verse Start aur End
- Assessment: Excellent / Good / Needs Revision / Not Prepared

**Sabqi (Kal ka Sabaq):**
- Revision portion
- Completed checkbox
- Assessment

**Manzil (Lamba Revision):**
- Manzil portion
- Completed checkbox
- Assessment

**Overall:**
- Mistakes ki ginti
- Tajweed assessment
- Ustad ke Notes

5. **"Save & Next"** dabao — record save hoga aur agla student khulega
6. Saved students ke saamne **green dot** dikhega

---

## 6. Student Guide

### 6.1 Student Login

| Field | Value |
|-------|-------|
| Username | Student ID (jaise `QSM-001`) |
| Password | Admission ke waqt set kiya gaya |

---

### 6.2 Student Dashboard

Login ke baad dikhega:
- **Hazri %** — is mahine kitne din hazir
- **Student Info** — naam aur ID
- **Enrollment Status** — Active ya Withdrawn
- **Fee Status** — koi fees baqi hai ya nahi

---

### 6.3 Apni Hazri Dekhna

1. **"My Attendance"** pe tap karo
2. **Month** select karo
3. Har din ka status dikhega:
   - Hazir / Ghair Hazir / Late / Leave
4. Upar summary bar mein % dikhti hai

---

### 6.4 Quran Progress Dekhna

1. **"My Quran Progress"** pe tap karo
2. Month select karo
3. Har din ka record dikhega:
   - Sabaq, Sabqi, Manzil
   - Assessment badges
   - Ustad ke notes
   - Mistakes aur Tajweed

---

### 6.5 Fees Dekhna

1. **"My Fees"** pe tap karo
2. Tamam invoices ki list dikhegi
3. Har invoice mein:
   - Mahina
   - Invoice number
   - Total amount
   - Paid amount
   - Baqi amount
   - Status: Paid / Pending / Partial / Overdue

---

### 6.6 Password Change Karna

1. **"My Profile"** pe tap karo
2. Neeche **"Change Password"** section hai
3. Naya password likho (kam az kam 6 characters)
4. Confirm karo
5. **"Update Password"** dabao

---

## 7. Language Change Karna

Login screen pe neeche **"اردو میں تبدیل کریں"** button hai — Urdu mein switch kar sakta hai.

Urdu mode mein app **RTL** (right to left) ho jaati hai.

---

## 8. Existing Data (Abhi Database Mein)

### Users
| Naam | Username | Role |
|------|----------|------|
| Super Administrator | `ustad0001` | Super Admin |
| Hafiz Rashid | `hafiz_rashid` | Ustad |
| Maulana Tariq | `maulana_tariq` | Ustad |
| Muhammad Muneeb | `QSM-001` | Student |

### Classes
| Class | Type |
|-------|------|
| Hifz Class A | Hifz |
| Nazra Class B | Nazra |
| Qaida Class | Qaida |
| Tajweed Class | Tajweed |

### Students
| Student ID | Naam |
|------------|------|
| QSM-001 | Muhammad Muneeb |

---

## 9. Zaruri Notes

### Internet Connection
- App ko **internet chahiye** — Supabase online database se connect hoti hai
- WiFi ya mobile data dono kaam karte hain

### Pehli Baar Setup
1. Admin `ustad0001` se login karo
2. Password change karo (8+ characters)
3. Ustads ke accounts ko assigned classes set karo
4. Students admit karo

### Password Reset
Agar koi ustad ya student password bhool jaye to:
1. Admin login kare
2. Students section mein ja ke student select kare
3. **Reset Password** option use kare

### Data Backup
Tamam data **Supabase cloud** pe save hota hai — phone toot jaye ya app delete ho jaye, data safe rahega.

---

## 10. Masle aur Hal

| Masla | Hal |
|-------|-----|
| Login nahi ho raha | Username/Password check karo — capital/small letters matter karte hain |
| Blue screen aa rahi hai | Internet connection check karo |
| Data load nahi ho raha | App band kar ke dobara kholo |
| Password bhool gaya | Admin se rabta karo |
| App install nahi ho rahi | Unknown Sources enable karo (Settings > Security) |

---

## 11. Technical Details

| Item | Detail |
|------|--------|
| App Type | Android APK |
| Database | Supabase (PostgreSQL) |
| Internet | Required |
| Android Version | 7.0+ (API 24+) |
| APK Size | ~4.3 MB |
| App ID | com.madrasa.qasmia |

---

*Qasmia — Quran & Education | Madrasa Qasmia 2026*
