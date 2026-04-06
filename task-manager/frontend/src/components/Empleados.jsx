import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:4000/api' })

const FORM_INICIAL = {
  P_Nombre: '', P_Apellido: '', Residencia: '',
  Sexo: 'Hombre', Edad: '', Curp: '', RFC: '',
  ID_Contacto_E: '', ID_Salario: ''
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

export default function Empleados() {
  const queryClient = useQueryClient()
  const [form, setForm] = useState(FORM_INICIAL)
  const [isEditing, setIsEditing] = useState(false)
  const [editId, setEditId] = useState(null)

  const { data: empleados = [], isLoading } = useQuery({
    queryKey: ['empleados'],
    queryFn: () => api.get('/empleados').then(r => r.data)
  })

  const guardarMutation = useMutation({
    mutationFn: (data) => isEditing
      ? api.put(`/empleados/${editId}`, data)
      : api.post('/empleados', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['empleados'] })
      setForm(FORM_INICIAL)
      setIsEditing(false)
      setEditId(null)
    },
    onError: () => alert('Error al guardar.')
  })

  const eliminarMutation = useMutation({
    mutationFn: (id) => api.delete(`/empleados/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['empleados'] })
  })

  const handleEdit = (emp) => {
    setForm({
      P_Nombre: emp.P_Nombre, P_Apellido: emp.P_Apellido,
      Residencia: emp.Residencia, Sexo: emp.Sexo, Edad: emp.Edad,
      Curp: emp.Curp, RFC: emp.RFC,
      ID_Contacto_E: emp.ID_Contacto_E, ID_Salario: emp.ID_Salario
    })
    setIsEditing(true)
    setEditId(emp.ID_Empleados)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', maxWidth: '1000px', margin: '0 auto' }}>
      <h1 style={s.titulo}>{isEditing ? 'Editar Empleado' : 'Empleados'}</h1>

      {isEditing && (
        <div style={{ background: '#ffe8e1', border: '1px solid #BCCCDC', borderRadius: '8px', padding: '10px 16px', marginBottom: '1rem', fontSize: '0.9rem' }}>
          Editando empleado #{editId} —{' '}
          <button onClick={() => { setForm(FORM_INICIAL); setIsEditing(false) }} style={{ background: 'none', border: 'none', color: '#e15555', cursor: 'pointer', fontWeight: '600' }}>
            Cancelar
          </button>
        </div>
      )}

      <div style={s.card}>
        <p style={{ fontWeight: 'bold', color: '#556ce1', marginBottom: '16px' }}>
          {isEditing ? 'Modificar datos' : 'Nuevo empleado'}
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div><label style={s.label}>Nombre</label><input style={s.input} required value={form.P_Nombre} onChange={e => setForm({ ...form, P_Nombre: e.target.value })} /></div>
          <div><label style={s.label}>Apellido</label><input style={s.input} required value={form.P_Apellido} onChange={e => setForm({ ...form, P_Apellido: e.target.value })} /></div>
          <div><label style={s.label}>Residencia</label><input style={s.input} value={form.Residencia} onChange={e => setForm({ ...form, Residencia: e.target.value })} /></div>
          <div>
            <label style={s.label}>Sexo</label>
            <select style={s.input} value={form.Sexo} onChange={e => setForm({ ...form, Sexo: e.target.value })}>
              <option>Hombre</option>
              <option>Mujer</option>
            </select>
          </div>
          <div><label style={s.label}>Edad</label><input style={s.input} type="number" value={form.Edad} onChange={e => setForm({ ...form, Edad: e.target.value })} /></div>
          <div><label style={s.label}>CURP</label><input style={s.input} value={form.Curp} onChange={e => setForm({ ...form, Curp: e.target.value })} /></div>
          <div><label style={s.label}>RFC</label><input style={s.input} value={form.RFC} onChange={e => setForm({ ...form, RFC: e.target.value })} /></div>
          <div><label style={s.label}>Telefono</label><input style={s.input} type="number" required value={form.ID_Contacto_E} onChange={e => setForm({ ...form, ID_Contacto_E: e.target.value })} /></div>
          <div><label style={s.label}>Salario</label><input style={s.input} type="number" required value={form.ID_Salario} onChange={e => setForm({ ...form, ID_Salario: e.target.value })} /></div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => guardarMutation.mutate(form)} disabled={guardarMutation.isPending} style={s.btnPrimary}>
            {guardarMutation.isPending ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Guardar empleado'}
          </button>
          {isEditing && (
            <button onClick={() => { setForm(FORM_INICIAL); setIsEditing(false) }} style={s.btnSecondary}>Cancelar</button>
          )}
        </div>
      </div>

      <div style={s.card}>
        <h2 style={{ color: '#556ce1', fontSize: '1.5em', fontWeight: 'bold', marginBottom: '1rem' }}>Empleados Registrados</h2>
        {isLoading ? <p style={{ color: '#9AA6B2' }}>Cargando...</p> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9em' }}>
            <thead>
              <tr style={{ backgroundColor: '#BCCCDC' }}>
                {['ID', 'Nombre', 'Apellido', 'Residencia', 'Sexo', 'Edad', 'CURP', 'RFC', 'Acciones'].map(col => (
                  <th key={col} style={s.th}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {empleados.length === 0 ? (
                <tr><td colSpan="9" style={{ ...s.td, textAlign: 'center', color: '#9AA6B2' }}>No hay empleados.</td></tr>
              ) : empleados.map((e, i) => (
                <tr key={e.ID_Empleados} style={{ backgroundColor: i % 2 === 0 ? '#F8FAFC' : '#EFF3F8' }}>
                  <td style={s.td}>{e.ID_Empleados}</td>
                  <td style={s.td}>{e.P_Nombre}</td>
                  <td style={s.td}>{e.P_Apellido}</td>
                  <td style={s.td}>{e.Residencia}</td>
                  <td style={s.td}>{e.Sexo}</td>
                  <td style={s.td}>{e.Edad}</td>
                  <td style={s.td}>{e.Curp}</td>
                  <td style={s.td}>{e.RFC}</td>
                  <td style={s.td}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => handleEdit(e)} style={s.btnEdit}>Editar</button>
                      <button onClick={() => { if (window.confirm('¿Eliminar?')) eliminarMutation.mutate(e.ID_Empleados) }} style={s.btnDelete}>Eliminar</button>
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