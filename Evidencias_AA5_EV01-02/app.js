// cargar variables de entorno
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('./models/User'); // modelo de usuario

const app = express();

// middleware para leer JSON en el body
app.use(express.json());

// ruta de prueba
app.get('/', (req, res) => {
  res.send('Servicio de autenticación funcionando');
});

// Ruta de registro
app.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;

    // validación básica
    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña son obligatorios' });
    }

    // verificar si el usuario ya existe
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: 'Usuario ya registrado' });
    }

    // hashear la contraseña
    const hashed = await bcrypt.hash(password, 10);

    // crear y guardar el usuario
    const user = new User({ email, password: hashed });
    await user.save();

    return res.status(201).json({ message: 'Registro exitoso' });
  } catch (err) {
    console.error('Error en /register:', err);
    return res.status(500).json({ error: 'Error del servidor' });
  }
});

// Ruta de login
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // validación básica
    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña son obligatorios' });
    }

    // buscar usuario
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Error en el usuario' });
    }

    // comparar contraseña
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Error en la contraseña ' });
    }

    // generar token JWT
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    return res.json({ message: 'Autenticación satisfactoria', token });
  } catch (err) {
    console.error('Error en /login:', err);
    return res.status(500).json({ error: 'Error del servidor' });
  }
});

// conectar a MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('Conectado a MongoDB');
})
.catch(err => {
  console.error('Error conectando a MongoDB:', err);
});

// arrancar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor escuchando en puerto ${PORT}`);
});
