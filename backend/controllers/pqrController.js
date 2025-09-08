// Importamos el modelo PQR
const PQR = require('../models/PQR');

// ===========================
// Crear un nuevo PQR
// ===========================
exports.crearPQR = async (req, res) => {
  try {
    const { id_solicitud, id_usuario, id_profesional, tipo, descripcion, ubicacion } = req.body;

    // Validamos que todos los campos requeridos estén presentes
    if (!id_solicitud || !id_usuario || !id_profesional || !tipo || !descripcion || !ubicacion) {
      return res.status(400).json({ 
        mensaje: 'Faltan campos requeridos',
        camposRequeridos: ['id_solicitud', 'id_usuario', 'id_profesional', 'tipo', 'descripcion', 'ubicacion']
      });
    }

    // Creamos el objeto para el nuevo PQR
    const nuevoPQR = {
      id_solicitud: parseInt(id_solicitud),
      id_usuario: parseInt(id_usuario),
      id_profesional: parseInt(id_profesional),
      tipo,
      descripcion,
      ubicacion: JSON.parse(ubicacion)
    };

    // Guardamos en la base de datos
    const pqrCreado = await PQR.create(nuevoPQR);

    // Enviamos el PQR creado como respuesta
    res.status(201).json(pqrCreado);
  } catch (error) {
    console.error('Error al crear el PQR:', error);
    res.status(500).json({ mensaje: 'Error al crear PQR', error: error.message });
  }
};

// ===========================
// Obtener todos los PQRs
// ===========================
exports.obtenerPQRs = async (req, res) => {
  try {
    // Obtenemos todos los PQRs ordenados por fecha de creación (más recientes primero)
    const pqrs = await PQR.find().sort({ fechaCreacion: -1 }).exec();
    res.status(200).json(pqrs);
  } catch (error) {
    console.error('Error al obtener PQRs:', error);
    res.status(500).json({ mensaje: 'Error al obtener los PQRs', error: error.message });
  }
};

// ===========================
// Obtener PQR por ID
// ===========================
exports.obtenerPQRPorId = async (req, res) => {
  try {
    const { id } = req.params;
    const pqr = await PQR.findById(id).exec();

    if (!pqr) {
      return res.status(404).json({ mensaje: 'PQR no encontrado' });
    }

    res.status(200).json(pqr);
  } catch (error) {
    console.error('Error al obtener PQR:', error);
    res.status(500).json({ mensaje: 'Error al obtener el PQR', error: error.message });
  }
};

// ===========================
// Obtener PQRs por usuario
// ===========================
exports.obtenerPQRsPorUsuario = async (req, res) => {
  try {
    const { id_usuario } = req.params;
    const pqrs = await PQR.find({ id_usuario: parseInt(id_usuario) })
                          .sort({ fechaCreacion: -1 })
                          .exec();

    res.status(200).json(pqrs);
  } catch (error) {
    console.error('Error al obtener PQRs del usuario:', error);
    res.status(500).json({ mensaje: 'Error al obtener los PQRs del usuario', error: error.message });
  }
};

// ===========================
// Obtener PQRs por tipo
// ===========================
exports.obtenerPQRsPorTipo = async (req, res) => {
  try {
    const { tipo } = req.params;
    
    // Validar que el tipo sea válido
    const tiposValidos = ['peticion', 'queja', 'reclamo', 'sugerencia'];
    if (!tiposValidos.includes(tipo)) {
      return res.status(400).json({ 
        mensaje: 'Tipo de PQR inválido',
        tiposValidos 
      });
    }

    const pqrs = await PQR.find({ tipo })
                          .sort({ fechaCreacion: -1 })
                          .exec();

    res.status(200).json(pqrs);
  } catch (error) {
    console.error('Error al obtener PQRs por tipo:', error);
    res.status(500).json({ mensaje: 'Error al obtener los PQRs por tipo', error: error.message });
  }
};

// ===========================
// Actualizar estado de PQR
// ===========================
exports.actualizarEstadoPQR = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    // Validar que el estado sea válido
    const estadosValidos = ['pendiente', 'en_proceso', 'resuelto'];
    if (!estadosValidos.includes(estado)) {
      return res.status(400).json({ 
        mensaje: 'Estado inválido',
        estadosValidos 
      });
    }

    // Actualizar el estado
    const pqrActualizado = await PQR.findByIdAndUpdate(
      id,
      { estado },
      { new: true }
    );

    if (!pqrActualizado) {
      return res.status(404).json({ mensaje: 'PQR no encontrado' });
    }

    res.status(200).json(pqrActualizado);
  } catch (error) {
    console.error('Error al actualizar estado del PQR:', error);
    res.status(500).json({ mensaje: 'Error al actualizar el estado del PQR', error: error.message });
  }
};

// ===========================
// Eliminar PQR por ID
// ===========================
exports.eliminarPQR = async (req, res) => {
  try {
    const { id } = req.params;
    const pqrEliminado = await PQR.findByIdAndDelete(id);

    if (!pqrEliminado) {
      return res.status(404).json({ mensaje: 'PQR no encontrado' });
    }

    res.status(200).json({ mensaje: 'PQR eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar PQR:', error);
    res.status(500).json({ mensaje: 'Error al eliminar el PQR', error: error.message });
  }
};

// ===========================
// Obtener estadísticas de PQRs
// ===========================
exports.obtenerEstadisticasPQR = async (req, res) => {
  try {
    const estadisticas = await PQR.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          pendientes: { $sum: { $cond: [{ $eq: ["$estado", "pendiente"] }, 1, 0] } },
          en_proceso: { $sum: { $cond: [{ $eq: ["$estado", "en_proceso"] }, 1, 0] } },
          resueltos: { $sum: { $cond: [{ $eq: ["$estado", "resuelto"] }, 1, 0] } },
          peticiones: { $sum: { $cond: [{ $eq: ["$tipo", "peticion"] }, 1, 0] } },
          quejas: { $sum: { $cond: [{ $eq: ["$tipo", "queja"] }, 1, 0] } },
          reclamos: { $sum: { $cond: [{ $eq: ["$tipo", "reclamo"] }, 1, 0] } },
          sugerencias: { $sum: { $cond: [{ $eq: ["$tipo", "sugerencia"] }, 1, 0] } }
        }
      }
    ]);

    const stats = estadisticas.length > 0 ? estadisticas[0] : {
      total: 0,
      pendientes: 0,
      en_proceso: 0,
      resueltos: 0,
      peticiones: 0,
      quejas: 0,
      reclamos: 0,
      sugerencias: 0
    };

    delete stats._id; // Remover el campo _id que no necesitamos

    res.status(200).json(stats);
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ mensaje: 'Error al obtener estadísticas', error: error.message });
  }
};

