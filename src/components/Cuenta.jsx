import { useState } from "react";
import { Alert, Button, Container, Form, Tab, Tabs } from "react-bootstrap";
import Registro from "./Registro";
import { api } from "../api";

export default function Cuenta({ sesion, onCambiarSesion }) {
  const [error, setError] = useState("");

  async function iniciarSesion(evento) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);

    try {
      const respuesta = await api("/auth/login", {
        method: "POST",
        body: { email: datos.get("correo"), password: datos.get("clave") },
      });
      setError("");
      onCambiarSesion(respuesta);
    } catch (fallo) {
      setError(
        fallo.status === 401
          ? "El correo o la contraseña son incorrectos."
          : "No se pudo conectar con el servidor."
      );
    }
  }

  return (
    <Container as="section" id="cuenta" className="py-5 border-top">
      <h2>Mi cuenta</h2>

      {sesion ? (
        <>
          <p>
            Sesión iniciada como <strong>{sesion.nombre}</strong> ({sesion.rol}).
          </p>
          <Button variant="outline-dark" onClick={() => onCambiarSesion(null)}>
            Cerrar sesión
          </Button>
        </>
      ) : (
        <Tabs id="opciones-cuenta" defaultActiveKey="entrar" className="mb-4">
          <Tab eventKey="entrar" title="Iniciar sesión">
            <Form className="col-md-6" onSubmit={iniciarSesion}>
              <Form.Group className="mb-3" controlId="acceso-correo">
                <Form.Label>Correo electrónico</Form.Label>
                <Form.Control name="correo" type="email" autoComplete="username" required />
              </Form.Group>

              <Form.Group className="mb-3" controlId="acceso-clave">
                <Form.Label>Contraseña</Form.Label>
                <Form.Control name="clave" type="password" autoComplete="current-password" required />
              </Form.Group>

              {error && <Alert variant="danger">{error}</Alert>}
              <Button type="submit" variant="dark">Iniciar sesión</Button>
            </Form>
          </Tab>

          <Tab eventKey="crear" title="Crear cuenta">
            <Registro onCambiarSesion={onCambiarSesion} />
          </Tab>
        </Tabs>
      )}
    </Container>
  );
}