export const clientesDemo = [
  { id: 1, nombre: "Camila Soto", correo: "camila@example.com" },
  { id: 2, nombre: "Diego Rojas", correo: "diego@example.com" },
];

export const ventasDemo = [
  // clienteId: 1 relaciona esta venta con Camila.
  { id: 101, clienteId: 1, total: 9990, estado: "Pagada" },

  // clienteId: 2 relaciona esta venta con Diego.
  { id: 102, clienteId: 2, total: 12500, estado: "Pendiente" },
];