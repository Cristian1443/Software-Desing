import React, { useState } from 'react';
import axios from '../api/api'; // Importa la instancia de Axios configurada
import Mapa from './Mapa'; // Componente de mapa reutilizable

const ClienteForm = () => {
  // Estados del formulario
  const [razonSocial, setRazonSocial] = useState('');
  const [direccion, setDireccion] = useState('');
  const [email, setEmail] = useState('');
  const [coordenadas, setCoordenadas] = useState(null); // Coordenadas seleccionadas en el mapa
  const [latitudManual, setLatitudManual] = useState('');
  const [longitudManual, setLongitudManual] = useState('');

  // Cuando el usuario selecciona en el mapa, también se actualizan los inputs de coordenadas
  const manejarSeleccionEnMapa = ({ lng, lat }) => {
    setCoordenadas({ lng, lat });
    setLatitudManual(lat);
    setLongitudManual(lng);
  };

  // Función para manejar el submit del formulario
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();
      formData.append('razonSocial', razonSocial);
      formData.append('direccion', direccion);
      formData.append('email', email);

      const coords = {
        type: 'Point',
        coordinates: [
          parseFloat(longitudManual),
          parseFloat(latitudManual)
        ]
      };

      if (!coords.coordinates[0] || !coords.coordinates[1]) {
        alert('Por favor seleccione una ubicación en el mapa o ingrese coordenadas.');
        return;
      }

      formData.append('ubicacion', JSON.stringify(coords));

      const response = await axios.post('/clientes', formData);
      alert('Cliente creado correctamente.');
      console.log(response.data);

      // Limpieza
      setRazonSocial('');
      setDireccion('');
      setEmail('');
      setCoordenadas(null);
      setLatitudManual('');
      setLongitudManual('');
    } catch (error) {
      console.error('Error al guardar cliente:', error);
      alert('Ocurrió un error al guardar el cliente.');
    }
  };

  return (
    <div className="container mt-4">
      <h2>Registro de Cliente</h2>
      <form onSubmit={handleSubmit} encType="multipart/form-data">
        <div className="mb-3">
          <label>Razón Social</label>
          <input
            type="text"
            className="form-control"
            value={razonSocial}
            onChange={(e) => setRazonSocial(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label>Dirección</label>
          <input
            type="text"
            className="form-control"
            value={direccion}
            onChange={(e) => setDireccion(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label>Correo electrónico</label>
          <input
            type="email"
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label>Latitud</label>
          <input
            type="number"
            className="form-control"
            value={latitudManual}
            onChange={(e) => setLatitudManual(e.target.value)}
            step="any"
          />
        </div>

        <div className="mb-3">
          <label>Longitud</label>
          <input
            type="number"
            className="form-control"
            value={longitudManual}
            onChange={(e) => setLongitudManual(e.target.value)}
            step="any"
          />
        </div>

        <div className="mb-3">
          <h5>Ubicación del cliente</h5>
          <Mapa
            coordenadas={coordenadas}
            onCoordenadasChange={manejarSeleccionEnMapa}
          />
        </div>

        <button type="submit" className="btn btn-primary">
          Guardar Cliente
        </button>
      </form>
    </div>
  );
};

export default ClienteForm;