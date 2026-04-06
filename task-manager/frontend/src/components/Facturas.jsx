import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:4000/api' })

const FORM_INICIAL = {
  Fecha_Emision: '', Fecha_Entrega: '', Monto: '',
  Razon_Social: '', RFC: '', Giro_Fisc: '',
  Tipo_Tramite: '', Observaciones: ''
}

const s = {
  titulo: { fontSize: '2em', fontWeight: 'bold', color: '#556ce1', marginBottom: '1.5rem' },
  card: { background: '#F8FAFC', borderRadius: '10px', padding: '20px', marginBottom: '2rem' },
  label: { fontSize: '0.8rem', fontWeight: '600', color: '#9AA6B2', display: 'block', marginBottom: '4px' },
  input: { padding: '8px', border: '1px solid #BCCCDC', borderRadius: '5px', fontSize: '0.9rem', width: '100%' },
  inputReadonly: { padding: '8px', border: '1px solid #BCCCDC', borderRadius: '5px', fontSize: '0.9rem', width: '100%', background: '#f1f5f9' },
  btnPrimary: { backgroundColor: '#556ce1', color: '#F8FAFC', border: 'none', borderRadius: '5px', padding: '10px 20px', cursor: 'pointer', fontSize: '0.9rem' },
  btnSecondary: { backgroundColor: '#BCCCDC', color: '#F8FAFC', border: 'none', borderRadius: '5px', padding: '10px 20px', cursor: 'pointer', fontSize: '0.9rem' },
  btnEdit: { backgroundColor: '#556ce1', color: '#F8FAFC', border: 'none', borderRadius: '5px', padding: '6px 12px', cursor: 'pointer', fontSize: '0.8rem' },
  btnDelete: { backgroundColor: '#e15555', color: '#F8FAFC', border: 'none', borderRadius: '5px', padding: '6px 12px', cursor: 'pointer', fontSize: '0.8rem' },
  th: { padding: '10px 14px', textAlign: 'left', fontWeight: 'bold', color: '#F8FAFC' },
  td: { padding: '10px 14px', borderBottom: '1px solid #BCCCDC', fontSize: '0.9em' },
}

