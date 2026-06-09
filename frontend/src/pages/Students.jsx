import { useState } from 'react'
import { useApp } from '../context/Context'

const emptyForm = { name: '', phone: '', parentPhone: '', groupId: '' }

const Students = () => {
  const { groups, students, addStudent, updateStudent, deleteStudent } = useApp()
  const [modal, setModal] = useState(null)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [search, setSearch] = useState('')
  const [filterGroup, setFilterGroup] = useState('')

  const openAdd = () => { setForm(emptyForm); setModal('add') }
  const openEdit = (s) => {
    setForm({ name: s.name, phone: s.phone, parentPhone: s.parentPhone || '', groupId: s.groupId || '' })
    setEditId(s.id)
    setModal('edit')
  }
  const closeModal = () => { setModal(null); setEditId(null) }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (modal === 'add') addStudent(form)
    else updateStudent(editId, form)
    closeModal()
  }

  const handleDelete = (id) => {
    if (window.confirm("Bu o'quvchini o'chirishni tasdiqlaysizmi?")) deleteStudent(id)
  }

  const filtered = students.filter(s => {
    const matchSearch = !search ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.phone.includes(search)
    const matchGroup = !filterGroup || s.groupId === filterGroup
    return matchSearch && matchGroup
  })

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">O'quvchilar ({students.length})</h1>
        <button className="btn btn-primary" onClick={openAdd}>+ O'quvchi qo'shish</button>
      </div>

      <div className="filters">
        <input
          className="form-control"
          placeholder="Ism yoki telefon bo'yicha qidirish..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ maxWidth: 280 }}
        />
        <select
          className="form-control"
          value={filterGroup}
          onChange={e => setFilterGroup(e.target.value)}
          style={{ maxWidth: 200 }}
        >
          <option value="">Barcha guruhlar</option>
          {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            {search || filterGroup
              ? "Qidiruv bo'yicha natija topilmadi"
              : "Hali o'quvchi yo'q. Birinchisini qo'shing!"}
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Ism Familiya</th>
                  <th>Telefon</th>
                  <th>Ota-ona</th>
                  <th>Guruh</th>
                  <th>Qo'shilgan sana</th>
                  <th>Amallar</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, i) => (
                  <tr key={s.id}>
                    <td className="text-muted">{i + 1}</td>
                    <td className="font-medium">{s.name}</td>
                    <td>{s.phone}</td>
                    <td className="text-muted">{s.parentPhone || '—'}</td>
                    <td>
                      {s.groupId
                        ? <span className="badge badge-blue">{groups.find(g => g.id === s.groupId)?.name || '?'}</span>
                        : <span className="text-muted">—</span>
                      }
                    </td>
                    <td className="text-muted text-sm">{s.joinDate}</td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-outline btn-sm" onClick={() => openEdit(s)}>Tahrir</button>
                        <button className="btn btn-ghost-danger btn-sm" onClick={() => handleDelete(s.id)}>O'chir</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{modal === 'add' ? "Yangi O'quvchi" : "O'quvchini Tahrirlash"}</h2>
              <button className="btn-icon" onClick={closeModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Ism Familiya *</label>
                  <input
                    className="form-control"
                    required
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    placeholder="Ali Valiyev"
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Telefon *</label>
                    <input
                      className="form-control"
                      required
                      value={form.phone}
                      onChange={e => setForm({ ...form, phone: e.target.value })}
                      placeholder="+998 90 123 45 67"
                    />
                  </div>
                  <div className="form-group">
                    <label>Ota-ona telefoni</label>
                    <input
                      className="form-control"
                      value={form.parentPhone}
                      onChange={e => setForm({ ...form, parentPhone: e.target.value })}
                      placeholder="+998 90 765 43 21"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Guruh *</label>
                  <select
                    className="form-control"
                    required
                    value={form.groupId}
                    onChange={e => setForm({ ...form, groupId: e.target.value })}
                  >
                    <option value="">— Guruhni tanlang —</option>
                    {groups.map(g => (
                      <option key={g.id} value={g.id}>
                        {g.name}{g.subject ? ` (${g.subject})` : ''}
                      </option>
                    ))}
                  </select>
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

export default Students
