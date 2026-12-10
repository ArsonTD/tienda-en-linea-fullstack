const mongoose = require('mongoose');

const usuarioSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'El email es obligatorio'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'El email no tiene un formato válido'],
    },
    // Se guarda encriptada con bcrypt.hash(password, 10). El largo mínimo de 6
    // se valida en el controlador sobre el texto plano, antes de encriptarla.
    password: {
      type: String,
      required: [true, 'La contraseña es obligatoria'],
      minlength: [6, 'La contraseña debe tener al menos 6 caracteres'],
      select: false, // nunca se incluye en las consultas, salvo con .select('+password')
    },
    rol: {
      type: String,
      enum: {
        values: ['cliente', 'admin'],
        message: 'El rol debe ser "cliente" o "admin"',
      },
      default: 'cliente',
    },
  },
  {
    timestamps: true, // createdAt = fecha de registro
    toJSON: {
      // Seguridad extra: la contraseña nunca sale en una respuesta JSON
      transform: (doc, ret) => {
        delete ret.password;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model('Usuario', usuarioSchema);
