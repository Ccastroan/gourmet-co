import { useEffect, useState } from "react";
import { Alert, Button, Card, Container, Table } from "react-bootstrap";
import { api } from "../api";

const pesos = (monto) => "$" + Number(monto).toLocaleString("es-CL");

export default function Pedidos({ token }) {
  const [pedidos, setPedidos] = useState([]);
  const [detalle, setDetalle] = useState(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    api("/pedidos", { token })
      .then((datos) => {
        setPedidos(datos);
        setError("");
      })
      .catch(() => setError("No se pudieron cargar las órdenes. Vuelve a iniciar sesión."));
  }, [token, version]);

  async function verDetalle(id) {
    try {
      setDetalle(await api(`/pedidos/${id}`, { token }));
    } catch {
      setError("No se pudo cargar el detalle.");
    }
  }

  return (
    <section id="admin" className="py-5 border-top">
      <Container>
        <h2>Órdenes</h2>
        <Button variant="outline-dark" size="sm" className="mb-3" onClick={() => setVersion(version + 1)}>
          Actualizar lista
        </Button>
        {error && <Alert variant="danger">{error}</Alert>}
        {!error && pedidos.length === 0 && <p>Todavía no hay órdenes.</p>}

        <Table responsive hover>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Cliente</th>
              <th>Total</th>
              <th>Detalle</th>
            </tr>
          </thead>
          <tbody>
            {pedidos.map((p) => (
              <tr key={p.id}>
                <td>{new Date(p.fecha).toLocaleString("es-CL")}</td>
                <td>{p.clienteEmail}</td>
                <td>{pesos(p.total)}</td>
                <td>
                  <Button size="sm" variant="outline-dark" onClick={() => verDetalle(p.id)}>
                    Ver
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>

        {detalle && (
          <Card body>
            <h3>Detalle de la orden</h3>
            <p>{detalle.clienteEmail} · {new Date(detalle.fecha).toLocaleString("es-CL")}</p>
            <ul>
              {detalle.lineas.map((l) => (
                <li key={l.productoId}>
                  {l.cantidad} × {l.nombre} ({pesos(l.precioUnitario)} c/u)
                </li>
              ))}
            </ul>
            <p><strong>Total: {pesos(detalle.total)}</strong></p>
            <Button size="sm" variant="dark" onClick={() => setDetalle(null)}>Cerrar</Button>
          </Card>
        )}
      </Container>
    </section>
  );
}