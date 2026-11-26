// Pruebas automáticas del cotizador.
// Ejecutar: node pruebas/cotizador.test.js
"use strict";

const assert = require("node:assert/strict");
const {
  validarDatos,
  calcularCotizacion,
  formatearSoles,
} = require("../js/cotizador.js");

let n = 0;
let fallidas = 0;

function prueba(nombre, funcion) {
  try {
    funcion();
    n++;
    console.log(`✔ ${nombre}`);
  } catch (error) {
    fallidas++;
    console.error(`✘ ${nombre}`);
    console.error(`  ${error.message}`);
  }
}

const base = {
  nombre: "Ana Torres",
  correo: "ana@correo.com",
  tipo: "boda",
  fecha: "2026-12-18",
  invitados: 50,
  paquete: "clasico",
  extras: [],
};

// Fecha fija exigida por el reto: 23/11/2026.
const hoy = new Date(2026, 10, 23);

// ==========================================
// 10 PRUEBAS ORIGINALES
// ==========================================

prueba("Datos correctos: sin errores", () => {
  assert.deepEqual(validarDatos(base, hoy), {});
});

prueba("Nombre corto y correo inválido", () => {
  const e = validarDatos(
    {
      ...base,
      nombre: "Al",
      correo: "correo",
    },
    hoy,
  );

  assert.ok(e.nombre && e.correo);
});

prueba("Tipo de evento no seleccionado", () => {
  assert.ok(validarDatos({ ...base, tipo: "" }, hoy).tipo);
});

prueba("Fecha con menos de 15 días de anticipación", () => {
  assert.ok(
    validarDatos(
      {
        ...base,
        fecha: "2026-12-07",
      },
      hoy,
    ).fecha,
  );
});

prueba("Fecha inexistente (30 de febrero)", () => {
  assert.ok(
    validarDatos(
      {
        ...base,
        fecha: "2027-02-30",
      },
      hoy,
    ).fecha,
  );
});

prueba("Invitados fuera de rango o decimales", () => {
  assert.ok(validarDatos({ ...base, invitados: 19 }, hoy).invitados);
  assert.ok(validarDatos({ ...base, invitados: 20.5 }, hoy).invitados);
  assert.ok(validarDatos({ ...base, invitados: 501 }, hoy).invitados);
});

prueba("Viernes 18/12/2026, Clásico, 50 invitados, sin extras", () => {
  const c = calcularCotizacion(base);

  assert.equal(c.subtotal, 3500);
  assert.equal(c.igv, 630);
  assert.equal(c.total, 4130);
  assert.equal(c.esSabado, false);
});

prueba("Sábado 19/12/2026, Premium, 120 invitados, DJ + fotografía", () => {
  const c = calcularCotizacion({
    ...base,
    fecha: "2026-12-19",
    paquete: "premium",
    invitados: 120,
    extras: ["dj", "foto"],
  });

  assert.equal(c.subtotal, 16830);
  assert.equal(c.igv, 3029.4);
  assert.equal(c.total, 19859.4);
  assert.equal(c.esSabado, true);
  assert.equal(c.detalle.length, 4);
});

prueba("Extras desconocidos se ignoran", () => {
  const c = calcularCotizacion({
    ...base,
    extras: ["dj", "fuegosArtificiales"],
  });

  assert.equal(c.subtotal, 4400);
});

prueba("Formato de moneda peruana", () => {
  assert.match(formatearSoles(19859.4), /^S\/\s19,859\.40$/);
});

// ==========================================
// 10 PRUEBAS NUEVAS DEL RETO A-J
// ==========================================

// A. Notación científica y hexadecimal.
prueba("A. Rechaza invitados en notación científica y hexadecimal", () => {
  assert.ok(
    validarDatos(
      {
        ...base,
        invitados: "1e2",
      },
      hoy,
    ).invitados,
  );

  assert.ok(
    validarDatos(
      {
        ...base,
        invitados: "0x20",
      },
      hoy,
    ).invitados,
  );
});

