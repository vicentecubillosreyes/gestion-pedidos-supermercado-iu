function cerrarModal(id) {
  document.getElementById(id)?.classList.add("hidden");
}

function abrirModal(id) {
  document.getElementById(id)?.classList.remove("hidden");
}

/* ==========================================
   LÓGICA DE VISTA PEDIDOS (RIU 4)
   ========================================== */
const formPedido = document.getElementById("form-pedido");
if (formPedido) {
  const tbody = document.getElementById("tbody-detalle");
  const totalSpan = document.getElementById("total-pedido");
  const editId = sessionStorage.getItem("pedidoEditarId");

  function crearFila(item = null) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><input type="number" class="inp-cantidad" min="1" placeholder="0" value="${item ? item.cantidad : ""}"></td>
      <td>
        <div class="search-box">
          <input type="text" class="inp-producto" placeholder="Buscar producto..." autocomplete="off"
            value="${item ? item.nombre : ""}"
            data-id="${item ? item.productoId : ""}"
            data-precio="${item ? item.valorUnitario : 0}">
          <ul class="suggestions-list hidden"></ul>
        </div>
      </td>
      <td><input type="text" class="inp-unitario" readonly value="${formatearCLP(item ? item.valorUnitario : 0)}"></td>
      <td><input type="text" class="inp-venta" readonly value="${formatearCLP(item ? item.valorVenta : 0)}"></td>
    `;

    const inpCant = tr.querySelector(".inp-cantidad");
    const inpProd = tr.querySelector(".inp-producto");
    const listaSug = tr.querySelector(".suggestions-list");

    inpCant.addEventListener("input", () => recalcularFila(tr));

    // Buscador desde 3 letras (solo productos Habilitados con cantidad > 0)
    inpProd.addEventListener("input", () => {
      const texto = inpProd.value.trim().toLowerCase();
      inpProd.dataset.id = "";
      inpProd.dataset.precio = "0";
      recalcularFila(tr);

      if (texto.length < 3) {
        listaSug.innerHTML = "";
        listaSug.classList.add("hidden");
        return;
      }

      const disponibles = obtenerProductos().filter(
        (p) => p.estado === "Habilitado" && p.cantidad > 0 && p.nombre.toLowerCase().includes(texto)
      );

      if (disponibles.length === 0) {
        listaSug.innerHTML = `<li style="color:#6b7280; cursor:default;">Sin productos disponibles</li>`;
      } else {
        listaSug.innerHTML = disponibles
          .map((p) => `<li data-id="${p.id}" data-precio="${p.valor}" data-nombre="${p.nombre}">${p.nombre} (${formatearCLP(p.valor)})</li>`)
          .join("");
      }
      listaSug.classList.remove("hidden");
    });

    listaSug.addEventListener("click", (e) => {
      const li = e.target.closest("li");
      if (!li || !li.dataset.id) return;
      inpProd.value = li.dataset.nombre;
      inpProd.dataset.id = li.dataset.id;
      inpProd.dataset.precio = li.dataset.precio;
      listaSug.classList.add("hidden");
      recalcularFila(tr);
    });

    tbody.appendChild(tr);
  }

  function recalcularFila(tr) {
    const cant = Number(tr.querySelector(".inp-cantidad").value || 0);
    const precio = Number(tr.querySelector(".inp-producto").dataset.precio || 0);
    const venta = cant > 0 && precio > 0 ? cant * precio : 0;
    tr.querySelector(".inp-unitario").value = formatearCLP(precio);
    tr.querySelector(".inp-venta").value = formatearCLP(venta);
    tr.dataset.venta = String(venta);
    recalcularTotal();
  }

  function recalcularTotal() {
    let total = 0;
    tbody.querySelectorAll("tr").forEach((tr) => {
      total += Number(tr.dataset.venta || 0);
    });
    totalSpan.textContent = formatearCLP(total);
    return total;
  }

  function inicializarFilas(items = []) {
    tbody.innerHTML = "";
    const cantidadInicial = Math.max(5, items.length);
    for (let i = 0; i < cantidadInicial; i++) {
      crearFila(items[i] || null);
      if (items[i]) {
        tbody.lastElementChild.dataset.venta = String(items[i].valorVenta);
      }
    }
    recalcularTotal();
  }

  // Cargar si viene en modo Edición desde Pedidos Ingresados
  if (editId) {
    const pedido = obtenerPedidos().find((p) => p.id === Number(editId));
    if (pedido) {
      document.getElementById("titulo-vista-pedidos").textContent = `Editar Pedido #${pedido.id}`;
      document.getElementById("cliente-nombre").value = pedido.cliente.nombre;
      document.getElementById("cliente-run").value = pedido.cliente.run;
      document.getElementById("cliente-telefono").value = pedido.cliente.telefono;
      document.getElementById("cliente-correo").value = pedido.cliente.correo;
      document.getElementById("cliente-direccion").value = pedido.cliente.direccion;
      inicializarFilas(pedido.items);
    } else {
      inicializarFilas();
    }
  } else {
    inicializarFilas();
  }

  document.getElementById("btn-agregar-fila").addEventListener("click", () => crearFila());

  document.getElementById("btn-eliminar-fila").addEventListener("click", () => {
    if (tbody.rows.length > 1) {
      tbody.deleteRow(tbody.rows.length - 1);
      recalcularTotal();
    }
  });

  document.getElementById("btn-borrar-form").addEventListener("click", () => abrirModal("modal-borrar"));

  document.getElementById("btn-confirmar-borrar").addEventListener("click", () => {
    formPedido.reset();
    sessionStorage.removeItem("pedidoEditarId");
    document.getElementById("titulo-vista-pedidos").textContent = "Vista de Pedidos";
    inicializarFilas();
    cerrarModal("modal-borrar");
  });

  formPedido.addEventListener("submit", (e) => {
    e.preventDefault();
    const camposCliente = [
      { el: document.getElementById("cliente-nombre"), ok: (v) => v.length >= 3 },
      { el: document.getElementById("cliente-run"), ok: (v) => /^\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]$/.test(v) },
      { el: document.getElementById("cliente-telefono"), ok: (v) => /^\+?56\s?9\s?\d{8}$/.test(v.replace(/\s+/g, "")) },
      { el: document.getElementById("cliente-correo"), ok: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) },
      { el: document.getElementById("cliente-direccion"), ok: (v) => v.length >= 5 }
    ];

    let errores = [];
    camposCliente.forEach(({ el, ok }) => {
      const val = el.value.trim();
      if (!val || !ok(val)) {
        el.classList.add("input-error");
        errores.push(el.previousElementSibling.textContent);
      } else {
        el.classList.remove("input-error");
      }
    });

    const items = [];
    tbody.querySelectorAll("tr").forEach((tr) => {
      const cant = Number(tr.querySelector(".inp-cantidad").value || 0);
      const inpProd = tr.querySelector(".inp-producto");
      const prodId = Number(inpProd.dataset.id || 0);
      const precio = Number(inpProd.dataset.precio || 0);
      if (cant > 0 && prodId > 0) {
        items.push({
          productoId: prodId,
          nombre: inpProd.value.trim(),
          cantidad: cant,
          valorUnitario: precio,
          valorVenta: cant * precio
        });
      }
    });

    if (errores.length > 0 || items.length === 0) {
      document.getElementById("texto-modal-campos").textContent =
        errores.length > 0
          ? `Revisa los siguientes campos obligatorios o su formato: ${errores.join(", ")}.`
          : "Debes agregar al menos un producto válido con cantidad mayor a 0.";
      abrirModal("modal-campos");
      return;
    }

    const pedidos = obtenerPedidos();
    const cliente = {
      nombre: document.getElementById("cliente-nombre").value.trim(),
      run: document.getElementById("cliente-run").value.trim(),
      telefono: document.getElementById("cliente-telefono").value.trim(),
      correo: document.getElementById("cliente-correo").value.trim(),
      direccion: document.getElementById("cliente-direccion").value.trim()
    };
    const total = recalcularTotal();

    if (editId) {
      const idx = pedidos.findIndex((p) => p.id === Number(editId));
      if (idx !== -1) {
        pedidos[idx] = { ...pedidos[idx], cliente, items, total };
      }
      sessionStorage.removeItem("pedidoEditarId");
    } else {
      const nuevoId = pedidos.length > 0 ? Math.max(...pedidos.map((p) => p.id)) + 1 : 1001;
      pedidos.unshift({ id: nuevoId, cliente, items, total, vb: "Pendiente", area: "" });
    }

    guardarPedidos(pedidos);
    alert("Pedido guardado correctamente.");
    window.location.href = "pedidos-ingresados.html";
  });
}

