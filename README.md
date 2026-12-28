# Valdraz: The Keybearers

Antes Barro Bravo.

RPG de acción en 3D para un jugador. Eliges clase (guerrero, maga, arquero, nigromante o asesina), cada una con 6 hechizos, armas y conjuntos propios, y exploras un mundo abierto y una cueva que cambia en cada entrada.

**Jugar ahora:** https://dariososa-str.github.io/barro-bravo/

## Instalar y ejecutar

No hay nada que instalar ni compilar.

1. Descarga el repositorio (**Code**, **Download ZIP**) o clónalo.
2. Abre `index.html` en el navegador.

Funciona sin internet: Three.js y las tipografías están en `lib/`, con sus licencias. Hace falta un navegador con WebGL.

Con Node.js 21 o posterior también puedes levantarlo en http://localhost:8124 con `npm start`.

Las figuras se ven en http://localhost:8124/tests/galeria.html?v=clases (también `alas` y `criaturas`).

La partida se guarda en el navegador. Para tenerla en varias PC, con Chrome o Edge: **Campamento**, **Partida**, **Elegir carpeta**, y elige una de OneDrive, Drive o Dropbox en cada una. El juego guarda ahí `valdraz.json` con todos tus personajes y, si algo no coincide, te pregunta con cuál te quedas. En otros navegadores, usa **Descargar una copia** y **Cargar un archivo**.

Si tenías partidas de Barro Bravo en este navegador, el juego ofrece traerlas al empezar y en **Campamento**, **Partida**. Las originales no se modifican.

## Características

- **La Pradera Vieja.** Mundo abierto: aldea, encargos, campamentos de monstruos, secretos, siete jefes en cadena (cada uno da la llave del siguiente), seis subjefes, élites con poderes, 16 alas que se fabrican con un libro de recetas y 40 clases de criaturas repartidas en diez biomas, con bestiario y recursos por zona. Lo que descubres queda guardado.
- **La Cueva Honda.** Mazmorra de acción en tiempo real: exploras a pie, peleas contra monstruos, vences a dos guardianes para juntar la llave y enfrentas al jefe. Hay cuatro temas (gruta, cripta, cuarzo y fragua) y cada entrada es un mapa distinto de 25 a 30 zonas.
- **5 clases** con 6 hechizos cada una, armas y conjuntos propios, y pasivas que sirven para todas.
- **30 poderes legendarios** que potencian un hechizo, conjuntos que se ven sobre el personaje y forja.
- **8 mascotas** con 4 rarezas.
- Misiones, logros y tótems: mejoras para siempre que se pagan con huesos.

Controles: WASD para moverse, clic para atacar hacia el mouse, 1 a 6 hechizos, Espacio rueda, Q caldo, F furia, E hablar, M mapa, C campamento, Escape pausa.

## Pruebas

```
npm test
```

Prueban las reglas y el guardado, y un bot juega cuevas y viajes completos con cada clase.

## Código

| Carpeta | Contenido |
| --- | --- |
| `js/datos.js` | Rarezas, atributos, elementos, tótems y mascotas |
| `js/clases.js`, `clases3d.js`, `figura3d.js` | Clases, hechizos, armas, conjuntos y su aspecto |
| `js/combate.js` | Números del luchador y rival de referencia por nivel |
| `js/objetos.js`, `economia.js`, `progresion.js` | Objetos, forja, monedas, mascotas, niveles, misiones y logros |
| `js/criaturas.js`, `jefes.js`, `bichos3d.js` | Criaturas, jefes, élites y sus figuras |
| `js/isla.js`, `isla3d.js` | La Isla de las Gallinas: criaturas, Juanchala, armas únicas y sus figuras |
| `js/selva.js`, `selva3d.js` | La Selva con Ruinas: criaturas, Guerrero Jaguar, templo, trampas, veneno y sus figuras |
| `js/cristal.js`, `cristal3d.js` | El Bosque de Cristal: criaturas, Aurora, gruta a oscuras, cristales que se encienden, luz que rebota y sus figuras |
| `js/maldita.js`, `maldita3d.js` | Las Tierras Malditas: criaturas, el Rey Muerto, el Castillo de las palancas, sangrado y sus figuras |
| `js/historia.js`, `alas.js` | Cadena de jefes y libro de recetas |
| `js/pradera.js`, `pradera3d.js`, `ui/pradera.js` | La Pradera: mapa y encargos, escena 3D, charlas y mapa |
| `js/ui/calidad.js` | Calidad gráfica y prueba de rendimiento |
| `js/mazmorra.js`, `mazmorra3d.js` | Mazmorras: forma, temas, jefes y su aspecto |
| `js/cueva.js`, `cueva3d.js`, `ui/cueva.js` | Cueva Honda: reglas y mapas, escena 3D, controles y marcador |
| `js/jugadores.js` | Varios jugadores en una misma simulación y paso fijo (sin red todavía) |
| `js/persistencia.js` | Guardado y códigos |
| `js/taller3d.js`, `musica.js`, `sonidos.js`, `js/ui/` | Piezas 3D, música, pantallas y botones |
| `tests/` | Pruebas, bot y galería de figuras |

Las reglas no tocan la pantalla, así que se prueban sin navegador. Para guardar un dato nuevo, agrégalo en `newState` y en `clean`. Si cambia la forma de uno existente, sube `SAVEV`, agrega el paso en `MIGRA` y una partida en `tests/partidas`.
