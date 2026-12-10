const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

// El token lleva { id, rol } y expira en 1 día
const generarToken = (usuario) =>
  jwt.sign({ id: usuario._id, rol: usuario.rol }, process.env.JWT_SECRET, { expiresIn: '1d' });

// Datos que el frontend puede ver: nunca el password
const datosPublicos = (usuario) => ({
  _id: usuario._id,
  nombre: usuario.nombre,
  email: usuario.email,
  rol: usuario.rol,
});

const esTexto = (valor) => typeof valor === 'string' && valor.trim() !== '';

// POST /auth/registro  (público) — siempre crea un usuario con rol "cliente"
const registro = async (req, res, next) => {
  try {
    const { nombre, email, password } = req.body || {};

    if (!esTexto(nombre) || !esTexto(email) || !esTexto(password)) {
      return res.status(400).json({ mensaje: 'Nombre, email y contraseña son obligatorios' });
    }
    if (password.length < 6) {
      return res.status(400).json({ mensaje: 'La contraseña debe tener al menos 6 caracteres' });
    }

    const existe = await Usuario.findOne({ email: email.trim().toLowerCase() });
    if (existe) {
      return res.status(409).json({ mensaje: 'El email ya está registrado' });
    }

    // El rol no se toma del body: nadie puede registrarse como admin
    const usuario = await Usuario.create({
      nombre,
      email,
      password: await bcrypt.hash(password, 10),
    });

    res.status(201).json({ token: generarToken(usuario), usuario: datosPublicos(usuario) });
  } catch (error) {
    next(error);
  }
};

// POST /auth/login  (público)
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!esTexto(email) || !esTexto(password)) {
      return res.status(400).json({ mensaje: 'Email y contraseña son obligatorios' });
    }

    // El password tiene select: false, por eso se pide explícitamente
    const usuario = await Usuario.findOne({ email: email.trim().toLowerCase() }).select('+password');
    const coincide = usuario && (await bcrypt.compare(password, usuario.password));

    // Mismo mensaje si falla el email o la contraseña (no revela cuál de los dos)
    if (!coincide) {
      return res.status(401).json({ mensaje: 'Email o contraseña incorrectos' });
    }

    res.json({ token: generarToken(usuario), usuario: datosPublicos(usuario) });
  } catch (error) {
    next(error);
  }
};

module.exports = { registro, login };