/* ==========================================
   LÓGICA DE PEDIDOS INGRESADOS (RIU 5)
   ========================================== */
const tbodyIngresados = document.getElementById("tbody-pedidos-ingresados");
if (tbodyIngresados) {
  let pedidoSeleccionadoId = null;
  const btnEditar = document.getElementById("btn-editar-pedido");
  const btnEliminar = document.getElementById("btn-eliminar-pedido");
  const estadoSel = document.getElementById("estado-seleccion");
  const inputBuscar = document.getElementById("buscar-pedido");

  function renderTabla(filtro = "") {
    const q = filtro.trim().toLowerCase();
    const lista = obtenerPedidos().filter(
      (p) =>
        String(p.id).includes(q) ||
        p.cliente.nombre.toLowerCase().includes(q) ||
        p.cliente.correo.toLowerCase().includes(q)
    );

    tbodyIngresados.innerHTML = lista
      .map(
        (p) => `
      <tr class="${p.id === pedidoSeleccionadoId ? "selected-row" : ""}">
        <td><input type="checkbox" class="chk-pedido" data-id="${p.id}" ${p.id === pedidoSeleccionadoId ? "checked" : ""}></td>
        <td><strong>${p.id}</strong></td>
        <td>${p.cliente.nombre}</td>
        <td>${p.cliente.correo}</td>
        <td>${p.cliente.telefono}</td>
        <td>${formatearCLP(p.total)}</td>
      </tr>`
      )
      .join("");

    actualizarBotones();
  }

  function actualizarBotones() {
    const haySel = pedidoSeleccionadoId !== null;
    btnEditar.disabled = !haySel;
    btnEliminar.disabled = !haySel;
    estadoSel.textContent = haySel
      ? `Pedido ${pedidoSeleccionadoId} seleccionado`
      : "Ningún pedido seleccionado";
  }

  // Selección única por checkbox
  tbodyIngresados.addEventListener("change", (e) => {
    if (!e.target.classList.contains("chk-pedido")) return;
    const id = Number(e.target.dataset.id);
    pedidoSeleccionadoId = e.target.checked ? id : null;
    renderTabla(inputBuscar.value);
  });

  inputBuscar.addEventListener("input", () => renderTabla(inputBuscar.value));

  btnEditar.addEventListener("click", () => {
    if (!pedidoSeleccionadoId) return;
    sessionStorage.setItem("pedidoEditarId", String(pedidoSeleccionadoId));
    window.location.href = "pedidos.html";
  });

  btnEliminar.addEventListener("click", () => {
    if (!pedidoSeleccionadoId) return;
    const pedido = obtenerPedidos().find((p) => p.id === pedidoSeleccionadoId);
    if (!pedido) return;
    document.getElementById("titulo-eliminar-pedido").textContent = `¿Eliminar el pedido ${pedido.id}?`;
    document.getElementById("texto-eliminar-pedido").textContent =
      `Vas a eliminar el pedido de ${pedido.cliente.nombre} por ${formatearCLP(pedido.total)}. Esta acción es permanente y no se puede deshacer.`;
    abrirModal("modal-eliminar-pedido");
  });

  document.getElementById("btn-confirmar-eliminar-pedido").addEventListener("click", () => {
    const nuevos = obtenerPedidos().filter((p) => p.id !== pedidoSeleccionadoId);
    guardarPedidos(nuevos);
    pedidoSeleccionadoId = null;
    cerrarModal("modal-eliminar-pedido");
    renderTabla(inputBuscar.value);
  });

  renderTabla();
}