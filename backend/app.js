require('dotenv').config({ quiet: true });
const path = require('path');
const express = require('express');
const cors = require('cors');

const conectarDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const productoRoutes = require('./routes/productoRoutes');
const pedidoRoutes = require('./routes/pedidoRoutes');
const { rutaNoEncontrada, manejadorErrores } = require('./middlewares/errores');

// Sin estas variables la API no puede funcionar: se avisa con un mensaje claro
const faltantes = ['MONGODB_URI', 'JWT_SECRET'].filter((nombre) => !process.env[nombre]);
if (faltantes.length) {
  console.error(`Faltan variables en el archivo .env: ${faltantes.join(', ')}`);
  console.error('Copia .env.example como .env y completa los valores.');
  process.exit(1);
}

const app = express();

// Middlewares globales
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); // fotos de los productos

// Rutas
app.get('/', (req, res) => {
  res.json({ mensaje: 'API de la Tienda en línea funcionando' });
});
app.use('/auth', authRoutes);
app.use('/productos', productoRoutes);
app.use('/pedidos', pedidoRoutes);

// Manejo de errores (siempre al final)
app.use(rutaNoEncontrada);
app.use(manejadorErrores);

const PORT = process.env.PORT || 3000;

const iniciar = async () => {
  await conectarDB();
  app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
  });
};

// Arranca solo con "node app.js" / "npm run dev"; si otro archivo lo importa (pruebas), no.
if (require.main === module) {
  iniciar();
}

module.exports = app;