// B. Rechaza formatos numéricos no permitidos.
prueba("B. Rechaza invitados con cero inicial, signo o decimal", () => {
  assert.ok(
    validarDatos(
      {
        ...base,
        invitados: "050",
      },
      hoy,
    ).invitados,
  );

  assert.ok(
    validarDatos(
      {
        ...base,
        invitados: "+50",
      },
      hoy,
    ).invitados,
  );

  assert.ok(
    validarDatos(
      {
        ...base,
        invitados: "20.0",
      },
      hoy,
    ).invitados,
  );
});

// C. Permite espacios alrededor del número.
prueba("C. Acepta invitados con espacios alrededor", () => {
  const datos = {
    ...base,
    invitados: " 50 ",
  };

  assert.deepEqual(validarDatos(datos, hoy), {});

  const c = calcularCotizacion(datos);
  assert.equal(c.subtotal, 3500);
  assert.equal(c.igv, 630);
  assert.equal(c.total, 4130);
});

// D. Los adicionales repetidos se cuentan una sola vez.
prueba("D. No duplica adicionales repetidos", () => {
  const c = calcularCotizacion({
    ...base,
    extras: ["dj", "dj"],
  });

  assert.equal(c.subtotal, 4400);

  const lineasDJ = c.detalle.filter((item) => item.concepto === "DJ y sonido");

  assert.equal(lineasDJ.length, 1);
});

// E. Ignora propiedades heredadas desconocidas.
prueba("E. Ignora adicionales toString y constructor", () => {
  const c = calcularCotizacion({
    ...base,
    extras: ["toString", "constructor"],
  });

  assert.equal(c.subtotal, 3500);
  assert.ok(Number.isFinite(c.subtotal));
});

// F. Rechaza un paquete heredado.
prueba("F. Rechaza el paquete constructor", () => {
  const errores = validarDatos(
    {
      ...base,
      paquete: "constructor",
    },
    hoy,
  );

  assert.ok(errores.paquete);
});

// G. Rechaza un tipo de evento heredado.
prueba("G. Rechaza el tipo de evento toString", () => {
  const errores = validarDatos(
    {
      ...base,
      tipo: "toString",
    },
    hoy,
  );

  assert.ok(errores.tipo);
});

// H. Limita la anticipación a 18 meses.
prueba("H. Aplica el límite máximo de 18 meses", () => {
  const valida = validarDatos(
    {
      ...base,
      fecha: "2028-05-23",
    },
    hoy,
  );

  const invalida = validarDatos(
    {
      ...base,
      fecha: "2028-05-24",
    },
    hoy,
  );

  assert.equal(valida.fecha, undefined);
  assert.ok(invalida.fecha);
});

// I. El nombre debe contener al menos 3 letras.
prueba("I. Valida nombres con letras, tildes y ñ", () => {
  assert.ok(
    validarDatos(
      {
        ...base,
        nombre: "123",
      },
      hoy,
    ).nombre,
  );

  assert.ok(
    validarDatos(
      {
        ...base,
        nombre: "Al",
      },
      hoy,
    ).nombre,
  );

  assert.equal(
    validarDatos(
      {
        ...base,
        nombre: "José Ñandú",
      },
      hoy,
    ).nombre,
    undefined,
  );
});

// J. Rechaza correos con puntos consecutivos.
prueba("J. Rechaza correos con puntos consecutivos", () => {
  const errores = validarDatos(
    {
      ...base,
      correo: "ana@correo..com",
    },
    hoy,
  );

  assert.ok(errores.correo);
});

// ==========================================
// RESUMEN
// ==========================================

console.log(`\n${n} pruebas superadas`);
console.log(`${fallidas} pruebas fallidas`);
console.log(`${n + fallidas} pruebas ejecutadas`);

if (fallidas > 0) {
  process.exitCode = 1;
}
