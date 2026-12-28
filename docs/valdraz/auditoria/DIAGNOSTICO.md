# Diagnóstico numérico · 2026-12-28

Segunda parte de la auditoría: experiencia, atributos, combate, botín, conjuntos y forja, medidos sobre `e6a9540`. Los sistemas existentes están en [INVENTARIO.md](INVENTARIO.md). **Las mediciones de este documento son del juego actual. La propuesta de balance vigente está en [BALANCE.md](BALANCE.md)** (60 horas de farmeo efectivo) y manda si algo difiere. Nada está programado.

## Resumen

1. **Se sube de nivel demasiado rápido.** El jugador simulado gana unos 47 niveles por hora en el nivel 20 y 22 en el 100. Llegaría al 200 en unas 10 horas de combate continuo.
2. **La dificultad se rompe después del 50.** Con equipo promedio, el jefe final se vence en el 93% de las peleas en nivel 50, en el 47% en el 100 y en el 3% en el 200.
3. **Los atributos se diluyen.** Sumar 40 de Fuerza da 29% más de daño en el nivel 20 y 3% en el 200.
4. **Los conjuntos casi no pesan** (6 a 7% de daño con el completo), mientras que las pasivas duplican el poder y el equipo lo multiplica por cinco.
5. **Hacia el nivel 125 todos los personajes son iguales:** ya no quedan hechizos ni pasivas por mejorar.
6. **El botín no es escaso; dura poco.** Juntar un conjunto lleva cerca de una hora, pero en esa hora se suben más de 20 niveles.

## Cómo se midió

- Las reglas reales del juego, ejecutadas sin pantalla con el jugador simulado de las pruebas (`tests/explorador.js`), que esquiva el 60% de los avisos.
- 2520 peleas: 5 clases, 7 niveles, 3 equipos, 3 rivales y 8 repeticiones. 25 recorridos del mundo de 6 minutos y 40 mazmorras.
- **Equipos supuestos.** Básico: rareza Buena, 85% del nivel. Promedio: Rara, del nivel, 2 piezas de conjunto. Óptimo: Legendaria, nivel + 5, conjunto completo y alas.
- Mejoras por nivel repartidas sin criterio de optimización.

**Límites.** El simulador no se distrae, no lee, no abre menús y pasa al lugar más cercano sin perderse: sus ritmos por hora son una **cota optimista**. Tampoco juega bien cada clase, así que las diferencias entre clases son solo orientativas. Con 8 repeticiones por clase, los porcentajes tienen un margen amplio (unos ±15 puntos por fila de 40 peleas). Falta contrastar con una persona jugando.

## 1. Experiencia

| Nivel | Enemigo | Bajas/h | Niveles/h (mín.–máx.) | Oro/h | Objetos/h |
|---:|---:|---:|---:|---:|---:|
| 5 | 5 | 1730 | 52 (44–59) | 1507 | 14 |
| 20 | 20 | 1098 | 47 (44–53) | 5330 | 30 |
| 35 | 35 | 488 | 21 (15–24) | 3401 | 8 |
| 50 | 47 | 680 | 26 (21–31) | 11.082 | 30 |
| 100 | 46 | 1094 | 22 (21–24) | 13.846 | 38 |

Una mazmorra de profundidad 3 da unos 7 niveles en 9 minutos (nivel 20) y 8 niveles en 14 minutos (nivel 50).

**Causa.** El costo por nivel y la experiencia por baja crecen al mismo ritmo: siempre hacen falta 27 a 31 bajas comunes.

### Propuesta
La curva vigente, de 60 horas de farmeo efectivo, está en [BALANCE.md](BALANCE.md).

## 2. Combate por nivel

Enemigos del mismo nivel que el personaje. "Manada" son 4 criaturas a la vez; "jefe" es el Rey, solo.

