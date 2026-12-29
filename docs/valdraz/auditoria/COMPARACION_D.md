# Etapa D.2: cierre de equipo, botín, conjuntos y forja · 2026-12-29 (vigente)

Parte del commit `6c638ac`. Lo de la etapa D, más abajo, queda como historia: donde se contradigan, vale esta sección.

**Medido**: con las reglas reales y un jugador simulado. **Estimado**: calculado con ritmos medidos. **Supuesto**: una persona rinde la mitad que el simulador; nadie lo comprobó jugando. Los valores se cambian en `js/balance.js`.

## Antes y después

| Tema | Etapa D | D.2 | Por qué |
|---|---|---|---|
| Horas al nivel 200 (medido; 100 corridas, 5 h simuladas) | 58,3 (clases 53 a 68) | **58,4** (52 a 66) | La curva de experiencia no se tocó |
| Todo en +5 frente a +0 | +43% de poder | **+35%** | Se comparó 25, 30, 35, 43 y 55%: con 35% una pieza +3 rinde, y el jefe baja de 46 a 39 s |
| Equipo óptimo frente al promedio (nivel 100) | unas 5 veces | **3,6 veces** | Lo trivial venía de la rareza: Épica 1,7 a 1,6 y Legendaria 2,1 a 1,8 |
| Éxito de +1 a +5 | 100/95/85/70/50% | 100/90/80/65/50% | Los tuyos |
| Botín propio | 60% | 70%, y 7,5% por cada otra clase | Un conjunto elegido: mediana 55 objetos, 1,4 h (p90 2,9 h) |
| Joya del Guardián | 5%, sirve para todo | 15%, con cuatro grados | Ver abajo |
| Joyas que cuesta mejorar | casi fijas (×1 a ×3) | crecen de ×1 a ×13 con el nivel | Antes sobraban; también caen más por nivel (×1 a ×5) |
| Bonos de conjunto | 3 y 5 piezas iguales para todos | 12 estilos con su propio 2/3/4/5 | Cada familia tiene una razón |
| Agilidad y Rapidez del equipo | la primera no daba crítico; la segunda no servía desde el nivel 130 | sirven siempre | |
| Fuerza, Agilidad, Vitalidad y Rapidez | una tirada valía de 1,4 a 7,8% | de 2,0 a 5,6% | La Vitalidad dominaba |
| Retemplar | cambiaba todo, sin límite | Naira: un atributo, una vez por objeto | |
| Límites | sin tope común | rendimiento decreciente en las estadísticas de `LIMITE` | Sin invulnerables ni curación infinita |

## Poder y duración de las peleas (medido, promedio de las cinco clases)

Poder frente a ir sin equipo. Jefe: segundos y, entre paréntesis, vidas perdidas. Todos con equipo de su nivel.

| Nivel | Común | Promedio | Conjunto +0 | Conjunto +3 | Conjunto +5 | Óptimo |
|---:|---|---|---|---|---|---|
| 1 | ×1,7 · 35 s (0,6) | ×3,7 · 22 s (0,2) | ×4,1 · 22 s | ×4,7 · 20 s | ×5,3 · 21 s (0,2) | ×47 · 5 s |
| 10 | ×3,1 · 55 s (1,4) | ×8,0 · 31 s (0,4) | ×8,9 · 32 s | ×10,4 · 29 s | ×11,8 · 27 s (0,3) | ×41 · 8 s |
| 20 | ×3,7 · 73 s (2,0) | ×9,9 · 41 s (0,8) | ×10,6 · 39 s | ×12,5 · 34 s | ×14,2 · 31 s (0,4) | ×45 · 13 s |
| 50 | ×4,6 · 157 s, gana 45% | ×12,6 · 51 s (1,0) | ×13,5 · 46 s | ×15,9 · 42 s | ×18,0 · 37 s (0,7) | ×44 · 14 s |
| 75 | ×5,2 · 126 s, gana 75% | ×14,4 · 48 s (0,9) | ×15,3 · 39 s | ×18,1 · 41 s | ×20,6 · 35 s (0,7) | ×50 · 16 s |
| 100 | ×5,4 · 84 s (2,6) | ×14,7 · 47 s (0,8) | ×16,1 · 46 s | ×19,0 · 44 s | ×21,8 · 39 s (0,6) | ×53 · 16 s |
| 125 | ×5,8 · 85 s (2,5) | ×16,1 · 47 s (0,8) | ×17,3 · 43 s | ×20,6 · 42 s | ×23,5 · 38 s (0,6) | ×56 · 13 s |
| 150 | ×5,2 · 86 s (2,2) | ×14,2 · 46 s (0,8) | ×15,2 · 42 s | ×18,0 · 39 s | ×20,6 · 36 s (0,5) | ×48 · 14 s |
| 175 | ×4,9 · 88 s (2,4) | ×13,6 · 51 s (0,9) | ×14,6 · 46 s | ×17,3 · 41 s | ×19,8 · 39 s (0,6) | ×44 · 19 s |
| 200 | ×4,6 · 91 s (2,4) | ×12,0 · 54 s (0,9) | ×12,9 · 50 s | ×15,2 · 44 s | ×17,4 · 40 s (0,7) | ×39 · 20 s |

