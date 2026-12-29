# Isla de las Gallinas: qué depende de ella y cómo reemplazarla · 2026-12-29

No es parte del diseño definitivo (01_historia.md): su lugar queda reservado para la isla de origen de la Restitución. **Todavía no se retira**, porque es la única región de los niveles 175–200.

## Ya retirado en D.3
Armas, conjunto, bonificaciones, efectos y figuras de gallina. Los reemplaza el Vigía Ancestral; las piezas viejas se convierten al cargar (`js/vigia.js`).

## Qué sigue dependiendo de la isla

| Parte | Dónde | Qué hacer al retirarla |
|---|---|---|
| Región 175–200, bioma 9 | `BIOMA[9]`, `BIONOM[9]`, `PISLA`, `PISR`, `isla()` en js/pradera.js | Reemplazar en el mismo índice, con los mismos niveles |
| Lugares gerencia, subcapataz y boveda | `LUGAR` en js/pradera.js | Lugares nuevos con los mismos `cap` y `lug` |
| Criaturas y Juanchala | js/isla.js, js/isla3d.js, `BICHO`, `ATAQ` | Criaturas nuevas; conservar las claves viejas en el bestiario guardado (`S.bes`) |
| Jefe fuera de la cadena, posición 7 | `JEFES[7]`, `JEFN` en js/historia.js | **No borrar la posición:** los guardados cuentan llaves y victorias por número. Cambiar su contenido |
| Mazmorra "La Bóveda de Juanchala" (nivel 200) | `TEMA` `corral`, `BOVEDA` en js/mazmorra.js; js/mazmorra3d.js | Tema nuevo con `fijo:200` y `ll:7` |
| Botín del Vigía | `islaBotin`, `islaObjeto`, `VIGR` en js/isla.js y js/vigia.js | Cambiar `VIGR` y quién lo suelta. Selva usa `islaObjeto` e `islaPieza`: moverlas, no borrarlas |
| Ala "Gallina con suerte" | `ALA.gallina`, `RECETA`, js/figura3d.js | Convertirla en otra al cargar, como se hizo con el Vigía |
| Encargos y charlas | Bruno `{isla}`, textos de js/historia.js y js/ui/pradera.js | Reescribir |
| Recursos 9 (comunes y raros) | `REC`, `S.rec.c9` y `r9` | Conservar los índices: Naira los pide para piezas con `b:9` |
| Relieve, sonidos y fauna | js/relieve.js, js/sonidos.js, js/pradera3d.js | Reemplazar. Las gallinas comunes del pueblo se quedan |
| Pruebas | tests/isla, vigia, pradera, selva | Adaptar |

## Condiciones para la sustituta
1. Cubrir 175–200 sin huecos, con lugares repartidos entre los 26 niveles.
2. Tener jefe en el nivel 195 y mazmorra en el 200, con las mismas posiciones guardadas.
3. Mantener el ritmo de experiencia y de objetos (`regiones.js` en 180, 190 y 200).
4. Subir `PGEN` (el mapa se vuelve a armar) y `SAVEV` (migrar alas y lo que cambie de nombre).
5. Si se hace la isla de la Restitución como expansión, los niveles 175–200 pasan al Abismo del Rey, según la tabla de 01.
