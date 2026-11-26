// Fiesta Viva · interacción con el documento.
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const botonMenu = document.querySelector(".menu-boton");
  const menu = document.getElementById("menu-principal");
  const formulario = document.getElementById("form-cotizacion");
  const resultado = document.getElementById("resultado");
  const campoFecha = document.getElementById("fecha");
  const anio = document.getElementById("anio");

  // Menú accesible para pantallas pequeñas.
  botonMenu.addEventListener("click", () => {
    const abierto = botonMenu.getAttribute("aria-expanded") === "true";
    botonMenu.setAttribute("aria-expanded", String(!abierto));
    menu.classList.toggle("abierto", !abierto);
  });

  menu.querySelectorAll("a").forEach(enlace => {
    enlace.addEventListener("click", () => {
      menu.classList.remove("abierto");
      botonMenu.setAttribute("aria-expanded", "false");
    });
  });

  // La fecha mínima se calcula usando la fecha local del navegador.
  const hoy = new Date();
  const minima = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 15);
  campoFecha.min = [
    minima.getFullYear(),
    String(minima.getMonth() + 1).padStart(2, "0"),
    String(minima.getDate()).padStart(2, "0")
  ].join("-");
  anio.textContent = String(hoy.getFullYear());

  function leerFormulario() {
    const datos = new FormData(formulario);
    return {
      nombre: datos.get("nombre"),
      correo: datos.get("correo"),
      tipo: datos.get("tipo"),
      fecha: datos.get("fecha"),
      invitados: Number(datos.get("invitados")),
      paquete: datos.get("paquete"),
      extras: datos.getAll("extras")
    };
  }

  function mostrarErrores(errores) {
    const campos = ["nombre", "correo", "tipo", "fecha", "invitados", "paquete"];
    let primerCampo = null;
    campos.forEach(campo => {
      const elemento = formulario.querySelector(`[name="${campo}"]`);
      const mensaje = document.getElementById(`error-${campo}`);
      const texto = errores[campo] || "";
      mensaje.textContent = texto;
      if (elemento) {
        if (texto) {
          elemento.setAttribute("aria-invalid", "true");
          if (!primerCampo) primerCampo = elemento;
        } else {
          elemento.removeAttribute("aria-invalid");
        }
      }
    });
    if (primerCampo) primerCampo.focus();
  }

  function agregarFila(tabla, concepto, monto) {
    const fila = document.createElement("tr");
    const celdaConcepto = document.createElement("td");
    const celdaMonto = document.createElement("td");
    celdaConcepto.textContent = concepto;
    celdaMonto.textContent = formatearSoles(monto);
    fila.append(celdaConcepto, celdaMonto);
    tabla.appendChild(fila);
  }

  function mostrarResumen(datos, cotizacion) {
    resultado.replaceChildren();

    const saludo = document.createElement("p");
    saludo.className = "resumen__saludo";
    saludo.textContent = `¡Hola, ${datos.nombre.trim()}!`;
    resultado.appendChild(saludo);

    const tipo = document.createElement("p");
    tipo.className = "resumen__detalle";
    tipo.textContent = `Cotización para: ${TARIFAS.tipos[datos.tipo]}.`;
    resultado.appendChild(tipo);

    const tabla = document.createElement("table");
    tabla.className = "resumen__tabla";
    const cuerpo = document.createElement("tbody");
    cotizacion.detalle.forEach(item => agregarFila(cuerpo, item.concepto, item.monto));
    agregarFila(cuerpo, "Subtotal", cotizacion.subtotal);
    agregarFila(cuerpo, "IGV (18 %)", cotizacion.igv);
    tabla.appendChild(cuerpo);
    resultado.appendChild(tabla);

    const total = document.createElement("div");
    total.className = "resumen__total";
    const etiqueta = document.createElement("span");
    etiqueta.textContent = "Total";
    const importe = document.createElement("strong");
    importe.textContent = formatearSoles(cotizacion.total);
    total.append(etiqueta, importe);
    resultado.appendChild(total);

    const correo = document.createElement("p");
    correo.className = "resumen__correo";
    correo.textContent = `Precio referencial. Te enviaremos la propuesta final a ${datos.correo}.`;
    resultado.appendChild(correo);
  }

  formulario.addEventListener("submit", evento => {
    evento.preventDefault();
    const datos = leerFormulario();
    const errores = validarDatos(datos);
    mostrarErrores(errores);
    if (Object.keys(errores).length > 0) {
      resultado.replaceChildren();
      const aviso = document.createElement("p");
      aviso.className = "resumen__vacio";
      aviso.textContent = "Revisa los campos señalados para calcular tu cotización.";
      resultado.appendChild(aviso);
      return;
    }
    mostrarResumen(datos, calcularCotizacion(datos));
  });
});
