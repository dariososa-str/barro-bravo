# Propuesta de balance: 60 horas de farmeo efectivo · 2026-12-28

**Decidido por Darío:** llegar al nivel 200 debe llevar 60 horas de farmeo efectivo a un jugador solitario con equipo acorde a su nivel. Misiones, mazmorras y jefes deben dar experiencia significativa. Reemplaza la meta anterior de 100 horas.

Todo lo demás de este documento es **propuesta sin programar**. Cada dato indica si está medido o supuesto.

> **Actualización del 2026-12-28:** la etapa C ya aplicó la curva, la dificultad y las clases, con valores nuevos. Ver COMPARACION_C.md. Lo que sigue es la auditoría previa: `REF=nuevo` ya no existe en los scripts.

## Resumen

1. **60 horas de farmeo efectivo son unas 107 horas de juego real** si solo se farmea (entre 88 y 131 según los hábitos).
2. **Combinando todas las fuentes, unas 100 horas reales.**
3. **La diferencia entre clases es grande:** de 48 horas la Maga a 72 el Arquero, según el simulador.
4. **En grupo debe rendir algo más:** 10% de dos y hasta 25% de diez. Es un modelo: hoy no se puede medir.
5. **Falta un dato clave:** el ritmo de una persona. Si no rinde la mitad que el simulador, las 60 horas pasan a ser 43 u 86.

## 1. Qué cuenta como farmeo efectivo

Pelear contra criaturas del nivel propio y juntar lo que sueltan. **No cuenta** caminar entre lugares, ordenar la mochila, fabricar, mejorar, volver tras caer ni hablar.

## 2. Ritmo medido

60 recorridos simulados: 5 clases, 6 niveles, 2 repeticiones de 4 minutos, con equipo promedio y enemigos del mismo nivel. "Comunes equivalentes" es la experiencia ganada dividida por la de una criatura común; por eso élites y gigantes suman más de una.

| Nivel | Comunes equivalentes por hora efectiva | Objetos/h | Parte del tiempo caminando | Caídas/h |
|---:|---:|---:|---:|---:|
| 5 | 3412 | 63 | 53% | 0 |
| 20 | 2938 | 86 | 55% | 0 |
| 50 | 1236 | 36 | 42% | 18 |
| 100 | 1364 | 38 | 52% | 32 |
| 150 | 1366 | 33 | 50% | 32 |
| 200 | 1381 | 48 | 47% | 20 |

Desde el nivel 100 se usó la dificultad corregida de la sección 4, porque con la actual no se puede farmear ahí.

**Supuesto principal:** una persona rinde el **50%** del simulador, unas 670 comunes equivalentes por hora desde el nivel 50.

## 3. Curva de experiencia

`minutos(L) = 1,2 + 0,168 L`, ajustado para sumar 60 horas.

| Para llegar a | Pide ese nivel (hoy) | Total acumulado | Minutos del nivel | Horas efectivas |
|---:|---:|---:|---:|---:|
| 10 | 376 (153) | 1750 | 2,7 | 0,3 |
| 20 | 1065 (303) | 9088 | 4,4 | 0,9 |
| 50 | 2668 (753) | 71.497 | 9,5 | 4,4 |
| 100 | 9659 (1503) | 361.895 | 17,9 | 15,9 |
| 125 | 14.902 (1878) | 669.175 | 22,1 | 24,3 |
| 150 | 21.275 (2253) | 1.122.216 | 26,4 | 34,4 |
| 175 | 28.780 (2628) | 1.749.297 | 30,6 | 46,3 |
| 200 | 37.416 (3003) | 2.578.704 | 34,8 | **60** |

**Atención:** del 1 al 20 se tarda menos de una hora efectiva. Si la historia de Brisavalle y la elección de rama necesitan más, hay que alargar ese tramo y acortar otro.

## 4. Dificultad corregida para niveles altos

Vida y ataque de referencia (`REFN`). Hasta el nivel 50 no cambia.

| Nivel | Vida hoy → propuesta | Ataque hoy → propuesto |
|---:|---:|---:|
| 100 | 30.493 → 23.785 | 7300 → 5256 |
| 150 | 77.877 → 48.284 | 16.370 → 9167 |
| 200 | 153.733 → 73.792 | 31.111 → 14.311 |

Resultado con equipo promedio, 30 peleas de cada tipo por nivel:

