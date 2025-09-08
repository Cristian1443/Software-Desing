import { useState } from 'react';
import './PQRForm.css';
import Mapa from '../Mapa'; // Importar el componente de mapa
import axios from '../../api/api';

const PQRForm = () => {
  const [formData, setFormData] = useState({
    id_solicitud: '',
    id_usuario: '1', // Usuario por defecto, en producción vendría del contexto de autenticación
    id_profesional: '',
    tipo: 'peticion',
    descripcion: '',
    estado: 'pendiente'
  });

  // Estados para el mapa y ubicación
  const [coordenadas, setCoordenadas] = useState(null);
  const [latitudManual, setLatitudManual] = useState('');
  const [longitudManual, setLongitudManual] = useState('');

  // Función para manejar selección en el mapa
  const manejarSeleccionEnMapa = ({ lng, lat }) => {
    setCoordenadas({ lng, lat });
    setLatitudManual(lat);
    setLongitudManual(lng);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.descripcion.trim() || !formData.id_solicitud.trim() || !formData.id_profesional.trim()) {
      alert('Por favor completa todos los campos obligatorios');
      return;
    }

    // Validar ubicación
    const coords = {
      type: 'Point',
      coordinates: [
        parseFloat(longitudManual),
        parseFloat(latitudManual)
      ]
    };

    if (!coords.coordinates[0] || !coords.coordinates[1]) {
      alert('Por favor selecciona una ubicación en el mapa o ingresa coordenadas.');
      return;
    }

    try {
      const pqrData = {
        id_solicitud: parseInt(formData.id_solicitud),
        id_usuario: parseInt(formData.id_usuario),
        id_profesional: parseInt(formData.id_profesional),
        tipo: formData.tipo,
        descripcion: formData.descripcion.trim(),
        ubicacion: JSON.stringify(coords)
      };

      const response = await axios.post('/pqrs', pqrData);

      // Reset form
      setFormData({
        id_solicitud: '',
        id_usuario: '1',
        id_profesional: '',
        tipo: 'peticion',
        descripcion: '',
        estado: 'pendiente'
      });
      
      // Reset coordenadas
      setCoordenadas(null);
      setLatitudManual('');
      setLongitudManual('');
      
      alert('PQR creado correctamente.');
      console.log(response.data);
    } catch (error) {
      console.error('Error al crear PQR:', error);
      alert('Ocurrió un error al crear el PQR.');
    }
  };

  return (
    <div className="pqr-container">
      <div className="header">
        <div className="menu-icon">
          <div className="menu-lines"></div>
          <div className="menu-lines"></div>
          <div className="menu-lines"></div>
        </div>
        <span className="header-title">Cuenta</span>
      </div>

      <div className="pqr-content">
        <h2 className="pqr-title">PQR'S</h2>
        <p className="pqr-subtitle">Peticiones, Quejas y Reclamos</p>
        
        <form onSubmit={handleSubmit} className="pqr-form">
          <div className="form-section">
            <div className="form-group">
              <label className="form-label">ID Solicitud</label>
              <input
                type="number"
                name="id_solicitud"
                value={formData.id_solicitud}
                onChange={handleChange}
                className="form-input"
                placeholder="Ingresa el ID de la solicitud relacionada"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">ID Profesional</label>
              <input
                type="number"
                name="id_profesional"
                value={formData.id_profesional}
                onChange={handleChange}
                className="form-input"
                placeholder="Ingresa el ID del profesional"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Tipo de PQR</label>
              <select
                name="tipo"
                value={formData.tipo}
                onChange={handleChange}
                className="form-input"
                required
              >
                <option value="peticion">📝 Petición</option>
                <option value="queja">😞 Queja</option>
                <option value="sugerencia">💡 Sugerencia</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Descripción</label>
              <textarea
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                className="form-textarea"
                placeholder="Describe detalladamente tu petición, queja o sugerencia..."
                rows="6"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Latitud</label>
              <input
                type="number"
                className="form-input"
                value={latitudManual}
                onChange={(e) => setLatitudManual(e.target.value)}
                step="any"
                placeholder="Selecciona en el mapa o ingresa manualmente"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Longitud</label>
              <input
                type="number"
                className="form-input"
                value={longitudManual}
                onChange={(e) => setLongitudManual(e.target.value)}
                step="any"
                placeholder="Selecciona en el mapa o ingresa manualmente"
              />
            </div>

            <div className="form-group">
              <label className="form-label">📍 Ubicación del PQR</label>
              <div className="mapa-container">
                <Mapa
                  coordenadas={coordenadas}
                  onCoordenadasChange={manejarSeleccionEnMapa}
                />
              </div>
              <p className="form-help">Haz clic en el mapa o busca una dirección para seleccionar la ubicación donde ocurrió el problema o donde se aplica tu sugerencia.</p>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="submit-btn">
              Enviar PQR
            </button>
          </div>
        </form>

        <div className="pqr-info">
          <h3>Información sobre PQR</h3>
          <div className="info-grid">
            <div className="info-item">
              <h4>📝 Peticiones</h4>
              <p>Solicita información, servicios o gestiones específicas</p>
            </div>
            <div className="info-item">
              <h4>😞 Quejas</h4>
              <p>Expresa tu insatisfacción por el servicio recibido</p>
            </div>
            <div className="info-item">
              <h4>💡 Sugerencias</h4>
              <p>Comparte ideas para mejorar nuestros servicios</p>
            </div>
          </div>
          
          <div className="response-time">
            <p><strong>⏰ Tiempo de respuesta:</strong> Máximo 15 días hábiles</p>
            <p><strong>📧 Notificación:</strong> Recibirás respuesta por correo electrónico</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PQRForm;
