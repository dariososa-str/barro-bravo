# Barro Bravo

RPG de acción en 3D para un jugador. Eliges clase (guerrero, maga, arquero, nigromante o asesina), cada una con 6 hechizos, armas y conjuntos propios, y exploras un mundo abierto y una cueva que cambia en cada entrada. La arena por turnos que se describe más abajo ya no aparece en el juego y se quitará del código (ver `PLAN.md`).

**Jugar ahora:** https://dariososa-str.github.io/barro-bravo/

## Instalar y ejecutar

No hay nada que instalar ni compilar.

1. Descarga el repositorio (**Code**, **Download ZIP**) o clónalo.
2. Abre `index.html` en el navegador.

Hace falta internet para el 3D (Three.js) y las tipografías. Sin conexión, el juego usa su modo 2D.

Con Node.js 21 o posterior también puedes levantarlo en http://localhost:8124 con `npm start`.

El mundo abierto y el estilo nuevo se están haciendo en la rama `mazmorra-accion`:

```bash
git clone -b mazmorra-accion https://github.com/dariososa-str/barro-bravo.git
cd barro-bravo
npm start
```

Los personajes nuevos se ven en http://localhost:8124/tests/galeria.html?v=clases (también `alas` y `criaturas`).

La partida se guarda en el navegador. Para llevarla a otra PC: **Partida**, **Copiar mi código**, y en la otra PC **Cargar código**. Las partidas y los códigos de la versión 1 se convierten solos.

## Características

- **La Pradera Vieja.** Mundo abierto: aldea, encargos, campamentos de monstruos, secretos, siete jefes en cadena (cada uno da la llave del siguiente), seis subjefes, élites con poderes, 16 alas que se fabrican con un libro de recetas y 40 clases de criaturas repartidas en seis biomas, con bestiario y recursos por zona. Lo que descubres queda guardado.
- **La Cueva Honda.** Mazmorra de acción en tiempo real: exploras a pie, peleas contra monstruos, vences a dos guardianes para juntar la llave y enfrentas al jefe. Hay cuatro temas (gruta, cripta, cuarzo y fragua) y cada entrada es un mapa distinto de 25 a 30 zonas.
- **Combate con respuestas.** Los rivales anuncian golpes pesados, ráfagas y conjuros. Te cubres, ruedas o interrumpes gastando aliento. También puedes dejarlo en automático.
- **6 reacciones** entre estados y tipos de golpe: estallido, quiebre, nube tóxica y más.
- **4 clanes con 36 talentos**, combinables hasta el tercer escalón.
- **18 poderes legendarios** que cambian la forma de pelear, conjuntos y forja.
- **6 regiones** con 18 familias de rivales, 12 jefes, climas y una mazmorra cada una.
- **Expediciones** de 8 pasos con rutas, sucesos, 20 bendiciones, 30 niveles de peligro y un cofre final.
- **8 mascotas** con 4 rarezas y dos caminos de evolución cada una.
- **Ascenso:** ciclos nuevos con ascuas, mejoras permanentes y juramentos que suben la dificultad.
- Misiones, logros, torneo, desafío diario, tótems, reliquias y maestría de armas.

Teclado en la cueva: WASD o flechas para moverse, clic o J pega, Espacio rueda, 1 a 4 habilidades, F furia, Q caldo, Escape pausa. M abre el mapa. En la Pradera, E habla y usa.

Controles: WASD para moverse, clic para atacar hacia el mouse, 1 a 6 hechizos, Espacio rueda, Q caldo, F furia, E hablar, C campamento, Escape pausa.

Teclado de la arena anterior: Espacio pelea, 1 a 3 responden, 1 a 4 usan habilidades, F furia, P pausa, S salta, V velocidad, C encadena, E espía.

## Pruebas

```
npm test          # reglas, migraciones, 20.000 peleas y partidas completas simuladas
npm run balance   # compara clanes y estilos de juego
```

## Código

| Carpeta | Contenido |
| --- | --- |
| `js/datos.js`, `efectos.js`, `mundo.js` | Contenido: armas, habilidades, talentos, legendarios, regiones, jefes |
| `js/combate.js` | Turnos, daño, decisiones y dificultad |
| `js/objetos.js`, `economia.js` | Objetos, forja, monedas, cofres, mascotas |
| `js/progresion.js`, `expedicion.js` | Niveles, talentos, equipo recomendado, ascenso, viajes |
| `js/pradera.js`, `pradera3d.js`, `ui/pradera.js` | La Pradera: mapa y encargos, escena 3D, charlas y mapa |
| `js/ui/calidad.js` | Calidad gráfica y prueba de rendimiento |
| `js/mazmorra.js`, `mazmorra3d.js` | Mazmorras: forma, temas, jefes y su aspecto |
| `js/cueva.js`, `cueva3d.js`, `ui/cueva.js` | Cueva Honda: reglas y mapas, escena 3D, controles y marcador |
| `js/persistencia.js` | Guardado, códigos y migraciones por versión |
| `js/arena3d.js`, `musica.js`, `js/ui/` | 3D, música, pantallas y botones |
| `tests/` | Pruebas y simulador |

Las reglas no tocan la pantalla, así que se prueban sin navegador. Para cambiar el formato de guardado, sube `SAVEV` y agrega el paso en `MIGR`.
