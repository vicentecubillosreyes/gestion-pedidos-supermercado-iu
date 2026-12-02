function abrirModalProd(id) {
  document.getElementById(id)?.classList.remove("hidden");
}

function cerrarModalProd(id) {
  document.getElementById(id)?.classList.add("hidden");
}

const tbodyProd = document.getElementById("tbody-productos");
if (tbodyProd) {
  let prodSeleccionadoId = null;
  let modoEdicionId = null;

  const btnNuevo = document.getElementById("btn-nuevo-producto");
  const btnEditar = document.getElementById("btn-editar-prod");
  const btnEliminar = document.getElementById("btn-eliminar-prod");
  const estadoSel = document.getElementById("estado-sel-prod");
  const inputBuscar = document.getElementById("buscar-producto");
  const formProd = document.getElementById("form-producto");
  const inpCant = document.getElementById("prod-cantidad");
  const selEstado = document.getElementById("prod-estado");

  function renderProductos(filtro = "") {
    const q = filtro.trim().toLowerCase();
    const lista = obtenerProductos().filter(
      (p) => String(p.id).includes(q) || p.nombre.toLowerCase().includes(q)
    );

    tbodyProd.innerHTML = lista
      .map(
        (p) => `
      <tr class="${p.id === prodSeleccionadoId ? "selected-row" : ""}">
        <td><input type="checkbox" class="chk-prod" data-id="${p.id}" ${p.id === prodSeleccionadoId ? "checked" : ""}></td>
        <td><strong>${p.id}</strong></td>
        <td>${p.nombre}</td>
        <td>${p.cantidad}</td>
        <td>${formatearCLP(p.valor)}</td>
        <td>
          <span class="badge ${p.estado === "Habilitado" ? "badge-ok" : "badge-off"}">${p.estado}</span>
        </td>
      </tr>`
      )
      .join("");

    const haySel = prodSeleccionadoId !== null;
    btnEditar.disabled = !haySel;
    btnEliminar.disabled = !haySel;
    estadoSel.textContent = haySel
      ? `Producto ${prodSeleccionadoId} seleccionado`
      : "Ningún producto seleccionado";
  }

  // Regla: stock 0 fuerza estado Deshabilitado
  inpCant.addEventListener("input", () => {
    if (Number(inpCant.value) === 0) {
      selEstado.value = "Deshabilitado";
    }
  });

  tbodyProd.addEventListener("change", (e) => {
    if (!e.target.classList.contains("chk-prod")) return;
    const id = Number(e.target.dataset.id);
    prodSeleccionadoId = e.target.checked ? id : null;
    renderProductos(inputBuscar.value);
  });

  inputBuscar.addEventListener("input", () => renderProductos(inputBuscar.value));

  btnNuevo.addEventListener("click", () => {
    modoEdicionId = null;
    document.getElementById("titulo-modal-prod").textContent = "Ingresar Producto";
    formProd.reset();
    selEstado.value = "Habilitado";
    abrirModalProd("modal-form-prod");
  });

  btnEditar.addEventListener("click", () => {
    const prod = obtenerProductos().find((p) => p.id === prodSeleccionadoId);
    if (!prod) return;
    modoEdicionId = prod.id;
    document.getElementById("titulo-modal-prod").textContent = `Editar Producto #${prod.id}`;
    document.getElementById("prod-nombre").value = prod.nombre;
    inpCant.value = prod.cantidad;
    document.getElementById("prod-valor").value = prod.valor;
    selEstado.value = prod.estado;
    abrirModalProd("modal-form-prod");
  });

  formProd.addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = document.getElementById("prod-nombre").value.trim();
    const cantidad = Number(inpCant.value);
    const valor = Number(document.getElementById("prod-valor").value);
    let estado = selEstado.value;

    if (!nombre || isNaN(cantidad) || cantidad < 0 || isNaN(valor) || valor <= 0) {
      alert("Completa todos los campos correctamente (stock mayor o igual a 0 y valor mayor a 0).");
      return;
    }

    if (cantidad === 0) {
      estado = "Deshabilitado";
    }

    const lista = obtenerProductos();
    if (modoEdicionId) {
      const idx = lista.findIndex((p) => p.id === modoEdicionId);
      if (idx !== -1) {
        lista[idx] = { ...lista[idx], nombre, cantidad, valor, estado };
      }
    } else {
      const nuevoId = lista.length > 0 ? Math.max(...lista.map((p) => p.id)) + 1 : 1001;
      lista.unshift({ id: nuevoId, nombre, cantidad, valor, estado });
    }

    guardarProductos(lista);
    cerrarModalProd("modal-form-prod");
    renderProductos(inputBuscar.value);
  });

  btnEliminar.addEventListener("click", () => {
    const prod = obtenerProductos().find((p) => p.id === prodSeleccionadoId);
    if (!prod) return;

    // Verificar si el producto está siendo usado en algún pedido
    const pedidos = obtenerPedidos();
    const enUso = pedidos.some((ped) => ped.items.some((it) => it.productoId === prod.id));

    const btnConfirmar = document.getElementById("btn-confirmar-eliminar-prod");
    const titulo = document.getElementById("titulo-eliminar-prod");
    const texto = document.getElementById("texto-eliminar-prod");

    if (enUso) {
      titulo.textContent = "No se puede eliminar";
      texto.textContent = `El producto "${prod.nombre}" está asociado a uno o más pedidos activos. Solo puedes deshabilitarlo desde Editar.`;
      btnConfirmar.classList.add("hidden");
    } else {
      titulo.textContent = `¿Eliminar ${prod.nombre}?`;
      texto.textContent = "Esta acción eliminará el producto del catálogo de forma permanente.";
      btnConfirmar.classList.remove("hidden");
    }

    abrirModalProd("modal-eliminar-prod");
  });

  document.getElementById("btn-confirmar-eliminar-prod").addEventListener("click", () => {
    const nuevos = obtenerProductos().filter((p) => p.id !== prodSeleccionadoId);
    guardarProductos(nuevos);
    prodSeleccionadoId = null;
    cerrarModalProd("modal-eliminar-prod");
    renderProductos(inputBuscar.value);
  });

  renderProductos();
}