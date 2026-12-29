# Etapa D: equipo, conjuntos, botín y forja · 2026-12-29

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
