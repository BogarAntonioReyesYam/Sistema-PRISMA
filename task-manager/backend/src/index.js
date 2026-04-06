import express from 'express'
import cors from 'cors'
import { PrismaClient } from '@prisma/client'
import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

dotenv.config()

const app = express()
const prisma = new PrismaClient()

app.use(cors())
app.use(express.json())

function fix(obj) {
  return JSON.parse(JSON.stringify(obj, (_, v) =>
    typeof v === 'bigint' ? Number(v) : v
  ))
}

// EMPLEADOS
app.get('/api/empleados', async (req, res) => {
  const data = await prisma.empleados.findMany()
  res.json(fix(data))
})
app.post('/api/empleados', async (req, res) => {
  const { ID_Contacto_E, ID_Salario, P_Nombre, P_Apellido, Residencia, Sexo, Edad, Curp, RFC } = req.body
  const data = await prisma.empleados.create({
    data: { ID_Contacto_E: BigInt(ID_Contacto_E), ID_Salario: BigInt(ID_Salario), P_Nombre, P_Apellido, Residencia, Sexo, Edad: Edad ? parseInt(Edad) : null, Curp, RFC }
  })
  res.json(fix(data))
})
app.put('/api/empleados/:id', async (req, res) => {
  const { P_Nombre, P_Apellido, Residencia, Sexo, Edad, Curp, RFC } = req.body
  const data = await prisma.empleados.update({
    where: { ID_Empleados: BigInt(req.params.id) },
    data: { P_Nombre, P_Apellido, Residencia, Sexo, Edad: Edad ? parseInt(Edad) : null, Curp, RFC }
  })
  res.json(fix(data))
})
app.delete('/api/empleados/:id', async (req, res) => {
  await prisma.empleados.delete({ where: { ID_Empleados: BigInt(req.params.id) } })
  res.json({ ok: true })
})

// CLIENTES
app.get('/api/clientes', async (req, res) => {
  const data = await prisma.clientes.findMany()
  res.json(fix(data))
})
app.post('/api/clientes', async (req, res) => {
  const { ID_Contactos_C, P_Nombre, P_Apellido, Mail, Contacto_E, Edad, Servicio } = req.body
  const data = await prisma.clientes.create({
    data: { ID_Contactos_C: BigInt(ID_Contactos_C), P_Nombre, P_Apellido, Mail, Contacto_E: Contacto_E ? BigInt(Contacto_E) : null, Edad: Edad ? parseInt(Edad) : null, Servicio }
  })
  res.json(fix(data))
})
app.put('/api/clientes/:id', async (req, res) => {
  const { P_Nombre, P_Apellido, Mail, Contacto_E, Edad, Servicio } = req.body
  const data = await prisma.clientes.update({
    where: { ID_Clientes: BigInt(req.params.id) },
    data: { P_Nombre, P_Apellido, Mail, Contacto_E: Contacto_E ? BigInt(Contacto_E) : null, Edad: Edad ? parseInt(Edad) : null, Servicio }
  })
  res.json(fix(data))
})
app.delete('/api/clientes/:id', async (req, res) => {
  await prisma.clientes.delete({ where: { ID_Clientes: BigInt(req.params.id) } })
  res.json({ ok: true })
})

// COBROS
app.get('/api/cobros', async (req, res) => {
  const data = await prisma.cobro.findMany()
  res.json(fix(data))
})
app.post('/api/cobros', async (req, res) => {
  const { Nom_Cliente, Fecha_C, Cantidad } = req.body
  const data = await prisma.cobro.create({
    data: { Nom_Cliente, Fecha_C: new Date(Fecha_C), Cantidad: parseFloat(Cantidad) }
  })
  res.json(fix(data))
})
app.put('/api/cobros/:id', async (req, res) => {
  const { Nom_Cliente, Fecha_C, Cantidad } = req.body
  const data = await prisma.cobro.update({
    where: { ID_Folio: BigInt(req.params.id) },
    data: { Nom_Cliente, Fecha_C: new Date(Fecha_C), Cantidad: parseFloat(Cantidad) }
  })
  res.json(fix(data))
})
app.delete('/api/cobros/:id', async (req, res) => {
  await prisma.cobro.delete({ where: { ID_Folio: BigInt(req.params.id) } })
  res.json({ ok: true })
})

// FACTURAS
app.get('/api/facturas', async (req, res) => {
  const data = await prisma.facturas.findMany()
  res.json(fix(data))
})
app.post('/api/facturas', async (req, res) => {
  const { Fecha_Emision, Fecha_Entrega, Monto, Razon_Social, RFC, Giro_Fisc, Tipo_Tramite, Observaciones } = req.body
  const data = await prisma.facturas.create({
    data: { Fecha_Emision: new Date(Fecha_Emision), Fecha_Entrega: Fecha_Entrega ? new Date(Fecha_Entrega) : null, Monto: parseFloat(Monto), Razon_Social, RFC, Giro_Fisc, Tipo_Tramite, Observaciones }
  })
  res.json(fix(data))
})
app.put('/api/facturas/:id', async (req, res) => {
  const { Fecha_Emision, Fecha_Entrega, Monto, Razon_Social, RFC, Giro_Fisc, Tipo_Tramite, Observaciones } = req.body
  const data = await prisma.facturas.update({
    where: { ID_Folio: BigInt(req.params.id) },
    data: { Fecha_Emision: new Date(Fecha_Emision), Fecha_Entrega: Fecha_Entrega ? new Date(Fecha_Entrega) : null, Monto: parseFloat(Monto), Razon_Social, RFC, Giro_Fisc, Tipo_Tramite, Observaciones }
  })
  res.json(fix(data))
})
app.delete('/api/facturas/:id', async (req, res) => {
  await prisma.facturas.delete({ where: { ID_Folio: BigInt(req.params.id) } })
  res.json({ ok: true })
})

