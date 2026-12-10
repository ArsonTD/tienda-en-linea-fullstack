require('dotenv').config({ quiet: true });
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Producto = require('./models/Producto');
const Usuario = require('./models/Usuario');
const Pedido = require('./models/Pedido');

// Las fotos del seed están en uploads/seed/ (se incluyen en el repositorio y en el .zip)
const productos = [
  {
    nombre: 'Mouse inalámbrico',
    descripcion: 'Mouse óptico inalámbrico con 6 botones, 1600 DPI y receptor USB.',
    precio: 850,
    categoria: 'accesorios',
    stock: 20,
    imagen: 'uploads/seed/mouse.jpg',
  },
  {
    nombre: 'Teclado mecánico',
    descripcion: 'Teclado mecánico compacto con switches azules y retroiluminación LED.',
    precio: 3200,
    categoria: 'accesorios',
    stock: 15,
    imagen: 'uploads/seed/teclado.jpg',
  },
  {
    nombre: 'Webcam HD 1080p',
    descripcion: 'Cámara web Full HD con micrófono integrado, ideal para clases y videollamadas.',
    precio: 1900,
    categoria: 'accesorios',
    stock: 4,
    imagen: 'uploads/seed/webcam.jpg',
  },
  {
    nombre: 'Audífonos Bluetooth',
    descripcion: 'Audífonos inalámbricos over-ear con 30 horas de batería y cancelación de ruido.',
    precio: 2500,
    categoria: 'audio',
    stock: 12,
    imagen: 'uploads/seed/audifonos.jpg',
  },
  {
    nombre: 'Bocina portátil',
    descripcion: 'Bocina Bluetooth resistente al agua con sonido 360° y 12 horas de batería.',
    precio: 1800,
    categoria: 'audio',
    stock: 8,
    imagen: 'uploads/seed/bocina.jpg',
  },
  {
    nombre: 'Micrófono USB',
    descripcion: 'Micrófono de condensador USB con soporte de mesa, para streaming y podcasts.',
    precio: 2900,
    categoria: 'audio',
    stock: 5,
    imagen: 'uploads/seed/microfono.jpg',
  },
  {
    nombre: 'Memoria USB 64 GB',
    descripcion: 'Memoria USB 3.0 de 64 GB con velocidad de lectura de hasta 100 MB/s.',
    precio: 450,
    categoria: 'almacenamiento',
    stock: 40,
    imagen: 'uploads/seed/memoria-usb.jpg',
  },
  {
    nombre: 'Disco SSD 1 TB',
    descripcion: 'Unidad de estado sólido SATA de 1 TB, hasta 550 MB/s de lectura.',
    precio: 4200,
    categoria: 'almacenamiento',
    stock: 10,
    imagen: 'uploads/seed/ssd.jpg',
  },
];

const usuarios = [
  { nombre: 'Administrador', email: 'admin@tienda.com', password: 'admin123', rol: 'admin' },
  { nombre: 'Cliente Demo', email: 'cliente@tienda.com', password: 'cliente123', rol: 'cliente' },
];

// Borra las fotos subidas desde el panel (uploads/*.jpg, .png...): sus productos se eliminan
// al sembrar. Las fotos del seed (uploads/seed/) no se tocan.
const limpiarUploads = () => {
  const carpeta = path.join(__dirname, 'uploads');
  if (!fs.existsSync(carpeta)) return;
  fs.readdirSync(carpeta, { withFileTypes: true })
    .filter((archivo) => archivo.isFile() && archivo.name !== '.gitkeep')
    .forEach((archivo) => fs.unlinkSync(path.join(carpeta, archivo.name)));
};

const sembrar = async () => {
  if (!process.env.MONGODB_URI) {
    console.error('Falta MONGODB_URI en el archivo .env (copia .env.example como .env)');
    process.exitCode = 1;
    return;
  }

  try {
    const sinFoto = productos.filter((p) => !fs.existsSync(path.join(__dirname, p.imagen)));
    if (sinFoto.length) {
      throw new Error(`Faltan las fotos: ${sinFoto.map((p) => p.imagen).join(', ')}`);
    }

    await mongoose.connect(process.env.MONGODB_URI);

    // Borrar datos anteriores para que no se dupliquen al ejecutarlo varias veces
    await Pedido.deleteMany({});
    await Producto.deleteMany({});
    await Usuario.deleteMany({});
    limpiarUploads();

    await Producto.insertMany(productos);

    // Contraseñas encriptadas con bcryptjs, igual que en el registro normal
    for (const usuario of usuarios) {
      await Usuario.create({ ...usuario, password: await bcrypt.hash(usuario.password, 10) });
    }

    const categorias = [...new Set(productos.map((p) => p.categoria))];
    console.log('Datos de prueba creados');
    console.log(`- ${productos.length} productos en ${categorias.length} categorías (${categorias.join(', ')})`);
    usuarios.forEach((u) => console.log(`- ${u.rol}: ${u.email} / ${u.password}`));
  } catch (error) {
    console.error('Error al sembrar los datos:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

sembrar();
