import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:4000/api' })

const FORM_INICIAL = {
  ID_Campa_a: '', ID_Empleados: '', Fecha_L: '',
  Estado: '', Prioridad: '', Descripcion: ''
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

export default function Entregables() {
  const queryClient = useQueryClient()
  const [form, setForm] = useState(FORM_INICIAL)
  const [isEditing, setIsEditing] = useState(false)
  const [editId, setEditId] = useState(null)

  const { data: entregables = [], isLoading } = useQuery({
    queryKey: ['entregables'],
    queryFn: () => api.get('/entregables').then(r => r.data)
  })

  const { data: empleados = [] } = useQuery({
    queryKey: ['empleados'],
    queryFn: () => api.get('/empleados').then(r => r.data)
  })

  const { data: campanas = [] } = useQuery({
    queryKey: ['campanas'],
    queryFn: () => api.get('/campanas').then(r => r.data)
  })

  const guardarMutation = useMutation({
    mutationFn: (data) => isEditing
      ? api.put(`/entregables/${editId}`, data)
      : api.post('/entregables', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entregables'] })
      setForm(FORM_INICIAL)
      setIsEditing(false)
      setEditId(null)
    },
    onError: () => alert('Error al guardar.')
  })

  const eliminarMutation = useMutation({
    mutationFn: (id) => api.delete(`/entregables/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['entregables'] })
  })

  const handleEdit = (e) => {
    setForm({
      ID_Campa_a: e.ID_Campa_a || '',
      ID_Empleados: e.ID_Empleados || '',
      Fecha_L: e.Fecha_L ? e.Fecha_L.slice(0, 10) : '',
      Estado: e.Estado || '',
      Prioridad: e.Prioridad || '',
      Descripcion: e.Descripcion || ''
    })
    setIsEditing(true)
    setEditId(e.ID_Entregable)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const getNombreEmpleado = (id) => {
    const e = empleados.find(e => Number(e.ID_Empleados) === Number(id))
    return e ? `${e.P_Nombre} ${e.P_Apellido}` : id
  }

  const getNombreCampana = (id) => {
    const c = campanas.find(c => Number(c.ID_Campa_a) === Number(id))
    return c ? `Campaña #${c.ID_Campa_a}` : id
  }

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', maxWidth: '1000px', margin: '0 auto' }}>
      <h1 style={s.titulo}>{isEditing ? 'Editar Entregable' : 'Entregables'}</h1>

      {isEditing && (
        <div style={{ background: '#ffe8e1', border: '1px solid #BCCCDC', borderRadius: '8px', padding: '10px 16px', marginBottom: '1rem', fontSize: '0.9rem' }}>
          Editando entregable #{editId} —{' '}
          <button onClick={() => { setForm(FORM_INICIAL); setIsEditing(false) }} style={{ background: 'none', border: 'none', color: '#e15555', cursor: 'pointer', fontWeight: '600' }}>Cancelar</button>
        </div>
      )}

      <div style={s.card}>
        <p style={{ fontWeight: 'bold', color: '#556ce1', marginBottom: '16px' }}>
          {isEditing ? 'Modificar entregable' : 'Nuevo entregable'}
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div>
            <label style={s.label}>Campaña</label>
            <select style={s.input} required value={form.ID_Campa_a} onChange={e => setForm({ ...form, ID_Campa_a: e.target.value })}>
              <option value="" disabled hidden>Seleccionar campaña</option>
              {campanas.map(c => (
                <option key={c.ID_Campa_a} value={c.ID_Campa_a}>
                  Campaña #{c.ID_Campa_a} — Cliente {c.ID_Cliente}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={s.label}>Empleado</label>
            <select style={s.input} required value={form.ID_Empleados} onChange={e => setForm({ ...form, ID_Empleados: e.target.value })}>
              <option value="" disabled hidden>Seleccionar empleado</option>
              {empleados.map(e => (
                <option key={e.ID_Empleados} value={e.ID_Empleados}>
                  {e.P_Nombre} {e.P_Apellido}
                </option>
              ))}
            </select>
          </div>
          <div><label style={s.label}>Fecha Límite</label><input style={s.input} type="date" value={form.Fecha_L} onChange={e => setForm({ ...form, Fecha_L: e.target.value })} /></div>
          <div>
            <label style={s.label}>Estado</label>
            <select style={s.input} value={form.Estado} onChange={e => setForm({ ...form, Estado: e.target.value })}>
              <option value="" disabled hidden>Seleccionar estado</option>
              <option value="Pendiente">Pendiente</option>
              <option value="En Proceso">En Proceso</option>
              <option value="Completado">Completado</option>
              <option value="Cancelado">Cancelado</option>
            </select>
          </div>
          <div>
            <label style={s.label}>Prioridad</label>
            <select style={s.input} value={form.Prioridad} onChange={e => setForm({ ...form, Prioridad: e.target.value })}>
              <option value="" disabled hidden>Seleccionar prioridad</option>
              <option value="Baja">Baja</option>
              <option value="Media">Media</option>
              <option value="Alta">Alta</option>
              <option value="Urgente">Urgente</option>
            </select>
          </div>
          <div><label style={s.label}>Descripción</label><textarea style={{ ...s.input, resize: 'vertical' }} rows={3} value={form.Descripcion} onChange={e => setForm({ ...form, Descripcion: e.target.value })} /></div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => guardarMutation.mutate(form)} disabled={guardarMutation.isPending} style={s.btnPrimary}>
            {guardarMutation.isPending ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Guardar'}
          </button>
          {isEditing && <button onClick={() => { setForm(FORM_INICIAL); setIsEditing(false) }} style={s.btnSecondary}>Cancelar</button>}
        </div>
      </div>

      <div style={s.card}>
        <h2 style={{ color: '#556ce1', fontSize: '1.5em', fontWeight: 'bold', marginBottom: '1rem' }}>Entregables Capturados</h2>
        {isLoading ? <p style={{ color: '#9AA6B2' }}>Cargando...</p> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9em' }}>
            <thead>
              <tr style={{ backgroundColor: '#BCCCDC' }}>
                {['ID', 'Campaña', 'Empleado', 'Fecha Límite', 'Estado', 'Prioridad', 'Descripción', 'Acciones'].map(col => (
                  <th key={col} style={s.th}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {entregables.length === 0 ? (
                <tr><td colSpan="8" style={{ ...s.td, textAlign: 'center', color: '#9AA6B2' }}>No hay entregables.</td></tr>
              ) : entregables.map((e, i) => (
                <tr key={e.ID_Entregable} style={{ backgroundColor: i % 2 === 0 ? '#F8FAFC' : '#EFF3F8' }}>
                  <td style={s.td}>{e.ID_Entregable}</td>
                  <td style={s.td}>{getNombreCampana(e.ID_Campa_a)}</td>
                  <td style={s.td}>{getNombreEmpleado(e.ID_Empleados)}</td>
                  <td style={s.td}>{e.Fecha_L ? e.Fecha_L.slice(0, 10) : '—'}</td>
                  <td style={s.td}>{e.Estado}</td>
                  <td style={s.td}>{e.Prioridad}</td>
                  <td style={s.td}>{e.Descripcion || '—'}</td>
                  <td style={s.td}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => handleEdit(e)} style={s.btnEdit}>Editar</button>
                      <button onClick={() => { if (window.confirm('¿Eliminar?')) eliminarMutation.mutate(e.ID_Entregable) }} style={s.btnDelete}>Eliminar</button>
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