import { useState } from "react";
import { Alert, Button, Form } from "react-bootstrap";
import { api } from "../api";

export default function Registro({ onCambiarSesion }) {
  const [error, setError] = useState("");

  async function enviarFormulario(evento) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);

    try {
      const respuesta = await api("/auth/registro", {
        method: "POST",
        body: {
          nombre: datos.get("nombre"),
          email: datos.get("correo"),
          password: datos.get("clave"),
        },
      });
      setError("");
      onCambiarSesion(respuesta);
    } catch (fallo) {
      if (fallo.status === 409) setError("Ese correo ya está registrado.");
      else if (fallo.status === 400) setError("Revisa los datos ingresados.");
      else setError("No se pudo conectar con el servidor.");
    }
  }

  return (
    <Form className="col-md-6" onSubmit={enviarFormulario}>
      <Form.Group className="mb-3" controlId="registro-nombre">
        <Form.Label>Nombre</Form.Label>
        <Form.Control name="nombre" required />
      </Form.Group>

      <Form.Group className="mb-3" controlId="registro-correo">
        <Form.Label>Correo electrónico</Form.Label>
        <Form.Control name="correo" type="email" required />
      </Form.Group>

      <Form.Group className="mb-3" controlId="registro-clave">
        <Form.Label>Contraseña (mínimo 6 caracteres)</Form.Label>
        <Form.Control name="clave" type="password" minLength={6} autoComplete="new-password" required />
      </Form.Group>

      {error && <Alert variant="danger">{error}</Alert>}
      <Button type="submit" variant="dark">Registrarme</Button>
    </Form>
  );
}