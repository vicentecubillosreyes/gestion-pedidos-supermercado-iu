const USUARIOS = [
  { user: "admin", pass: "admin123", rol: "admin", nombre: "Administrador" },
  { user: "user",  pass: "user123",  rol: "user",  nombre: "Usuario Ventas" }
];

const MAX_INTENTOS = 3;

function mostrarAlerta(mensaje) {
  const alerta = document.getElementById("alerta-login");
  const inputUser = document.getElementById("usuario");
  const inputPass = document.getElementById("password");
  if (!alerta) return;

  alerta.textContent = mensaje;
  alerta.classList.remove("hidden");
  inputUser?.classList.add("input-error");
  inputPass?.classList.add("input-error");
}

function mostrarModalBloqueo() {
  const modal = document.getElementById("modal-bloqueo");
  const btnIngresar = document.getElementById("btn-ingresar");
  if (modal) modal.classList.remove("hidden");
  if (btnIngresar) btnIngresar.disabled = true;
}

// Lógica del formulario de Login
const formLogin = document.getElementById("form-login");
if (formLogin) {
  const intentosGuardados = Number(sessionStorage.getItem("intentosFallidos") || 0);
  if (intentosGuardados >= MAX_INTENTOS) {
    mostrarModalBloqueo();
  }

  formLogin.addEventListener("submit", (e) => {
    e.preventDefault();
    let intentos = Number(sessionStorage.getItem("intentosFallidos") || 0);
    if (intentos >= MAX_INTENTOS) {
      mostrarModalBloqueo();
      return;
    }

    const usuarioInput = document.getElementById("usuario").value.trim();
    const passInput = document.getElementById("password").value;

    const encontrado = USUARIOS.find((u) => u.user === usuarioInput);

    if (!encontrado) {
      mostrarAlerta("Usuario no existe: el usuario ingresado no existe en la base de datos del sistema.");
      return;
    }

    if (encontrado.pass !== passInput) {
      intentos++;
      sessionStorage.setItem("intentosFallidos", String(intentos));
      const restantes = MAX_INTENTOS - intentos;

      if (restantes <= 0) {
        mostrarModalBloqueo();
      } else {
        mostrarAlerta(`Credenciales inválidas. Verifica tu usuario y contraseña, te quedan ${restantes} intento(s).`);
      }
      return;
    }

    sessionStorage.removeItem("intentosFallidos");
    sessionStorage.setItem("sesionActiva", JSON.stringify(encontrado));
    window.location.href = encontrado.rol === "admin" ? "home-admin.html" : "home-user.html";
  });

  document.getElementById("btn-ok-bloqueo")?.addEventListener("click", () => {
    document.getElementById("modal-bloqueo").classList.add("hidden");
  });
}

// Protección estricta de rutas por URL (RIU 10)
function protegerRuta(rolRequerido) {
  const sesion = JSON.parse(sessionStorage.getItem("sesionActiva") || "null");

  if (!sesion) {
    window.location.replace("index.html");
    return;
  }

  if (sesion.rol !== rolRequerido) {
    alert("Acceso restringido: tu perfil no tiene permiso para acceder a esta función.");
    window.location.replace(sesion.rol === "admin" ? "home-admin.html" : "home-user.html");
    return;
  }

  const spanNombre = document.getElementById("nombre-usuario");
  if (spanNombre) spanNombre.textContent = sesion.nombre;
}

function cerrarSesion() {
  sessionStorage.removeItem("sesionActiva");
  window.location.replace("index.html");
}