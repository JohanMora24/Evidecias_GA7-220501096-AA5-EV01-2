// models/User.js
const mongoose = require('mongoose');

// Definimos el esquema del usuario: email (único) y contraseña
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true, // no permite duplicados
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
});

// Exportamos el modelo
module.exports = mongoose.model('User', userSchema);
