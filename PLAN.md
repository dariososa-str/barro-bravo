# Plan: Barro Bravo como mundo abierto

Pedido: solo mundo abierto, para un jugador, dejando abierta la opción de varios más adelante. Mapa unas 20 veces más grande y procedural, 30 a 50 clases de criaturas, 5 clases con hechizos, armas y conjuntos propios, pasivas comunes por nivel, 16 alas que se fabrican con recetas, mazmorras más orgánicas y con mejores monstruos. Estilo nuevo sin plastilina. Sin pelea por turnos.

## Etapas (una por vez: probar, commit, tachar)
1. [x] **Estilo.** Aprobado por el usuario. `js/figura3d.js` (5 clases, 16 alas, 6 criaturas); se mira con `npm start` y `/tests/galeria.html?v=clases|alas|criaturas|una:clase:ala:giro`.
2. [x] **Clases.** Hecha. Falta que el usuario la juegue y opine del balance. Pedido original: Partida nueva desde cero (ver Decisiones). Elegir clase al empezar. Reglas: 6 hechizos por clase, golpe propio (cuerpo a cuerpo o a distancia), armas y conjuntos que solo caen para tu clase, pasivas comunes por nivel, espacio de equipo para las alas, con bonificación. Animaciones de golpe, hechizo, rodar y caer con `posa`.
3. [x] **Mundo procedural.** Hecho. Cada entrada al juego estrena semilla; volver de la cueva conserva el mundo. Mapa con M, 13 tótems de viaje (se encienden al acercarse), nivel mínimo y máximo por lugar (`praNivel`). Ya se dibuja y simula por zonas cercanas. Pedido original: Unas 260x260 baldosas (20 veces la superficie actual). Tamaño por mapa (hoy `CN` es una constante compartida con la cueva). Aldea fija en el centro y el resto por semilla. Biomas: pradera, bosque, pantano, nieve, desierto, volcán. Viaje rápido. Prueba: 200 semillas donde se llega a todo.
4. [x] **Rendimiento.** Hecho: tres calidades y modo automático (`js/ui/calidad.js`, en Partida), figuras livianas de lejos (`detalle` y `hornea` en `js/figura3d.js`), hojas y flores más baratas, y botón «Medir rendimiento». Reglas e interfaz gastan menos de medio milisegundo por cuadro; el costo es de la placa. Falta que el usuario mida en su PC y pase el informe: si la calidad alta no llega a 60, mirar primero las sombras y las hojas.
5. [x] **Criaturas.** Hechas: 44 (39 repartidas en los biomas, 3 de cueva o cría y 2 jefes), 16 formas de atacar (`ATAQ`), un recurso común y uno raro por zona (`REC`, en `S.rec`) y bestiario (`S.bes`). Hechos también los 7 jefes en cadena, 6 subjefes y 12 poderes de élite (ver Historia).
6. [x] **Alas y libro de recetas.** Hecha: `js/alas.js`, pestaña Alas en Equipo y Alma, la tejedora, en la aldea. Falta la opinión del usuario sobre lo que cuestan. El arquero se ajustó: pasó de 7 a 13 victorias de 36 simuladas contra el Rey, como la maga. La asesina sigue en 7 de 36.
7. [x] **Mazmorras.** Hecha en `js/mazmorra.js` y `js/mazmorra3d.js`: contorno irregular, túneles que serpentean, 25 a 30 zonas, 4 temas (uno por profundidad, en ciclo: Gruta, Cripta, Cuarzo, Fragua), cada uno con jefe y dos guardianes que juntan la llave. Un jugador simulado tarda de 9 a 13 minutos. Falta que lo juegue una persona y medir en una placa de video real. Pedido original: cuevas de forma orgánica, 25 a 30 zonas, 4 temas, varios jefes.
8. [x] **Quitar la arena.** Hecha: fuera turnos, pisos, clanes, expediciones, retos y modo 2D. Misiones, logros y tótems quedaron en Campamento, Aventura. La dificultad de referencia es una tabla fija (`REFN` en `js/combate.js`).

