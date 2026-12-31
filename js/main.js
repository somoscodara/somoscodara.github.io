/* ==========================================================
   CODUBIT - Comportamiento de la página

   1. Menú hamburguesa
   2. Formulario que abre WhatsApp
   3. Animación de los pasos
   4. Visor de capturas
   ========================================================== */

// Link de WhatsApp que usa el formulario.
// Si cambia el número, cambialo también en index.html (buscá "wa.me").
const LINK_WHATSAPP = "https://wa.me/5493492668490";

// Le avisa al CSS que JavaScript funciona (así muestra la hamburguesa)
document.documentElement.classList.add("con-js");


/* ---------- 1. Menú hamburguesa ---------- */
const botonMenu = document.querySelector(".hamburguesa");
const menu = document.querySelector("#menu");

function cambiarMenu(abrir) {
  menu.classList.toggle("menu--abierto", abrir);
  botonMenu.setAttribute("aria-expanded", String(abrir));
  botonMenu.setAttribute("aria-label", abrir ? "Cerrar menú" : "Abrir menú");
}

function menuEstaAbierto() {
  return menu.classList.contains("menu--abierto");
}

botonMenu.addEventListener("click", () => cambiarMenu(!menuEstaAbierto()));

// Se cierra al elegir una sección
menu.addEventListener("click", (evento) => {
  if (evento.target.closest("a")) cambiarMenu(false);
});

// Se cierra al tocar fuera de la barra
document.addEventListener("click", (evento) => {
  if (menuEstaAbierto() && !evento.target.closest(".cabecera")) cambiarMenu(false);
});

// Se cierra con la tecla Escape y el foco vuelve al botón
document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape" && menuEstaAbierto()) {
    cambiarMenu(false);
    botonMenu.focus();
  }
});


/* ---------- 2. Formulario que abre WhatsApp ---------- */
const formulario = document.querySelector("#formulario");
const campoNombre = document.querySelector("#nombre");
const campoNegocio = document.querySelector("#negocio");
const campoMensaje = document.querySelector("#mensaje");

// Usamos nuestros avisos en lugar de los del navegador
formulario.noValidate = true;

// Muestra u oculta el aviso de un campo obligatorio. Devuelve true si está completo.
function revisarCampo(campo) {
  const estaCompleto = campo.value.trim() !== "";
  document.querySelector("#error-" + campo.id).hidden = estaCompleto;
  campo.setAttribute("aria-invalid", String(!estaCompleto));
  return estaCompleto;
}

// Arma el texto que va a aparecer escrito en WhatsApp
function armarTexto() {
  const nombre = campoNombre.value.trim();
  const negocio = campoNegocio.value.trim();
  const mensaje = campoMensaje.value.trim();

  let texto = "¡Hola, Codubit! Soy " + nombre + ".";
  if (negocio) texto += "\nNegocio o institución: " + negocio;
  texto += "\n\n" + mensaje;
  return texto;
}

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();

  // Revisamos los dos para mostrar todos los avisos juntos
  const nombreOk = revisarCampo(campoNombre);
  const mensajeOk = revisarCampo(campoMensaje);

  if (!nombreOk) {
    campoNombre.focus();
    return;
  }
  if (!mensajeOk) {
    campoMensaje.focus();
    return;
  }

  // encodeURIComponent convierte espacios, tildes y saltos de línea
  // para que puedan viajar dentro de un link
  const link = LINK_WHATSAPP + "?text=" + encodeURIComponent(armarTexto());

  // Abre una pestaña nueva. Si el navegador la bloquea, abre en la misma.
  const pestania = window.open(link, "_blank");
  if (pestania) {
    pestania.opener = null; // por seguridad: la otra página no puede controlar esta
  } else {
    window.location.href = link;
  }
});

// El aviso se va apenas la persona completa el campo
[campoNombre, campoMensaje].forEach((campo) => {
  campo.addEventListener("input", () => {
    if (campo.getAttribute("aria-invalid") === "true") revisarCampo(campo);
  });
});


/* ---------- 3. Animación de los pasos ---------- */
const pasos = document.querySelector(".pasos");
const prefiereMenosMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefiereMenosMovimiento && "IntersectionObserver" in window) {
  pasos.classList.add("por-animar");

  const observador = new IntersectionObserver((entradas) => {
    if (entradas[0].isIntersecting) {
      pasos.classList.remove("por-animar");
      observador.disconnect(); // se anima una sola vez
    }
  }, { threshold: 0.15 });

  observador.observe(pasos);
}


/* ---------- 4. Visor de capturas ---------- */
// Usa la etiqueta <dialog>, que ya se cierra sola con Escape
// y devuelve el foco a la imagen que se tocó.
const visor = document.querySelector("#visor");
const visorMarco = visor.querySelector(".visor__marco");
const visorImagen = visor.querySelector(".visor__imagen");

function abrirVisor(captura) {
  const esApaisada = captura.naturalWidth > captura.naturalHeight;

  visorImagen.src = captura.src;
  visorImagen.alt = captura.alt;
  visorImagen.classList.toggle("visor__imagen--apaisada", esApaisada);

  visor.showModal();
  document.documentElement.classList.add("sin-scroll");
  visorMarco.scrollTo(0, 0);
}

document.querySelectorAll("[data-ampliar]").forEach((enlace) => {
  enlace.addEventListener("click", (evento) => {
    evento.preventDefault(); // sin esto, el link abriría el archivo de la imagen
    abrirVisor(enlace.querySelector("img"));
  });
});

visor.querySelector(".visor__cerrar").addEventListener("click", () => visor.close());

// También se cierra al tocar el fondo, fuera de la imagen
visorMarco.addEventListener("click", (evento) => {
  if (evento.target === visorMarco) visor.close();
});

// Se ejecuta siempre que se cierra: con la X, con Escape o tocando el fondo
visor.addEventListener("close", () => {
  document.documentElement.classList.remove("sin-scroll");
});
