# Etapa G.1: auditoría gráfica y evolución del renderizado

Fecha: 2026-12-29. Rama `valdraz/prueba-grafica-brisavalle`, sobre `ea47ffc` (D.3). Sin cambio de motor, sin dependencias nuevas y sin recursos externos.

## 1. Cómo se midió
- **Equipo:** Ryzen 7 5700X y RX 6700 XT de Darío. Las mediciones salen de un Chromium automatizado y sin ventana, que usa la placa real (Direct3D 11) y sin límite de cuadros. **No son una partida jugada por una persona:** falta comprobarlo en una ventana normal, con monitor y sincronía vertical.
- **Reproducible:** `docs/valdraz/auditoria/scripts/graficos.py` (`fotos`, `medir`, `costos`, `fugas`). Azar, mapa (semilla 777), hora y cámara fijos; perfil de navegador vacío en cada corrida. No se usó ninguna partida personal.
- **Error de la medida:** la placa cambia sola de velocidad. Entre corridas iguales hay diferencias de hasta un 10%, y en combate y mazmorra bastante más. Las diferencias menores que eso no significan nada.
- **Estimado, no medido:** la memoria de video. El navegador no la informa; se calcula sumando tamaños.

## 2. Diagnóstico de lo que había
| Área | Estado en D.3 |
|---|---|
| Motor | Three.js r128 (lib/), WebGL 2, scripts clásicos sin compilar |
| Escena | `cueva3d.js` une cámara, sol, figuras y efectos; `pradera3d.js` (mundo) y `mazmorra3d.js` arman por zonas alrededor del jugador y sueltan lo lejano |
| Geometría | Formas hechas por código; árboles, pasto y piedras en mallas instanciadas |
| Materiales | Sombreado de dibujo con rampa de 4 escalones y contorno de tinta negro |
| Animación | Huesos propios con resortes, sin piel deformable |
| Luz y sombra | Sol, luz de cielo y de 1 a 3 faroles; un mapa de sombra de 1024 |
| Imagen final | Resplandor y color final propios; sin compresión de brillos, sin oclusión |
| Recursos | Las geometrías del mundo no se liberaban al cambiar de mundo o mazmorra |

**Lo que impedía llegar a la referencia:** verdes fluorescentes y brillos quemados por falta de mapeo tonal; suelo liso y borroso con bordes redondos; árboles como globos; contornos negros gruesos; sombras duras y objetos que parecían flotar.

**Se conserva:** la arquitectura por zonas, las mallas instanciadas, el paso fijo de simulación a 1/60 (independiente de los FPS), el resplandor selectivo, el zoom y los contornos.

**¿Alcanza Three.js?** Sí. El estilo depende de luz, color y materiales, y hay margen de rendimiento. No recomiendo cambiar de motor ni de versión en esta etapa. Lo que falta para igualar la ilustración es arte (casas, estandartes, personajes), no capacidad del motor.

## 3. Lo que se implementó
| Mejora | Dónde |
|---|---|
| Color en espacio lineal y un único mapeo tonal, con hora del día | `luz3d.js` (`TONO`, `tono`) |
| Oclusión ambiental de media resolución con desenfoque que respeta bordes: asienta casas, piedras y personajes | `luz3d.js` (`mira`, `alisa`) |
| Sombras más definidas y de borde suave, sin temblor al caminar | `luz3d.js`, `cueva3d.js` |
| Suelo pintado: hierba, tierra, grava, hojas caídas, musgo y bordes rotos | `luz3d.js` (`TIERRA`, `pasT`) |
| Pinceladas sobre madera, piedra, paja y tela | `luz3d.js` (`pinta`, `pinT`) |
| Rampa de luz suave con transición cálida, y luz de borde fuerte en figuras y leve en escenario | `figura3d.js` |
| Contorno más fino y teñido del color de la pieza | `figura3d.js`, `pradera3d.js`, `mazmorra3d.js` |
| Copas con hojas, otoño cerca del pueblo, piedras talladas, casas de piedra y paja en capas, faroles, fogata por capas | `pradera3d.js`, `taller3d.js` |
| Paletas apagadas en las demás regiones, sin tocar su forma | `pradera3d.js` (`sobrio`) |
| Niebla leve que empieza detrás del jugador con cualquier zoom | `cueva3d.js` |
| Lo que tapa al jugador se vuelve calado de a poco | `luz3d.js` (`vela`) |
| Calidad Ultra, y todos los efectos reunidos en una tabla | `ui/calidad.js` (`CALQ`) |
| Corregida la fuga de geometrías al cambiar de mundo (existía desde antes) | `cueva3d.js` |

