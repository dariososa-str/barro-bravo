# Inventario técnico · 2026-12-28

Primera parte de la auditoría: qué existe hoy en el código y qué distancia hay hasta el GDD. **No incluye** balance, simulaciones ni propuestas de valores; eso va en `DIAGNOSTICO.md`.

- **Código revisado:** `e6a9540` (`main` y `mazmorra-accion` en GitHub apuntan al mismo commit).
- **Método:** conteos obtenidos ejecutando las tablas del juego con `tests/cargar.js`; reglas leídas por función. No se abrieron imágenes ni se jugó la partida.
- **Pruebas:** 127 de 127 en verde (Node 24, 171 s la tanda completa).
- **Etiquetas:** *Hecho* = visto en código o medido. *Cálculo* = deducido de fórmulas. *Sin verificar* = no comprobado.

## 1. Base técnica

| Aspecto | Hecho |
|---|---|
| Motor | JavaScript sin compilar, scripts clásicos con ámbito global compartido. Three.js r128 |
| Dependencias | Ninguna en npm. Three.js (cdnjs) y tipografías (Google Fonts) se bajan de internet: **sin conexión no hay 3D** |
| Recursos gráficos | No hay archivos: figuras, texturas y efectos se generan por código |
| Audio | También por código: `musica.js` (2 temas: camino y jefe) y `sonidos.js` |
| Plataforma | Navegador. No hay empaquetado de escritorio ni integración con Steam |
| Reglas y pantalla | Separadas: ningún archivo de reglas usa el DOM. Se prueban en Node |
| Azar | Reglas con `rnd`, reemplazable por semilla (`setRnd`, `objetos.js:4`). `Math.random` solo en lo visual y sonoro |
| Tiempo | `cuevaPaso(C, entrada, dt)` avanza con `dt` variable, atado al cuadro. No hay paso fijo |
| Estado | `S` = partida guardada (global en `ui/base.js`); `C` = simulación en curso; `C.ev` = sucesos para la pantalla |
| Guardado | `localStorage`, un personaje por clase, más archivo `barro-bravo.json` en carpeta elegida. `clean()` es una lista blanca |
| Licencia | No hay archivo de licencia |

### Mapa de archivos

| Sistema | Reglas | Presentación |
|---|---|---|
| Combate y simulación | `cueva.js`, `combate.js`, `fisica.js` | `cueva3d.js`, `efectos3d.js`, `ui/cueva.js` |
| Clases, hechizos, furia | `clases.js`, `furia.js` | `clases3d.js`, `figura3d.js`, `anima3d.js`, `ui/clases.js` |
| Criaturas y jefes | `criaturas.js`, `jefes.js` | `bichos3d.js` |
| Biomas especiales | `isla.js`, `selva.js`, `cristal.js`, `maldita.js` | sus pares `*3d.js` |
| Mundo | `pradera.js`, `relieve.js` | `pradera3d.js`, `luz3d.js`, `ui/pradera.js` |
| Mazmorras | `mazmorra.js` | `mazmorra3d.js` |
| Progreso, objetos, economía | `progresion.js`, `objetos.js`, `economia.js`, `datos.js`, `alas.js`, `historia.js` | `ui/paneles.js`, `ui/ventanas.js`, `ui/inicio.js` |
| Guardado | `persistencia.js`, `archivo.js` | `ui/archivo.js` |

## 2. Contenido existente (medido)

