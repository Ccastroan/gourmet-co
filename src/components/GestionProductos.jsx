import { useState } from "react";
import { Alert, Button, Col, Container, Form, Row, Table } from "react-bootstrap";
import { api } from "../api";

const vacio = {
  id: "",
  nombre: "",
  categoria: "",
  precio: "",
  imagen: "",
  descripcion: "",
  disponible: true,
  oferta: false,
};

const campos = [
  { nombre: "id", etiqueta: "ID", tipo: "number", min: 1, step: 1 },
  { nombre: "nombre", etiqueta: "Nombre", tipo: "text" },
  { nombre: "categoria", etiqueta: "Categoría", tipo: "text" },
  { nombre: "precio", etiqueta: "Precio (CLP)", tipo: "number", min: 0, step: "0.01" },
  { nombre: "imagen", etiqueta: "Imagen (ruta o URL)", tipo: "text" },
];

const mensajes = {
  400: "Revisa los datos ingresados.",
  401: "Tu sesión venció. Cierra sesión y vuelve a entrar.",
  403: "Tu rol no tiene permiso para esta acción.",
  404: "Ese producto ya no existe.",
  409: "Ese ID de producto ya existe.",
};

export default function GestionProductos({ token, productos, onCambio }) {
  const [formulario, setFormulario] = useState(vacio);
  const [editando, setEditando] = useState(false);
  const [aviso, setAviso] = useState(null);

  function cambiar(evento) {
    const { name, value, type, checked } = evento.target;
    setFormulario({ ...formulario, [name]: type === "checkbox" ? checked : value });
  }

  function limpiar() {
    setFormulario(vacio);
    setEditando(false);
  }

  function editar(producto) {
    setFormulario({ ...vacio, ...producto, descripcion: producto.descripcion ?? "" });
    setEditando(true);
    setAviso(null);
  }

  function mostrarError(fallo) {
    setAviso({
      tipo: "danger",
      texto: mensajes[fallo.status] ?? "No se pudo conectar con el servidor.",
    });
  }

  async function guardar(evento) {
    evento.preventDefault();
    const producto = {
      ...formulario,
      id: Number(formulario.id),
      precio: Number(formulario.precio),
    };

    try {
      await api(editando ? `/productos/${producto.id}` : "/productos", {
        method: editando ? "PUT" : "POST",
        token,
        body: producto,
      });
      setAviso({ tipo: "success", texto: editando ? "Producto actualizado." : "Producto creado." });
      limpiar();
      onCambio();
    } catch (fallo) {
      mostrarError(fallo);
    }
  }

  async function eliminar(producto) {
    if (!window.confirm(`¿Eliminar "${producto.nombre}"?`)) return;

    try {
      await api(`/productos/${producto.id}`, { method: "DELETE", token });
      setAviso({ tipo: "success", texto: "Producto eliminado." });
      limpiar();
      onCambio();
    } catch (fallo) {
      mostrarError(fallo);
    }
  }

  return (
    <section id="gestion" className="py-5 border-top">
      <Container>
        <h2>Gestión de productos</h2>

        {aviso && <Alert variant={aviso.tipo}>{aviso.texto}</Alert>}

        <Form onSubmit={guardar} className="mb-4">
          <Row className="g-3">
            {campos.map((campo) => (
              <Col md={4} key={campo.nombre}>
                <Form.Group controlId={`producto-${campo.nombre}`}>
                  <Form.Label>{campo.etiqueta}</Form.Label>
                  <Form.Control
                    name={campo.nombre}
                    type={campo.tipo}
                    min={campo.min}
                    step={campo.step}
                    value={formulario[campo.nombre]}
                    onChange={cambiar}
                    disabled={campo.nombre === "id" && editando}
                    required
                  />
                </Form.Group>
              </Col>
            ))}

            <Col xs={12}>
              <Form.Group controlId="producto-descripcion">
                <Form.Label>Descripción</Form.Label>
                <Form.Control
                  as="textarea"
                  name="descripcion"
                  value={formulario.descripcion}
                  onChange={cambiar}
                />
              </Form.Group>
            </Col>

            <Col xs={12}>
              <Form.Check
                inline id="producto-disponible" name="disponible" label="Disponible"
                checked={formulario.disponible} onChange={cambiar}
              />
              <Form.Check
                inline id="producto-oferta" name="oferta" label="En oferta"
                checked={formulario.oferta} onChange={cambiar}
              />
            </Col>
          </Row>

          <Button type="submit" variant="dark" className="mt-3 me-2">
            {editando ? "Guardar cambios" : "Crear producto"}
          </Button>
          {editando && (
            <Button variant="outline-dark" className="mt-3" onClick={limpiar}>
              Cancelar
            </Button>
          )}
        </Form>

        <Table responsive hover>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Precio</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.nombre}</td>
                <td>${Number(p.precio).toLocaleString("es-CL")}</td>
                <td>
                  <Button size="sm" variant="outline-dark" className="me-2" onClick={() => editar(p)}>
                    Editar
                  </Button>
                  <Button size="sm" variant="outline-danger" onClick={() => eliminar(p)}>
                    Eliminar
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Container>
    </section>
  );
}