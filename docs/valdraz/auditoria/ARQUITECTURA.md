# Arquitectura y cooperativo · 2026-12-28

Tercera parte de la auditoría, sobre `e6a9540`. Lo que está medido lo dice; **lo demás es propuesta y no está aprobado**. El tamaño del mundo se trata en [MUNDO.md](MUNDO.md).

## Resumen

1. **Conviene seguir con JavaScript y Three.js.** Las reglas ya están separadas de la pantalla y no aparece nada que obligue a cambiar de motor.
2. **El cooperativo es viable con un anfitrión que manda.** Una pelea con 8 criaturas ocupa unos 13 KB/s por invitado, sin optimizar.
3. **El obstáculo es que todo supone un solo jugador.** Hay que resolverlo antes de rehacer clases, botín y muerte.
4. **El guardado nuevo es lo primero:** versiones, conversión entre versiones e identificadores estables de objetos.

## 1. Lo que ya ayuda

| Hecho | Por qué sirve |
|---|---|
| Las reglas no tocan la pantalla | Pueden correr en el anfitrión o en un servidor sin gráficos |
| La entrada es un objeto chico: movimiento, golpe, rueda, hechizo, puntería | Es casi el mensaje que mandaría cada invitado |
| La simulación deja sucesos en `C.ev` | Los invitados pueden dibujar a partir de ellos |
| Azar reemplazable por semilla | Con la misma semilla, entrada y paso, el resultado se repite exacto (medido) |

## 2. Mediciones

### Repetibilidad
La misma pelea de 8 segundos a 30, 60 y 144 cuadros por segundo da **tres resultados distintos** (vida enemiga restante: 8233, 8941 y 7761). El paso depende de los cuadros por segundo, así que no se puede simular por separado en cada PC y esperar lo mismo: tiene que decidir uno solo.

### Costo por criaturas activas

| Criaturas | ms por paso | Máximo |
|---:|---:|---:|
| 6 | 0,10 | 0,6 |
| 30 | 0,37 | 0,8 |
| 60 | 0,96 | 1,9 |
| 120 | 3,7 | 6,1 |
| 240 | 13,0 | 20,1 |

A 60 cuadros por segundo hay 16,7 ms para todo, dibujo incluido. Crece más que en proporción porque cada criatura se compara con todas las demás. Diez jugadores separados, con 12 criaturas cada uno, serían unas 120: posible, pero justo en el anfitrión. **Se corrige comparando solo con las vecinas.**

### Tráfico estimado
Estado completo de la pelea, comprimido y enviado 10 veces por segundo:

| Criaturas | Por invitado | Sucesos, sin comprimir |
|---:|---:|---:|
| 8 | 13 KB/s | 1,4 KB/s |
| 40 | 31 KB/s | 5,9 KB/s |

Con 9 invitados, el anfitrión subiría entre 115 y 280 KB/s más los sucesos. Mandar solo lo que cambia lo bajaría bastante. Es un cálculo sin red real: **no contempla demora ni pérdidas**.

*Medido en Node dentro del entorno de pruebas, que suele ser más lento que el navegador. Sirven más las proporciones que los valores absolutos.*

## 3. Qué supone un solo jugador

| Hoy | Debe pasar a ser |
|---|---|
| `C.h`, el luchador (119 usos en 14 archivos) | Una lista de jugadores |
| `C.mios`, `C.areas`, `C.siervos`, `C.tumbas`, `C.fur` | De cada jugador |
| `C.loot`, `C.dones`, `C.pick`, `C.luck`, `C.caldos`, `C.bes`, `C.rec` | De cada jugador |
| `C.room`, `C.cerca`, `C.zv` | De cada jugador |
| `C.over`: si caes, termina todo | Derribado por jugador; termina si caen todos |
| `praCerca`: criaturas cerca **del** jugador | Cerca de cualquiera |
| `claseBlanco`: atacan al jugador o a sus aliados | Elección por amenaza |
| `S` se pasa a 17 funciones de reglas junto con `C` | Cada jugador lleva su `S`; el mundo guarda lo suyo |
| Abrir un menú o elegir un don pausa la simulación | En grupo no puede pausar |
| Los golpes fuertes frenan la simulación un instante (`cuHit`) | Solo un efecto visual |

## 4. Diseño propuesto

### Jugadores
`C.J` es la lista y cada entrada guarda todo lo de la tabla anterior. Para no reescribir 14 archivos de golpe, `C.h` queda un tiempo como atajo al jugador que se está procesando. Las funciones se convierten por archivo, y las pruebas actuales deben seguir pasando en cada paso.

### Autoridad

| Mensaje | Quién lo envía | Qué valida el anfitrión |
|---|---|---|
| `entrada` | Invitado | Rango de valores, ritmo máximo, orden |
| `pedido` (equipar, comprar, mejorar, comerciar) | Invitado | Que el objeto sea suyo, costo, distancia, fuera de combate |
| `foto` | Anfitrión | — |
| `sucesos` | Anfitrión | Lleva `para` si es de un solo jugador, como el botín |
| `resultado` | Anfitrión | Acepta o rechaza un pedido por su identificador |

