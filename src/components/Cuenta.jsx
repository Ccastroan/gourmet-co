import { useState } from "react";
import { Alert, Button, Container, Form, Tab, Tabs } from "react-bootstrap";
import Registro from "./Registro";
import { clientesDemo } from "../data/adminDemo";

// Cuentas públicas de prueba para ensayar la presentación.
const cuentasDemo = [
  {
    nombre: "Administración Gourmet & Co.",
    correo: "admin@example.com",
    clave: "Admin123",
    rol: "admin",
  },
  {
    ...clientesDemo.find((cliente) => cliente.id === 1),
    clave: "ClienteD1",
    rol: "cliente",
  },
];

export default function Cuenta({ sesion, onCambiarSesion }) {
  const [error, setError] = useState("");

  function iniciarSesion(evento) {
    evento.preventDefault();

    // FormData recoge lo escrito en los campos del formulario.
    const datos = new FormData(evento.currentTarget);
    const correo = datos.get("correo").trim().toLowerCase();
    const clave = datos.get("clave");

    const cuenta = cuentasDemo.find(
      (c) => c.correo === correo && c.clave === clave
    );

    if (!cuenta) {
      setError("El correo o la contraseña son incorrectos.");
      return;
    }

    setError("");
    onCambiarSesion({ nombre: cuenta.nombre, rol: cuenta.rol });
  }

  return (
    <Container as="section" id="cuenta" className="py-5 border-top">
      <h2>Mi cuenta</h2>

      {sesion ? (
        <>
          <p>Sesión iniciada como <strong>{sesion.nombre}</strong>.</p>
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
            <Registro />
          </Tab>
        </Tabs>
      )}
    </Container>
  );
}