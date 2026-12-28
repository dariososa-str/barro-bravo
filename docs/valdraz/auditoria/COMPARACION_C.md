# Etapa C: balance anterior y nuevo · 2026-12-28

Medido con el jugador simulado. "Anterior" es el commit `8206f86` o la auditoría de BALANCE.md, según se indica. Una persona rinde la mitad que el simulador: **es un supuesto y falta comprobarlo jugando.**

## Resumen

| | Anterior | Nuevo |
|---|---:|---:|
| Nivel máximo | Sin tope real (100.000) | **200** |
| Nivel de los monstruos | Seguía al jugador hasta 8 niveles | **Fijo por región** |
| Niveles que cubre el mundo | 1 a 50 | **1 a 200** |
| Experiencia total del 1 al 200 | 302.082 | **3.796.757** |
| Horas efectivas al 200 | Sin definir | **60 por diseño; 58,2 medidas** |
| Caídas por hora desde el nivel 70 | 24 a 120 | **0,17 en todo el recorrido** |
| Horas al 200, clase más rápida y más lenta | 48 y 72 | **55 y 61** |

## Regiones

| Región | Antes | Ahora |
|---|---:|---:|
| Pradera | 1–17 | 1–20 |
| Bosque | 5–17 | 20–40 |
| Pantano | 10–22 | 40–60 |
| Desierto | 21–33 | 60–80 |
| Selva (opcional) | 14–26 | 70–90 |
| Nieve | 16–28 | 80–100 |
| Volcán | 29–40 | 100–125 |
| Tierras Malditas | 35–47 | 125–150 |
| Bosque de Cristal | 31–43 | 150–175 |
| Isla de las Gallinas | 36–46 | 175–200 |

- El orden sale de 01_historia.md. Cristal e Isla ocupan **provisionalmente** el lugar de la Capital Perdida y el Abismo del Rey, que todavía no existen.
- "Antes" se midió en dos mapas e incluye los 8 niveles que un lugar podía subir con el jugador.
- La Cueva Honda va de nivel 1 a 200 en 50 profundidades. Las otras mazmorras: Templo 90, Castillo 150, Gruta 175 y Bóveda 200.
- Jefes: 20, 40, 60, 80, 100, 125 y 200. El Coloso (80) pasa antes que Ventisca (100), para seguir el orden de las regiones.

## Curva de experiencia

| Para llegar a | Pedía ese nivel | Pide ahora | Total ahora | Horas efectivas |
|---:|---:|---:|---:|---:|
| 10 | 153 | 341 | 1560 | 0,3 |
| 20 | 303 | 1059 | 8611 | 0,9 |
| 50 | 753 | 4958 | 98.128 | 4,4 |
| 100 | 1503 | 14.417 | 538.073 | 15,9 |
| 150 | 2253 | 31.754 | 1.672.880 | 34,4 |
| 200 | 3003 | 50.539 | 3.796.757 | 60,0 |

Una criatura da toda su experiencia hasta 5 niveles de diferencia; después, 10% menos por nivel, con un mínimo del 10%.

## Dificultad

Referencia de vida y ataque de los enemigos. Hasta el nivel 20 no cambia.

| Nivel | Vida | Ataque |
|---:|---:|---:|
| 50 | 7159 → 4700 | 1390 → 742 |
| 100 | 30.493 → 15.000 | 7300 → 1970 |
| 150 | 77.877 → 30.900 | 16.370 → 3510 |
| 200 | 153.733 → 49.300 | 31.111 → 5340 |

**La causa de las muertes:** con equipo promedio, el personaje aguantaba unos 7 golpes de referencia en nivel 10, 3 en nivel 50 y menos de 1 en nivel 200. Ahora aguanta entre 3,6 y 5,5 desde el nivel 20.

### Caídas por hora

Mismas regiones fijas y equipo promedio; solo cambian los números de dificultad y clases.

| Nivel | Anterior | Nuevo |
|---:|---:|---:|
| 8 a 50 | 0 | 0 |
| 70 | 24 | 0 |
| 95 | 84 | 0 |
| 115 | 114 | 0 |
| 140 | 90 | 0 |
| 165 | 96 | 0 |
| 190 | 120 | 0 |

- Anterior: 45 recorridos de 2 minutos. Nuevo: 285 recorridos, 11,9 horas simuladas, con **dos caídas**, ambas ante criaturas de una región vecina mucho más alta. La tabla cuenta las caídas ante criaturas del nivel propio.
- Con equipo básico y esquivando 1 de cada 5 avisos hubo 8 caídas en 1,2 horas: unas 7 por hora. El juego todavía castiga ir mal equipado o distraído.

### Jefes de la historia
Con equipo promedio, el simulador le gana a casi todos en el primer intento, en 30 a 105 segundos. El Rey Hueco pasó de 50% de victorias en las clases medidas (a su nivel anterior, 42) a 100% (nivel 200). **Pueden sentirse fáciles:** son 2 a 4 peleas por clase, y conviene decidirlo jugando.

## Clases

| Clase | Horas antes | Horas ahora | Cambio |
|---|---:|---:|---|
| Guerrero | 71 | 58,6 | Daño 1,05 → 1,3 |
| Maga | 48 | 54,8 | Sin cambio |
| Arquero | 72 | 58,9 | Daño 1,12 → 1,34 |
| Nigromante | 59 | 60,9 | Vida 1,05 → 1,12; daño 1 → 0,94 |
| Asesina | 56 | 59,4 | Daño 1,14 → 1,11 |

Todas quedan dentro de la meta de 54 a 66 horas. "Antes" sale de la auditoría, con 12 recorridos por clase; ahora son 57.

## Partidas existentes
- La versión del guardado pasa de 3 a 4. Antes de convertir queda una copia de la original.
- Se conservan nivel, atributos, objetos, monedas, mapa y victorias.
- Un personaje de nivel 40 sigue en 40, pero el mundo ahora llega hasta 200: las zonas altas le quedan lejos.
- Quien tenía la llave de Ventisca pero no la del Coloso conserva la victoria. Le toca vencer al Coloso y después a Ventisca otra vez.
- Lo que pase de nivel 200 queda en 200, y los objetos en 205.

## Qué falta
- **Comprobar el ritmo con una persona.** Si no rinde la mitad que el simulador, las 60 horas cambian.
- **Mazmorras:** 12 recorridos completos, sin caídas, de 8 a 10 minutos. Por minuto real rinden de 0,8 (nivel 24) a 1,35 veces (nivel 100) lo que el farmeo. La meta propuesta era 1,3 como mucho; no se tocó.
- **Regiones vecinas con niveles muy distintos:** se puede pasar de una zona 60 a una 150 caminando. Se arregla al rehacer el mapa.
- **Caminata:** no se tocó; sigue pendiente.
- **Penalización por muerte:** no se programó. Ya se puede, porque las caídas bajaron.

## Pruebas
- Suite completa: 168 de 168, con 10 nuevas en tests/progresion.test.js.
- Se actualizaron pruebas que esperaban los niveles viejos. En dos, el personaje simulado ahora gasta sus mejoras al subir, como haría una persona.
- Navegador: una partida de ejemplo de la versión 3 se convirtió con su copia, el mundo mostró las regiones correctas y no hubo errores.

## Reproducir

```
node docs/valdraz/auditoria/scripts/regiones.js mago 100 3 1          # clase, nivel, minutos, semilla
TINO=.2 node docs/valdraz/auditoria/scripts/regiones.js mago 100 3 1 basico
node docs/valdraz/auditoria/scripts/jefes.js mago 3                   # clase, peleas por jefe
```
