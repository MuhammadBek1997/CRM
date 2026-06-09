import { useState } from 'react'
import { useApp } from '../context/Context'
import { useAuth } from '../context/AuthContext'

const TEACHER_PASS_KEY = 'crm_teacher_pass'
export const getTeacherPass = () => localStorage.getItem(TEACHER_PASS_KEY) || '1234'
export const setTeacherPass = (pass) => localStorage.setItem(TEACHER_PASS_KEY, pass)

const ROLES = [
  { key: 'teacher', label: "O'qituvchi", icon: '👨‍🏫' },
  { key: 'student', label: "O'quvchi", icon: '👨‍🎓' },
  { key: 'parent', label: 'Ota-ona', icon: '👪' },
]

const Login = () => {
  const { students } = useApp()
  const { login } = useAuth()
  const [role, setRole] = useState('teacher')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    setTimeout(() => {
      if (role === 'teacher') {
        if (password === getTeacherPass()) {
          login({ role: 'teacher', name: "O'qituvchi" })
        } else {
          setError("Parol noto'g'ri!")
        }
      } else if (role === 'student') {
        const normalized = phone.replace(/\s/g, '')
        const student = students.find(s =>
          s.phone.replace(/\s/g, '') === normalized
        )
        if (student) {
          login({ role: 'student', studentId: student.id, name: student.name })
        } else {
          setError("Bu telefon raqam bilan o'quvchi topilmadi!")
        }
      } else if (role === 'parent') {
        const normalized = phone.replace(/\s/g, '')
        const student = students.find(s =>
          s.parentPhone && s.parentPhone.replace(/\s/g, '') === normalized
        )
        if (student) {
          login({ role: 'parent', studentId: student.id, name: student.name })
        } else {
          setError("Bu telefon raqam bilan bog'liq o'quvchi topilmadi!")
        }
      }
      setLoading(false)
    }, 300)
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <img src="/leader-logo.jpeg" alt="Leader" className="login-logo-img" />
          <h1 className="login-title">Leader CRM</h1>
          <p className="login-subtitle">Ta'lim boshqaruv tizimi</p>
        </div>

        <div className="role-tabs">
          {ROLES.map(r => (
            <button
              key={r.key}
              type="button"
              className={`role-tab ${role === r.key ? 'active' : ''}`}
              onClick={() => { setRole(r.key); setError(''); setPhone(''); setPassword('') }}
            >
              <span className="role-icon">{r.icon}</span>
              <span>{r.label}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {role === 'teacher' ? (
            <div className="form-group">
              <label>Parol</label>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Parolni kiriting"
                autoFocus
                required
              />
            </div>
          ) : (
            <div className="form-group">
              <label>
                {role === 'student' ? "O'z telefon raqamingiz" : "Ota-ona telefon raqami"}
              </label>
              <input
                type="tel"
                className="form-control"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="+998901234567"
                autoFocus
                required
              />
              <p className="form-hint">
                {role === 'student'
                  ? "O'qituvchi tizimga kiritgan raqamingizni yozing"
                  : "O'qituvchi kiritgan ota-ona raqamini yozing"}
              </p>
            </div>
          )}

          {error && <p className="login-error">{error}</p>}

          <button
            type="submit"
            className="btn btn-primary login-btn"
            disabled={loading}
          >
            {loading ? 'Tekshirilmoqda...' : 'Kirish'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default Login
