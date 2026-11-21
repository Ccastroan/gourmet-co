import { Container, Table } from "react-bootstrap";
import { clientesDemo, ventasDemo } from "../data/adminDemo";

// Muestra los montos en pesos chilenos.
const pesos = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
});

export default function Admin() {
  // Primero elegimos las ventas pagadas y luego sumamos sus montos.
  const totalCobrado = ventasDemo
    .filter((venta) => venta.estado === "Pagada")
    .reduce((suma, venta) => suma + venta.total, 0);

  return (
    <section id="admin" className="py-5 border-top">
      <Container>
        <h2>Panel administrativo</h2>
        <p>Datos de demostración · {clientesDemo.length} clientes</p>
        <p>
          Total cobrado: <strong>{pesos.format(totalCobrado)}</strong>
        </p>

        <Table responsive hover>
          <thead>
            <tr>
              <th>Venta</th>
              <th>Cliente</th>
              <th>Estado</th>
              <th>Monto</th>
            </tr>
          </thead>
          <tbody>
            {ventasDemo.map((venta) => {
              // Buscamos al cliente cuyo id coincide con el de la venta.
              const cliente = clientesDemo.find((c) => c.id === venta.clienteId);

              return (
                <tr key={venta.id}>
                  <td>{venta.id}</td>
                  <td>{cliente?.nombre ?? "Cliente sin identificar"}</td>
                  <td>{venta.estado}</td>
                  <td>{pesos.format(venta.total)}</td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Container>
    </section>
  );
}