| Nivel | Equipo | Lobo (s) | Manada: gana | Jefe: gana | Jefe (s) | Daño recibido del jefe* |
|---:|---|---:|---:|---:|---:|---:|
| 1 | promedio | 1,2 | 100% | 100% | 20 | 0,2 |
| 20 | básico | 1,7 | 100% | 100% | 52 | 1,0 |
| 20 | promedio | 1,3 | 100% | 100% | 38 | 0,5 |
| 20 | óptimo | 0,6 | 100% | 100% | 15 | 0,1 |
| 50 | básico | 3,9 | 100% | 55% | 95 | 2,9 |
| 50 | promedio | 2,9 | 100% | 93% | 76 | 1,9 |
| 50 | óptimo | 1,2 | 100% | 100% | 24 | 0,4 |
| 100 | básico | 7,1 | 40% | 3% | 133 | 3,0 |
| 100 | promedio | 4,8 | 75% | 47% | 90 | 3,6 |
| 100 | óptimo | 1,9 | 97% | 100% | 32 | 1,1 |
| 150 | promedio | 7,0 | 53% | 30% | 120 | 3,9 |
| 150 | óptimo | 2,8 | 97% | 97% | 44 | 1,4 |
| 175 | promedio | 8,0 | 47% | 7% | 146 | 3,2 |
| 175 | óptimo | 2,8 | 85% | 100% | 48 | 1,5 |
| 200 | básico | 19,1 | 13% | 0% | — | 1,7 |
| 200 | promedio | 9,6 | 23% | 3% | 179 | 2,7 |
| 200 | óptimo | 3,8 | 88% | 90% | 59 | 2,2 |

\* En vidas completas. Los tiempos son de las peleas ganadas.

En mazmorras de profundidad 3 con equipo promedio terminan 10 de 10 en nivel 20, 7 de 10 en nivel 50 y **0 de 20 en los niveles 100 y 200**. Como las mazmorras siguen el nivel del jugador, hoy ese muro es real.

**Causa.** Del nivel 1 al 200, la vida de referencia del enemigo se multiplica por 1626 y su ataque por 1735; el ataque del personaje promedio, por 55, y su vida, por 50. Las pasivas y los hechizos compensan hasta que se agotan.

### Atributos medios (equipo promedio)

| Nivel | Vida | Ataque | Daño que frena la defensa |
|---:|---:|---:|---:|
| 1 | 217 | 37 | 41% |
| 20 | 966 | 182 | 52% |
| 50 | 2320 | 439 | 55% |
| 100 | 4782 | 932 | 60% |
| 150 | 7500 | 1449 | 62% |
| 175 | 9280 | 1752 | 62% |
| 200 | 10.904 | 2044 | 62% |

### Propuesta
Recalcular `REFN` a partir del personaje, no al revés. Criterios con equipo promedio y el mismo simulador, en **todos** los niveles de control:

- Criatura común: 1,5 a 4 s. Manada de 4: 95% o más de victorias.
- Jefe: 60 a 150 s, con 60 a 80% de victorias; 90% o más con óptimo y no menos de 25% con básico.

## 3. De dónde sale el poder

Por cuánto se multiplica el daño sostenido gracias a cada fuente, con equipo óptimo:

| Fuente | Nivel 20 | 50 | 100 | 150 | 200 |
|---|---:|---:|---:|---:|---:|
| Equipo completo | ×6,2 | ×6,8 | ×7,2 | ×6,2 | ×5,2 |
| Pasivas | ×1,10 | ×1,27 | ×1,84 | ×2,12 | ×2,15 |
| Atributos por nivel | ×1,12 | ×1,19 | ×1,30 | ×1,50 | ×1,73 |
| Bonos aleatorios | ×1,14 | ×1,13 | ×1,13 | ×1,12 | ×1,12 |
| Conjunto de 4 piezas | ×1,07 | ×1,07 | ×1,07 | ×1,07 | ×1,06 |
| +40 de Fuerza | ×1,18 | ×1,09 | ×1,05 | ×1,03 | ×1,02 |

