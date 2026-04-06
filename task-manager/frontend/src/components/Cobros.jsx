import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:4000/api' })

const FORM_INICIAL = { Nom_Cliente: '', Fecha_C: '', Cantidad: '' }

const s = {
  titulo: { fontSize: '2em', fontWeight: 'bold', color: '#556ce1', marginBottom: '1.5rem' },
  card: { background: '#F8FAFC', borderRadius: '10px', padding: '20px', marginBottom: '2rem' },
  label: { fontSize: '0.8rem', fontWeight: '600', color: '#9AA6B2', display: 'block', marginBottom: '4px' },
  input: { padding: '8px', border: '1px solid #BCCCDC', borderRadius: '5px', fontSize: '0.9rem', width: '100%' },
  btnPrimary: { backgroundColor: '#556ce1', color: '#F8FAFC', border: 'none', borderRadius: '5px', padding: '10px 20px', cursor: 'pointer', fontSize: '0.9rem' },
  btnSecondary: { backgroundColor: '#BCCCDC', color: '#F8FAFC', border: 'none', borderRadius: '5px', padding: '10px 20px', cursor: 'pointer', fontSize: '0.9rem' },
  btnEdit: { backgroundColor: '#556ce1', color: '#F8FAFC', border: 'none', borderRadius: '5px', padding: '6px 12px', cursor: 'pointer', fontSize: '0.8rem' },
  btnDelete: { backgroundColor: '#e15555', color: '#F8FAFC', border: 'none', borderRadius: '5px', padding: '6px 12px', cursor: 'pointer', fontSize: '0.8rem' },
  th: { padding: '10px 14px', textAlign: 'left', fontWeight: 'bold', color: '#F8FAFC' },
  td: { padding: '10px 14px', borderBottom: '1px solid #BCCCDC', fontSize: '0.9em' },
}

export default function Cobros() {
  const queryClient = useQueryClient()
  const [form, setForm] = useState(FORM_INICIAL)
  const [isEditing, setIsEditing] = useState(false)
  const [editId, setEditId] = useState(null)

  const { data: cobros = [], isLoading } = useQuery({
    queryKey: ['cobros'],
    queryFn: () => api.get('/cobros').then(r => r.data)
  })

  const { data: clientes = [] } = useQuery({
    queryKey: ['clientes'],
    queryFn: () => api.get('/clientes').then(r => r.data)
  })

  const guardarMutation = useMutation({
    mutationFn: (data) => isEditing
      ? api.put(`/cobros/${editId}`, data)
      : api.post('/cobros', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cobros'] })
      setForm(FORM_INICIAL)
      setIsEditing(false)
      setEditId(null)
    },
    onError: () => alert('Error al guardar.')
  })

  const eliminarMutation = useMutation({
    mutationFn: (id) => api.delete(`/cobros/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cobros'] })
  })

  const handleEdit = (c) => {
    setForm({
      Nom_Cliente: c.Nom_Cliente || '',
      Fecha_C: c.Fecha_C ? c.Fecha_C.slice(0, 16) : '',
      Cantidad: c.Cantidad
    })
    setIsEditing(true)
    setEditId(c.ID_Folio)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleClienteChange = (e) => {
    const id = e.target.value
    const cliente = clientes.find(c => String(c.ID_Clientes) === String(id))
    setForm({
      ...form,
      Nom_Cliente: cliente ? `${cliente.P_Nombre} ${cliente.P_Apellido}` : ''
    })
  }

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', maxWidth: '1000px', margin: '0 auto' }}>
      <h1 style={s.titulo}>Cobros</h1>

      {isEditing && (
        <div style={{ background: '#ffe8e1', border: '1px solid #BCCCDC', borderRadius: '8px', padding: '10px 16px', marginBottom: '1rem', fontSize: '0.9rem' }}>
          Editando cobro #{editId} —{' '}
          <button onClick={() => { setForm(FORM_INICIAL); setIsEditing(false) }} style={{ background: 'none', border: 'none', color: '#e15555', cursor: 'pointer', fontWeight: '600' }}>Cancelar</button>
        </div>
      )}

      <div style={s.card}>
        <p style={{ fontWeight: 'bold', color: '#556ce1', marginBottom: '16px' }}>{isEditing ? 'Modificar cobro' : 'Nuevo cobro'}</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div>
            <label style={s.label}>Cliente</label>
            <select style={s.input} required onChange={handleClienteChange}>
              <option value="">Seleccionar cliente</option>
              {clientes.map(c => (
                <option key={c.ID_Clientes} value={c.ID_Clientes}>
                  {c.P_Nombre} {c.P_Apellido}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={s.label}>Nombre</label>
            <input style={{ ...s.input, background: '#f1f5f9' }} readOnly value={form.Nom_Cliente} />
          </div>
          <div><label style={s.label}>Fecha Cobro</label><input style={s.input} type="datetime-local" required value={form.Fecha_C} onChange={e => setForm({ ...form, Fecha_C: e.target.value })} /></div>
          <div><label style={s.label}>Cantidad</label><input style={s.input} type="number" step="0.01" required value={form.Cantidad} onChange={e => setForm({ ...form, Cantidad: e.target.value })} /></div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => guardarMutation.mutate(form)} disabled={guardarMutation.isPending} style={s.btnPrimary}>
            {guardarMutation.isPending ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Registrar cobro'}
          </button>
          {isEditing && <button onClick={() => { setForm(FORM_INICIAL); setIsEditing(false) }} style={s.btnSecondary}>Cancelar</button>}
        </div>
      </div>

      <div style={s.card}>
        <h2 style={{ color: '#556ce1', fontSize: '1.5em', fontWeight: 'bold', marginBottom: '1rem' }}>Cobros Capturados</h2>
        {isLoading ? <p style={{ color: '#9AA6B2' }}>Cargando...</p> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9em' }}>
            <thead>
              <tr style={{ backgroundColor: '#BCCCDC' }}>
                {['ID', 'Cliente', 'Fecha Cobro', 'Cantidad', 'Acciones'].map(col => (
                  <th key={col} style={s.th}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cobros.length === 0 ? (
                <tr><td colSpan="5" style={{ ...s.td, textAlign: 'center', color: '#9AA6B2' }}>No hay cobros.</td></tr>
              ) : cobros.map((c, i) => (
                <tr key={c.ID_Folio} style={{ backgroundColor: i % 2 === 0 ? '#F8FAFC' : '#EFF3F8' }}>
                  <td style={s.td}>{c.ID_Folio}</td>
                  <td style={s.td}>{c.Nom_Cliente}</td>
                  <td style={s.td}>{c.Fecha_C ? new Date(c.Fecha_C).toLocaleString() : '—'}</td>
                  <td style={s.td}>${Number(c.Cantidad).toFixed(2)}</td>
                  <td style={s.td}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => handleEdit(c)} style={s.btnEdit}>Editar</button>
                      <button onClick={() => { if (window.confirm('¿Eliminar?')) eliminarMutation.mutate(c.ID_Folio) }} style={s.btnDelete}>Eliminar</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}