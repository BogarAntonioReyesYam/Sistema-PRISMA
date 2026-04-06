import { useState } from 'react'
import axios from 'axios'

const api = axios.create({ baseURL: 'http://localhost:4000/api' })

const s = {
  wrapper: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)' },
  box: { background: '#fff', borderRadius: '12px', padding: '40px', width: '100%', maxWidth: '400px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' },
  titulo: { fontSize: '1.8em', fontWeight: 'bold', color: '#556ce1', marginBottom: '8px', textAlign: 'center' },
  subtitulo: { fontSize: '0.9rem', color: '#9AA6B2', textAlign: 'center', marginBottom: '32px' },
  label: { fontSize: '0.8rem', fontWeight: '600', color: '#9AA6B2', display: 'block', marginBottom: '4px' },
  input: { padding: '10px 12px', border: '1px solid #BCCCDC', borderRadius: '6px', fontSize: '0.9rem', width: '100%', outline: 'none', boxSizing: 'border-box' },
  btnPrimary: { backgroundColor: '#556ce1', color: '#fff', border: 'none', borderRadius: '6px', padding: '12px', cursor: 'pointer', fontSize: '1rem', fontWeight: '600', width: '100%', marginTop: '8px' },
  error: { background: '#fee2e2', color: '#dc2626', padding: '10px', borderRadius: '6px', fontSize: '0.85rem', marginBottom: '16px', textAlign: 'center' },
}

export default function Login({ onLogin }) {
  const [tab, setTab] = useState('login')
  const [form, setForm] = useState({ nombre: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { data } = await api.post('/auth/login', { email: form.email, password: form.password })
      onLogin(data.token, data.nombre)
    } catch (err) {
      setError(err.response?.data?.message || 'Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await api.post('/auth/register', { nombre: form.nombre, email: form.email, password: form.password })
      setTab('login')
      setForm({ nombre: '', email: '', password: '' })
      setError('')
      alert('Usuario creado correctamente. Ya puedes iniciar sesión.')
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={s.wrapper}>
      <div style={s.box}>
        <h1 style={s.titulo}>PRISMA</h1>
        <p style={s.subtitulo}>Panel de administración</p>

        {/* Tabs */}
        <div style={{ display: 'flex', marginBottom: '24px', borderBottom: '2px solid #e2e8f0' }}>
          <button onClick={() => { setTab('login'); setError('') }} style={{ flex: 1, padding: '10px', border: 'none', background: 'none', cursor: 'pointer', fontWeight: tab === 'login' ? '700' : '400', color: tab === 'login' ? '#556ce1' : '#9AA6B2', borderBottom: tab === 'login' ? '2px solid #556ce1' : '2px solid transparent', marginBottom: '-2px' }}>
            Iniciar Sesión
          </button>
          <button onClick={() => { setTab('register'); setError('') }} style={{ flex: 1, padding: '10px', border: 'none', background: 'none', cursor: 'pointer', fontWeight: tab === 'register' ? '700' : '400', color: tab === 'register' ? '#556ce1' : '#9AA6B2', borderBottom: tab === 'register' ? '2px solid #556ce1' : '2px solid transparent', marginBottom: '-2px' }}>
            Registrarse
          </button>
        </div>

        {error && <div style={s.error}>{error}</div>}

        {tab === 'login' ? (
          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '16px' }}>
              <label style={s.label}>Correo electrónico</label>
              <input style={s.input} type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="correo@ejemplo.com" />
            </div>
            <div style={{ marginBottom: '24px' }}>
              <label style={s.label}>Contraseña</label>
              <input style={s.input} type="password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
            </div>
            <button type="submit" disabled={loading} style={s.btnPrimary}>
              {loading ? 'Ingresando...' : 'Iniciar Sesión'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <div style={{ marginBottom: '16px' }}>
              <label style={s.label}>Nombre</label>
              <input style={s.input} type="text" required value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} placeholder="Tu nombre" />
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={s.label}>Correo electrónico</label>
              <input style={s.input} type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="correo@ejemplo.com" />
            </div>
            <div style={{ marginBottom: '24px' }}>
              <label style={s.label}>Contraseña</label>
              <input style={s.input} type="password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
            </div>
            <button type="submit" disabled={loading} style={s.btnPrimary}>
              {loading ? 'Registrando...' : 'Crear cuenta'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}