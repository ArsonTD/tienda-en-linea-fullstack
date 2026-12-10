const mongoose = require('mongoose');

const ESTADOS = ['pendiente', 'enviado', 'entregado'];

// Cada item guarda una copia (snapshot) del nombre y el precio del producto
// en el momento de la compra: si el precio cambia después, el pedido no se altera.
const itemSchema = new mongoose.Schema(
  {
    producto: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Producto',
      required: [true, 'Cada item debe indicar el producto'],
    },
    nombre: {
      type: String,
      required: true,
    },
    precio: {
      type: Number,
      required: true,
      min: 0,
    },
    cantidad: {
      type: Number,
      required: [true, 'Cada item debe indicar la cantidad'],
      min: [1, 'La cantidad mínima es 1'],
      validate: {
        validator: Number.isInteger,
        message: 'La cantidad debe ser un número entero',
      },
    },
  },
  { _id: false }
);

const pedidoSchema = new mongoose.Schema(
  {
    usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: [true, 'El pedido debe pertenecer a un usuario'],
    },
    items: {
      type: [itemSchema],
      validate: {
        validator: (items) => items.length > 0,
        message: 'El pedido debe tener al menos un producto',
      },
    },
    // Calculado en el backend con los precios de la base de datos
    total: {
      type: Number,
      required: true,
      min: 0,
    },
    estado: {
      type: String,
      enum: {
        values: ESTADOS,
        message: 'El estado debe ser "pendiente", "enviado" o "entregado"',
      },
      default: 'pendiente',
    },
  },
  { timestamps: true } // createdAt = fecha del pedido
);

const Pedido = mongoose.model('Pedido', pedidoSchema);
Pedido.ESTADOS = ESTADOS;

module.exports = Pedido;