- "Óptimo" es legendario en todo, conjunto de región, alas y +5. Entre el nivel 1 y el 20 no se consigue en la práctica. Desde el 20, el jefe dura de 13 a 20 s: fuerte, pero **sigue siendo rápido**; subir la vida de los jefes es otra decisión.
- Élites con equipo promedio: de 2 a 9 s. Manadas: de 6 a 9 s.
- Por clase, con promedio en el nivel 200, el jefe cae entre 48 s (Arquero) y 58 s (Maga). En niveles medios la distancia es mayor: en el 75, 31 s contra 63 s (Guerrero). Con cuatro peleas por casilla, diferencias de pocos segundos son azar.
- Grupo (`grupo.js`, nivel 100): el mismo jefe cae en 39 s con uno, 19 s con dos y 11 s con cuatro. **La vida de los jefes todavía no crece con el grupo**. Cada uno cobra sus propias joyas.

## Conjuntos (`conjuntos.js`, nivel 100)

Una familia es una línea de `creaFamilia`: nombre, tramo, especialización y estilo. Las piezas se generan a cualquier nivel y los bonos escalan solos. Especializaciones en `ESPEC` (11, dos con nombre provisorio), tramos en `TRAMOF` (20, 50, 75, 100, 135, 170) y estilos en `ROL` (12). No se crearon familias definitivas ni subclases.

- Conjunto de 4 frente a las mismas piezas sin conjunto: de ×1,19 a ×1,31. De 5: de ×1,20 a ×1,33. Dentro de cada clase, el mejor supera al peor entre 6 y 10%.
- Combinar 2 + 3: de ×1,16 a ×1,21. Es una opción, no la obligada.
- Mezclar niveles no rinde: cada tramo cuenta según la pieza más floja (mínimo 25%).
- Una tirada media de atributo suma entre 0,8% (esquiva) y 5,6% (Vitalidad) de poder; la mayoría, entre 1,2 y 2,6%.

## Botín y vida del equipo (`vida.js`; estimado para una persona, un personaje por clase)

| Niveles | Horas | Útiles por hora | Entre mejoras de 3% o más | Dura una pieza, sin mejorar / a +3 / a +5 | Joyas gastadas a +3 / a +5 |
|---|---:|---:|---:|---|---|
| 1–20 | 0,9 | 16 | 4 min | 0,2 / 0,1 / 0,1 h | 156% / 156% |
| 20–50 | 3,5 | 6 | 12 min | 0,5 / 0,4 / 0,4 h | 102% / 102% |
| 50–100 | 11,5 | 2 | 46 min | 1,6 / 1,3 / 2,2 h | 53% / 157% |
| 100–150 | 18,5 | 0,8 | 132 min | 2,5 / 3,5 / 7,0 h | 23% / 71% |
| 150–200 | 25,6 | 0,5 | 226 min | 7,2 / 6,6 / 9,4 h | 19% / 56% |

Porcentaje de lo que cae farmeando; pasa de 100% porque desmantelar devuelve joyas. En 1–50 la prueba nunca pasa de +3.