Con equipo promedio, +40 de Fuerza da ×1,29 en el nivel 20 y ×1,03 en el 200. No se cuentan los efectos situacionales (robo de vida, remate, área, aliados), así que los conjuntos valen algo más de lo que muestra la tabla.

**Agotamiento.** Hay 24 rangos de hechizo y 100 de pasiva por comprar: con una mejora por nivel se terminan cerca del nivel 125. Luego solo queda sumar 4 a un atributo.

### Propuesta
- Que cada punto de atributo dé un **porcentaje** que dependa del nivel, para que una inversión equivalente pese lo mismo en el 20 y en el 200.
- Árbol con más opciones que puntos: como máximo 60% comprable al nivel 200.
- Objetivo de reparto a probar: conjunto completo ×1,20 a ×1,30, y pasivas no más de ×1,6.

## 4. Botín

### Rareza por fuente (%)

| Fuente | Común | Buena | Rara | Épica | Legendaria |
|---|---:|---:|---:|---:|---:|
| Lugar limpio (18% de dar objeto) | 41 | 32 | 16 | 11 | 0 |
| Élite, o gigante (45%) | 0 | 69 | 16 | 15 | 0 |
| Subjefe | 0 | 0 | 85 | 15 | 0 |
| Cofre del mundo | 0 | 69 | 16 | 15 | 0 |
| Jefe repetido | 0 | 67 | 16 | 6 | 11 |
| Cofre final, profundidad 3 | 0 | 0 | 0 | 86 | 14 |

- Las criaturas comunes **nunca** sueltan equipo; solo oro y recursos.
- En el mundo, los legendarios solo salen de jefes. Las mazmorras cierran con una épica **garantizada**, algo que el GDD excluye.
- Se midieron 8 a 38 objetos por hora. Hay mucha variación entre recorridos (0 a 60).

### Conjuntos y mejoras útiles

| Medida | Mediana | Percentil 90 |
|---|---:|---:|
| Objetos hasta completar cualquier conjunto común | 24 | 40 |
| Objetos hasta completar uno elegido | 40 | 82 |
| Horas para uno elegido, a 30 objetos/h | 1,3 | 2,7 |

Probabilidad de que un objeto de lugar, del nivel del personaje, mejore lo puesto: 24% si se viste rareza Buena, 13% con Rara y 10% con Épica.

### Piezas exclusivas: intentos

| Fuente | Probabilidad | Mediana | Percentil 90 | Nada en 20 intentos |
|---|---:|---:|---:|---:|
| Jefe de bioma, arma | 30% | 2 | 7 | 0,1% |
| Subjefe, pieza | 40% | 2 | 5 | menos de 0,1% |
| Élite, pieza | 5% | 14 | 45 | 36% |
| Gigante, pieza | 2% | 35 | 114 | 67% |

Quitar la suerte creciente de las esencias de jefe pasa el percentil 90 de 4 a 7 intentos; la mediana sigue en 2.

### Propuesta
- **Primero la curva de experiencia.** Con unos 9,5 minutos por nivel en el 50, una hora de botín cubre unos 6 niveles y no más de 20.
- Peso de la clase propia: 60%, y 10% cada una de las otras. Juntar un conjunto propio pasaría de 1,3 a unas 2,2 horas de mediana, y de 2,7 a 4,6 en el percentil 90.
- Si además se reparte entre las familias de cada rama, el tiempo vuelve a crecer: **medir de nuevo** cuando exista el catálogo.
- Baja probabilidad de equipo en criaturas comunes (0,5 a 1%), restándola de las demás fuentes para no inflar el total.
- Cofre final con probabilidad alta en lugar de garantía.

## 5. Forja +1 a +5

Aplicando las probabilidades del GDD (100, 95, 85, 70 y 50%):