## Historia: El Sello Roto (pedido del usuario)
Hace mucho, seis guardianes encerraron al Rey Hueco bajo el volcán y partieron el sello en seis llaves. El Rey habló en sueños y los guardianes se corrompieron: ahora cada uno cuida su llave y envenena su tierra. La Abuela Greda guarda el último pedazo de memoria y te guía.
- **Cadena estricta:** la guarida de cada jefe se abre solo con la llave del anterior. Cada jefe es más fuerte y suma mecánicas nuevas.
- Cada jefe suelta su llave (siempre, una sola vez), una esencia para las alas y un trozo de historia. Se puede volver a pelear por esencias.
- Diario en el menú: capítulo actual, llaves conseguidas y a dónde ir. Marca en el mapa.

| Cap. | Zona | Jefe | Suelta | Nivel |
| --- | --- | --- | --- | --- |
| 1 | Pradera | Viejo Colmillo, el mamut | Llave de Marfil | 5 |
| 2 | Bosque | La Madre Zarza | Llave de Raíz | 11 |
| 3 | Pantano | Tresfauces, la hidra | Llave de Fango | 17 |
| 4 | Nieve | Ventisca, la dragona blanca | Llave de Escarcha | 23 |
| 5 | Desierto | El Coloso de Bronce | Llave de Sol | 29 |
| 6 | Volcán | Ceniza, el señor del abismo | Llave de Fuego | 35 |
| Final | Volcán | El Rey Hueco (3 fases) | Vuelta siguiente (+12 niveles, más élites) | 42 |

Se programa entre las etapas 3 (zonas y guaridas), 5 (jefes) y 6 (esencias). Reglas en un archivo propio, `js/historia.js`.

Estado: hecho en `js/historia.js` y `js/jefes.js`, con diario en el menú. El Tragabarro (sapo) quedó como jefe de la Cueva Honda. Victorias de un jugador simulado con equipo de su nivel (15 peleas por jefe): 15, 15, 13, 15, 10 y 6 en el Rey. Falta que lo juegue una persona. Las esencias (`S.his.e`) y los recursos (`S.rec`) esperan a las alas.

## Decisiones
- La dificultad depende de la distancia a la aldea, no del piso récord (`S.best`).
- **Progreso desde cero.** Clave de guardado nueva (`barro-bravo-3`), sin convertir partidas viejas: nivel 1, sin equipo, monedas ni mascotas. La partida vieja no se borra del navegador, solo deja de usarse. Se hace al empezar la etapa 2, junto con el formato nuevo.
- **Celular en segundo plano:** no trabajar en esa versión hasta que el usuario lo pida.
- Para varios jugadores a futuro: las reglas siguen sin DOM, la entrada va separada del estado y `C.h` pasará a lista. No se programa la conexión todavía.
- Los talentos de clan se reemplazan por los hechizos de clase y las pasivas.
- Figuras hechas con código y no con modelos descargados: así cada arma, conjunto y ala combina con todas las clases, sin archivos pesados.
- Se trabaja en la rama `mazmorra-accion`; `main` no se toca sin permiso.

## Alas y libro de recetas
Las alas no caen hechas. Cada una se fabrica con un objeto único de un jefe más recursos de los bichos de una zona.
- **Libro de recetas** en el inventario y en la mesa de la artesana de la aldea: las 16 alas dibujadas, qué piden, cuánto tienes y dónde se consigue lo que falta.
- **Receta:** 1 esencia de jefe + unos 20 recursos comunes de la zona + 5 raros + monedas. Los jefes sueltan la esencia siempre la primera vez y después con una probabilidad que sube en cada intento fallido.
- Se fabrica en la aldea. Las alas valen para cualquier clase y no se pierden.
- Los recursos van en una bolsa aparte que no ocupa inventario.
- Reparto (costos en `RECETA`; demonio pide la esencia del Rey Hueco):

| Zona | Alas |
| --- | --- |
| Pradera | mariposa, hada, angel |
| Bosque | hoja, luna, cuervo |
| Pantano | hueso, murcielago |
| Nieve | escarcha, cristal |
| Desierto | engranaje, serafin, espadas |
| Volcán | fenix, dragon, demonio |