| Contenido | Cantidad | Detalle |
|---|---:|---|
| Clases | 5 | Guerrero, Maga, Arquero, Nigromante, Asesina. Sin especializaciones |
| Hechizos | 30 | 6 por clase, rango 1–5, niveles 1, 2, 4, 7, 11 y 16 |
| Furias (definitivas) | 5 | Una por clase |
| Pasivas | 20 | Comunes a todas las clases, rango 1–5 |
| Criaturas | 136 | 19 con marca de jefe. 83 ataques, 12 poderes de élite |
| Jefes con llave | 11 | 7 en cadena y 4 fuera de ella |
| Biomas | 10 | Pradera, bosque, pantano, nieve, desierto, volcán, selva, cristal, tierras malditas e isla de las gallinas |
| Temas de mazmorra | 8 | 4 que rotan por profundidad (hasta 50) y 4 con llave propia |
| Conjuntos | 35 | 7 por clase, todos de 4 piezas, bono con 2 y con 4. 15 son de botín común y 20 exclusivos de un bioma |
| Armas | 40 | 8 por clase; 20 de ellas exclusivas de un bioma |
| Exclusivos por bioma | 10 | 5 armas y 5 conjuntos en cada uno de: isla, selva, cristal y tierras malditas |
| Legendarios | 30 | Uno por hechizo: 45% más de fuerza y 25% menos de espera |
| Alas | 20 | Se fabrican, y **dan estadísticas y vuelo** |
| Rarezas | 5 | Común a legendaria |
| Recursos | 20 | Uno común y uno raro por bioma |
| Mascotas | 8 | **Atacan solas**; incluyen mamut, dientes de sable y pterodáctilo |
| NPC con nombre | 7 | Greda, Pucho, Nina, Bruno, Trueque, Alma, Ramona |
| Encargos | 6 | 5 únicos y 1 de caza repetible, más 10 tipos de misión rotativa |
| Logros | 22 | Sin títulos |

### Mundo medido
Una semilla al azar; los conteos y niveles pueden variar en otras.

- Mapa de 637 × 637 baldosas de 2 m: 1274 m por lado, 1,62 km², de los que **1,20 km² son pisables**.
- 1140 lugares, 260 cofres, 33 tótems de viaje, 28 fogatas, 5 bocas de mazmorra. Generarlo llevó 0,32 s en Node.
- Solo existen los monstruos a menos de 46 m; los lugares se vacían a más de 66 m (`praCerca`).

| Bioma | Lugares | Nivel mínimo de sus lugares |
|---|---:|---|
| Pradera | 106 | 1–9 |
| Bosque | 71 | 5–11 |
| Pantano | 56 | 10–17 |
| Selva | 81 | 14–20 |
| Nieve | 155 | 16–23 |
| Desierto | 154 | 21–29 |
| Volcán | 127 | 29–42 |
| Cristal | 140 | 30–33 |
| Tierras malditas | 208 | 34–39 |
| Isla de las gallinas | 42 | 36–38 |

## 3. Discrepancias que más pesan

1. **Los enemigos acompañan tu nivel.** `praNivel` (`pradera.js:173`) usa tu nivel entre el mínimo del lugar y ese mínimo + 8. Las mazmorras siguen tu nivel − 1 **sin techo** (`cueNivel`, `temaLv`). El GDD pide niveles fijos.
2. **No hay nivel máximo efectivo** (`FLOORMAX` = 100.000) y el contenido del mundo termina en el nivel 50 (mínimo 42 + 8), antes de repetir la historia. Faltan 150 niveles de contenido.
3. **La experiencia pierde sentido pasado ese punto.** *Cálculo:* subir de nivel cuesta entre 27 y 31 criaturas comunes a cualquier nivel si son del tuyo; con enemigos de nivel 50, en el 199 serían unas 121. De 1 a 200 hacen falta 302.082 puntos.
4. **El botín solo cae para tu clase** (`botin`, `cueva.js:37`). Una prueba lo exige y `clean()` **borra** al cargar los objetos de otra clase: hay que cambiar las tres cosas juntas.
5. **La "forja" es otra mecánica.** Hoy funde 3 objetos en 1 de rareza mayor; aparte se sube el nivel del objeto (hasta el tuyo + 5) y se sortean de nuevo **todos** sus bonos. No existen +1 a +5, joyas ni fallos.
6. **Un solo jugador en toda la simulación.** `C.h` aparece 119 veces en 14 archivos. Es el mayor costo estructural del cooperativo.
7. **Mundo por semilla, distinto por personaje.** El GDD pide mapa de referencia y mazmorras fijas hechas a mano; hoy ambas son procedurales.
8. **La historia es otra.** Sello Roto, Rey Hueco y Abuela Greda en lugar de Aldren, la Merma y Edran. La estructura (seis llaves, seis guardianes, jefe final) sí coincide.
9. **Viaje rápido desde el mapa.** Con M se viaja a cualquier tótem encendido desde cualquier sitio. El GDD exige estar junto a un portal.
10. **Hay suerte creciente** en las esencias de jefe (`S.his.f`); el GDD excluye toda garantía por intentos.
11. **Las alas permiten volar** y cruzar agua honda, y **a la isla solo se llega volando**. Quitar el vuelo exige resolver ese acceso.
12. **La muerte en el mundo abierto no cuesta nada.** En mazmorra se pierde 40% del oro, 20% de la experiencia y la mitad de los objetos de esa incursión. No hay durabilidad.

