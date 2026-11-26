// Fiesta Viva · reglas de negocio del cotizador (sin acceso al DOM).
"use strict";

const TARIFAS = {
  tipos: {
    cumpleanos: "Cumpleaños",
    boda: "Boda",
    quinceanero: "Quinceañero",
    babyshower: "Baby shower",
    corporativo: "Evento corporativo",
    infantil: "Fiesta infantil",
  },
  paquetes: {
    esencial: { nombre: "Esencial", precio: 45 },
    clasico: { nombre: "Clásico", precio: 70 },
    premium: { nombre: "Premium", precio: 110 },
  },
  extras: {
    dj: { nombre: "DJ y sonido", precio: 900 },
    foto: { nombre: "Fotografía y video", precio: 1200 },
    horaLoca: { nombre: "Hora loca", precio: 650 },
    animacion: { nombre: "Animación infantil", precio: 500 },
    postres: { nombre: "Mesa de postres", precio: 750 },
  },
  minInvitados: 20,
  maxInvitados: 500,
  diasAnticipacion: 15,
  mesesAnticipacionMaxima: 18,
  recargoSabado: 0.1,
  igv: 0.18,
};

function esPropiedadPropia(objeto, clave) {
  return Object.prototype.hasOwnProperty.call(objeto, clave);
}

function fechaLocal(fecha) {
  if (fecha instanceof Date) {
    return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
  }

  if (typeof fecha !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return null;
  }

  const [anio, mes, dia] = fecha.split("-").map(Number);
  const resultado = new Date(anio, mes - 1, dia);

  if (
    resultado.getFullYear() !== anio ||
    resultado.getMonth() !== mes - 1 ||
    resultado.getDate() !== dia
  ) {
    return null;
  }

  return resultado;
}

// Acepta números enteros o cadenas decimales sin signos ni ceros iniciales.
// Los espacios exteriores se permiten.
function obtenerInvitados(valor) {
  if (typeof valor === "number") {
    return Number.isInteger(valor) ? valor : NaN;
  }

  if (typeof valor !== "string") {
    return NaN;
  }

  const texto = valor.trim();

  if (!/^(0|[1-9]\d*)$/.test(texto)) {
    return NaN;
  }

  return Number(texto);
}

function validarDatos(datos, hoy = new Date()) {
  const errores = {};

  const nombre = String(datos.nombre ?? "").trim();
  const correo = String(datos.correo ?? "").trim();
  const fecha = fechaLocal(datos.fecha);
  const fechaHoy = fechaLocal(hoy);
  const invitados = obtenerInvitados(datos.invitados);

  // Se cuentan letras Unicode, incluyendo tildes y ñ.
  const cantidadLetras = (nombre.match(/\p{L}/gu) || []).length;

  if (cantidadLetras < 3) {
    errores.nombre = "Ingresa un nombre de al menos 3 letras.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo) || correo.includes("..")) {
    errores.correo = "Ingresa un correo electrónico válido.";
  }

  if (!esPropiedadPropia(TARIFAS.tipos, datos.tipo)) {
    errores.tipo = "Selecciona un tipo de evento.";
  }

  if (!fecha) {
    errores.fecha = "Ingresa una fecha existente.";
  } else if (fechaHoy) {
    const minima = new Date(
      fechaHoy.getFullYear(),
      fechaHoy.getMonth(),
      fechaHoy.getDate() + TARIFAS.diasAnticipacion,
    );

    const maxima = new Date(
      fechaHoy.getFullYear(),
      fechaHoy.getMonth() + TARIFAS.mesesAnticipacionMaxima,
      fechaHoy.getDate(),
    );

    if (fecha < minima) {
      errores.fecha =
        "El evento debe programarse con al menos 15 días de anticipación.";
    } else if (fecha > maxima) {
      errores.fecha =
        "El evento no puede programarse con más de 18 meses de anticipación.";
    }
  }

  if (
    !Number.isInteger(invitados) ||
    invitados < TARIFAS.minInvitados ||
    invitados > TARIFAS.maxInvitados
  ) {
    errores.invitados = "Ingresa un número entero entre 20 y 500.";
  }

  if (!esPropiedadPropia(TARIFAS.paquetes, datos.paquete)) {
    errores.paquete = "Selecciona un paquete válido.";
  }

  return errores;
}

function calcularCotizacion(datos) {
  if (!esPropiedadPropia(TARIFAS.paquetes, datos.paquete)) {
    throw new Error(
      "No se puede calcular: revisa el paquete y el número de invitados.",
    );
  }

  const paquete = TARIFAS.paquetes[datos.paquete];
  const invitados = obtenerInvitados(datos.invitados);

  if (!Number.isInteger(invitados) || invitados < 1) {
    throw new Error(
      "No se puede calcular: revisa el paquete y el número de invitados.",
    );
  }

  const detalle = [
    {
      concepto: `Paquete ${paquete.nombre} × ${invitados} invitados`,
      monto: paquete.precio * invitados,
    },
  ];

  let extrasTotal = 0;

  const extrasSeleccionados = Array.isArray(datos.extras)
    ? [...new Set(datos.extras)]
    : [];

  for (const clave of extrasSeleccionados) {
    if (!esPropiedadPropia(TARIFAS.extras, clave)) {
      continue;
    }

    const extra = TARIFAS.extras[clave];

    detalle.push({
      concepto: extra.nombre,
      monto: extra.precio,
    });

    extrasTotal += extra.precio;
  }

  const base = paquete.precio * invitados + extrasTotal;
  const fecha = fechaLocal(datos.fecha);
  const esSabado = Boolean(fecha && fecha.getDay() === 6);

  const recargo = esSabado
    ? Math.round(base * TARIFAS.recargoSabado * 100) / 100
    : 0;

  if (recargo > 0) {
    detalle.push({
      concepto: "Recargo por sábado (10 %)",
      monto: recargo,
    });
  }

  const subtotal = Math.round((base + recargo) * 100) / 100;
  const igv = Math.round(subtotal * TARIFAS.igv * 100) / 100;
  const total = Math.round((subtotal + igv) * 100) / 100;

  return { detalle, subtotal, igv, total, esSabado };
}

function formatearSoles(monto) {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
    .format(monto)
    .replace(/\u00A0/g, " ");
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    TARIFAS,
    validarDatos,
    calcularCotizacion,
    formatearSoles,
    fechaLocal,
  };
}