- Unos 39 objetos por hora: 4% comunes, 59% buenos, 23% raros, 13% épicos y 0,1% legendarios. La mochila se llena cada 37 a 42 minutos sin venta automática.
- **¿Conviene mejorar?** Desde el nivel 20, llevar todo a +3 da entre 13 y 24% más poder medio, y a +5 entre 20 y 29%. Antes del 20 no se nota: las piezas duran minutos.
- Una pieza nueva en +0 parecía peor que la puesta en +3. La tarjeta ahora también compara a igual mejora.
- **Del 100 al 200 hay pocas mejoras** (una cada 2 a 4 horas farmeando; faltan sumar jefes y cofres). No cambié las probabilidades.

## Forja (`equipo.js`)

| Pieza | Nivel | Intentos | Monedas | Joyas | Horas juntando ambas a la vez (p90) |
|---|---:|---:|---:|---:|---|
| Rara a +3 | 20 | 3,3 | 269 | 5 | 0,15 (0,20) |
| Rara a +3 | 100 | 3,4 | 6.316 | 23 | 0,26 (0,33) |
| Rara a +5 | 50 | 8,5 | 8.399 | 66 | 1,1 (2,0) |
| Rara a +5 | 100 | 8,4 | 32.933 | 109 | 1,2 (2,2) |
| Rara a +5 | 200 | 8,5 | 65.710 | 285 | 1,9 (3,4) |
| Épica a +5 | 200 | 8,5 | 85.987 | 286 | 1,9 (3,4) |

Cinco piezas a +5 en el nivel 200: unas 9 a 10 horas de farmeo. La ventaja de una Rara +3 sobre una sin mejorar dura 2 niveles en el 10, 6 en el 50, 12 en el 100 y 23 en el 200; la de +5, 3, 11, 22 y 43.

### Joya del Guardián: jefes para no arriesgar nunca la pieza

| Probabilidad | Una pieza: media / mediana / p90 / p95 | Cinco piezas |
|---:|---|---|
| 5% | 40 / 27 / 92 / 121 | 200 / 188 / 323 / 364 |
| 10% | 20 / 14 / 45 / 57 | 100 / 93 / 161 / 183 |
| **15%** | **14 / 10 / 31 / 40** | **67 / 63 / 106 / 123** |
| 20% | 10 / 7 / 22 / 28 | 50 / 47 / 80 / 91 |

- No es obligatoria: sin ella se gastan más joyas (en el nivel 200, 286 contra 223), nunca la pieza.
- Grados I a IV por nivel del jefe (hasta 50, 100, 150 y 200): repetir el primer jefe no sirve para una pieza de nivel 200.
- Cada jugador tira por separado, máximo una por jefe. Un grupo no la recibe con más probabilidad, pero vence antes al jefe. Las guaridas tardan 4 minutos en volver; las mazmorras no tienen espera (riesgo de repetirlas sin parar).

## Naira, economía y guardado
- Naira está en la aldea. Se elige el atributo, sale otro de la misma categoría y se ve antes qué puede salir. Cuesta monedas y materiales de la región donde cayó la pieza. Queda marcado en el objeto (`rt`) para siempre.
- Lo comprado al mercader no da joyas al desmantelarlo: así no se convierten monedas en joyas sin límite.
- Guardado versión 6, con copia previa. Las Joyas del Guardián viejas pasan al grado del nivel del personaje. Dos copias exactas del mismo objeto se consideran un duplicado y queda una; dos objetos distintos con el mismo identificador se conservan los dos.
- `aspectoDe` entrega mejora, rareza, familia y apariencia al dibujo. No se hizo ningún efecto visual.

## Resuelto con mediciones
Tabla de poder 3/7/11/16/21%; bono 1/2/3% por todo en +2/+3/+5; 15% con grados; multiplicadores de rareza; requisito de nivel − 5; peso de cada atributo; botín 70/7,5; costo en joyas por nivel; bonos por estilo.

## Espera tu aprobación
1. **Poder de la forja:** dejé 3/7/11/16/21% en lugar de tu referencia 4/8/13/20/30%, que daba +55% con el bono de conjunto (+42% sin él).
2. **Grados de la Joya del Guardián** (no estaban en el pedido).
3. **Conjuntos actuales** como generales desde el nivel 1, o reservarlos para 1–19 cuando existan los de especialización.
4. **Ritmo de mejoras del 100 al 200:** más hallazgos o dejarlo así.
5. **Nombres** de las dos especializaciones del Arquero y la segunda del Nigromante.

