# Fiesta Viva · Sitio web con cotizador de eventos

Proyecto del Laboratorio 13 de Desarrollo de aplicaciones web I.
Empresa ficticia creada con fines académicos.

## Cómo ejecutarlo
1. Descomprime `fiesta-viva.zip`.
2. Abre la carpeta `fiesta-viva` en Visual Studio Code.
3. Instala la extensión **Live Server** si todavía no la tienes.
4. Haz clic derecho sobre `index.html` y selecciona **Open with Live Server**.
5. El sitio se abrirá en el navegador.

## Pruebas del cotizador
Se requiere Node.js 18 o superior. Abre una terminal en la carpeta del proyecto y ejecuta:

```bash
node pruebas/cotizador.test.js
```

El archivo `js/cotizador.js` contiene las reglas de negocio sin manipular el DOM; por eso puede probarse directamente con Node.js.

## Estructura
- `index.html` · página principal.
- `css/estilos.css` · estilos responsive mobile-first.
- `js/cotizador.js` · tarifas, validación y cálculo.
- `js/app.js` · menú, formulario y resumen.
- `img/` · imágenes JPG y WebP, logotipo y favicon.
- `pruebas/cotizador.test.js` · 10 pruebas automáticas.
- `.github/copilot-instructions.md` · reglas del proyecto para asistentes de IA.

## Reglas del cotizador
- Paquetes: Esencial S/ 45, Clásico S/ 70 y Premium S/ 110 por invitado (sin IGV).
- Adicionales: DJ S/ 900, fotografía S/ 1 200, hora loca S/ 650, animación infantil S/ 500 y mesa de postres S/ 750.
- Entre 20 y 500 invitados, en números enteros.
- Anticipación mínima: 15 días.
- Recargo de sábado: 10 % sobre paquete más adicionales.
- IGV: 18 % sobre el subtotal.

## Seguridad y accesibilidad
Los datos ingresados se escriben en el resumen mediante `textContent` y nodos creados con `createElement`; no se usa `innerHTML` para contenido del usuario. El menú móvil actualiza `aria-expanded`, los campos tienen etiquetas y mensajes de error, y el sitio incluye foco visible y enlace para saltar al contenido.

## Uso de inteligencia artificial
- Asistente de código: estructura HTML, estilos y funciones del cotizador.
- Todo el código generado fue revisado, corregido y probado.
- Corrección de seguridad: cualquier propuesta que utilizara `innerHTML` con el nombre del cliente se reemplazó por `textContent` y `createElement` para prevenir XSS.
- Textos: borradores de servicios y descripción SEO revisados.
- Imágenes: se utilizaron las ilustraciones de referencia proporcionadas para el laboratorio; no representan eventos reales.

## Git (opcional)
```bash
git init
git add .
git commit -m "feat: landing de Fiesta Viva con cotizador"
```

La empresa y sus datos de contacto son ficticios y se incluyen únicamente con fines académicos.
