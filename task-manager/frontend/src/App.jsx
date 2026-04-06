import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Login from './components/Login'
import Clientes from './components/Clientes'
import Empleados from './components/Empleados'
import Cobros from './components/Cobros'
import Facturas from './components/Facturas'
import Campanas from './components/Campanas'
import Salarios from './components/Salarios'
import Entregables from './components/Entregables'
import './index.css'

const queryClient = new QueryClient()

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token') || null)
  const [nombre, setNombre] = useState(() => localStorage.getItem('nombre') || '')
  const [modulo, setModulo] = useState('clientes')

  const handleLogin = (jwt, nombreUsuario) => {
    localStorage.setItem('token', jwt)
    localStorage.setItem('nombre', nombreUsuario)
    setToken(jwt)
    setNombre(nombreUsuario)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('nombre')
    setToken(null)
    setNombre('')
  }

  if (!token) return <Login onLogin={handleLogin} />

  const navBtn = (activo) => ({
    width: '100%', padding: '12px 20px', border: 'none', cursor: 'pointer',
    textAlign: 'left', fontSize: '14px', fontWeight: activo ? '600' : '400',
    background: activo ? 'rgba(255,255,255,0.15)' : 'transparent',
    color: '#fff', borderLeft: activo ? '3px solid #fff' : '3px solid transparent',
    transition: 'all 0.2s'
  })

  return (
    <QueryClientProvider client={queryClient}>
      <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Arial, sans-serif' }}>

        {/* Sidebar */}
        <div style={{ width: '230px', background: 'linear-gradient(180deg, #1e3a8a 0%, #1e40af 100%)', display: 'flex', flexDirection: 'column', boxShadow: '2px 0 8px rgba(0,0,0,0.15)' }}>
          <div style={{ padding: '24px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ color: '#f73d3d', fontWeight: '700', fontSize: '20px' }}>PRISMA</div>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', marginTop: '4px' }}>Bienvenido, {nombre}</div>
          </div>
          <div style={{ padding: '12px 0', flex: 1 }}>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px', padding: '8px 20px', letterSpacing: '1px' }}>MÓDULOS</div>
            <button style={navBtn(modulo === 'clientes')} onClick={() => setModulo('clientes')}> Clientes</button>
            <button style={navBtn(modulo === 'empleados')} onClick={() => setModulo('empleados')}> Empleados</button>
            <button style={navBtn(modulo === 'cobros')} onClick={() => setModulo('cobros')}> Cobros</button>
            <button style={navBtn(modulo === 'facturas')} onClick={() => setModulo('facturas')}> Facturas</button>
            <button style={navBtn(modulo === 'campanas')} onClick={() => setModulo('campanas')}> Campañas</button>
            <button style={navBtn(modulo === 'salarios')} onClick={() => setModulo('salarios')}> Salarios</button>
            <button style={navBtn(modulo === 'entregables')} onClick={() => setModulo('entregables')}> Entregables</button>
          </div>
          <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <button onClick={handleLogout} style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.1)', color: '#f80404', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '6px', cursor: 'pointer', fontSize: '14px' }}>
               Cerrar Sesión
            </button>
          </div>
        </div>

        {/* Contenido */}
        <div style={{ flex: 1, background: '#f1f5f9', overflowY: 'auto' }}>
          <div style={{ padding: '32px' }}>
            {modulo === 'clientes' && <Clientes />}
            {modulo === 'empleados' && <Empleados />}
            {modulo === 'cobros' && <Cobros />}
            {modulo === 'facturas' && <Facturas />}
            {modulo === 'campanas' && <Campanas />}
            {modulo === 'salarios' && <Salarios />}
            {modulo === 'entregables' && <Entregables />}
          </div>
        </div>

      </div>
    </QueryClientProvider>
  )
}