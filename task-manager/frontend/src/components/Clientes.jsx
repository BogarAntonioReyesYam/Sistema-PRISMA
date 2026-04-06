import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:4000/api' })

const FORM_INICIAL = {
  ID_Contactos_C: '', P_Nombre: '', P_Apellido: '',
  Mail: '', Contacto_E: '', Edad: '', Servicio: ''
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

export default function Clientes() {
  const queryClient = useQueryClient()
  const [form, setForm] = useState(FORM_INICIAL)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editId, setEditId] = useState(null)
  const [toast, setToast] = useState('')

  const mostrarToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  const { data: clientes = [], isLoading } = useQuery({
    queryKey: ['clientes'],
    queryFn: () => api.get('/clientes').then(r => r.data)
  })

  const agregarMutation = useMutation({
    mutationFn: (data) => api.post('/clientes', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clientes'] })
      setForm(FORM_INICIAL)
      mostrarToast('✓ Cliente agregado correctamente')
    },
    onError: () => mostrarToast('Error al agregar cliente')
  })

  const editarMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/clientes/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clientes'] })
      setIsModalOpen(false)
      setForm(FORM_INICIAL)
      setEditId(null)
      mostrarToast('✓ Cliente actualizado correctamente')
    },
    onError: () => mostrarToast('Error al actualizar cliente')
  })

  const eliminarMutation = useMutation({
    mutationFn: (id) => api.delete(`/clientes/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clientes'] })
      mostrarToast('✓ Cliente eliminado correctamente')
    },
    onError: () => mostrarToast('Error al eliminar cliente')
  })

  const abrirEditar = (c) => {
    setForm({
      ID_Contactos_C: c.ID_Contactos_C || '',
      P_Nombre: c.P_Nombre || '', P_Apellido: c.P_Apellido || '',
      Mail: c.Mail || '', Contacto_E: c.Contacto_E || '',
      Edad: c.Edad || '', Servicio: c.Servicio || ''
    })
    setEditId(c.ID_Clientes)
    setIsModalOpen(true)
  }

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={s.titulo}>Clientes</h1>
        <span style={{ color: '#9AA6B2', fontSize: '14px' }}>— {clientes.length} registros</span>
      </div>

      <div style={s.card}>
        <p style={{ fontWeight: 'bold', color: '#556ce1', marginBottom: '16px' }}>Nuevo cliente</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div><label style={s.label}>ID Contacto</label><input style={s.input} value={form.ID_Contactos_C} onChange={e => setForm({ ...form, ID_Contactos_C: e.target.value })} /></div>
          <div><label style={s.label}>Nombre</label><input style={s.input} value={form.P_Nombre} onChange={e => setForm({ ...form, P_Nombre: e.target.value })} /></div>
          <div><label style={s.label}>Apellido</label><input style={s.input} value={form.P_Apellido} onChange={e => setForm({ ...form, P_Apellido: e.target.value })} /></div>
          <div><label style={s.label}>Email</label><input style={s.input} type="email" value={form.Mail} onChange={e => setForm({ ...form, Mail: e.target.value })} /></div>
          <div><label style={s.label}>Contacto Emergencia</label><input style={s.input} value={form.Contacto_E} onChange={e => setForm({ ...form, Contacto_E: e.target.value })} /></div>
          <div><label style={s.label}>Edad</label><input style={s.input} type="number" value={form.Edad} onChange={e => setForm({ ...form, Edad: e.target.value })} /></div>
          <div>
            <label style={s.label}>Servicio</label>
            <select style={s.input} value={form.Servicio} onChange={e => setForm({ ...form, Servicio: e.target.value })}>
              <option value="">— Seleccionar —</option>
              <option value="Produccion de Video">Produccion de Video</option>
              <option value="Sesion de Fotografia">Sesion de Fotografia</option>
              <option value="Email Marketing">Email Marketing</option>
              <option value="Creación de un lema + Anuncios">Creación de un lema + Anuncios</option>
              <option value="Anuncios básicos">Anuncios básicos</option>
            </select>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => agregarMutation.mutate(form)} disabled={agregarMutation.isPending} style={s.btnPrimary}>
            {agregarMutation.isPending ? 'Guardando...' : '+ Agregar cliente'}
          </button>
          <button onClick={() => setForm(FORM_INICIAL)} style={s.btnSecondary}>Limpiar</button>
        </div>
      </div>

      <div style={s.card}>
        <h2 style={{ color: '#556ce1', fontSize: '1.5em', fontWeight: 'bold', marginBottom: '1rem' }}>Lista de clientes</h2>
        {isLoading ? <p style={{ color: '#9AA6B2' }}>Cargando...</p> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9em' }}>
            <thead>
              <tr style={{ backgroundColor: '#BCCCDC' }}>
                {['ID', 'Nombre', 'Apellido', 'Email', 'Contacto E.', 'Edad', 'Servicio', 'Acciones'].map(col => (
                  <th key={col} style={s.th}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {clientes.length === 0 ? (
                <tr><td colSpan="8" style={{ ...s.td, textAlign: 'center', color: '#9AA6B2' }}>No hay clientes registrados</td></tr>
              ) : clientes.map((c, i) => (
                <tr key={c.ID_Clientes} style={{ backgroundColor: i % 2 === 0 ? '#F8FAFC' : '#EFF3F8' }}>
                  <td style={s.td}>{c.ID_Clientes}</td>
                  <td style={s.td}>{c.P_Nombre}</td>
                  <td style={s.td}>{c.P_Apellido}</td>
                  <td style={s.td}>{c.Mail || '—'}</td>
                  <td style={s.td}>{c.Contacto_E || '—'}</td>
                  <td style={s.td}>{c.Edad || '—'}</td>
                  <td style={s.td}>{c.Servicio || '—'}</td>
                  <td style={s.td}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => abrirEditar(c)} style={s.btnEdit}>✎ Editar</button>
                      <button onClick={() => { if (window.confirm('¿Eliminar?')) eliminarMutation.mutate(c.ID_Clientes) }} style={s.btnDelete}>✕</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {isModalOpen && (
        <div onClick={(e) => e.target === e.currentTarget && setIsModalOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', borderRadius: '12px', padding: '28px', width: '600px', maxWidth: '90%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontWeight: '700', color: '#556ce1', fontSize: '18px' }}>Editar cliente</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: '#9AA6B2' }}>×</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
              <div><label style={s.label}>Nombre</label><input style={s.input} value={form.P_Nombre} onChange={e => setForm({ ...form, P_Nombre: e.target.value })} /></div>
              <div><label style={s.label}>Apellido</label><input style={s.input} value={form.P_Apellido} onChange={e => setForm({ ...form, P_Apellido: e.target.value })} /></div>
              <div><label style={s.label}>Email</label><input style={s.input} type="email" value={form.Mail} onChange={e => setForm({ ...form, Mail: e.target.value })} /></div>
              <div><label style={s.label}>Contacto Emergencia</label><input style={s.input} value={form.Contacto_E} onChange={e => setForm({ ...form, Contacto_E: e.target.value })} /></div>
              <div><label style={s.label}>Edad</label><input style={s.input} type="number" value={form.Edad} onChange={e => setForm({ ...form, Edad: e.target.value })} /></div>
              <div>
                <label style={s.label}>Servicio</label>
                <select style={s.input} value={form.Servicio} onChange={e => setForm({ ...form, Servicio: e.target.value })}>
                  <option value="">— Seleccionar —</option>
                    <option value="Produccion de Video">Produccion de Video</option>
                    <option value="Sesion de Fotografia">Sesion de Fotografia</option>
                    <option value="Email Marketing">Email Marketing</option>
                    <option value="Creación de un lema + Anuncios">Creación de un lema + Anuncios</option>
                    <option value="Anuncios básicos">Anuncios básicos</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => editarMutation.mutate({ id: editId, data: form })} disabled={editarMutation.isPending} style={s.btnPrimary}>
                {editarMutation.isPending ? 'Guardando...' : 'Guardar cambios'}
              </button>
              <button onClick={() => setIsModalOpen(false)} style={s.btnSecondary}>Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', background: '#556ce1', color: '#fff', padding: '12px 20px', borderRadius: '8px', fontSize: '14px', zIndex: 2000 }}>
          {toast}
        </div>
      )}
    </div>
  )
}