Cada efecto se apaga solo desde la consola del navegador para comparar: `CV3.efecto('ao', false)`. Nombres: `ao`, `pincel`, `borde`, `brillo`, `niebla`, `vela`.

**Fuera de lo gráfico cambió una sola cosa:** el guardado acepta el valor 4 (Ultra) en la preferencia de calidad (`S.cal`). No cambia la versión del guardado. No se tocaron balance, botín, forja, IA, colisiones, mazmorras ni cooperativo.

### Calidades
| | Baja | Media | Alta | Ultra |
|---|---|---|---|---|
| Sombras | no | 1024 | 1536 | 2560 |
| Oclusión (muestras) | no | no | 9 | 16 |
| Resplandor y color final | color sin resplandor | medio | completo | completo |
| Distancia extra de escenario | 5 | 7,5 | 10,5 | 16 |
| Pasto | 35% | 60% | 100% | 135% |
| Faroles con luz | 1 | 3 | 3 | 3 |

La calidad automática nunca elige Ultra. Preparado para un menú futuro: sombras, distancia, vegetación, oclusión, resplandor y resolución interna (`tope`) ya son valores sueltos de `CALQ`. Faltan antialias configurable, límite de FPS, partículas como opción propia y reflejos.

## 4. Las 12 técnicas
| Técnica | Estado tras G.1 | Viabilidad | Beneficio visual | Costo por cuadro | Complejidad | Depende de | Prioridad | Etapa |
|---|---|---|---|---|---|---|---|---|
| 01 Mallas esculpidas | No. Formas por código | Sí, con glTF y su cargador | Alto en casas y personajes cercanos | Medio | Alta | Modelos propios o con licencia | Media | G.2 (una casa de prueba), después G.3 |
| 02 Esqueletos y rigging | Huesos sin piel deformable | Sí (`SkinnedMesh`) | Alto en ataques | Medio, por personaje | Muy alta | 01 | Media | G.3 |
| 03 Ruido procedural | **Hecho** | Sí | Muy alto | Dentro del error a 0,2 ms | Media | Nada | Hecha | G.1 |
| 04 Oclusión ambiental | **Hecho** en alta y ultra | Sí | Alto | Dentro del error a 0,3 ms | Media | Textura de profundidad | Hecha | G.1 |
| 05 Sombras suaves | **Mejorado** | Sí | Alto | 0,4 a 2,1 ms: lo más caro | Baja | Nada | Hecha; optimizar | G.2 |
| 06 Contorno de tinta | **Mejorado** | Sí | Alto | Va incluido en la geometría | Baja | Nada | Hecha | G.1 |
| 07 Dispersión subsuperficial | Aproximada con la rampa cálida | Solo aproximada | Bajo desde esta cámara | Nulo | Baja | Nada | Suficiente así | — |
| 08 Reflejos planares | No | Posible, redibuja la escena | Bajo desde arriba | Alto | Media | `Reflector` | Descartar; reflejo falso en agua | G.4 |
| 09 Luz de borde | **Hecho** | Sí | Alto: separa al jugador del fondo | Dentro del error | Baja | Nada | Hecha | G.1 |
| 10 Niebla volumétrica | Niebla simple mejorada | Real: cara. Falsa por capas: sí | Medio, en mazmorras | Alto o bajo según el caso | Media | Nada | Baja | G.4, por capas |
| 11 Resplandor | **Conservado y ajustado** | Sí | Alto en fuego y hechizos | No aislado | Baja | Nada | Ajustar con auras de +5 | G.3 |
| 12 Mapeo tonal | **Hecho** | Sí | Muy alto | No aislado | Media | Nada | Hecha | G.1 |