| Nivel | Criatura común | Manada: gana | Jefe: gana (antes) | Duración del jefe |
|---:|---:|---:|---:|---:|
| 100 | 3,3 s | 93% | 73% (47%) | 71 s |
| 150 | 3,7 s | 100% | 97% (30%) | 68 s |
| 200 | 3,6 s | 93% | 83% (3%) | 69 s |

**Todavía no está terminada.** En campo abierto, con oleadas y élites, el simulador cae 18 a 32 veces por hora desde el nivel 50. Una persona cuidadosa cae menos, pero el objetivo debe ser **una caída por hora o menos**. También falta comprobar equipo básico, óptimo y mazmorras con estos valores.

### La penalización por muerte pesa mucho
La regla del diseño (volver al 50% o al 1% del nivel) quita en promedio un cuarto de nivel: **unos 6 minutos de farmeo por caída**. Con 10 caídas por hora no se avanza.

## 5. Tiempo real de juego

Para quien solo farmea, en horas:

| Actividad | Bajo | Medio | Alto | Origen |
|---|---:|---:|---:|---|
| Farmeo efectivo | 60 | 60 | 60 | Meta |
| Caminar entre lugares | 18 | 27 | 35 | Medido y ajustado al ritmo de una persona |
| Inventario | 3 | 5 | 7 | Supuesto: 3, 5 o 7 min por hora |
| Fabricar, mejorar y comerciar | 2 | 4 | 8 | Supuesto: 2, 4 u 8 min por hora |
| Caídas y experiencia perdida | 3 | 7 | 14 | Supuesto: 0,5, 1 o 2 por hora |
| Charlas, mapa y pausas | 2 | 4 | 8 | Supuesto |
| **Total** | **88** | **107** | **131** | |

A 10 horas por semana son 9 a 13 semanas. No incluye subir oficios a 100, que es una meta aparte. Un mapa más grande sumaría caminata y las monturas la reducirían.

## 6. Fuentes de experiencia

La unidad es **un minuto de farmeo efectivo** del nivel del contenido. Así, todo se ajusta solo si cambia la curva.

| Nivel | 1 minuto equivale a |
|---:|---:|
| 20 | 250 |
| 50 | 276 |
| 100 | 544 |
| 150 | 812 |
| 199 | 1075 |

| Fuente | Recompensa | Rinde por minuto real |
|---|---:|---:|
| Farmeo, contando la caminata | — | 0,69 |
| Misión secundaria (unos 12 min) | 10 min | 0,80 |
| Misión principal (unos 25 min) | 20 min | 0,80 |
| Mazmorra normal (unos 14 min) | 12 min | 0,85 |
| Heroica, Legendaria y Mítica | 1,25, 1,5 y 1,8 veces la normal | Según cuánto tarden |
| Guardián, primera victoria | 20 min | — |
| Jefe regional, repetido | 5 min | Según el viaje y la espera |

**Límites:**
- Ninguna recompensa da más de un nivel completo. Antes del 50 las misiones deben ser más cortas.
- Experiencia completa hasta 5 niveles de diferencia; después baja 10% por nivel, tanto con enemigos muy inferiores como muy superiores.
- La recompensa de una mazmorra se paga por salas y jefes vencidos, no por entrar o correr hasta el final.
- Las misiones de historia pagan una sola vez.

### Recorrido mixto de referencia

| Fuente | Parte de la experiencia | Horas reales |
|---|---:|---:|
| Farmeo | 50% | 43 |
| Misiones | 20% | 15 |
| Mazmorras | 20% | 14 |
| Jefes y eventos | 10% | 7 |
| Inventario, fabricación, caídas y pausas | — | 20 |
| **Total** | 100% | **unas 100** |

La proporción se aplica por región, para que ninguna obligue a farmear más que otra.

## 7. Diferencias entre clases

| Clase | Ritmo relativo | Horas efectivas al 200 |
|---|---:|---:|
| Maga | 1,24 | 48 |
| Asesina | 1,07 | 56 |
| Nigromante | 1,01 | 59 |
| Guerrero | 0,84 | 71 |
| Arquero | 0,83 | 72 |

**Meta propuesta:** todas entre 54 y 66 horas (±10%).

No conviene cambiar las clases solo con esto: son 12 recorridos por clase y el simulador juega igual con todas, lo que perjudica a las que exigen distancia o buena posición. Si una persona confirma la diferencia, los primeros ajustes serían el área y el movimiento del Guerrero y el daño a grupos del Arquero, **no la experiencia que reciben**.

Las 11 ramas repiten esta prueba cuando existan. Las de curación y tanque deben poder farmear solas dentro del mismo margen.

## 8. Cooperativo de 2 a 10

