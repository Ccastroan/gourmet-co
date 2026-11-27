import { useState } from "react";
import { Button, Card, Container, Table } from "react-bootstrap";
import Pedidos from "./Pedidos";

const pesos = (monto) => "$" + Number(monto).toLocaleString("es-CL");

// Vista de solo consulta: productos y órdenes.
export default function PanelVendedor({ sesion, productos, cargando, error, onSalir }) {
  const [producto, setProducto] = useState(null);

  return (
    <>
      <Container className="py-4">
        <h1>Panel de vendedor</h1>
        <p>{sesion.nombre} ({sesion.rol})</p>
        <Button variant="outline-dark" onClick={onSalir}>Cerrar sesión</Button>

        <h2 className="mt-4">Productos</h2>
        {cargando && <p role="status">Cargando catálogo…</p>}
        {error && <p role="alert">No se pudo cargar el catálogo.</p>}

        {producto && (
          <Card body className="mb-3">
            <h3>{producto.nombre}</h3>
            <p>{producto.categoria} · {pesos(producto.precio)}</p>
            <p>{producto.descripcion}</p>
            <p>{producto.disponible ? "Disponible" : "No disponible"}</p>
            <Button size="sm" variant="dark" onClick={() => setProducto(null)}>Cerrar</Button>
          </Card>
        )}

        <Table responsive hover>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Precio</th>
              <th>Detalle</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.nombre}</td>
                <td>{pesos(p.precio)}</td>
                <td>
                  <Button size="sm" variant="outline-dark" onClick={() => setProducto(p)}>Ver</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Container>

      <Pedidos token={sesion.token} />
    </>
  );
}