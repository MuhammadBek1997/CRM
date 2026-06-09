import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getTeacherPass, setTeacherPass } from '../pages/Login'
import '../styles/Navbar.css'
import '../styles/responsive/Navbar.css'

const Navbar = () => {
  const { logout } = useAuth()
  const [showMenu, setShowMenu] = useState(false)
  const [showPassModal, setShowPassModal] = useState(false)
  const [oldPass, setOldPass] = useState('')
  const [newPass, setNewPass] = useState('')
  const [confirmPass, setConfirmPass] = useState('')
  const [passMsg, setPassMsg] = useState({ text: '', type: '' })

  const handleChangePass = (e) => {
    e.preventDefault()
    if (oldPass !== getTeacherPass()) {
      setPassMsg({ text: "Eski parol noto'g'ri!", type: 'error' })
      return
    }
    if (newPass.length < 4) {
      setPassMsg({ text: "Yangi parol kamida 4 ta belgi bo'lishi kerak", type: 'error' })
      return
    }
    if (newPass !== confirmPass) {
      setPassMsg({ text: "Yangi parollar bir xil emas!", type: 'error' })
      return
    }
    setTeacherPass(newPass)
    setPassMsg({ text: "Parol muvaffaqiyatli o'zgartirildi!", type: 'success' })
    setTimeout(() => {
      setShowPassModal(false)
      setOldPass(''); setNewPass(''); setConfirmPass('')
      setPassMsg({ text: '', type: '' })
    }, 1500)
  }

  const openPassModal = () => {
    setShowMenu(false)
    setOldPass(''); setNewPass(''); setConfirmPass('')
    setPassMsg({ text: '', type: '' })
    setShowPassModal(true)
  }

  return (
    <>
      <nav className="navbar">
        <div className="navbar-container container">
          <input type="checkbox" id="nav-toggle" />
          <label htmlFor="nav-toggle" className="hamburger-lines">
            <span className="line line1"></span>
            <span className="line line2"></span>
            <span className="line line3"></span>
          </label>

          <ul className="menu-list">
            <NavLink className="menu-list-items" to="/" end>Bosh sahifa</NavLink>
            <NavLink className="menu-list-items" to="/groups">Guruhlar</NavLink>
            <NavLink className="menu-list-items" to="/students">O'quvchilar</NavLink>
            <NavLink className="menu-list-items" to="/attendance">Yo'qlama</NavLink>
            <NavLink className="menu-list-items" to="/payments">To'lovlar</NavLink>
          </ul>

          <div className="nav-right">
            <div className="nav-user-menu">
              <button
                className="nav-user-btn"
                onClick={() => setShowMenu(p => !p)}
                title="Sozlamalar"
              >
                ⚙️
              </button>
              {showMenu && (
                <>
                  <div className="dropdown-backdrop" onClick={() => setShowMenu(false)} />
                  <div className="dropdown-menu">
                    <button className="dropdown-item" onClick={openPassModal}>
                      🔑 Parolni o'zgartirish
                    </button>
                    <div className="dropdown-divider" />
                    <button className="dropdown-item danger" onClick={logout}>
                      🚪 Chiqish
                    </button>
                  </div>
                </>
              )}
            </div>
            <img src="/leader-logo.jpeg" alt="Leader" className="logo" />
          </div>
        </div>
      </nav>

      {showPassModal && (
        <div className="modal-overlay" onClick={() => setShowPassModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Parolni o'zgartirish</h2>
              <button className="btn-icon" onClick={() => setShowPassModal(false)}>✕</button>
            </div>
            <form onSubmit={handleChangePass}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Eski parol</label>
                  <input
                    type="password"
                    className="form-control"
                    value={oldPass}
                    onChange={e => setOldPass(e.target.value)}
                    required
                    autoFocus
                  />
                </div>
                <div className="form-group">
                  <label>Yangi parol</label>
                  <input
                    type="password"
                    className="form-control"
                    value={newPass}
                    onChange={e => setNewPass(e.target.value)}
                    required
                    placeholder="Kamida 4 ta belgi"
                  />
                </div>
                <div className="form-group">
                  <label>Yangi parolni tasdiqlang</label>
                  <input
                    type="password"
                    className="form-control"
                    value={confirmPass}
                    onChange={e => setConfirmPass(e.target.value)}
                    required
                  />
                </div>
                {passMsg.text && (
                  <p className={passMsg.type === 'error' ? 'login-error' : 'login-success'}>
                    {passMsg.text}
                  </p>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowPassModal(false)}>
                  Bekor
                </button>
                <button type="submit" className="btn btn-primary">O'zgartirish</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default Navbar
