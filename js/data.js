const PRODUCTOS_INICIALES = [
  { id: 1001, nombre: "Arroz grano largo 1 kg", cantidad: 48, valor: 1490, estado: "Habilitado" },
  { id: 1002, nombre: "Leche entera 1 L", cantidad: 36, valor: 1190, estado: "Habilitado" },
  { id: 1003, nombre: "Aceite de maravilla 1 L", cantidad: 0, valor: 2690, estado: "Deshabilitado" },
  { id: 1004, nombre: "Fideos espirales 400 g", cantidad: 64, valor: 990, estado: "Habilitado" },
  { id: 1005, nombre: "Azúcar granulada 1 kg", cantidad: 25, valor: 1390, estado: "Habilitado" },
  { id: 1006, nombre: "Café instantáneo 170 g", cantidad: 12, valor: 4590, estado: "Deshabilitado" }
];

const PEDIDOS_INICIALES = [
  {
    id: 1046,
    cliente: {
      nombre: "Valentina Soto Díaz",
      run: "18.456.732-5",
      telefono: "+56985672391",
      correo: "valentina.soto@correo.cl",
      direccion: "Av. Central 1250, Talca"
    },
    items: [
      { productoId: 1001, nombre: "Arroz grano largo 1 kg", cantidad: 10, valorUnitario: 1490, valorVenta: 14900 },
      { productoId: 1002, nombre: "Leche entera 1 L", cantidad: 6, valorUnitario: 1190, valorVenta: 7140 }
    ],
    total: 22040,
    vb: "Pendiente",
    area: ""
  },
  {
    id: 1047,
    cliente: {
      nombre: "Diego Rojas Pérez",
      run: "17.234.567-K",
      telefono: "+56973451206",
      correo: "diego.rojas@correo.cl",
      direccion: "Calle 1 Norte 840, Talca"
    },
    items: [
      { productoId: 1004, nombre: "Fideos espirales 400 g", cantidad: 12, valorUnitario: 990, valorVenta: 11880 }
    ],
    total: 11880,
    vb: "Pendiente",
    area: ""
  }
];

function obtenerProductos() {
  const guardados = localStorage.getItem("sgp_productos");
  if (!guardados) {
    localStorage.setItem("sgp_productos", JSON.stringify(PRODUCTOS_INICIALES));
    return [...PRODUCTOS_INICIALES];
  }
  return JSON.parse(guardados);
}

function guardarProductos(lista) {
  localStorage.setItem("sgp_productos", JSON.stringify(lista));
}

function obtenerPedidos() {
  const guardados = localStorage.getItem("sgp_pedidos");
  if (!guardados) {
    localStorage.setItem("sgp_pedidos", JSON.stringify(PEDIDOS_INICIALES));
    return [...PEDIDOS_INICIALES];
  }
  return JSON.parse(guardados);
}

function guardarPedidos(lista) {
  localStorage.setItem("sgp_pedidos", JSON.stringify(lista));
}

function formatearCLP(numero) {
  return "$ " + Number(numero || 0).toLocaleString("es-CL");
}