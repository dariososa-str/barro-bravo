# Etapa G.1.1: corrección de defectos gráficos

2026-12-30, sobre `109d1c2`, rama `valdraz/prueba-grafica-brisavalle`. Corrige lo que Darío encontró en la prueba manual de [G.1](GRAFICOS_G1.md). Solo cambia el dibujo: balance, progresión, estadísticas, colisiones y mecánicas quedan igual. Sin dependencias ni recursos nuevos.

## 1. Defectos, causas y soluciones

| Defecto | Causa | Solución |
|---|---|---|
| Trozos de lava en el agua y en las orillas | El sombreado decidía qué era lava por el color del suelo (mucho rojo). G.1 empezó a deformar la textura del suelo y el marrón de la orilla entraba en la zona con agua: ese marrón cumplía la condición. **Hipótesis confirmada** | El tipo sale del mapa: `liqTipos` (`js/cueva.js`) da seco, agua o lava por baldosa, y viaja al sombreado en una textura propia, un punto por baldosa. El color del suelo ya no decide nada |
| Lo hondo empezaba de golpe, en círculos | Esa parte de la máscara no estaba suavizada | Transición gradual, centrada en el mismo límite que usan las reglas |
| Espuma a manchones | Salía de otra curva que el borde del agua | Borde, espuma y olas salen de una sola línea; la arena mojada se oscurece |
| Agua y lava pegadas sin transición | Nadie dibujaba el encuentro | Franja angosta de roca oscura |
| Pasto, flores, juncos y hongos dentro del agua | Se plantaban por baldosa, y el agua dibujada sobresale de la suya | Cada planta comprueba la distancia al agua antes de ponerse |
| Puentes con tablones sueltos y en distintas direcciones | Cada baldosa elegía su dirección por separado | `praPuentes` (`js/pradera.js`) da un solo sentido a todo el puente. Tablones parejos, vigas debajo, barandas continuas con postes hasta el agua, y tablas que llegan a tierra |
| Hongos, lianas, flores y banderines flotando | Piezas sin apoyo | Hongos con sombrero y tallo, lianas colgadas de la copa, flores más bajas y banderines con cuerda |
| Nombres y barras tapados por el minimapa, los botones o entre sí | Se dibujaban sin mirar qué había | `rotLugar` (`js/rotulos.js`) busca el hueco libre más cercano. Si no hay ninguno cerca, el rótulo no se dibuja |
| Números de combate enormes, encima del personaje | Tamaño fijo y sin orden | 60% del tamaño anterior, alrededor del personaje y sin pisarse. Se conservan los colores, y el crítico sigue más grande y con "!" |

La lava legítima sigue igual en el volcán, bajo sus puentes, de noche y en la Fragua.

## 2. Capturas
Izquierda antes, derecha después, en la misma posición: [agua](capturas_g1_1/agua.jpg), [lava](capturas_g1_1/lava.jpg), [puentes](capturas_g1_1/puentes.jpg), [rótulos y pelea](capturas_g1_1/rotulos.jpg), [otras regiones y gruta](capturas_g1_1/regiones.jpg). Solo después: [Media, Baja y Ultra](capturas_g1_1/calidades.jpg), una fila cada una.

## 3. Rendimiento
RX 6700 XT, 1920x1080, navegador automatizado. Milisegundos por cuadro, promedio de las tomas. Menos es mejor.

| Escena | Alta, antes | Alta, después | Baja, antes | Baja, después |
|---|---|---|---|---|
| Brisavalle | 8,09 | 8,21 | | |
| Laguna | 2,50 | 2,58 | 1,84 | 1,89 |
| Puente del pantano | 2,40 | 2,44 | 1,97 | 2,02 |
| Lava | 2,37 | 2,36 | 2,04 | 2,10 |
| Rótulos | 4,69 | 5,06 | 2,88 | 3,01 |
| Combate | 4,32 | 5,05 | | |
| Mazmorra | 3,83 | 3,22 | | |

- **Lectura:** no se ve un costo claro. La mazmorra, donde casi nada cambió, varía 16% por sí sola, y ese es el margen de error. En combate hay una toma por orden: 4,51 contra 5,82 en uno, y 4,14 contra 4,29 en el otro (antes y después).
- **Cómo se midió:** la placa cambia de velocidad sola y la segunda ventana casi siempre sale más lenta. Por eso `graficos.py par` intercala turnos cortos, y se corrió en los dos órdenes. En Baja, Brisavalle y la mazmorra se midieron en un solo orden y no se informan.
- **Rótulos:** 0,18 ms por cuadro en la escena de prueba. En un caso extremo de 68 rótulos amontonados, menos de 1 ms.
- **Memoria:** siete vueltas por cinco lugares y siempre vuelve al mismo valor.

## 4. Validación
- 220 pruebas de 220: las 211 anteriores y 9 nuevas en `tests/liquidos.test.js`. Cubren el tipo de líquido en dos mundos completos y en mazmorras, que el sombreado no use el color del suelo, el sentido de los puentes y los rótulos.
- 25 escenas comparadas en Alta: ríos, lagunas, pantano, puentes, volcán, las otras regiones y tres mazmorras, de día y de noche, cerca y lejos.
- En Media, Baja y Ultra, tres escenas. También caminando, con zoom y cambiando de calidad sobre la marcha. Sin errores nuevos en consola.
- Todo con personajes inventados en navegadores vacíos. No se abrió ninguna partida personal.

## 5. Límites
- Los puentes en diagonal siguen escalonados: su forma sale del mapa y cambiarla tocaría las colisiones.
- Los monstruos pueden quedar detrás del minimapa o de los botones; lo que se corre es su rótulo.
- En las mazmorras, las paredes cercanas a la cámara pueden tapar parte de un charco.
- Darío la probó visualmente y la aprobó el 2026-12-30. Sigue sin medirse en placas integradas.
