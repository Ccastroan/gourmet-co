import { useEffect, useState } from 'react';

// Hook personalizado: comparte la lógica de carga del catálogo entre el sitio y el panel.
export default function useProductos() {
  const [catalogo, setCatalogo] = useState({
    productos: [],
    cargando: true,
    error: false,
  });
  // Cada vez que cambia, el catálogo se vuelve a pedir.
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controlador = new AbortController();

    async function cargarProductos() {
      try {
        // Vite reenvía /api al backend definido en server.proxy de vite.config.js.
        const respuesta = await fetch('/api/v1/productos', { signal: controlador.signal });
        if (!respuesta.ok) {
          throw new Error(`HTTP ${respuesta.status}`);
        }

        const productos = await respuesta.json();
        setCatalogo({ productos, cargando: false, error: false });
      } catch {
        if (!controlador.signal.aborted) {
          setCatalogo({ productos: [], cargando: false, error: true });
        }
      }
    }

    cargarProductos();
    // Cancela la petición si se desmonta la vista antes de recibir la respuesta.
    return () => controlador.abort();
  }, [version]);

  function recargar() {
    setVersion((actual) => actual + 1);
  }

  return { ...catalogo, recargar };
}