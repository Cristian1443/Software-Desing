import { useState, useEffect } from 'react';
import './PQRList.css';
import axios from '../../api/api';

const PQRList = () => {
  const [pqrs, setPqrs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Cargar PQRs desde la API
  useEffect(() => {
    const cargarPQRs = async () => {
      try {
        const response = await axios.get('/pqrs');
        setPqrs(response.data);
      } catch (error) {
        console.error('Error al cargar PQRs:', error);
        setPqrs([]);
      } finally {
        setLoading(false);
      }
    };

    cargarPQRs();
  }, []);

  const getTipoIcon = (tipo) => {
    switch (tipo) {
      case 'peticion': return '📝';
      case 'queja': return '😞';
      case 'reclamo': return '📢';
      case 'sugerencia': return '💡';
      default: return '📄';
    }
  };

  const getEstadoClass = (estado) => {
    switch (estado) {
      case 'pendiente': return 'estado-pendiente';
      case 'en_proceso': return 'estado-proceso';
      case 'resuelto': return 'estado-resuelto';
      default: return 'estado-pendiente';
    }
  };

  const getEstadoText = (estado) => {
    switch (estado) {
      case 'pendiente': return '⏳ Pendiente';
      case 'en_proceso': return '🔄 En Proceso';
      case 'resuelto': return '✅ Resuelto';
      default: return estado;
    }
  };

  if (loading) {
    return (
      <div className="pqr-list-container">
        <div className="loading">
          <h2>Cargando PQRs...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="pqr-list-container">
      <div className="pqr-list-header">
        <h2>📋 Lista de PQRs</h2>
        <p>Total: {pqrs.length} PQRs registrados</p>
      </div>

      {pqrs.length === 0 ? (
        <div className="empty-state">
          <h3>No hay PQRs registrados</h3>
          <p>Crea tu primer PQR usando el formulario.</p>
        </div>
      ) : (
        <div className="pqr-grid">
          {pqrs.map((pqr) => (
            <div key={pqr._id} className="pqr-card">
              <div className="pqr-card-header">
                <span className="pqr-tipo">
                  {getTipoIcon(pqr.tipo)} {pqr.tipo.toUpperCase()}
                </span>
                <span className={`pqr-estado ${getEstadoClass(pqr.estado)}`}>
                  {getEstadoText(pqr.estado)}
                </span>
              </div>
              
              <div className="pqr-card-body">
                <div className="pqr-ids">
                  <span><strong>ID Solicitud:</strong> {pqr.id_solicitud}</span>
                  <span><strong>ID Usuario:</strong> {pqr.id_usuario}</span>
                  <span><strong>ID Profesional:</strong> {pqr.id_profesional}</span>
                </div>
                
                <div className="pqr-descripcion">
                  <strong>Descripción:</strong>
                  <p>{pqr.descripcion}</p>
                </div>
                
                <div className="pqr-ubicacion">
                  <strong>📍 Ubicación:</strong>
                  <span>
                    Lat: {pqr.ubicacion?.coordinates?.[1]?.toFixed(4)}, 
                    Lng: {pqr.ubicacion?.coordinates?.[0]?.toFixed(4)}
                  </span>
                </div>
                
                <div className="pqr-fecha">
                  <strong>📅 Creado:</strong>
                  <span>{new Date(pqr.fechaCreacion).toLocaleDateString('es-ES')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PQRList;