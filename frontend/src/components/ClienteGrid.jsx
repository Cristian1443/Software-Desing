import React, { useEffect, useState } from 'react';
import api from '../api/api';
import { Table, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const ClienteGrid = () => {
  const [clientes, setClientes] = useState([]);
  const navigate = useNavigate();

  const cargarClientes = () => {
    api.get('/clientes')
      .then(res => setClientes(res.data))
      .catch(err => toast.error('Error cargando clientes'));
  };

  useEffect(() => {
    cargarClientes();
  }, []);

  const eliminarCliente = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este cliente?')) return;
    try {
      await api.delete(`/clientes/${id}`);
      toast.success('Cliente eliminado');
      cargarClientes();
    } catch (err) {
      toast.error('Error al eliminar cliente');
    }
  };

  return (
    <div>
      <h4 className="mt-4">Clientes registrados</h4>
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>Razón Social</th>
            <th>Dirección</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {clientes.map(cliente => (
            <tr key={cliente._id}>
              <td>{cliente.razonSocial}</td>
              <td>{cliente.direccion}</td>
              <td>
                <Button
                  variant="info"
                  size="sm"
                  className="me-2"
                  onClick={() => navigate(`/ver-mapa?cliente=${cliente._id}`)}
                >
                  Ver en Mapa
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="me-2"
                  onClick={() => navigate(`/agregar-sede?cliente=${cliente._id}`)}
                >
                  Agregar Sede
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => eliminarCliente(cliente._id)}
                >
                  Eliminar
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
};

export default ClienteGrid;