// Importamos mongoose para definir el esquema del PQR
const mongoose = require('mongoose');

// Definimos el esquema del PQR
const pqrSchema = new mongoose.Schema({

  // ID de solicitud (sin relación, solo número)
  id_solicitud: {
    type: Number,
    required: true
  },

  // ID de usuario (sin relación, solo número)
  id_usuario: {
    type: Number,
    required: true
  },

  // ID de profesional (sin relación, solo número)
  id_profesional: {
    type: Number,
    required: true
  },

  // Tipo de PQR
  tipo: {
    type: String,
    enum: ['peticion', 'queja', 'reclamo', 'sugerencia'],
    required: true
  },

  // Descripción del PQR
  descripcion: {
    type: String,
    required: true
  },

  // Estado del PQR
  estado: {
    type: String,
    enum: ['pendiente', 'en_proceso', 'resuelto'],
    default: 'pendiente'
  },

  // Ubicación geográfica donde ocurrió el problema/sugerencia (GeoJSON tipo "Point")
  ubicacion: {
    type: {
      type: String,
      enum: ['Point'], // Solo se acepta tipo "Point"
      required: true
    },
    coordinates: {
      type: [Number], // Formato: [longitud, latitud]
      required: true
    }
  },

  // Fecha de creación automática
  fechaCreacion: {
    type: Date,
    default: Date.now
  }

});

// Creamos un índice espacial para mejorar las consultas geográficas
pqrSchema.index({ ubicacion: '2dsphere' });

// Exportamos el modelo PQR para usarlo en controladores y rutas
module.exports = mongoose.model('PQR', pqrSchema);