## Pendiente
- Ritmo y sensación con una persona. Durabilidad: el dato existe y se muestra, sin desgaste ni reparación. Objetos universales: no existen aún. Penetración: no existe; si se agrega, tope sugerido 40%. Vida de los jefes según el grupo, espera en mazmorras e intercambio entre jugadores.
- El requisito de nivel − 5 no permite abusos hoy porque no hay intercambio; revisarlo cuando exista.

## Reproducir (menos de un minuto cada uno)
```
node docs/valdraz/auditoria/scripts/equipo.js
node docs/valdraz/auditoria/scripts/conjuntos.js 100
node docs/valdraz/auditoria/scripts/vida.js 1 3
node docs/valdraz/auditoria/scripts/perfiles.js mago 100 4
node docs/valdraz/auditoria/scripts/grupo.js 100 5
node docs/valdraz/auditoria/scripts/regiones.js mago 100 3 1
```

---

# Etapa D (historia) · 2026-12-29

"Anterior" es el commit `4ac55af`. Todo está medido con las reglas reales y un jugador simulado; las horas "de una persona" suponen que rinde la mitad que el simulador (**sin comprobar jugando**).

## Qué cambió

| Tema | Anterior | Nuevo |
|---|---|---|
| Atributos extra | 0 a 3 atributos, repetibles | Común 0, Buena 1 atributo, Rara 2 + 1 bonificación, Épica 2 + 2, Legendaria 3 + 1. Sin repetir, propios de cada casilla, atributos primero |
| Nivel requerido | Ninguno | Nivel del objeto menos 5 |
| Botín | Siempre de tu clase | 60% de tu clase, 10% de cada otra. Tienda, forja, primera victoria contra un jefe y premios únicos: siempre tuyos |
| Objetos ajenos | El guardado los borraba | Quedan en la mochila: se venden, funden o desmantelan. Intercambiarlos necesita la red (etapa F) |
| Conjuntos | 2 y 4 piezas | 2, 3 y 4; los cuatro de región suman su arma única como quinta pieza |
| Nivel de las piezas | No importaba | Cada tramo rinde según la pieza más floja que lo forma (mínimo 25%) |
| Mejora | Pagar monedas subía el nivel del objeto | +1 a +5 con monedas y joyas; el nivel no cambia |
| Forja de fusión | Igual | Igual; devuelve las joyas de las piezas mejoradas |

El botín en cooperativo ya era individual desde la etapa B; ahora hay prueba de que las joyas también lo son.

## Poder
Equipo de referencia "promedio": Rara, de tu nivel, con 2 piezas de conjunto. Promedio de las 5 clases.

| Nivel | Equipo / sin equipo (antes → ahora) | Parte de Fuerza y Vida que da el equipo | Óptimo / promedio | Óptimo con +5 / promedio |
|---:|---:|---:|---:|---:|
| 20 | 8,85 → 8,93 | 35% → 34% | 3,27 → 3,88 | 5,69 |
| 50 | 11,33 → 11,51 | 36% → 34% | 3,08 → 3,17 | 4,63 |
| 100 | 13,74 → 13,82 | 36% → 33% | 2,71 → 3,19 | 4,64 |
| 150 | 12,29 → 13,04 | 30% → 30% | 2,72 → 2,83 | 4,12 |
| 200 | 10,31 → 10,67 | 27% → 24% | 2,57 → 2,75 | 3,98 |

Poder = daño por segundo × vida efectiva. "+5" suma cerca de 45% sobre el mismo equipo sin mejorar. La dificultad está calibrada para "promedio": **con todo en +5 los jefes van a resultar fáciles.**

### Conjuntos (nivel 100 y 190)

| Piezas | 2 | 3 | 4 | 5 | 5 piezas de nivel 25% |
|---|---:|---:|---:|---:|---:|
| Frente a las mismas piezas sin conjunto | ×1,01–1,02 | ×1,09–1,10 | ×1,11–1,12 | ×1,20–1,21 | ×1,05 |

