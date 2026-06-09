import './styles/main.css'
import { Routes, Route } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Groups from './pages/Groups'
import Students from './pages/Students'
import Attendance from './pages/Attendance'
import Payments from './pages/Payments'
import StudentDashboard from './pages/student/StudentDashboard'
import ParentDashboard from './pages/parent/ParentDashboard'

function TeacherApp() {
  return (
    <>
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/groups" element={<Groups />} />
          <Route path="/students" element={<Students />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="*" element={<Dashboard />} />
        </Routes>
      </main>
    </>
  )
}

function App() {
  const { user } = useAuth()

  if (!user) return <Login />
  if (user.role === 'teacher') return <TeacherApp />
  if (user.role === 'student') return <StudentDashboard />
  if (user.role === 'parent') return <ParentDashboard />

  return <Login />
}

export default App
