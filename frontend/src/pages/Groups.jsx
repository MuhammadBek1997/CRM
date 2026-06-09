import { useState } from 'react'
import { useApp } from '../context/Context'

const emptyForm = { name: '', subject: '', schedule: '', monthlyFee: '' }

const Groups = () => {
  const { groups, students, addGroup, updateGroup, deleteGroup } = useApp()
  const [modal, setModal] = useState(null)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const openAdd = () => { setForm(emptyForm); setModal('add') }
  const openEdit = (g) => {
    setForm({ name: g.name, subject: g.subject || '', schedule: g.schedule || '', monthlyFee: g.monthlyFee || '' })
    setEditId(g.id)
    setModal('edit')
  }
  const closeModal = () => { setModal(null); setEditId(null) }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (modal === 'add') addGroup(form)
    else updateGroup(editId, form)
    closeModal()
  }

  const handleDelete = (id) => {
    if (window.confirm("Bu guruhni o'chirishni tasdiqlaysizmi? Guruh bilan bog'liq barcha ma'lumotlar ham o'chadi.")) {
      deleteGroup(id)
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Guruhlar ({groups.length})</h1>
        <button className="btn btn-primary" onClick={openAdd}>+ Guruh qo'shish</button>
      </div>

      {groups.length === 0 ? (
        <div className="card empty-state">
          <p>Hali guruh yo'q.</p>
          <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={openAdd}>
            + Birinchi guruhni qo'shing
          </button>
        </div>
      ) : (
        <div className="groups-grid">
          {groups.map(g => {
            const count = students.filter(s => s.groupId === g.id).length
            return (
              <div key={g.id} className="group-card">
                <div className="group-card-header">
                  <div>
                    <div className="group-card-name">{g.name}</div>
                    {g.subject && <div className="group-card-subject">{g.subject}</div>}
                  </div>
                  <span className="badge badge-blue">{count} o'quvchi</span>
                </div>
                <div className="group-card-info">
                  {g.schedule && <span>🕐 {g.schedule}</span>}
                  {g.monthlyFee && (
                    <span>💳 {Number(g.monthlyFee).toLocaleString()} so'm/oy</span>
                  )}
                  {!g.schedule && !g.monthlyFee && (
                    <span className="text-muted">Ma'lumot yo'q</span>
                  )}
                </div>
                <div className="group-card-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => openEdit(g)}>Tahrirlash</button>
                  <button className="btn btn-ghost-danger btn-sm" onClick={() => handleDelete(g.id)}>O'chirish</button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{modal === 'add' ? 'Yangi Guruh' : 'Guruhni Tahrirlash'}</h2>
              <button className="btn-icon" onClick={closeModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label>Guruh nomi *</label>
                    <input
                      className="form-control"
                      required
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      placeholder="Matematika A"
                    />
                  </div>
                  <div className="form-group">
                    <label>Fan</label>
                    <input
                      className="form-control"
                      value={form.subject}
                      onChange={e => setForm({ ...form, subject: e.target.value })}
                      placeholder="Matematika"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Dars jadvali</label>
                    <input
                      className="form-control"
                      value={form.schedule}
                      onChange={e => setForm({ ...form, schedule: e.target.value })}
                      placeholder="Du, Cho, Ju 14:00"
                    />
                  </div>
                  <div className="form-group">
                    <label>Oylik to'lov (so'm)</label>
                    <input
                      className="form-control"
                      type="number"
                      min="0"
                      value={form.monthlyFee}
                      onChange={e => setForm({ ...form, monthlyFee: e.target.value })}
                      placeholder="200000"
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={closeModal}>Bekor</button>
                <button type="submit" className="btn btn-primary">
                  {modal === 'add' ? "Qo'shish" : 'Saqlash'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Groups