## 5. Rendimiento
### Alta, 1920x1080, antes y después medidos uno detrás del otro
| Escena | FPS promedio | FPS del 1% peor | Cuadro (ms) | p99 (ms) | GPU (ms) | Llamadas | Triángulos |
|---|---|---|---|---|---|---|---|
| Brisavalle | 213 → 161 | 130 → 99 | 4,70 → 6,23 | 6,4 → 8,9 | 3,33 → 4,44 | 323 → 330 | 1,03 M → 1,48 M |
| Brisavalle de noche | 214 → 157 | 159 → 110 | 4,67 → 6,35 | 6,0 → 8,7 | 3,21 → 4,56 | 323 → 330 | 1,03 M → 1,48 M |
| Vegetación | 426 → 378 | 211 → 194 | 2,35 → 2,64 | 4,3 → 4,6 | 1,50 → 1,61 | 92 → 101 | 0,74 M → 2,18 M |
| Combate | 282 → 315 | 92 → 134 | 3,55 → 3,17 | 9,7 → 6,9 | 2,43 → 2,11 | 82 → 88 | 0,39 M → 0,73 M |
| Zoom lejano | 196 → 146 | 96 → 66 | 5,11 → 6,86 | 9,5 → 13,6 | 3,52 → 5,03 | 325 → 333 | 1,11 M → 1,64 M |
| Mazmorra | 255 → 409 | 110 → 178 | 3,92 → 2,44 | 8,9 → 5,4 | 2,70 → 1,36 | 88 → 90 | 0,16 M → 0,18 M |

El pueblo cuesta un 25% más. **Las subidas en combate y mazmorra no son una mejora real:** en otras corridas la mazmorra nueva dio 277 y la anterior 294.

### Las cuatro calidades (FPS promedio, después)
| Escena | Baja 1080p | Media 1080p | Alta 1080p | Alta 1440p | Ultra 1440p |
|---|---|---|---|---|---|
| Brisavalle | 328 (era 518) | 192 (era 232) | 161 (era 213) | 164 (era 160) | 139 |
| Zoom lejano | 287 (era 437) | 177 (era 214) | 146 (era 196) | 156 (era 150) | 124 |
| Combate | 370 (era 537) | 302 (era 306) | 315 (era 282) | 278 (era 220) | 226 |

Alta a 1440p rinde igual que a 1080p: en el pueblo limita la cantidad de objetos, no los píxeles.

**Objetivos orientativos:** alta 1080p a 120 FPS y ultra 1440p a 60 FPS, cumplidos en promedio en esta placa y en estas escenas. El 1% peor baja a 99 FPS en el pueblo y a 66 con zoom lejano: ahí se notará algún cuadro suelto por debajo de 120.

### Otros datos
| | Antes | Después |
|---|---|---|
| Carga (navegador vacío, servidor local) | 2,7 a 3,0 s | 3,5 a 3,8 s |
| Programas de sombreado (pueblo) | 26 | 32 |
| Texturas vivas (pueblo) | 26 | 31 |
| Mallas visibles / totales (pueblo) | 532 / 793 | 536 / 797 |
| Memoria de JavaScript (pueblo) | 134 MB | 133 MB |
| Video: geometría y texturas de escena (estimado) | 45 MB | 46 MB |
| Video: lienzos y sombras a 1080p en alta (estimado) | unos 125 MB | unos 150 MB |
| Geometrías tras 7 vueltas por mundos y mazmorra | de 143 a 220, creciendo | 39, fijas |

**Costo por efecto** (mediana de tomas alternadas, alta 1080p): sombras 1,1 a 2,1 ms en el pueblo y 0,4 en el bosque; oclusión 0,3 y pinceladas 0,2 en el bosque, invisibles en el pueblo; partículas unos 0,5 ms con 16 explosiones por segundo, mucho más que una pelea normal; borde y calado por debajo del error, de unos 0,2 ms.

## 6. Validación
- 211 de 211 pruebas, repartidas en seis grupos simultáneos. Después solo cambió el color de dos luces en `cueva3d.js`; se repitió la prueba que lee ese archivo.
- Consola: sin errores del juego. Quedan un 404 y el aviso de audio del navegador, ambos anteriores. Se corrigieron los avisos de `defines` que había antes.
- Ningún pedido a internet durante capturas, mediciones y revisión.
- Guardado en perfil aislado: Ultra, nivel, clase y semilla se conservan tras recargar tres veces.
- Las cuatro calidades cambian en marcha sin errores y los seis interruptores cambian la imagen.
- Avisos rojos, explosiones, hielo y rayos: comparados antes y después. Se leen igual o mejor, porque el suelo ya no compite en color. Lo revisó Claude en capturas, no una persona jugando.
- `tests/galeria.html` sigue funcionando sin el acabado nuevo.

