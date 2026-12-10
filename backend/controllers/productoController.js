const mongoose = require('mongoose');
const Producto = require('../models/Producto');
const { borrarImagen } = require('../middlewares/upload');

const CAMPOS_EDITABLES = ['nombre', 'descripcion', 'precio', 'categoria', 'stock'];

// Convierte el texto buscado en una expresión regular segura y sin importar acentos:
// "inalambrico" encuentra "Inalámbrico".
const patronBusqueda = (texto) =>
  texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // quita los acentos del texto buscado
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&') // escapa los caracteres especiales de regex
    .replace(/a/gi, '[aá]')
    .replace(/e/gi, '[eé]')
    .replace(/i/gi, '[ií]')
    .replace(/o/gi, '[oó]')
    .replace(/u/gi, '[uúü]')
    .replace(/n/gi, '[nñ]');

// GET /productos?buscar=mouse&categoria=accesorios  (público)
const listar = async (req, res, next) => {
  try {
    const { buscar, categoria } = req.query;
    const filtro = {};

    if (typeof buscar === 'string' && buscar.trim()) {
      filtro.nombre = { $regex: patronBusqueda(buscar.trim()), $options: 'i' };
    }
    if (typeof categoria === 'string' && categoria.trim()) {
      filtro.categoria = categoria.trim().toLowerCase();
    }

    const productos = await Producto.find(filtro).sort({ createdAt: -1, _id: -1 });
    res.json(productos);
  } catch (error) {
    next(error);
  }
};

// GET /productos/:id  (público)
const obtener = async (req, res, next) => {
  try {
    const { id } = req.params;
    const producto = mongoose.isObjectIdOrHexString(id) ? await Producto.findById(id) : null;

    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }
    res.json(producto);
  } catch (error) {
    next(error);
  }
};

// POST /productos  (admin) — multipart/form-data con la foto en el campo "imagen"
const crear = async (req, res, next) => {
  try {
    const { nombre, descripcion, precio, categoria, stock } = req.body || {};

    // Las validaciones (obligatorios, precio > 0, stock entero >= 0, imagen) están en el modelo
    const producto = await Producto.create({
      nombre,
      descripcion,
      precio,
      categoria,
      stock,
      imagen: req.file ? `uploads/${req.file.filename}` : undefined,
    });

    res.status(201).json(producto);
  } catch (error) {
    next(error); // el manejador de errores borra la foto subida si algo falló
  }
};

// PUT /productos/:id  (admin) — la foto es opcional; si viene, reemplaza a la anterior
const actualizar = async (req, res, next) => {
  try {
    const { id } = req.params;
    const producto = mongoose.isObjectIdOrHexString(id) ? await Producto.findById(id) : null;

    if (!producto) {
      if (req.file) borrarImagen(`uploads/${req.file.filename}`);
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }

    const datos = req.body || {};
    CAMPOS_EDITABLES.forEach((campo) => {
      if (datos[campo] !== undefined) producto[campo] = datos[campo];
    });

    let imagenAnterior = null;
    if (req.file) {
      imagenAnterior = producto.imagen;
      producto.imagen = `uploads/${req.file.filename}`;
    }

    await producto.save(); // save() vuelve a correr las validaciones del modelo

    // Solo cuando el cambio se guardó se borra la foto vieja
    if (imagenAnterior) borrarImagen(imagenAnterior);

    res.json(producto);
  } catch (error) {
    next(error);
  }
};

// DELETE /productos/:id  (admin)
const eliminar = async (req, res, next) => {
  try {
    const { id } = req.params;
    const producto = mongoose.isObjectIdOrHexString(id) ? await Producto.findByIdAndDelete(id) : null;

    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }

    borrarImagen(producto.imagen);
    res.json({ mensaje: `Producto "${producto.nombre}" eliminado correctamente` });
  } catch (error) {
    next(error);
  }
};

module.exports = { listar, obtener, crear, actualizar, eliminar };
