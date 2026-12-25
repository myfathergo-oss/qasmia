import { useState, useEffect } from 'react'
import { Shield, Users, Globe, Bell, Database, ChevronRight, Save } from 'lucide-react'
import { useLang } from '../../context/LangContext'
import { useAuth } from '../../context/AuthContext'
import { settingsApi, authApi } from '../../utils/api'

export default function SettingsPage() {
  const { t } = useLang()
  const { user } = useAuth()
  const [madrasaName, setMadrasaName]   = useState('Madrasa Qasmia')
  const [academicYear, setAcademicYear] = useState('2026-2027')
  const [saving, setSaving]             = useState(false)
  const [saved, setSaved]               = useState(false)
  const [showPwForm, setShowPwForm]     = useState(false)
  const [newPw, setNewPw]               = useState('')
  const [pwMsg, setPwMsg]               = useState('')

  useEffect(() => {
    settingsApi.get().then(s => {
      if (s.madrasa_name)  setMadrasaName(s.madrasa_name)
      if (s.academic_year) setAcademicYear(s.academic_year)
    }).catch(() => {})
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      await settingsApi.set('madrasa_name', madrasaName)
      await settingsApi.set('academic_year', academicYear)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch { } finally { setSaving(false) }
  }

  const handleChangePw = async () => {
    if (newPw.length < 8) { setPwMsg(t('Min 8 characters', 'کم از کم 8 حروف')); return }
    try {
      await authApi.changePassword(user!.id, newPw)
      setPwMsg(t('Password changed!', 'پاس ورڈ تبدیل ہو گیا!'))
      setNewPw('')
      setTimeout(() => { setPwMsg(''); setShowPwForm(false) }, 2000)
    } catch (e: any) { setPwMsg(e.message) }
  }

  return (
    <div className="space-y-5 max-w-lg mx-auto">
      <h1 className="page-title">{t('Settings', 'ترتیبات')}</h1>

      {/* Madrasa info */}
      <div className="card space-y-3">
        <p className="font-semibold text-qasmia-navy text-sm border-b border-gray-100 pb-2">
          {t('Madrasa Information', 'مدرسہ کی معلومات')}
        </p>
        <div>
          <label className="text-xs font-semibold text-gray-400 block mb-1">{t('Madrasa Name', 'مدرسہ کا نام')}</label>
          <input value={madrasaName} onChange={e => setMadrasaName(e.target.value)} className="input-field" />
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-400 block mb-1">{t('Academic Year', 'تعلیمی سال')}</label>
          <input value={academicYear} onChange={e => setAcademicYear(e.target.value)} className="input-field" placeholder="2026-2027" />
        </div>
        <button onClick={handleSave} disabled={saving}
          className={`btn-primary text-sm py-2 px-4 flex items-center gap-2 ${saved ? 'bg-green-500' : ''}`}>
          <Save size={14} />
          {saved ? t('Saved ✓', 'محفوظ ✓') : saving ? t('Saving…', 'محفوظ…') : t('Save', 'محفوظ')}
        </button>
      </div>

      {/* My Account */}
      <div className="card space-y-2">
        <p className="font-semibold text-qasmia-navy text-sm border-b border-gray-100 pb-2">
          {t('My Account', 'میرا اکاؤنٹ')}
        </p>
        <p className="text-sm"><span className="text-gray-400">{t('Username', 'صارف نام')}: </span><strong>{user?.username}</strong></p>
        <p className="text-sm"><span className="text-gray-400">{t('Role', 'کردار')}: </span><strong className="capitalize">{user?.role.replace('_', ' ')}</strong></p>

        <button onClick={() => setShowPwForm(!showPwForm)}
          className="text-xs text-qasmia-pink font-semibold hover:underline mt-1">
          {t('Change Password', 'پاس ورڈ تبدیل کریں')}
        </button>

        {showPwForm && (
          <div className="space-y-2 pt-2 border-t border-gray-100">
            <input
              type="password"
              value={newPw}
              onChange={e => setNewPw(e.target.value)}
              className="input-field"
              placeholder={t('New password (min 8 chars)', 'نیا پاس ورڈ (کم از کم 8 حروف)')}
            />
            {pwMsg && <p className={`text-xs ${pwMsg.includes('!') ? 'text-green-600' : 'text-red-500'}`}>{pwMsg}</p>}
            <button onClick={handleChangePw} className="btn-primary text-sm py-2 px-4">
              {t('Update Password', 'پاس ورڈ اپڈیٹ کریں')}
            </button>
          </div>
        )}
      </div>

      {/* Info sections */}
      <div className="space-y-2">
        {[
          { icon: <Users size={18} />,    en: 'User Management',   ur: 'صارف انتظام',     desc: { en: 'Add admins and ustads via Supabase dashboard', ur: 'Supabase سے اکاؤنٹ بنائیں' } },
          { icon: <Globe size={18} />,    en: 'Language',          ur: 'زبان',             desc: { en: 'Toggle Urdu/English from login screen',         ur: 'لاگ ان سکرین پر زبان تبدیل کریں' } },
          { icon: <Database size={18} />, en: 'Data & Backup',     ur: 'ڈیٹا اور بیک اپ', desc: { en: 'All data is saved on Supabase cloud',           ur: 'تمام ڈیٹا Supabase پر محفوظ ہے' } },
          { icon: <Shield size={18} />,   en: 'Security',          ur: 'سیکیورٹی',        desc: { en: 'Passwords are bcrypt hashed',                   ur: 'پاس ورڈ محفوظ طریقے سے محفوظ' } },
          { icon: <Bell size={18} />,     en: 'App Version',       ur: 'ایپ ورژن',        desc: { en: 'Qasmia v1.0.0 — Madrasa Qasmia 2026',           ur: 'Qasmia v1.0.0' } },
        ].map(sec => (
          <div key={sec.en} className="card flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-qasmia-bg flex items-center justify-center text-qasmia-navy flex-shrink-0">
              {sec.icon}
            </div>
            <div className="flex-1">
              <p className="font-semibold text-qasmia-text text-sm">{t(sec.en, sec.ur)}</p>
              <p className="text-xs text-gray-400">{t(sec.desc.en, sec.desc.ur)}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="text-center text-xs text-gray-300 pb-4">Qasmia v1.0.0 · Madrasa Qasmia 2026</p>
    </div>
  )
}
