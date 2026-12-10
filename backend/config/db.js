const mongoose = require('mongoose');

// Conecta con MongoDB usando la cadena de la variable de entorno MONGODB_URI.
const conectarDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB conectado: ${mongoose.connection.name}`);
  } catch (error) {
    console.error('No se pudo conectar con MongoDB:', error.message);
    process.exit(1);
  }
};

module.exports = conectarDB;