## 7. Comparaciones
Misma posición, resolución (1600x900), zoom y hora. En `capturas_g1/`: [Brisavalle](capturas_g1/aldea.jpg), [de noche](capturas_g1/aldea_noche.jpg), [casas](capturas_g1/casas.jpg), [vegetación](capturas_g1/vegetacion.jpg), [combate](capturas_g1/combate.jpg), [jefe](capturas_g1/jefe.jpg), [avisos y hechizos](capturas_g1/avisos_y_hechizos.jpg), [personaje](capturas_g1/personaje.jpg), [zoom cercano](capturas_g1/zoom_cerca.jpg), [zoom lejano](capturas_g1/zoom_lejos.jpg), [detrás de una casa](capturas_g1/detras.jpg), [mazmorra](capturas_g1/mazmorra.jpg), [demás regiones](capturas_g1/biomas.jpg), [calidades](capturas_g1/calidades.jpg). Los animales y las mariposas se mueven solos y no coinciden.

## 8. Limitaciones
- Brisavalle sigue siendo la aldea de siempre con otra piel: faltan casas de dos aguas, estandartes, empedrado y desnivel. Eso es la reconstrucción, fuera de esta etapa.
- Los personajes conservan su forma y sus animaciones.
- Las alas de Alma muestran un borde punteado a media distancia. Ya pasaba antes.
- En la mazmorra de lava las grietas quedaron algo deshilachadas.
- Algunas piezas siguen planas: tiendas, hongos, tótems y arbustos de bayas.
- La interfaz no se tocó y ahora desentona con el mundo.
- Baja perdió un tercio de sus FPS. En placas integradas no se midió.

## 9. Recursos externos
No se usó ninguno. Harían falta solo para subir otro escalón; nada se compra ni descarga sin autorización.

| Recurso | Para qué | Formato y resolución | Prioridad | Dónde y licencia | Alternativa por código |
|---|---|---|---|---|---|
| Casa medieval modular | Brisavalle | glTF, hasta 5.000 triángulos, textura 1024 | Alta | Modelo propio en Blender, o CC0 (Kenney, Quaternius) verificando cada licencia | Seguir con formas por código |
| Personaje base con esqueleto | Las cinco clases | glTF, hasta 12.000 triángulos, textura 2048 | Media | Encargo con cesión de derechos | Figuras actuales |
| Animaciones de combate | Ataque, esquiva, muerte | glTF, 30 cuadros por segundo | Media | Encargo; revisar los términos antes de usar bibliotecas | `anima3d.js` |
| Texturas pintadas a mano | Piedra, madera, paja | PNG, 512, sin costuras | Baja | Propias o CC0 | Las actuales, generadas |

## 10. Prioridades de G.2
Fijadas por Darío el 2026-12-29. **G.2 no está empezada:** la prueba manual terminó con G.1.1 aprobada, y Darío define la dirección visual antes de autorizarla. El punto de partida de cada una sale de esta etapa; el orden dentro de G.2 y las cifras meta se acuerdan al empezar.

1. **Optimizar sombras y rendimiento en calidad Baja.** Las sombras cuestan de 0,4 a 2,1 ms y en el pueblo limita la cantidad de objetos (536 mallas visibles), no los píxeles. Baja pasó de 518 a 328 FPS en Brisavalle y no tiene sombras, así que son dos problemas distintos. Ideas: juntar piezas quietas, no proyectar sombra de lo diminuto y revisar qué le cuesta a Baja el material nuevo. Falta medir en una placa integrada.
2. **Rediseñar la interfaz** para que sea coherente con la nueva dirección artística. Hoy usa paneles claros y botones planos de colores vivos.
3. **Mejorar personajes, criaturas y animaciones.** Conservan las formas y los movimientos de antes. Si incluye modelos o esqueletos externos, ver la sección 9 y pedir autorización antes.
4. **Reconstruir Brisavalle de a poco,** empezando por una casa y una plaza de muestra. Con esa muestra se decide entre modelos por código o hechos en Blender antes de seguir.
5. **Corregir el borde punteado de las alas de Alma.** Es anterior a G.1 y se ve a media distancia. La causa no está investigada.
