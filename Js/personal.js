const API_URL = "https://arraides-api.eresbvnce.workers.dev";

let usuarioActual = null;
let passwordActual = null;

const login = document.getElementById("login");
const editor = document.getElementById("editor");

const loginForm = document.getElementById("loginForm");
const usuarioInput = document.getElementById("usuario");
const passwordInput = document.getElementById("password");

const textoInput = document.getElementById("texto");
const contador = document.getElementById("contador");

const loginStatus = document.getElementById("loginStatus");
const saveStatus = document.getElementById("saveStatus");

const loginButton = document.getElementById("loginButton");
const guardarButton = document.getElementById("guardarButton");

function mostrarMensaje(elemento, mensaje, correcto) {
  elemento.textContent = mensaje;
  elemento.style.color = correcto ? "green" : "darkred";
}

loginForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const usuario = usuarioInput.value.trim();
  const password = passwordInput.value;

  loginButton.disabled = true;
  loginButton.textContent = "Comprobando...";

  mostrarMensaje(loginStatus, "", false);

  try {
    const respuesta = await fetch(API_URL + "/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        usuario: usuario,
        password: password
      })
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      mostrarMensaje(
        loginStatus,
        datos.error || "No se pudo iniciar sesión",
        false
      );
      return;
    }

    usuarioActual = usuario;
    passwordActual = password;

    textoInput.value = datos.texto || "";
    contador.textContent = textoInput.value.length;

    usuarioInput.value = "";
    passwordInput.value = "";

    login.style.display = "none";
    editor.style.display = "block";

  } catch (error) {
    mostrarMensaje(
      loginStatus,
      "Error de conexión con el servidor",
      false
    );
  } finally {
    loginButton.disabled = false;
    loginButton.textContent = "Iniciar sesión";
  }
});

textoInput.addEventListener("input", function() {
  contador.textContent = textoInput.value.length;
});

guardarButton.addEventListener("click", async function() {

  if (!usuarioActual || !passwordActual) {
    cerrarSesion();
    return;
  }

  if (textoInput.value.length > 5000) {
    mostrarMensaje(saveStatus, "Máximo 5000 caracteres", false);
    return;
  }

  guardarButton.disabled = true;
  guardarButton.textContent = "Guardando...";

  try {
    const respuesta = await fetch(API_URL + "/guardar", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        usuario: usuarioActual,
        password: passwordActual,
        texto: textoInput.value
      })
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      mostrarMensaje(
        saveStatus,
        datos.error || "No se pudo guardar",
        false
      );
      return;
    }

    mostrarMensaje(
      saveStatus,
      "¡Cambios guardados correctamente!",
      true
    );

  } catch (error) {
    mostrarMensaje(
      saveStatus,
      "Error al conectar con el servidor",
      false
    );
  } finally {
    guardarButton.disabled = false;
    guardarButton.textContent = "Guardar cambios";
  }
});

function cerrarSesion() {
  usuarioActual = null;
  passwordActual = null;

  textoInput.value = "";
  contador.textContent = "0";

  loginForm.reset();

  editor.style.display = "none";
  login.style.display = "block";

  mostrarMensaje(loginStatus, "", false);
  mostrarMensaje(saveStatus, "", false);
}

document.getElementById("logoutButton").addEventListener(
  "click",
  cerrarSesion
);

window.addEventListener("pagehide", function() {
  cerrarSesion();
});

window.addEventListener("pageshow", function(event) {
  if (event.persisted) {
    cerrarSesion();
  }
});