El invitado nunca envía daño, vida, estadísticas ni objetos. Para que caminar y esquivar se sientan inmediatos, el invitado adelanta su propio movimiento y corrige con la foto. Los golpes los decide siempre el anfitrión. La simulación del anfitrión corre a paso fijo, y el dibujo suaviza entre pasos.

### Guardado

| Bloque | Contenido |
|---|---|
| Sobre | Versión, identificador, fecha y ámbito (`local` o `protegido`) |
| Personaje | Nivel, equipo, mochila, oficios, llaves, misiones |
| Cuenta | Banco, apariencias, logros, opciones |
| Mundo | Jefes del mundo, cofres, eventos |

- Una función de conversión por versión y una prueba por cada una, con una partida de ejemplo.
- Clave nueva. Las partidas de Barro Bravo no se modifican; la persona puede traerlas a Valdraz, con copia previa (decidido el 2026-12-28).
- Identificador único y permanente por objeto (hecho en la etapa A).
- Todo cambio de objetos u oro es una **transacción** con identificador: si llega dos veces, se aplica una.
- Un personaje protegido vive en el guardado del anfitrión y no se exporta a partidas locales. El anfitrión puede alterar sus datos: hay que decirlo, no prometer lo contrario.

### Conexión

| Opción | A favor | En contra |
|---|---|---|
| Navegador con WebRTC | Se prueba sin instalar nada | Necesita un servicio de encuentro y, para algunas redes, un relevo |
| Aplicación de escritorio como anfitrión | Más control | Puertos y firewall en casa de cada uno |
| Red de Steam | Invitaciones y conexión resueltas | Atada a Steam |

**Propuesta:** esconder el transporte tras una interfaz de tres funciones (`envía`, `recibe`, `cierra`), empezar con una versión en memoria para pruebas y seguir con WebRTC. Steam se evalúa en su etapa. *Sin verificar:* costos y límites de cada servicio.

### Servidor dedicado, a futuro
Con lo anterior, sería el mismo código de reglas corriendo en Node sin jugador local. No se construye ahora.

## 5. Motor y distribución

**Propuesta: no migrar.** Cambiar de motor obligaría a rehacer 25 archivos de presentación, las reglas y sus 127 pruebas. Solo lo reconsideraría si, tras optimizar, una PC de gama media no llega a 60 cuadros por segundo con calidad media.

- Incluir Three.js y las tipografías en el proyecto, para jugar sin conexión.
- Empaquetar para escritorio con Electron o similar cuando haya un tramo jugable.
- No actualizar Three.js r128 ahora: hay materiales modificados a mano que dependen de esa versión.

### Recursos y licencias
- Figuras, texturas y sonidos se generan por código: no tienen problema de licencia, pero su estilo tiene un techo.
- Puedo crear por código figuras, efectos y música sintetizada. **No puedo** entregar una banda sonora orquestal grabada ni voces: requieren un músico o material con licencia.
- Antes de distribuir hay que confirmar y registrar las licencias de Three.js y las tipografías, y el origen del logo y del concepto de menú.

## 6. Orden de ejecución

| Etapa | Contenido | Terminada cuando |
|---|---|---|
| **A. Base** | Guardado nuevo con versiones, identificadores estables, Three.js local, nombre Valdraz | Las partidas viejas quedan intactas; una partida de prueba se convierte entre dos versiones; funciona sin internet |
| **B. Jugadores** | `C.J`, datos por jugador, paso fijo | Pasan las 127 pruebas; dos jugadores simulados pelean juntos sin red |
| **C. Progresión** | Nivel 200, zonas fijas, curva de 60 horas efectivas, atributos, enemigos | Se cumplen los criterios de BALANCE.md sección 10 |
| **D. Equipo** | Botín de otras clases, conjuntos escalables, forja +5 | Tiempos de botín y forja medidos de nuevo |
| **E. Tramo jugable** | Brisavalle, primera región, su jefe y elección de rama en el nivel 20 | Una persona llega del 1 al 20 en alrededor de 1 hora efectiva, más la historia |
| **F. Red** | Dos jugadores, luego 4 y 10 | Desconectar en pleno comercio no duplica ni pierde objetos |
| **G. Contenido** | Resto de regiones, oficios, actividades finales | Por región, según MUNDO.md |

La etapa B va antes que C y D a propósito: así clases, muerte y botín se escriben una sola vez.

## 7. Riesgos

| Riesgo | Respuesta |
|---|---|
| B toca casi todas las reglas | Avanzar por archivo, sin mezclarla con cambios de balance |
| Demora de red en un juego de esquivar | Probar con 100 y 200 ms simulados **antes** de sumar contenido grupal |
| Anfitrión débil con 10 jugadores | Vecindad entre criaturas y tope de activas; medir en una PC real |
| 11 ramas, oficios y 9 regiones son mucho para un proyecto chico | Cerrar el tramo jugable antes de ampliar |

## 8. Reproducir

```
node docs/valdraz/auditoria/scripts/costo.js
```
