import { useState } from 'react'
import { useApp } from '../context/Context'

const Payments = () => {
  const { groups, students, payments, setPaymentStatus } = useApp()
  const [selectedGroup, setSelectedGroup] = useState('')
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7))

  const group = groups.find(g => g.id === selectedGroup)
  const groupStudents = students.filter(s => s.groupId === selectedGroup)

  const getPayment = (studentId) =>
    payments.find(p => p.studentId === studentId && p.groupId === selectedGroup && p.month === selectedMonth)

  const togglePayment = (studentId) => {
    const current = getPayment(studentId)
    const isPaid = !current?.isPaid
    setPaymentStatus(studentId, selectedGroup, selectedMonth, isPaid, group?.monthlyFee || 0)
  }

  const paidCount = groupStudents.filter(s => getPayment(s.id)?.isPaid).length
  const unpaidCount = groupStudents.length - paidCount
  const totalCollected = paidCount * (Number(group?.monthlyFee) || 0)
  const totalExpected = groupStudents.length * (Number(group?.monthlyFee) || 0)

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">To'lovlar</h1>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="filters" style={{ marginBottom: 0 }}>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
              Guruh
            </label>
            <select
              className="form-control"
              value={selectedGroup}
              onChange={e => setSelectedGroup(e.target.value)}
              style={{ minWidth: 200 }}
            >
              <option value="">— Guruhni tanlang —</option>
              {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
              Oy
            </label>
            <input
              type="month"
              className="form-control"
              value={selectedMonth}
              onChange={e => setSelectedMonth(e.target.value)}
            />
          </div>
          {selectedGroup && groupStudents.length > 0 && (
            <div className="flex items-center gap-2" style={{ paddingTop: 20, flexWrap: 'wrap' }}>
              <span className="badge badge-success">{paidCount} to'ladi</span>
              <span className="badge badge-danger">{unpaidCount} to'lamadi</span>
              {group?.monthlyFee && (
                <span className="badge badge-blue">
                  {totalCollected.toLocaleString()} / {totalExpected.toLocaleString()} so'm
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {!selectedGroup ? (
        <div className="card empty-state">Guruhni tanlang</div>
      ) : groupStudents.length === 0 ? (
        <div className="card empty-state">Bu guruhda o'quvchi yo'q</div>
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Ism Familiya</th>
                  <th>Telefon</th>
                  <th>Oylik to'lov</th>
                  <th>Holati</th>
                  <th>To'langan sana</th>
                </tr>
              </thead>
              <tbody>
                {groupStudents.map((s, i) => {
                  const payment = getPayment(s.id)
                  const isPaid = payment?.isPaid
                  return (
                    <tr key={s.id}>
                      <td className="text-muted">{i + 1}</td>
                      <td className="font-medium">{s.name}</td>
                      <td className="text-muted">{s.phone}</td>
                      <td>
                        {group?.monthlyFee
                          ? `${Number(group.monthlyFee).toLocaleString()} so'm`
                          : '—'}
                      </td>
                      <td>
                        <button
                          className={`payment-toggle ${isPaid ? 'paid' : 'unpaid'}`}
                          onClick={() => togglePayment(s.id)}
                          title="Bosib holatni o'zgartiring"
                        >
                          {isPaid ? "✓ To'landi" : "✗ To'lanmadi"}
                        </button>
                      </td>
                      <td className="text-muted text-sm">{payment?.paidDate || '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default Payments