## 4. Estado por sistema

### A. Implementados y aprovechables
Funcionan y su base sirve, aunque reciban contenido nuevo.

| Sistema | Evidencia | Falta para el GDD |
|---|---|---|
| Combate de acción en tiempo real | `cuevaPaso`, `cuevaPega`, `cuevaDuele` | Parada perfecta |
| Ataques anunciados, fases de jefe y élites | `ATAQ`, `jefeIA`, `ELITE` | Resistencias y debilidades |
| Física, líquidos y empujones | `fisica.js`, `aguaPaso` | — |
| Persecución y retorno de monstruos | `praCalma`, estado `vuelve` | Tiempos por tipo: hoy 240 s fijos para los lugares de pelea |
| Aldea segura, fogatas y reaparición | `praderaPaso`, `praderaRevive` | Servicios de Brisavalle |
| Ciclo día/noche y clima | `C.dia` (480 s), `pradera3d.js` | Criaturas y rutinas por horario |
| Figuras, equipo visible y efectos | `figura3d.js`, `efectos3d.js` | Efectos por rama y por mejora |
| Calidad gráfica y medición | `ui/calidad.js` | Nivel ultra, resolución y límite de FPS |
| Guardado con saneamiento y respaldo | `persistencia.js`, `archivo.js` | Migraciones: hoy `clean()` rechaza otra versión |
| Pruebas automáticas y jugador simulado | `tests/`, `explorador.js` | Simulador de progreso a nivel 200 |

### B. Existen, pero requieren modificaciones

| Sistema | Hoy | Objetivo | Tamaño |
|---|---|---|---|
| Niveles y experiencia | Curva lineal, sin tope real | Nivel 200 con ritmo de semanas | Grande |
| Dificultad por zona | Sigue al jugador | Niveles fijos por región y criatura | Mediano |
| Atributos | 4: Fuerza, Agilidad, Vida, Rapidez | 6 propuestos, con puntos libres | Grande |
| Puntos de habilidad | Se elige 1 de 3 opciones al azar por nivel | Árbol con puntos y reinicio pago | Grande |
| Recursos de clase | Hechizos solo con espera; aliento para rodar | Furia, maná, energía, concentración, esencia | Mediano |
| Evasión | La misma rueda para todos | Una por clase | Mediano |
| Definitivas | 5, por clase; cargan con golpes y al recibir daño | 11, por rama; cargan según rol | Mediano |
| Botín | Personal porque hay un jugador; solo tu clase | Otras clases, contribución, caducidad, filtros | Mediano |
| Conjuntos | 35 de 4 piezas, con bono fijo | Familias por rama y banda, 2–5 piezas, bono según nivel | Grande |
| Forja | Fundir, subir nivel y sortear bonos | +1 a +5 con joyas, y encantar una sola propiedad | Grande |
| Tienda | 6 objetos según tu nivel | Vendedores por región, recompra, venta múltiple | Mediano |
| Mundo | 1,20 km² pisables, por semilla | 20–30 veces, continuo | Muy grande |
| Biomas y jefes | 10 biomas, 11 jefes con llave | 9 regiones, 6 guardianes, Kaelen y Aldren | Mediano |
| Mazmorras | Procedurales, 8 temas | Mapas fijos y 4 dificultades | Grande |
| Historia, NPC y misiones | Sello Roto, 7 NPC, 6 encargos | Campaña de Aldren y elenco nuevo | Grande |
| Portales | Viaje desde el mapa | Solo de portal a portal | Chico |
| Muerte | Sin costo en el mundo | Pérdida de experiencia del nivel y durabilidad | Mediano |
| Mascotas | Atacan solas | Recolectan y no combaten | Mediano |
| Alas | Estadísticas y vuelo | Solo cosméticas | Mediano |
| Bestiario | Bajas y ventaja de daño por rango | Porcentajes de botín y buscador | Mediano |
| Controles | 1–6 hechizos, F furia, Q caldo, E interactuar, C campamento; fijos | 1–5, R, Q, E, F, Tab; personalizables | Mediano |
| Audio | 2 temas; volumen de música y de efectos | Música por bioma y jefe; 4 volúmenes | Grande |
| Identidad | "Barro Bravo" en textos, claves y archivo | Valdraz, **sin perder partidas** | Chico, delicado |

