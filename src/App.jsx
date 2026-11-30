/* ============================================================
   App - Gourmet & Co.
   DSY1104 Desarrollo Fullstack II

   Los datos bajan a los hijos como props.
   Los hijos avisan hacia arriba ejecutando las funciones que les paso.
   ============================================================ */

import { useCallback, useState } from "react";
import { Container, Row, Col, Navbar, Nav, Button, Badge } from "react-bootstrap";

import ListaProductos from "./components/ListaProductos";
import Pedidos from "./components/Pedidos";
import PanelVendedor from "./components/PanelVendedor";
import { api } from "./api";
import Carrito from "./components/Carrito";
import Cuenta from "./components/Cuenta";
import GestionProductos from "./components/GestionProductos";
import useProductos from "./hooks/useProductos";
import useRenovarSesion from "./hooks/useRenovarSesion";

// Recupera la sesión si se recarga la página.
function leerSesion() {
  try {
    return JSON.parse(sessionStorage.getItem("sesion"));
  } catch {
    return null;
  }
}

function App() {

  /* --- ESTADO --- */

  // Lo que el usuario lleva agregado
  const [carrito, setCarrito] = useState([]);

  // Categoria seleccionada. "todas" muestra el catalogo completo
  const [categoria, setCategoria] = useState("todas");

   const [sesion, setSesion] = useState(leerSesion);
   const esAdmin = sesion?.rol === "ADMIN";
   const esVendedor = sesion?.rol === "VENDEDOR";

  // useCallback evita crear una función distinta en cada dibujo.
  const cambiarSesion = useCallback((nueva) => {
    if (nueva) sessionStorage.setItem("sesion", JSON.stringify(nueva));
    else sessionStorage.removeItem("sesion");
    setSesion(nueva);
  }, []);

  // Renueva el token antes de que venza y cierra la sesión cuando vence.
  useRenovarSesion(sesion, cambiarSesion);

  /* Los productos vienen del archivo de datos.
     Como no cambian mientras la app corre, no hace falta estado. */
const { productos, cargando, error, recargar } = useProductos();
const categorias = [... new Set(productos.map((p) => p.categoria))];

  /* --- FUNCIONES QUE MODIFICAN EL ESTADO --- */

  function agregarAlCarrito(producto) {
    // No se hace carrito.push(...) porque React no se enteraria
    // del cambio. Hay que entregarle un arreglo nuevo.
    setCarrito([...carrito, producto]);
  }

  function quitarDelCarrito(indice) {
    const copia = carrito.filter((item, i) => i !== indice);
    setCarrito(copia);
  }

  function vaciarCarrito() {
    setCarrito([]);
  }

    async function confirmarPedido() {
    if (!sesion) {
      throw Object.assign(new Error("Sin sesión"), { status: 401 });
    }
    // Agrupa el carrito: solo se envían IDs y cantidades.
    const cantidades = {};
    carrito.forEach((p) => {
      cantidades[p.id] = (cantidades[p.id] ?? 0) + 1;
    });
    const lineas = Object.entries(cantidades).map(([id, cantidad]) => ({
      productoId: Number(id),
      cantidad,
    }));
    await api("/pedidos", { method: "POST", token: sesion.token, body: { lineas } });
    vaciarCarrito();
  }
  /* --- QUE PRODUCTOS SE MUESTRAN --- */

 let productosVisibles = productos; // mostrar catalogo
 if(categoria === "Ofertas"){
  productosVisibles = productos.filter((p) => p.oferta === true); 
 } else if (categoria !== "todas"){
  productosVisibles = productos.filter((p) => p.categoria === categoria);
 }
   if (esVendedor) {
    return (
      <PanelVendedor
        sesion={sesion}
        productos={productos}
        cargando={cargando}
        error={error}
        onSalir={() => cambiarSesion(null)}
      />
    );
  }
  /* --- LO QUE SE DIBUJA --- */

  return (
    <>
      {/* Barra superior */}
      <Navbar expand="lg" className="barra" variant="dark" sticky="top">
        <Container>
          <Navbar.Brand href="#inicio" className="marca">
            Gourmet <span className="marca__amp">&amp;</span> Co.
          </Navbar.Brand>

          <Navbar.Toggle aria-controls="menu" />

          <Navbar.Collapse id="menu">
            <Nav className="ms-auto align-items-lg-center">
              <Nav.Link href="#catalogo" onClick= {() => setCategoria("todas")}>
              Catálogo
              </Nav.Link>
              <Nav.Link href="#catalogo" onClick={() => setCategoria("Ofertas")}>
                Ofertas
                </Nav.Link>
              <Nav.Link href="#nosotros">Nosotros</Nav.Link>
              <Nav.Link href="#cuenta">Mi cuenta</Nav.Link>
  {esAdmin && <Nav.Link href="#admin"> Órdenes</Nav.Link>}
              <Nav.Link href="#carrito">
                Mi pedido <Badge bg="light" text="dark">{carrito.length}</Badge>
              </Nav.Link>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* Bienvenida */}
      <header className="portada" id="inicio">
  <Container>
    <Row className="align-items-center g-4">
      {/* Texto de bienvenida */}
      <Col md={7}>
        <p className="portada__kicker">Selección artesanal chilena</p>
        <h1 className="portada__titulo">
          Delicias artesanales y café de especialidad
        </h1>
        <p className="portada__texto">
          Reunimos a pequeños productores de café en grano, chocolates
          artesanales, quesos madurados y vinos de autor.
        </p>
        <Button
        href="#catalogo"
        onClick={() => setCategoria("todas")}
        variant="dark"
        className="mt-4"
        >
          Ver catálogo
          </Button>
      </Col>
    </Row>
  </Container>
</header>

      <Container className="py-5" id="catalogo">
        <Row className="g-4">

          {/* Columna del catalogo */}
          <Col lg={8}>

            {/* Filtros por categoria */}
            <div className="filtros mb-4">
              <Button
                variant={categoria === "todas" ? "dark" : "outline-dark"}
                size="sm"
                className="me-2 mb-2"
                onClick={() => setCategoria("todas")}
              >
                Todas
              </Button>

              {categorias.map((c) => (
                <Button
                  key={c}
                  variant={categoria === c ? "dark" : "outline-dark"}
                  size="sm"
                  className="me-2 mb-2"
                  onClick={() => setCategoria(c)}
                >
                  {c}
                </Button>
              ))}
            </div>

           {cargando && <p role="status">Cargando catálogo…</p>}
            {error && <p role="alert">No se pudo cargar el catálogo.</p>}

            {!cargando && !error && (
        <ListaProductos
          productos={productosVisibles}
          titulo={categoria === "todas" ? "Todos los productos" : categoria}
          onAgregar={agregarAlCarrito}
  />
)}
          </Col>

          {/* Columna del carrito */}
          <Col lg={4} id="carrito">
            <div className="carrito-fijo">
              <Carrito
                items={carrito}
                onQuitar={quitarDelCarrito}
                onVaciar={vaciarCarrito}
                onConfirmar={confirmarPedido}
              />
            </div>
          </Col>

        </Row>
      </Container>
      <section id="nosotros" className="py-5 border-top">
  <Container>
    <Row className="g-4">
      <Col md={7}>
        <h2>Nosotros</h2>
        <p>
          Somos el equipo detrás de Gourmet &amp; Co., un proyecto
          académico inspirado en nuestra idea de una cafetería y
          pastelería artesanal.
        </p>
      </Col>

      <Col md={5}>
        <h3>Ubicación</h3>
        <p className="mb-1">Av. Italia 1542, Providencia, Santiago</p>
        <iframe
        title="Mapa de Avenida Italia 1542"
        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3329.0273958928697!2d-70.62671272451031!3d-33.44859277339064!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9662c57db4526261%3A0x14fae461415ac8cb!2sAv.%20Italia%201542%2C%207770207%20%C3%91u%C3%B1oa%2C%20Regi%C3%B3n%20Metropolitana!5e0!3m2!1ses-419!2scl!4v1795204315572!5m2!1ses-419!2scl"
        width= "100%"
        height= "240"
        className="d_block mt-3 rounded border-0"
        loading="lazy"
        />
        <Button
        variant="outline-dark"
        className="mt-3"
        href="https://www.google.com/maps/dir/?api=1&amp;destination=Av.+Italia+1542%2C+Providencia%2C+Santiago%2C+Chile"
        target="_blank"
        rel="noopener noreferrer"
        >
          Cómo llegar
          </Button>
      </Col>
    </Row>
  </Container>
</section>
<Cuenta sesion={sesion} onCambiarSesion={cambiarSesion} />
{esAdmin && <Pedidos token={sesion.token} />}
{esAdmin && (
  <GestionProductos token={sesion.token} productos={productos} onCambio={recargar} />
)}
      <footer className="pie">
        <Container>
          <p className="mb-1">
            Gourmet &amp; Co. — Av. Italia 1542, Providencia, Santiago
          </p>
          <p className="pie__legal mb-0">
            Proyecto académico DSY1104, Duoc UC. Venta de alcohol prohibida
            a menores de 18 años.
          </p>
        </Container>
      </footer>
    </>
  );
}

export default App;