// CAMPAÑAS
app.get('/api/campanas', async (req, res) => {
  const data = await prisma.campa_as.findMany()
  res.json(fix(data))
})
app.post('/api/campanas', async (req, res) => {
  const { ID_Cliente, Fecha_Inicio, Fecha_Fin, Presupuesto_Inicial, Costo, Solicitudes } = req.body
  const data = await prisma.campa_as.create({
    data: { ID_Cliente: BigInt(ID_Cliente), Fecha_Inicio: new Date(Fecha_Inicio), Fecha_Fin: Fecha_Fin ? new Date(Fecha_Fin) : null, Presupuesto_Inicial: Presupuesto_Inicial ? parseFloat(Presupuesto_Inicial) : null, Costo: Costo ? parseFloat(Costo) : null, Solicitudes }
  })
  res.json(fix(data))
})
app.put('/api/campanas/:id', async (req, res) => {
  const { ID_Cliente, Fecha_Inicio, Fecha_Fin, Presupuesto_Inicial, Costo, Solicitudes } = req.body
  const data = await prisma.campa_as.update({
    where: { ID_Campa_a: BigInt(req.params.id) },
    data: { ID_Cliente: BigInt(ID_Cliente), Fecha_Inicio: new Date(Fecha_Inicio), Fecha_Fin: Fecha_Fin ? new Date(Fecha_Fin) : null, Presupuesto_Inicial: Presupuesto_Inicial ? parseFloat(Presupuesto_Inicial) : null, Costo: Costo ? parseFloat(Costo) : null, Solicitudes }
  })
  res.json(fix(data))
})
app.delete('/api/campanas/:id', async (req, res) => {
  await prisma.campa_as.delete({ where: { ID_Campa_a: BigInt(req.params.id) } })
  res.json({ ok: true })
})

// SALARIOS
app.get('/api/salarios', async (req, res) => {
  const data = await prisma.salarios.findMany()
  res.json(fix(data))
})
app.post('/api/salarios', async (req, res) => {
  const { ID_Empleados, Area, Puesto, Salario } = req.body
  const data = await prisma.salarios.create({
    data: { ID_Empleados: BigInt(ID_Empleados), Area, Puesto, Salario: parseFloat(Salario) }
  })
  res.json(fix(data))
})
app.put('/api/salarios/:id', async (req, res) => {
  const { ID_Empleados, Area, Puesto, Salario } = req.body
  const data = await prisma.salarios.update({
    where: { ID_Salario: BigInt(req.params.id) },
    data: { ID_Empleados: BigInt(ID_Empleados), Area, Puesto, Salario: parseFloat(Salario) }
  })
  res.json(fix(data))
})
app.delete('/api/salarios/:id', async (req, res) => {
  await prisma.salarios.delete({ where: { ID_Salario: BigInt(req.params.id) } })
  res.json({ ok: true })
})

// ENTREGABLES
app.get('/api/entregables', async (req, res) => {
  const data = await prisma.entregables.findMany()
  res.json(fix(data))
})
app.post('/api/entregables', async (req, res) => {
  const { ID_Campa_a, ID_Empleados, Fecha_L, Estado, Prioridad, Descripcion } = req.body
  const data = await prisma.entregables.create({
    data: { ID_Campa_a: BigInt(ID_Campa_a), ID_Empleados: BigInt(ID_Empleados), Fecha_L: Fecha_L ? new Date(Fecha_L) : null, Estado, Prioridad, Descripcion }
  })
  res.json(fix(data))
})
app.put('/api/entregables/:id', async (req, res) => {
  const { ID_Campa_a, ID_Empleados, Fecha_L, Estado, Prioridad, Descripcion } = req.body
  const data = await prisma.entregables.update({
    where: { ID_Entregable: BigInt(req.params.id) },
    data: { ID_Campa_a: BigInt(ID_Campa_a), ID_Empleados: BigInt(ID_Empleados), Fecha_L: Fecha_L ? new Date(Fecha_L) : null, Estado, Prioridad, Descripcion }
  })
  res.json(fix(data))
})
app.delete('/api/entregables/:id', async (req, res) => {
  await prisma.entregables.delete({ where: { ID_Entregable: BigInt(req.params.id) } })
  res.json({ ok: true })
})

// Login y Registro

const SECRET = process.env.JWT_SECRET || 'supersecret123'

app.post('/api/auth/register', async (req, res) => {
  const { nombre, email, password } = req.body
  try {
    const existe = await prisma.usuarios.findUnique({ where: { email } })
    if (existe) return res.status(400).json({ message: 'El email ya está registrado' })
    const hash = await bcrypt.hash(password, 10)
    const user = await prisma.usuarios.create({
      data: { nombre, email, password: hash }
    })
    res.json({ message: 'Usuario creado', id: user.id })
  } catch (error) {
    res.status(500).json({ message: 'Error al registrar' })
  }
})

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body
  try {
    const user = await prisma.usuarios.findUnique({ where: { email } })
    if (!user) return res.status(401).json({ message: 'Credenciales incorrectas' })
    const valido = await bcrypt.compare(password, user.password)
    if (!valido) return res.status(401).json({ message: 'Credenciales incorrectas' })
    const token = jwt.sign({ id: user.id, nombre: user.nombre, email: user.email }, SECRET, { expiresIn: '8h' })
    res.json({ token, nombre: user.nombre })
  } catch (error) {
    res.status(500).json({ message: 'Error al iniciar sesión' })
  }
})

app.listen(4000, () => console.log('Servidor en http://localhost:4000'))