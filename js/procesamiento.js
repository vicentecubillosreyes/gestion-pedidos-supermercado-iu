const tbodyProc = document.getElementById("tbody-procesamiento");
if (tbodyProc) {
  let pedidoSelId = null;
  const paso1 = document.getElementById("paso-1");
  const paso2 = document.getElementById("paso-2");
  const btnIrPaso2 = document.getElementById("btn-ir-paso-2");
  const btnVolver = document.getElementById("btn-volver-paso-1");
  const estadoSel = document.getElementById("estado-sel-proc");
  const inputBuscar = document.getElementById("buscar-proc");
  const formProcesar = document.getElementById("form-procesar");

  function badgeVB(vb) {
    if (vb === "Aprobado") return `<span class="badge badge-ok">Aprobado</span>`;
    if (vb === "Rechazado") return `<span class="badge badge-off">Rechazado</span>`;
    return `<span class="badge badge-warn">Pendiente</span>`;
  }

  function renderLista(filtro = "") {
    const q = filtro.trim().toLowerCase();
    const lista = obtenerPedidos().filter(
      (p) => String(p.id).includes(q) || p.cliente.nombre.toLowerCase().includes(q)
    );

    tbodyProc.innerHTML = lista
      .map(
        (p) => `
      <tr class="${p.id === pedidoSelId ? "selected-row" : ""}">
        <td><input type="checkbox" class="chk-proc" data-id="${p.id}" ${p.id === pedidoSelId ? "checked" : ""}></td>
        <td><strong>${p.id}</strong></td>
        <td>${p.cliente.nombre}</td>
        <td>${formatearCLP(p.total)}</td>
        <td>${badgeVB(p.vb || "Pendiente")}</td>
        <td>${p.area || "Sin asignar"}</td>
      </tr>`
      )
      .join("");

    btnIrPaso2.disabled = pedidoSelId === null;
    estadoSel.textContent =
      pedidoSelId !== null ? `Pedido ${pedidoSelId} seleccionado` : "Ningún pedido seleccionado";
  }

  tbodyProc.addEventListener("change", (e) => {
    if (!e.target.classList.contains("chk-proc")) return;
    const id = Number(e.target.dataset.id);
    pedidoSelId = e.target.checked ? id : null;
    renderLista(inputBuscar.value);
  });

  inputBuscar.addEventListener("input", () => renderLista(inputBuscar.value));

  btnIrPaso2.addEventListener("click", () => {
    const pedido = obtenerPedidos().find((p) => p.id === pedidoSelId);
    if (!pedido) return;

    document.getElementById("titulo-paso-2").textContent = `Paso 2: Revisión del Pedido #${pedido.id}`;
    document.getElementById("info-cliente-proc").innerHTML = `
      <div><strong>Cliente:</strong> ${pedido.cliente.nombre}</div>
      <div><strong>RUN:</strong> ${pedido.cliente.run}</div>
      <div><strong>Teléfono:</strong> ${pedido.cliente.telefono}</div>
      <div><strong>Correo:</strong> ${pedido.cliente.correo}</div>
      <div><strong>Dirección:</strong> ${pedido.cliente.direccion}</div>
    `;

    document.getElementById("tbody-detalle-proc").innerHTML = pedido.items
      .map(
        (it) => `
      <tr>
        <td>${it.nombre}</td>
        <td>${it.cantidad}</td>
        <td>${formatearCLP(it.valorUnitario)}</td>
        <td>${formatearCLP(it.valorVenta)}</td>
      </tr>`
      )
      .join("");

    document.getElementById("total-proc").textContent = formatearCLP(pedido.total);
    document.getElementById("select-vb").value = pedido.vb || "Pendiente";
    document.getElementById("select-area").value = pedido.area || "";

    paso1.classList.add("hidden");
    paso2.classList.remove("hidden");
  });

  btnVolver.addEventListener("click", () => {
    paso2.classList.add("hidden");
    paso1.classList.remove("hidden");
  });

  formProcesar.addEventListener("submit", (e) => {
    e.preventDefault();
    const vb = document.getElementById("select-vb").value;
    const area = document.getElementById("select-area").value;

    if (!area) {
      alert("Debes seleccionar un área de destino antes de guardar.");
      return;
    }

    const pedidos = obtenerPedidos();
    const idx = pedidos.findIndex((p) => p.id === pedidoSelId);
    if (idx !== -1) {
      pedidos[idx].vb = vb;
      pedidos[idx].area = area;
      guardarPedidos(pedidos);
    }

    alert(`Pedido #${pedidoSelId} actualizado (${vb} - ${area}).`);
    paso2.classList.add("hidden");
    paso1.classList.remove("hidden");
    renderLista(inputBuscar.value);
  });

  renderLista();
}