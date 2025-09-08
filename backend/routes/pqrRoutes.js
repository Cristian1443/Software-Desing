    const express = require('express');
    const router = express.Router();
    const pqrController = require('../controllers/pqrController');

    // Crear PQR
    router.post('/', pqrController.crearPQR);

    // Obtener todos los PQRs
    router.get('/', pqrController.obtenerPQRs);

    // Obtener PQR por ID
    router.get('/:id', pqrController.obtenerPQRPorId);

    // Obtener PQRs por usuario
    router.get('/usuario/:id_usuario', pqrController.obtenerPQRsPorUsuario);

    // Obtener PQRs por tipo
    router.get('/tipo/:tipo', pqrController.obtenerPQRsPorTipo);

    // Obtener estadísticas
    router.get('/estadisticas/resumen', pqrController.obtenerEstadisticasPQR);

    // Actualizar estado de PQR
    router.put('/:id/estado', pqrController.actualizarEstadoPQR);

    // Eliminar PQR
    router.delete('/:id', pqrController.eliminarPQR);

    module.exports = router;

