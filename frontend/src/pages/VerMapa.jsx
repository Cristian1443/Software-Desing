import React, { useEffect, useState } from 'react';
import { Container, Form, Button } from 'react-bootstrap';
import api from '../api/api';
import Mapa from '../components/Mapa'; // Componente reutilizable para visualizar coordenadas
import toast from 'react-hot-toast';

const VerMapa = () => {
  // Lista de clientes disponibles para seleccionar
  const [clientes, setClientes] = useState([]);

  // ID del cliente actualmente seleccionado
  const [clienteId, setClienteId] = useState('');

  // Cliente completo cargado desde el backend
  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);

  // Lista de ubicaciones a mostrar en el mapa (cliente y sus sedes)
  const [ubicaciones, setUbicaciones] = useState([]);

  // Íconos personalizados para cada ubicación (🏢 cliente, 📍 sede)
  const [iconos, setIconos] = useState([]);

  // Nombres para mostrar como tooltip de cada marcador
  const [nombres, setNombres] = useState([]);

  // Posición y zoom del visor del mapa (centro inicial)
  const [viewport, setViewport] = useState({
    latitude: 4.65,
    longitude: -74.06,
    zoom: 11
  });

  // Al iniciar el componente, obtener la lista de clientes
  useEffect(() => {
    api.get('/clientes')
      .then(res => setClientes(res.data))
      .catch(err => toast.error('Error cargando clientes'));
  }, []);

  // Función que se ejecuta al presionar "Cargar en el Mapa"
  const cargarCliente = async () => {
    if (!clienteId) return toast.error('Selecciona un cliente');

    try {
      const res = await api.get(`/clientes/${clienteId}`);
      const cliente = res.data;
      setClienteSeleccionado(cliente);

      const ubicacionesTemp = [];
      const iconosTemp = [];
      const nombresTemp = [];

      // Agregar ubicación del cliente
      if (cliente.ubicacion?.coordinates) {
        ubicacionesTemp.push(cliente.ubicacion);        // Coordenadas GeoJSON
        iconosTemp.push('🏢');                           // Ícono azul para cliente
        nombresTemp.push(cliente.razonSocial);          // Nombre para tooltip

        // Recentrar el mapa en el cliente
        setViewport({
          latitude: cliente.ubicacion.coordinates[1],
          longitude: cliente.ubicacion.coordinates[0],
          zoom: 13
        });
      }

      // Agregar sedes del cliente
      if (Array.isArray(cliente.sedes)) {
        cliente.sedes.forEach(sede => {
          if (sede.ubicacion?.coordinates) {
            ubicacionesTemp.push(sede.ubicacion);        // Coordenadas GeoJSON
            iconosTemp.push('📍');                       // Ícono rojo para sede
            nombresTemp.push(sede.nombre);               // Nombre para tooltip
          }
        });
      }

      // Actualizar los estados del componente
      setUbicaciones(ubicacionesTemp);
      setIconos(iconosTemp);
      setNombres(nombresTemp);

    } catch (err) {
      toast.error('Error al cargar cliente');
    }
  };

  return (
    <Container>
      <h2 className="mt-4 mb-3">Ver Cliente y Sedes en el Mapa</h2>

      {/* Formulario para seleccionar un cliente */}
      <Form className="mb-3">
        <Form.Group className="mb-2">
          <Form.Label>Selecciona un cliente</Form.Label>
          <Form.Select
            value={clienteId}
            onChange={(e) => setClienteId(e.target.value)}
          >
            <option value="">-- Selecciona --</option>
            {clientes.map(c => (
              <option key={c._id} value={c._id}>
                {c.razonSocial}
              </option>
            ))}
          </Form.Select>
        </Form.Group>
        <Button onClick={cargarCliente}>Cargar en el Mapa</Button>
      </Form>

      {/* Visualización del mapa con todas las ubicaciones */}
      <Mapa
        ubicaciones={ubicaciones}
        iconos={iconos}
        nombres={nombres}           // 🆕 Tooltips personalizados
        viewport={viewport}
        setViewport={setViewport}
      />
    </Container>
  );
};

export default VerMapa;