### C. A desarrollar desde cero

- **Clases:** 11 especializaciones con misión de nivel 20 y cambio de rama.
- **Equipo:** mejora +1 a +5, Joya del Guardián, durabilidad, encantamiento de una propiedad, transfiguración y tintes.
- **Oficios:** los ocho, con niveles, recetas, herramientas y maestros. Lo único parecido es la fabricación de alas.
- **Economía:** banco de cuenta, intercambio, regalo y recompra.
- **Cooperativo:** red, autoridad del anfitrión, grupos, reanimación, escalado, nivel sincronizado y partidas protegidas.
- **PvP amistoso:** arena de entrenamiento.
- **Mundo:** eventos regionales, pueblos con servicios, rutinas de NPC, monturas.
- **Personaje:** creador de apariencia. Hoy solo se elige clase y nombre, y cada clase tiene un aspecto fijo y admite un único personaje.
- **Interfaz:** menú principal según el concepto, teclas personalizables, panel de grupo, registro de combate.
- **Actividades finales:** Torre de los Desafiantes, Ecos Ancestrales, títulos.
- **Distribución:** empaquetado de escritorio y Steam.

### D. A retirar
- Isla de las Gallinas: bioma 9, Juanchala, la Bóveda, 5 armas, 5 conjuntos y las alas de gallina. Hay menciones en 15 archivos de `js/` y 2 de pruebas.
- Mamut como mascota y como primer jefe (contra Colmillo Rojo), y las demás mascotas prehistóricas.
- Nombres "Rey Hueco" y "Esencia del vacío".

## 5. Riesgos técnicos

| Riesgo | Por qué | Prioridad |
|---|---|---|
| Compatibilidad de partidas | `clean()` descarta campos desconocidos y no hay pasos de migración. Cambiar atributos, conjuntos o claves sin migrar borra progreso | Alta |
| Cooperativo postergado | Cada mecánica nueva escrita contra `C.h` encarece el cambio. Conviene fijar la interfaz de jugadores antes de sumar sistemas | Alta |
| Escala del mundo | *Cálculo:* 25 veces la superficie son unas 3185 baldosas por lado (10,1 millones), en varias capas, y unos 8 s de generación si crece en proporción | Alta |
| Paso variable | Con `dt` atado al cuadro, dos equipos no calculan lo mismo. Obliga a autoridad del anfitrión | Media |
| Dependencia de internet | Three.js y tipografías deben ir incluidas para jugar sin conexión y para Steam | Media, arreglo chico |
| Legibilidad | Archivos de hasta 101 KB con líneas muy largas y ámbito global | Media |
| Identificadores de objetos | `uid` se renumera en cada carga: no sirve como ID estable para comercio o recompra | Media |
| Rendimiento real | *Sin verificar.* `PLAN.md` ya señalaba que falta medir en una placa real | Media |

## 6. Decisiones de Darío (2026-12-28)

1. **Superficie:** medir rendimiento, densidad y tiempo de viaje, y después fijar el tamaño. El 25x queda como techo.
2. **Biomas:** reemplazar selva y cristal por las regiones que faltan (Capital Perdida y Abismo del Rey).
3. **Partidas:** guardado nuevo; las de Barro Bravo quedan intactas y se pueden traer a Valdraz con copia previa (ajustado el 2026-12-28).
4. **Mapa:** fijo, con una semilla única para todos y retoques a mano en los lugares importantes.

## 7. Reproducir

```
node --test tests/*.test.js
```

Los conteos salen de `require('./tests/cargar.js').cargar()` y `Object.keys(...)` sobre `BICHO`, `ATAQ`, `ELITE`, `JEFES`, `HECH`, `PASIVA`, `SETC`, `UNI`, `LEG`, `ALA`, `TEMA`, `PETS`, `GENTE`, `ENCARGO` y `ACH`. Las medidas del mundo, de `praderaNueva(claseNueva('guerrero'))`: `C.map`, `C.R` y `C.props`. La experiencia, de sumar `need(l)` de 1 a 199.
