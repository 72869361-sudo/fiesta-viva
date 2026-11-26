# HALLAZGOS.md

## Reto 1. Caza de errores del cotizador

**Fecha fija de pruebas:** 23/11/2026

**Archivos revisados:**

- `js/cotizador.js`
- `pruebas/cotizador.test.js`

### Hallazgos encontrados

| Caso | Entrada                             | Comportamiento anterior                                                                 | Comportamiento corregido                                                                               | Riesgo                                                                                      |
| ---- | ----------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| A    | Invitados: `1e2` o `0x20`           | Se aceptaban como números válidos mediante `Number()`.                                  | Se rechazan porque no son cifras decimales en el formato permitido.                                    | Permitir formatos numéricos inesperados puede alterar la cantidad de invitados y el precio. |
| B    | Invitados: `050`, `+50` o `20.0`    | Se aceptaban como números enteros.                                                      | Se rechazan los formatos con cero inicial, signo o decimal.                                            | La entrada no respeta el formato numérico solicitado.                                       |
| C    | Invitados: `50`                     | Se aceptaba y se interpretaba como 50.                                                  | Se mantiene válido y genera un total de S/ 4 130.                                                      | No representa un riesgo; se conserva la tolerancia a espacios exteriores.                   |
| D    | Extras: `dj`, `dj`                  | Se contabilizaba dos veces el adicional DJ. El subtotal era S/ 5 300.                   | El adicional se cuenta una sola vez. El subtotal es S/ 4 400 y aparece una sola línea de DJ.           | Se podía cobrar dos veces por el mismo servicio.                                            |
| E    | Extras: `toString` y `constructor`  | Se accedía a propiedades heredadas y el cálculo podía producir `NaN`.                   | Se ignoran las opciones que no son propiedades propias de la lista de extras. El subtotal es S/ 3 500. | Entradas manipuladas podían alterar los cálculos y producir importes inválidos.             |
| F    | Paquete: `constructor`              | Se reconocía una propiedad heredada como si fuera un paquete válido.                    | Se rechaza y se genera un error en el campo paquete.                                                   | Podían utilizarse valores que no corresponden a paquetes autorizados.                       |
| G    | Tipo: `toString`                    | Se reconocía una propiedad heredada como si fuera un tipo válido.                       | Se rechaza y se genera un error en el campo tipo.                                                      | Se podían aceptar tipos de evento inexistentes.                                             |
| H    | Fechas: `2028-05-23` y `2028-05-24` | No existía un límite máximo de anticipación.                                            | Se acepta el 23/05/2028 y se rechaza el 24/05/2028, tomando como referencia el 23/11/2026.             | Se podían programar eventos con una anticipación superior a la permitida.                   |
| I    | Nombres: `123`, `Al` y `José Ñandú` | Se comprobaba principalmente la longitud, por lo que `123` podía aceptarse como nombre. | Se exigen al menos tres letras. Se rechazan `123` y `Al`, y se acepta `José Ñandú`.                    | Se podían registrar nombres sin letras.                                                     |
| J    | Correo: `ana@correo..com`           | Se aceptaba porque la expresión regular no impedía puntos consecutivos.                 | Se rechaza el correo por contener puntos consecutivos.                                                 | Se podían admitir direcciones de correo con formato incorrecto.                             |

### Resultado de las pruebas

- Pruebas originales: 10 superadas.
- Pruebas nuevas: 10 superadas.
- Total: **20 pruebas superadas**.
- Pruebas fallidas después de las correcciones: **0**.

### Medidas aplicadas

1. Se validó el formato decimal de la cantidad de invitados.
2. Se eliminaron los adicionales duplicados.
3. Se verificó que los paquetes, tipos y extras sean propiedades propias de sus respectivos objetos.
4. Se estableció un máximo de 18 meses de anticipación.
5. Se reforzó la validación del nombre y del correo electrónico.
6. Se conservaron los cálculos y resultados de las pruebas originales.

# node pruebas/cotizador.test.js

✔ Datos correctos: sin errores
✔ Nombre corto y correo inválido
✔ Tipo de evento no seleccionado
✔ Fecha con menos de 15 días de anticipación
✔ Fecha inexistente (30 de febrero)
✔ Invitados fuera de rango o decimales
✔ Viernes 18/12/2026, Clásico, 50 invitados, sin extras
✔ Sábado 19/12/2026, Premium, 120 invitados, DJ + fotografía
✔ Extras desconocidos se ignoran
✔ Formato de moneda peruana
✔ A. Rechaza invitados en notación científica y hexadecimal
✔ B. Rechaza invitados con cero inicial, signo o decimal
✔ C. Acepta invitados con espacios alrededor
✔ D. No duplica adicionales repetidos
✔ E. Ignora adicionales toString y constructor
✔ F. Rechaza el paquete constructor
✔ G. Rechaza el tipo de evento toString
✔ H. Aplica el límite máximo de 18 meses
✔ I. Valida nombres con letras, tildes y ñ
✔ J. Rechaza correos con puntos consecutivos

20 pruebas superadas
0 pruebas fallidas
