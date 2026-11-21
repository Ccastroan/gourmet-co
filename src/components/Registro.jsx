import { useState } from "react";
import { Alert, Button, Container, Form } from "react-bootstrap";


export default function Registro(){
    const [validado, setValidado]= useState(false);

    function enviarFormulario(evento){
        evento.preventDefault();
        setValidado(true);
    }
    return (
    <section id="registro" className="py-5 border-top">
      <Container>
        <h2>Registro</h2>
        <Form
          className="col-md-6"
          onSubmit={enviarFormulario}
          onChange={() => setValidado(false)}
        >
          <Form.Group className="mb-3" controlId="registro-nombre">
            <Form.Label>Nombre</Form.Label>
            <Form.Control name="nombre" required />
          </Form.Group>

          <Form.Group className="mb-3" controlId="registro-correo">
            <Form.Label>Correo electrónico</Form.Label>
            <Form.Control name="correo" type="email" required />
          </Form.Group>

          <Button type="submit" variant="dark">
            Registrarme
          </Button>

          {validado && (
            <Alert variant="success" className="mt-3">
              Formulario validado para la demostración.
            </Alert>
          )}
        </Form>
      </Container>
    </section>
  );
}