| | Media | Mediana | Percentil 90 | Joyas del Guardián |
|---|---:|---:|---:|---:|
| Sin Joya del Guardián | 8,1 intentos | 7 | 13 | 0 |
| Con ella en cada intento de +5 | 6,7 intentos | 6 | 9 | 2 de media |

**La Joya del Guardián al 5% no conviene.** Ahorra 1,4 intentos de media y cuesta 2 joyas, es decir, unos 40 jefes. Tiene sentido con una probabilidad de 15 a 25%, o si los intentos de +5 son muy caros.

### ¿Cuánto dura una mejora?
Si los niveles de mejora sumaran 3, 6, 10, 15 y 22% (propuesta), una pieza igual sin mejorar la alcanzaría en:

| Nivel de la pieza | +1 | +3 | +5 |
|---:|---:|---:|---:|
| 10 | 0,4 niveles | 1,3 | 2,8 |
| 50 | 1,6 | 5,3 | 11,5 |
| 100 | 3,1 | 10,3 | 22,5 |
| 150 | 4,6 | 15,3 | 33,5 |

Con la curva de 60 horas, un +5 de nivel 10 duraría menos de 10 minutos y uno de nivel 100, unas 7,5 horas. El costo debe seguir esa vida útil: casi gratis al principio y serio desde el nivel 100.

**Costo de referencia:** llegar a +5 debería costar cerca del 20% del oro ganado mientras la pieza sirve. Hoy, subir un nivel una épica de nivel 50 cuesta 739 monedas, unos 4 minutos de juego simulado: demasiado barato para ser una decisión.

## 6. Sin datos: no se puede medir todavía

| Tema | Por qué |
|---|---|
| Dúo y grupos de 3 a 10 | La simulación admite un solo jugador |
| Las 11 especializaciones | No existen |
| Oficios, comercio y durabilidad | No existen |
| Dificultades Heroica, Legendaria y Mítica | No existen |
| Rendimiento en una PC real | Requiere medir en tu equipo |

## 7. Decisiones que requieren aprobación

1. **Horas hasta el nivel 200:** decidido, 60 de farmeo efectivo. Falta medir el ritmo de una persona para ajustar la curva.
2. **Reparto de botín entre clases:** 60% para la propia.
3. **Joya del Guardián:** subir del 5% al 15–25%.
4. **Reemplazar selva y cristal.** Ya elegido. Implica retirar 32 criaturas (incluidos sus 2 jefes), 2 mazmorras, 10 armas y 10 conjuntos. Sumando la isla, los exclusivos por bioma bajan de 20 armas y 20 conjuntos a 5 y 5. Conviene retirarlos **cuando su reemplazo funcione**, y reutilizar ataques y mecánicas.

## 8. Orden de ejecución sugerido

1. Guardado nuevo de Valdraz, con versión y migraciones desde el inicio.
2. Nivel máximo 200, niveles fijos por zona y curva de experiencia.
3. Atributos y nueva referencia de enemigos, hasta cumplir los criterios de la sección 2.
4. Botín de otras clases y conjuntos escalables.
5. Forja +1 a +5.

Este orden queda dentro del general, que está en [ARQUITECTURA.md](ARQUITECTURA.md): entre los pasos 1 y 2 va la adaptación a varios jugadores, para no escribir estos sistemas dos veces. El mundo está en [MUNDO.md](MUNDO.md).

## 9. Reproducir

Desde `docs/valdraz/auditoria/scripts/`:

```
node curvas.js                       # atributos y curva de experiencia
node poder.js                        # de dónde sale el poder
node botin.js                        # rarezas, conjuntos y forja
node combate.js guerrero 8 100       # clase, repeticiones, nivel
node mundo.js guerrero 50 6          # clase, nivel, minutos
node mazmorra.js guerrero 50 3       # clase, nivel, profundidad
```

La tanda completa lleva unos 6 minutos en 10 procesos. Combate, mundo y mazmorra usan semillas fijas; las simulaciones de forja y esencias usan azar libre y varían en el último decimal.