export default function Facturas() {
  const queryClient = useQueryClient()
  const [form, setForm] = useState(FORM_INICIAL)
  const [isEditing, setIsEditing] = useState(false)
  const [editId, setEditId] = useState(null)

  const { data: facturas = [], isLoading } = useQuery({
    queryKey: ['facturas'],
    queryFn: () => api.get('/facturas').then(r => r.data)
  })

  const { data: clientes = [] } = useQuery({
    queryKey: ['clientes'],
    queryFn: () => api.get('/clientes').then(r => r.data)
  })

  const guardarMutation = useMutation({
    mutationFn: (data) => isEditing
      ? api.put(`/facturas/${editId}`, data)
      : api.post('/facturas', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['facturas'] })
      setForm(FORM_INICIAL)
      setIsEditing(false)
      setEditId(null)
    },
    onError: () => alert('Error al guardar.')
  })

  const eliminarMutation = useMutation({
    mutationFn: (id) => api.delete(`/facturas/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['facturas'] })
  })

  const handleEdit = (f) => {
    setForm({
      Fecha_Emision: f.Fecha_Emision ? f.Fecha_Emision.slice(0, 16) : '',
      Fecha_Entrega: f.Fecha_Entrega ? f.Fecha_Entrega.slice(0, 16) : '',
      Monto: f.Monto, Razon_Social: f.Razon_Social || '',
      RFC: f.RFC || '', Giro_Fisc: f.Giro_Fisc || '',
      Tipo_Tramite: f.Tipo_Tramite || '', Observaciones: f.Observaciones || ''
    })
    setIsEditing(true)
    setEditId(f.ID_Folio)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleClienteChange = (e) => {
    const id = e.target.value
    const cliente = clientes.find(c => String(c.ID_Clientes) === String(id))
    if (cliente) {
      setForm({
        ...form,
        Razon_Social: `${cliente.P_Nombre} ${cliente.P_Apellido}`,
        RFC: ''
      })
    }
  }

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', maxWidth: '1000px', margin: '0 auto' }}>
      <h1 style={s.titulo}>Facturas</h1>

      {isEditing && (
        <div style={{ background: '#ffe8e1', border: '1px solid #BCCCDC', borderRadius: '8px', padding: '10px 16px', marginBottom: '1rem', fontSize: '0.9rem' }}>
          Editando factura #{editId} —{' '}
          <button onClick={() => { setForm(FORM_INICIAL); setIsEditing(false) }} style={{ background: 'none', border: 'none', color: '#e15555', cursor: 'pointer', fontWeight: '600' }}>Cancelar</button>
        </div>
      )}

      <div style={s.card}>
        <p style={{ fontWeight: 'bold', color: '#556ce1', marginBottom: '16px' }}>{isEditing ? 'Modificar factura' : 'Nueva factura'}</p>

        <div style={{ marginBottom: '16px' }}>
          <label style={s.label}>Seleccionar cliente</label>
          <select style={s.input} onChange={handleClienteChange}>
            <option value="">— Seleccionar cliente —</option>
            {clientes.map(c => (
              <option key={c.ID_Clientes} value={c.ID_Clientes}>
                {c.P_Nombre} {c.P_Apellido}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div>
            <label style={s.label}>Razón Social *</label>
            <input style={s.input} required value={form.Razon_Social} onChange={e => setForm({ ...form, Razon_Social: e.target.value })} placeholder="Se llena al seleccionar cliente" />
          </div>
          <div><label style={s.label}>RFC</label><input style={s.input} required value={form.RFC} onChange={e => setForm({ ...form, RFC: e.target.value })} /></div>
          <div><label style={s.label}>Monto</label><input style={s.input} type="number" step="0.01" required value={form.Monto} onChange={e => setForm({ ...form, Monto: e.target.value })} /></div>
          <div><label style={s.label}>Giro Fiscal</label><input style={s.input} value={form.Giro_Fisc} onChange={e => setForm({ ...form, Giro_Fisc: e.target.value })} /></div>
          <div><label style={s.label}>Fecha Emisión</label><input style={s.input} type="datetime-local" required value={form.Fecha_Emision} onChange={e => setForm({ ...form, Fecha_Emision: e.target.value })} /></div>
          <div><label style={s.label}>Fecha Entrega</label><input style={s.input} type="datetime-local" value={form.Fecha_Entrega} onChange={e => setForm({ ...form, Fecha_Entrega: e.target.value })} /></div>
          <div><label style={s.label}>CFDI</label><input style={s.input} value={form.Tipo_Tramite} onChange={e => setForm({ ...form, Tipo_Tramite: e.target.value })} /></div>
          <div><label style={s.label}>Observaciones</label><input style={s.input} value={form.Observaciones} onChange={e => setForm({ ...form, Observaciones: e.target.value })} /></div>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => guardarMutation.mutate(form)} disabled={guardarMutation.isPending} style={s.btnPrimary}>
            {guardarMutation.isPending ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Registrar factura'}
          </button>
          {isEditing && <button onClick={() => { setForm(FORM_INICIAL); setIsEditing(false) }} style={s.btnSecondary}>Cancelar</button>}
        </div>
      </div>

      <div style={s.card}>
        <h2 style={{ color: '#556ce1', fontSize: '1.5em', fontWeight: 'bold', marginBottom: '1rem' }}>Facturas Capturadas</h2>
        {isLoading ? <p style={{ color: '#9AA6B2' }}>Cargando...</p> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9em' }}>
            <thead>
              <tr style={{ backgroundColor: '#BCCCDC' }}>
                {['ID', 'Razón Social', 'RFC', 'Monto', 'Giro Fiscal', 'CFDI', 'Observaciones', 'Acciones'].map(col => (
                  <th key={col} style={s.th}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {facturas.length === 0 ? (
                <tr><td colSpan="8" style={{ ...s.td, textAlign: 'center', color: '#9AA6B2' }}>No hay facturas.</td></tr>
              ) : facturas.map((f, i) => (
                <tr key={f.ID_Folio} style={{ backgroundColor: i % 2 === 0 ? '#F8FAFC' : '#EFF3F8' }}>
                  <td style={s.td}>{f.ID_Folio}</td>
                  <td style={s.td}>{f.Razon_Social}</td>
                  <td style={s.td}>{f.RFC}</td>
                  <td style={s.td}>${Number(f.Monto).toFixed(2)}</td>
                  <td style={s.td}>{f.Giro_Fisc || '—'}</td>
                  <td style={s.td}>{f.Tipo_Tramite || '—'}</td>
                  <td style={s.td}>{f.Observaciones || '—'}</td>
                  <td style={s.td}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => handleEdit(f)} style={s.btnEdit}>Editar</button>
                      <button onClick={() => { if (window.confirm('¿Eliminar?')) eliminarMutation.mutate(f.ID_Folio) }} style={s.btnDelete}>Eliminar</button>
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