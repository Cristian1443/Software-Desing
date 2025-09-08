import React from 'react';
import SedeForm from '../components/SedeForm';
import { Container } from 'react-bootstrap';

const AgregarSede = () => {
  return (
    <Container>
      <h2 className="mt-4 mb-3">Agregar Sede a un Cliente</h2>
      <SedeForm />
    </Container>
  );
};

export default AgregarSede;