/* ============================================================
   COMPONENTE: Carrito
   Gourmet & Co. - DSY1104
   Muestra los productos agregados y el total a pagar.
   Props:
     - items      (array)    productos agregados
     - onQuitar   (function) se ejecuta al quitar un producto
     - onVaciar   (function) se ejecuta al vaciar el carrito

   Los productos con precio 0 (degustaciones) aparecen en la lista
   pero no suman al total.
   ============================================================ */
import { formatearPrecio } from "./Producto";
import { useState } from "react";
import { Card, Button, ListGroup, Badge, Modal, Alert } from "react-bootstrap";

/* Suma los precios de los items.
   Se exporta aparte para poder probarla sin dibujar nada. */
export function calcularTotal(items = []) {
  return items.reduce((suma, item) => suma + item.precio, 0);
}

/* Cuenta cuantos items son degustacion gratis */
export function contarGratis(items = []) {
  return items.filter((item) => item.precio === 0).length;
}

/* El total siempre se muestra como monto, incluso si da 0.
   No usamos formatearPrecio aqui porque esa funcion convierte
   el 0 en "Degustacion gratis", que no corresponde para un total. */
export function formatearTotal(monto) {
  const tieneDecimales = monto % 1 !== 0;

  return "$" + monto.toLocaleString("es-CL", {
    minimumFractionDigits: tieneDecimales ? 2 : 0,
    maximumFractionDigits: tieneDecimales ? 2 : 0
  });
}

function Carrito({ items = [], onQuitar, onVaciar, onConfirmar }) {
  const [resumenAbierto, setResumenAbierto] = useState(false);
  const [mensaje, setMensaje] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const total = calcularTotal(items);
  const gratis = contarGratis(items);

  async function confirmar() {
    setEnviando(true);
    try {
      await onConfirmar();
      setResumenAbierto(false);
      setMensaje({ tipo: "success", texto: "Pedido guardado correctamente." });
    } catch (fallo) {
      setMensaje({
        tipo: "danger",
        texto:
          fallo.status === 401
            ? "Inicia sesión en «Mi cuenta». Si ya habías entrado, vuelve a hacerlo."
            : "No se pudo guardar el pedido. Revisa que los productos estén disponibles.",
      });
    } finally {
      setEnviando(false);
    }
  }
  return (
    <Card className="carrito">
      <Card.Header as="h2" className="carrito__titulo">
        Mi pedido{" "}
        <Badge bg="secondary" className="carrito__contador">
          {items.length}
        </Badge>
      </Card.Header>
            {mensaje && (
        <Alert variant={mensaje.tipo} className="m-3">{mensaje.texto}</Alert>
      )}

      {items.length === 0 ? (
        <Card.Body>
          <p className="carrito__vacio">Tu carrito está vacío</p>
        </Card.Body>
      ) : (
        <>
          <ListGroup variant="flush">
            {items.map((item, indice) => (
              <ListGroup.Item
                key={indice}
                className="carrito__item d-flex justify-content-between align-items-center"
              >
                <span className="carrito__nombre">{item.nombre}</span>
                <span className="carrito__precio">
                  {formatearPrecio(item.precio)}
                </span>
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => onQuitar && onQuitar(indice)}
                  aria-label={"Quitar " + item.nombre}
                >
                  Quitar
                </Button>
              </ListGroup.Item>
            ))}
          </ListGroup>

          <Card.Body>
            {gratis > 0 && (
              <p className="carrito__aviso">
                Incluye {gratis} degustación(es) sin costo
              </p>
            )}

            <p className="carrito__total">
              Total: <strong>{formatearTotal(total)}</strong>
            </p>
<Button
  variant="primary"
  className="me-2"
  onClick={() => setResumenAbierto(true)}
>
  Continuar pedido
</Button>

<Button
  variant="outline-danger"
  size="sm"
  onClick={onVaciar}
>
  Vaciar carrito
</Button>
          </Card.Body>
        </>
      )}
      <Modal
  show={resumenAbierto && items.length > 0}
  onHide={() => setResumenAbierto(false)}
  aria-labelledby="titulo-resumen"
  centered
  scrollable
>
  <Modal.Header closeButton closeLabel="Cerrar resumen">
    <Modal.Title as="h2" id="titulo-resumen">
      Revisa tu pedido
    </Modal.Title>
  </Modal.Header>

  <Modal.Body>
    <ListGroup variant="flush">
      {items.map((item, indice) => (
        <ListGroup.Item
          key={indice}
          className="d-flex justify-content-between gap-3"
        >
          <span>{item.nombre}</span>
          <span>{formatearPrecio(item.precio)}</span>
        </ListGroup.Item>
      ))}
    </ListGroup>

    {/* Mostramos el mismo total que ya calculó el carrito. */}
    <p className="carrito__total mt-3 mb-0">
      Total del pedido: <strong>{formatearTotal(total)}</strong>
    </p>
  </Modal.Body>

  <Modal.Footer>
    {mensaje?.tipo === "danger" && (
      <Alert variant="danger" className="w-100">{mensaje.texto}</Alert>
    )}
    <Button variant="outline-dark" onClick={() => setResumenAbierto(false)}>
      Volver al carrito
    </Button>
    {onConfirmar && (
      <Button variant="dark" onClick={confirmar} disabled={enviando}>
        {enviando ? "Guardando…" : "Confirmar pedido"}
      </Button>
    )}
  </Modal.Footer>
</Modal>
    </Card>
  );
}

export default Carrito;
