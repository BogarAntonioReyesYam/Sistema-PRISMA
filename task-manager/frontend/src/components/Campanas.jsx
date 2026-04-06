import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:4000/api' })

const FORM_INICIAL = {
  ID_Cliente: '', Fecha_Inicio: '', Fecha_Fin: '',
  Presupuesto_Inicial: '', Costo: '', Solicitudes: ''
}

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

export default function Campanas() {
  const queryClient = useQueryClient()
  const [form, setForm] = useState(FORM_INICIAL)
  const [isEditing, setIsEditing] = useState(false)
  const [editId, setEditId] = useState(null)

  const { data: campanas = [], isLoading } = useQuery({
    queryKey: ['campanas'],
    queryFn: () => api.get('/campanas').then(r => r.data)
  })

  const { data: clientes = [] } = useQuery({
    queryKey: ['clientes'],
    queryFn: () => api.get('/clientes').then(r => r.data)
  })

  const guardarMutation = useMutation({
    mutationFn: (data) => isEditing
      ? api.put(`/campanas/${editId}`, data)
      : api.post('/campanas', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campanas'] })
      setForm(FORM_INICIAL)
      setIsEditing(false)
      setEditId(null)
    },
    onError: () => alert('Error al guardar.')
  })

  const eliminarMutation = useMutation({
    mutationFn: (id) => api.delete(`/campanas/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['campanas'] })
  })

  const handleEdit = (c) => {
    setForm({
      ID_Cliente: c.ID_Cliente || '',
      Fecha_Inicio: c.Fecha_Inicio ? c.Fecha_Inicio.slice(0, 10) : '',
      Fecha_Fin: c.Fecha_Fin ? c.Fecha_Fin.slice(0, 10) : '',
      Presupuesto_Inicial: c.Presupuesto_Inicial || '',
      Costo: c.Costo || '',
      Solicitudes: c.Solicitudes || ''
    })
    setIsEditing(true)
    setEditId(c.ID_Campa_a)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const getNombreCliente = (id) => {
    const c = clientes.find(c => Number(c.ID_Clientes) === Number(id))
    return c ? `${c.P_Nombre} ${c.P_Apellido}` : id
  }

  const formatFecha = (f) => f ? f.slice(0, 10).split('-').reverse().join('/') : '—'

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', maxWidth: '1000px', margin: '0 auto' }}>
      <h1 style={s.titulo}>{isEditing ? 'Editar Campaña' : 'Campaña Nueva'}</h1>

      {isEditing && (
        <div style={{ background: '#ffe8e1', border: '1px solid #BCCCDC', borderRadius: '8px', padding: '10px 16px', marginBottom: '1rem', fontSize: '0.9rem' }}>
          Editando campaña #{editId} —{' '}
          <button onClick={() => { setForm(FORM_INICIAL); setIsEditing(false) }} style={{ background: 'none', border: 'none', color: '#e15555', cursor: 'pointer', fontWeight: '600' }}>Cancelar</button>
        </div>
      )}

      <div style={s.card}>
        <p style={{ fontWeight: 'bold', color: '#556ce1', marginBottom: '16px' }}>{isEditing ? 'Modificar campaña' : 'Nueva campaña'}</p>

        <div style={{ marginBottom: '12px' }}>
          <label style={s.label}>Cliente</label>
          <select style={s.input} required value={form.ID_Cliente} onChange={e => setForm({ ...form, ID_Cliente: e.target.value })}>
            <option value="" disabled hidden>Seleccionar cliente</option>
            {clientes.map(c => (
              <option key={c.ID_Clientes} value={c.ID_Clientes}>
                {c.P_Nombre} {c.P_Apellido}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div><label style={s.label}>Fecha de Inicio</label><input style={s.input} type="date" required value={form.Fecha_Inicio} onChange={e => setForm({ ...form, Fecha_Inicio: e.target.value })} /></div>
          <div><label style={s.label}>Fecha Final</label><input style={s.input} type="date" value={form.Fecha_Fin} onChange={e => setForm({ ...form, Fecha_Fin: e.target.value })} /></div>
          <div><label style={s.label}>Presupuesto</label><input style={s.input} type="number" placeholder="$" value={form.Presupuesto_Inicial} onChange={e => setForm({ ...form, Presupuesto_Inicial: e.target.value })} /></div>
          <div><label style={s.label}>Costo</label><input style={s.input} type="number" placeholder="$" value={form.Costo} onChange={e => setForm({ ...form, Costo: e.target.value })} /></div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={s.label}>Solicitudes</label>
          <textarea style={{ ...s.input, resize: 'vertical' }} rows={4} value={form.Solicitudes} onChange={e => setForm({ ...form, Solicitudes: e.target.value })} placeholder="Ingrese sus solicitudes" />
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => guardarMutation.mutate(form)} disabled={guardarMutation.isPending} style={s.btnPrimary}>
            {guardarMutation.isPending ? 'Guardando...' : isEditing ? 'Actualizar' : 'Guardar'}
          </button>
          {isEditing && <button onClick={() => { setForm(FORM_INICIAL); setIsEditing(false) }} style={s.btnSecondary}>Cancelar</button>}
        </div>
      </div>

      <div style={s.card}>
        <h2 style={{ color: '#556ce1', fontSize: '1.5em', fontWeight: 'bold', marginBottom: '1rem' }}>Campañas Capturadas</h2>
        {isLoading ? <p style={{ color: '#9AA6B2' }}>Cargando...</p> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9em' }}>
            <thead>
              <tr style={{ backgroundColor: '#BCCCDC' }}>
                {['ID', 'Cliente', 'Inicio', 'Fin', 'Presupuesto', 'Costo', 'Solicitudes', 'Acciones'].map(col => (
                  <th key={col} style={s.th}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {campanas.length === 0 ? (
                <tr><td colSpan="8" style={{ ...s.td, textAlign: 'center', color: '#9AA6B2' }}>No hay campañas.</td></tr>
              ) : campanas.map((c, i) => (
                <tr key={c.ID_Campa_a} style={{ backgroundColor: i % 2 === 0 ? '#F8FAFC' : '#EFF3F8' }}>
                  <td style={s.td}>{c.ID_Campa_a}</td>
                  <td style={s.td}>{getNombreCliente(c.ID_Cliente)}</td>
                  <td style={s.td}>{formatFecha(c.Fecha_Inicio)}</td>
                  <td style={s.td}>{formatFecha(c.Fecha_Fin)}</td>
                  <td style={s.td}>${c.Presupuesto_Inicial}</td>
                  <td style={s.td}>${c.Costo}</td>
                  <td style={s.td}>{c.Solicitudes}</td>
                  <td style={s.td}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => handleEdit(c)} style={s.btnEdit}>Editar</button>
                      <button onClick={() => { if (window.confirm('¿Eliminar?')) eliminarMutation.mutate(c.ID_Campa_a) }} style={s.btnDelete}>Eliminar</button>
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