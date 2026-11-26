// Pruebas automáticas del cotizador. Ejecutar: node pruebas/cotizador.test.js
"use strict";
const assert = require("node:assert/strict");
const { validarDatos, calcularCotizacion, formatearSoles } = require("../js/cotizador.js");

let n = 0;
function prueba(nombre, funcion) {
  try {
    funcion();
    n++;
    console.log(`✔ ${nombre}`);
  } catch (error) {
    console.error(`✘ ${nombre}`);
    throw error;
  }
}
const base = {
  nombre: "Ana Torres", correo: "ana@correo.com", tipo: "boda",
  fecha: "2026-12-18", invitados: 50, paquete: "clasico", extras: []
};
const hoy = new Date(2026, 10, 26);

prueba("Datos correctos: sin errores", () => {
  assert.deepEqual(validarDatos(base, hoy), {});
});
prueba("Nombre corto y correo inválido", () => {
  const e = validarDatos({ ...base, nombre: "Al", correo: "correo" }, hoy);
  assert.ok(e.nombre && e.correo);
});
prueba("Tipo de evento no seleccionado", () => {
  assert.ok(validarDatos({ ...base, tipo: "" }, hoy).tipo);
});
prueba("Fecha con menos de 15 días de anticipación", () => {
  assert.ok(validarDatos({ ...base, fecha: "2026-12-10" }, hoy).fecha);
});
prueba("Fecha inexistente (30 de febrero)", () => {
  assert.ok(validarDatos({ ...base, fecha: "2027-02-30" }, hoy).fecha);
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
  const c = calcularCotizacion({ ...base, fecha: "2026-12-19", paquete: "premium", invitados: 120, extras: ["dj", "foto"] });
  assert.equal(c.subtotal, 16830);
  assert.equal(c.igv, 3029.4);
  assert.equal(c.total, 19859.4);
  assert.equal(c.esSabado, true);
  assert.equal(c.detalle.length, 4);
});
prueba("Extras desconocidos se ignoran", () => {
  const c = calcularCotizacion({ ...base, extras: ["dj", "fuegosArtificiales"] });
  assert.equal(c.subtotal, 4400);
});
prueba("Formato de moneda peruana", () => {
  assert.match(formatearSoles(19859.4), /^S\/\s19,859\.40$/);
});
console.log(`\n${n} pruebas superadas`);
