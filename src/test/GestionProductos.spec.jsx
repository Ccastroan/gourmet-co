import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import GestionProductos from "../components/GestionProductos";

describe("Componente GestionProductos", () => {
  const productos = [
    {
      id: 1,
      nombre: "Café Huila",
      categoria: "Café",
      precio: 9990,
      imagen: "/img/cafe.jpg",
      disponible: true,
      oferta: false,
    },
  ];

  afterEach(cleanup);

  it("actualiza el formulario cuando el usuario escribe", () => {
    render(<GestionProductos productos={[]} />);
    const campo = screen.getByLabelText("Nombre");

    fireEvent.change(campo, { target: { value: "Producto demo" } });

    expect(campo.value).toBe("Producto demo");
  });

  it("carga el producto y cambia a modo edición al presionar Editar", () => {
    render(<GestionProductos productos={productos} />);

    fireEvent.click(screen.getByRole("button", { name: "Editar" }));

    expect(screen.getByLabelText("Nombre").value).toBe("Café Huila");
    expect(screen.getByRole("button", { name: "Guardar cambios" })).toBeTruthy();
  });
});