Antes, el conjunto completo daba ×1,03–1,04. La cifra de 2 piezas se queda corta: no cuenta recarga, área ni velocidad.

## Ritmo y dificultad
`regiones.js`, 200 recorridos de 3 minutos (10 horas simuladas) antes y después.

| | Anterior | Nuevo |
|---|---:|---:|
| Horas al 200 (promedio de clases) | 58,2 | 56,7 |
| Clase más rápida y más lenta | 55,1 y 62,4 | 54,0 y 59,0 |
| Caídas (todas en regiones ajenas) | 3 | 5 |
| Objetos por hora simulada | 78 | 77 |

## Botín (`equipo.js`)
No se cambiaron las probabilidades de caída por criatura ni las de rareza.

| Juntar las 4 prendas de un conjunto elegido (persona) | Mediana | p90 |
|---|---:|---:|
| Todo de tu clase (antes) | 39 objetos, 1,0 h | 81 objetos, 2,1 h |
| 60% de tu clase | 66 objetos, 1,7 h | 135 objetos, 3,5 h |

## Mejora

| Intento | +1 | +2 | +3 | +4 | +5 |
|---|---:|---:|---:|---:|---:|
| Éxito | 100% | 95% | 85% | 70% | 50% |
| Al fallar | — | conserva | conserva | conserva +3 | baja a +3 (con Joya del Guardián, conserva +4) |
| Poder de la pieza (total) | +3% | +6% | +10% | +15% | +22% |
| Joyas por intento (×1 hasta el 99, ×2 hasta el 199, ×3 en el 200) | 1 | 1 | 2 | 3 | 4 |
| Monedas, parte del precio de la pieza (×nivel/100 entre 0,2 y 1) | 0,5 | 0,8 | 1,2 | 2 | 3 |

Con las cinco piezas en +2, +3 o +5: +2%, +4% o +6% de daño y vida (solo el tramo mayor).

| Pieza | Nivel | Monedas | Joyas | Horas de monedas | Horas de joyas |
|---|---:|---:|---:|---:|---:|
| Rara a +3 | 20 | 258 | 4 | 0,03 | 0,14 |
| Rara a +3 | 100 | 6.020 | 9 | 0,2 | 0,3 |
| Rara a +5 | 50 | 8.027 | 21 | 0,45 | 0,7 |
| Rara a +5 | 100 | 31.767 | 42 | 1,1 | 1,4 |
| Épica a +5 | 200 | 92.722 | 63 | 1,9 | 2,0 |

- Ventaja de una Rara +3 sobre una sin mejorar: dura 2 niveles en el 10, 6 en el 50, 11 en el 100 y 21 en el 200.
- Desmantelar devuelve 1, 2 o 4 joyas (Rara, Épica, Legendaria) más el 70% de las joyas de sus mejoras. Las monedas no vuelven.
- Joyas: élites y gigantes 20% (1), subjefes 2, jefes 3, cofres 1. Unas 31 por hora de farmeo para una persona, sin contar desmantelar ni cofres.
- Joya del Guardián: 5% por jefe y jugador. Llevar una pieza a +5 gasta unas 2, o sea **unos 40 jefes**: probablemente demasiado.

## Partidas existentes
Guardado versión 5, con copia previa. Se conserva todo; las piezas quedan en +0 y las joyas en 0. Lo puesto sigue puesto aunque pida más nivel. Las piezas viejas mantienen sus atributos (no ganan bonificaciones hasta retemplarlas o reemplazarlas). El nivel que ya se compró con monedas se conserva.

## Sin hacer o sin verificar
- Ritmo y sensación con una persona.
- Brillos y auras de +1 a +5 (etapa gráfica).
- Familias nuevas de conjuntos (el diseño pide unas 3 por rama y por tramo de 100 niveles; las ramas aún no existen).
- Tiempo para completar los conjuntos de 5 piezas de región.
- Bestiario con porcentajes, temporizadores de botín en el piso y filtros.
- "Retemplar" cambia todos los atributos; el diseño de Naira permite cambiar solo uno. No se tocó.

## Reproducir
```
node docs/valdraz/auditoria/scripts/equipo.js
node docs/valdraz/auditoria/scripts/regiones.js mago 100 3 1
node --test tests/equipo.test.js
```