**Modelo, no medición:** la simulación solo admite un jugador. Supone que cada integrante adicional suma 75% de vida al enemigo y resta 3% de eficiencia al grupo, y que el grupo viaja junto.

| Grupo | Vida del enemigo | Ritmo sin bono | Bono de experiencia | Ritmo buscado | Horas de campo por persona |
|---:|---:|---:|---:|---:|---:|
| 1 | ×1 | 1,00 | — | 1,00 | 87 |
| 2 | ×1,75 | 1,07 | +3% | 1,10 | 79 |
| 3 | ×2,5 | 1,08 | +4% | 1,13 | 77 |
| 4 | ×3,25 | 1,08 | +7% | 1,15 | 76 |
| 5 | ×4 | 1,07 | +11% | 1,18 | 74 |
| 6 | ×4,75 | 1,05 | +14% | 1,20 | 73 |
| 8 | ×6,25 | 1,01 | +21% | 1,22 | 71 |
| 10 | ×7,75 | 0,96 | +30% | 1,25 | 70 |

"Horas de campo" suma farmeo y caminata. Si el grupo se coordina 15% mejor, diez jugadores rendirían 1,38; si lo hace 20% peor, 1,06. Sigue conviniendo jugar acompañado sin duplicar el ritmo.

**Reglas propuestas:**
- Cada integrante que participa recibe la experiencia **completa** más el bono, sin dividirla.
- Participar es hacer daño, curar, absorber o atraer enemigos, estando cerca. Quien no participa no recibe nada.
- La diferencia de nivel se calcula por persona: un nivel 200 no hace subir rápido a un nivel 20.
- La vida del enemigo se fija al empezar la pelea; entrar o salir no la cambia de golpe.

## 9. Efecto en botín y forja

Con unos 20 objetos por hora para una persona (supuesto), un conjunto elegido lleva 2 horas de mediana, o 3,3 si solo el 60% del botín es de la clase propia.

| Nivel de inicio | Niveles que pasan en 2 h | En 3,3 h |
|---:|---:|---:|
| 20 | 20 | 29 |
| 50 | 12 | 18 |
| 100 | 7 | 11 |
| 150 | 5 | 8 |

Por debajo del 100, un conjunto queda viejo casi al completarlo. Se resuelve con las **piezas escalables** del diseño, que se combinan aunque sean de distinto nivel, y no subiendo la cantidad de botín.

| Pieza +5 de nivel | Horas efectivas hasta que la iguala una sin mejorar |
|---:|---:|
| 10 | 0,1 |
| 50 | 2 |
| 100 | 7,5 |
| 150 | 16 |

Antes del nivel 50 la mejora debe costar muy poco.

## 10. Criterios para darlo por bueno

- Una persona llega al 200 en 60 horas efectivas, con ±10%.
- Cada clase queda dentro del ±10% del promedio.
- Ninguna fuente rinde más del 30% por encima de las otras por minuto real.
- Una caída por hora o menos con equipo promedio en zona de su nivel.
- Grupos entre 1,05 y 1,35 veces el ritmo de una persona sola.

## 11. Pendientes de balance

Pedidos por Darío el 2026-12-28. Muertes y clases se resolvieron en la etapa C. **El desplazamiento sigue pendiente.**

| Pendiente | Medido hoy | Condición o meta |
|---|---|---|
| Reducir el tiempo excesivo de desplazamiento | El simulador camina entre 42% y 55% del tiempo | Conservar la obligación de viajar entre portales |
| Reducir considerablemente las muertes | 18 a 32 caídas por hora desde el nivel 50 | Hacerlo **antes** de implementar la penalización de experiencia. Meta propuesta: una por hora o menos |
| Equilibrar la progresión entre clases | De 48 a 72 horas efectivas | Meta propuesta: 54 a 66 horas |

## 12. Qué falta medir

1. **Ritmo de una persona:** 20 a 30 minutos en el mundo abierto. Alcanza con clase, minutos, y nivel y experiencia al empezar y al terminar.
2. Dificultad corregida en campo abierto y mazmorras, hasta bajar las caídas.
3. Grupos reales, cuando la simulación admita varios jugadores.

## 13. Reproducir

Desde `docs/valdraz/auditoria/scripts/`, en Bash:

```
node balance60.js                                   # curva, tiempo real, clases y grupos
REF=nuevo node farmeo.js mago 100 4 1               # clase, nivel, minutos, semilla
REF=nuevo EQ=promedio node combate.js mago 6 100    # clase, repeticiones, nivel
```
