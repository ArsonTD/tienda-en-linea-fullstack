const mongoose = require('mongoose');

const productoSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
    },
    descripcion: {
      type: String,
      required: [true, 'La descripción es obligatoria'],
      trim: true,
    },
    precio: {
      type: Number,
      required: [true, 'El precio es obligatorio'],
      validate: {
        validator: (v) => v > 0,
        message: 'El precio debe ser mayor que 0',
      },
    },
    categoria: {
      type: String,
      required: [true, 'La categoría es obligatoria'],
      lowercase: true,
      trim: true,
    },
    stock: {
      type: Number,
      required: [true, 'El stock es obligatorio'],
      min: [0, 'El stock no puede ser negativo'],
      validate: {
        validator: Number.isInteger,
        message: 'El stock debe ser un número entero',
      },
    },
    // Ruta relativa de la foto, por ejemplo "uploads/1718000000000.jpg".
    // El frontend la muestra con `${API_URL}/${producto.imagen}`.
    imagen: {
      type: String,
      required: [true, 'La imagen del producto es obligatoria'],
    },
  },
  { timestamps: true } // createdAt = fecha de creación
);

module.exports = mongoose.model('Producto', productoSchema);
