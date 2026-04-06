import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:4000/api' })

const FORM_INICIAL = {
  ID_Empleados: '', Area: '', Puesto: '', Salario: ''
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

export default function Salarios() {
  const queryClient = useQueryClient()
  const [form, setForm] = useState(FORM_INICIAL)
  const [isEditing, setIsEditing] = useState(false)
  const [editId, setEditId] = useState(null)

  const { data: salarios = [], isLoading } = useQuery({
    queryKey: ['salarios'],
    queryFn: () => api.get('/salarios').then(r => r.data)
  })

  const { data: empleados = [] } = useQuery({
    queryKey: ['empleados'],
    queryFn: () => api.get('/empleados').then(r => r.data)
  })

  const guardarMutation = useMutation({
    mutationFn: (data) => isEditing
      ? api.put(`/salarios/${editId}`, data)
      : api.post('/salarios', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['salarios'] })
      setForm(FORM_INICIAL)
      setIsEditing(false)
      setEditId(null)
    },
    onError: () => alert('Error al guardar.')
  })

  const eliminarMutation = useMutation({
    mutationFn: (id) => api.delete(`/salarios/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['salarios'] })
  })

  const handleEdit = (s) => {
    setForm({ ID_Empleados: s.ID_Empleados, Area: s.Area || '', Puesto: s.Puesto || '', Salario: s.Salario })
    setIsEditing(true)
    setEditId(s.ID_Salario)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const getNombreEmpleado = (id) => {
    const e = empleados.find(e => Number(e.ID_Empleados) === Number(id))
    return e ? `${e.P_Nombre} ${e.P_Apellido}` : id
  }

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', maxWidth: '1000px', margin: '0 auto' }}>
      <h1 style={s.titulo}>{isEditing ? 'Editar Salario' : 'Salarios'}</h1>

      {isEditing && (
        <div style={{ background: '#ffe8e1', border: '1px solid #BCCCDC', borderRadius: '8px', padding: '10px 16px', marginBottom: '1rem', fontSize: '0.9rem' }}>
          Editando salario #{editId} —{' '}
          <button onClick={() => { setForm(FORM_INICIAL); setIsEditing(false) }} style={{ background: 'none', border: 'none', color: '#e15555', cursor: 'pointer', fontWeight: '600' }}>Cancelar</button>
        </div>
      )}

      <div style={s.card}>
        <p style={{ fontWeight: 'bold', color: '#556ce1', marginBottom: '16px' }}>
          {isEditing ? 'Modificar datos' : 'Nuevo salario'}
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div>
            <label style={s.label}>Empleado </label>
            <select style={s.input} required value={form.ID_Empleados} onChange={e => setForm({ ...form, ID_Empleados: e.target.value })}>
              <option value="" disabled hidden>Seleccionar empleado</option>
              {empleados.map(e => (
                <option key={e.ID_Empleados} value={e.ID_Empleados}>
                  {e.P_Nombre} {e.P_Apellido}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={s.label}>Área de trabajo</label>
            <select style={s.input} value={form.Area} onChange={e => setForm({ ...form, Area: e.target.value })}>
              <option value="" disabled hidden>Seleccionar área</option>
              <option value="diseno">Diseño</option>
              <option value="desarrollo_web">Desarrollo Web</option>
              <option value="community_manager">Community Manager</option>
              <option value="SEO_SEM">SEO y SEM</option>
              <option value="ventas">Ventas</option>
              <option value="contabilidad">Contabilidad</option>
              <option value="direccion">Dirección</option>
              <option value="soporte">Soporte</option>
            </select>
          </div>
          <div><label style={s.label}>Puesto</label><input style={s.input} value={form.Puesto} onChange={e => setForm({ ...form, Puesto: e.target.value })} /></div>
          <div><label style={s.label}>Salario</label><input style={s.input} type="number" placeholder="$" value={form.Salario} onChange={e => setForm({ ...form, Salario: e.target.value })} /></div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => guardarMutation.mutate(form)} disabled={guardarMutation.isPending} style={s.btnPrimary}>
            {guardarMutation.isPending ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Guardar'}
          </button>
          {isEditing && <button onClick={() => { setForm(FORM_INICIAL); setIsEditing(false) }} style={s.btnSecondary}>Cancelar</button>}
        </div>
      </div>

      <div style={s.card}>
        <h2 style={{ color: '#556ce1', fontSize: '1.5em', fontWeight: 'bold', marginBottom: '1rem' }}>Salarios Capturados</h2>
        {isLoading ? <p style={{ color: '#9AA6B2' }}>Cargando...</p> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9em' }}>
            <thead>
              <tr style={{ backgroundColor: '#BCCCDC' }}>
                {['ID', 'Empleado', 'Área', 'Puesto', 'Salario', 'Acciones'].map(col => (
                  <th key={col} style={s.th}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {salarios.length === 0 ? (
                <tr><td colSpan="6" style={{ ...s.td, textAlign: 'center', color: '#9AA6B2' }}>No hay salarios.</td></tr>
              ) : salarios.map((sal, i) => (
                <tr key={sal.ID_Salario} style={{ backgroundColor: i % 2 === 0 ? '#F8FAFC' : '#EFF3F8' }}>
                  <td style={s.td}>{sal.ID_Salario}</td>
                  <td style={s.td}>{getNombreEmpleado(sal.ID_Empleados)}</td>
                  <td style={s.td}>{sal.Area}</td>
                  <td style={s.td}>{sal.Puesto}</td>
                  <td style={s.td}>${Number(sal.Salario).toFixed(2)}</td>
                  <td style={s.td}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => handleEdit(sal)} style={s.btnEdit}>Editar</button>
                      <button onClick={() => { if (window.confirm('¿Eliminar?')) eliminarMutation.mutate(sal.ID_Salario) }} style={s.btnDelete}>Eliminar</button>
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