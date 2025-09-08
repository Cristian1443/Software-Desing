import React from 'react';
import ClienteForm from '../components/ClienteForm';
import { Container } from 'react-bootstrap';

const CrearCliente = () => {
  return (
    <Container>
      <h2 className="mt-4 mb-3">Registro de Cliente</h2>
      <ClienteForm />
    </Container>
  );
};

export default CrearCliente;
