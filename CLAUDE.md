# Barro Bravo: guía para trabajar sin releer todo

JavaScript sin compilar: scripts clásicos con `'use strict'` que comparten ámbito global (no repetir nombres). Three.js r128. Nombres, comentarios y textos en español neutro ("tú"). Reglas sin DOM, azar siempre por `rnd`.

**Para gastar poco contexto:** los archivos tienen líneas muy largas. Buscar con `grep -n ... | cut -c1-200` y leer solo la función necesaria. No volcar archivos completos. Mostrar solo los fallos de las pruebas. Capturas: una hoja por tanda.

## Dónde está cada cosa
- `js/cueva.js`: simulación en tiempo real. `cuevaBase` (estado), `cuevaPaso(C, entrada, dt)`, `cuevaIA`, `cuevaPega`, `cuevaDuele`. Tablas `BICHO`, `DONES`. Deja sucesos en `C.ev`.
- `js/mazmorra.js`: mazmorras. `TEMA` (jefe, guardianes, criaturas y recursos de cada tema), `mazForma` (zonas y túneles; se reintenta hasta que `mazCierra` confirma que las puertas tapan), `cuevaNueva`, `cuevaLlena`. En la cueva `C.map` es 1 zona y 2 túnel, `C.zn` la zona de cada baldosa y `C.liq` los charcos. `C.agu` (cueva y mundo): 1 agua clara, 2 agua honda, 3 lava clara, 4 lava honda; lo claro se pisa aunque `C.map` sea 0, y lo hondo solo volando (`h.vuela`: alas puestas y 3 s sin pelear; `h.al` incluye a quien quedó en el aire). `cuevaMuro` es lo que frena tiros y miradas.
- `js/pradera.js`: mundo abierto sobre la misma simulación (`C.campo`). `praMundo(semilla)` arma 260x260 baldosas (`PN`; biomas `BIOMA`, lugares, caminos, cosas), `LUGAR` (lugares de los encargos), `GENTE`, `ENCARGO`, `praCerca` (solo existen monstruos cercanos), `praderaPaso`, `praderaViaja`. `C.n` es el lado del mapa (58 en la cueva). Guarda en `S.pra`; `s` es la semilla.
- `js/criaturas.js`: las criaturas. Agrega a `BICHO` (biomas `b`, frecuencia `w`, movimiento `mo`, ataques `at`, rasgos), `ATAQ`, `REC` (recursos), `criaIA`, `criaBotin`, bestiario (`BESR`). Una criatura nueva es una línea ahí y un molde en `js/bichos3d.js` (`MOLDE`; armazones `bipe`, `ave`, `serp`, `reptil`, `de4`; `anima` mueve las partes por nombre).
- `js/jefes.js`: jefes y subjefes (`fases`: listas de ataques por tramo de vida; `jefeIA`), ataques de jefe en `ATAQ` (con `e.q` = rapidez de la fase) y élites (`ELITE`, `criaElite`, `eliPaso`; el monstruo lleva `m.eli`, `m.tam`). Figuras: `MOLDE` o `VARIA` (una criatura recoloreada y con adornos) en `js/bichos3d.js`.
- `js/historia.js`: la cadena `JEFES` (guarida `l` de `LUGAR`, nivel, llave, esencia, textos), `S.his`, `hisVence`, `hisVuelta`. Las guaridas llevan `cap` y su puerta `guarida` abre con `S.his.k>=cap`. Topes por mundo: `PLUG` (todos), `PLUGC` (con nombre), `PSUEL` (manadas sueltas, `r.suelto`: sin camino, sin aviso ni botín de lugar).
- `js/alas.js`: `RECETA` de cada ala, `alaFalta`, `alaFabrica`, `alaPone`. `S.ala` = las que ya tienes; la puesta va en `S.gear.alas` y nunca pasa por la mochila. Se teje solo en la aldea (`alaCerca`). El libro es `V.alas` en `js/ui/clases.js`.
- `js/mazmorra3d.js`: suelo, paredes, adornos, luces y puertas de cada tema (`VISTA`), por zonas de 16 baldosas; si agregas piezas, revisa `uso` contra `TOPE`.
- `js/relieve.js`: alturas del mundo abierto, solo visuales (`praRelieve`, `relAlto`; las reglas son planas). `luz3d.js` las aplica en todos los materiales: nada se coloca a mano en altura, y un `onBeforeCompile` propio llama antes a `T.Material.prototype.onBeforeCompile(s)`. Las marcas planas en el suelo necesitan geometría subdividida.
- `js/luz3d.js`: acabado de la imagen (`dibuja`: resplandor y color final, según `post` de la calidad) y agua y lava animadas dentro del material del suelo (`suelo`, con una máscara por zona que se hace de a una por cuadro). Lo que brilla es un material opaco con `opacity` mayor que 1.
- `js/efectos3d.js`: efectos de golpes y hechizos (`CV3.fx`): dibujos en una sola hoja y cuatro mallas instanciadas. Un hechizo nuevo es una línea en `ELEM` o una receta con `luz`, `nube`, `piso` y `pluz`. Se llaman desde `CUEV`.
- `js/cueva3d.js`: escena, cámara y partículas; `pose` pasa el estado del monstruo a `bichos3d.js`. `js/pradera3d.js`: terreno por zonas de 13 baldosas (`arma`, `ventana`), árboles y suelo por bioma, gente, fauna, clima, día y noche; `dib` pasa piezas viejas al estilo de dibujo. Ambos usan el `kit` de piezas de `js/taller3d.js` (`mat`, `sp`, `rod`, `G`...), que también arma las mascotas (`P3`).
- `js/figura3d.js`: estilo nuevo (personas, armas, alas, criaturas). `Pieza` junta formas en una malla por hueso; `anima` es la pose dentro del juego, `EXTRA` las armas nuevas, `FORMA` lo que agrega cada pieza de cada conjunto (se mira con `/tests/galeria.html?v=conjuntos:asesina` o `:asesina:atras`).
- `js/clases.js`: reglas de clase. Tablas `CLASE`, `HECH` (hechizos), `PASIVA`, `ARMAC`, `CONJ`, `ALA`. `claseNueva`, `heroeClase`, `claseGolpe`, `claseHabil`, `clasePaso`. Lo propio vive en `C.mios` (tiros), `C.areas` y `C.siervos`. `S.cl` solo es null antes de elegir personaje.
- `js/clases3d.js`: el luchador, efectos de hechizos, iconos de objetos y retratos.
- `js/ui/clases.js`: elegir clase, campamento (paneles sobre el juego, tecla C), sonidos de hechizos y **arranque**.
- `js/ui/calidad.js`: niveles de calidad (`CALQ`), ajuste automático (`calCuadro`) y prueba de rendimiento. `CV3.calidad(nivel)` reparte los valores a `pradera3d.js` y `clases3d.js`. `S.cal`: 0 automática. `S.cam` (60 a 130) es la distancia de cámara; llega como `kit.zum` y escala cuánto mundo se arma y dibuja. Para no dar tirones, las figuras se arman al entrar (`prepara` en `cueva3d.js`) y el paso de la simulación dura justo lo que el cuadro.
- `js/ui/cueva.js`: controles, marcador, `CUEV` (reacción a sucesos), `cuevaCuadro`. `js/ui/pradera.js`: charlas, tienda, mapa.
- `js/persistencia.js`: un personaje por clase en `KEY-clase` y `KEYCUAL` con el activo (`loadSave`, `writeSave`, `personajes`, `borraSave`; se cambia con `clCambia` en `js/ui/clases.js`, que recarga la página). `clean()` es la lista blanca del guardado: todo campo nuevo va ahí y en `newState`. Las pruebas comprueban que carga una partida de cuando había arena.
- `js/combate.js`: `fighter` (números del luchador; lo llama `heroeClase`), `mit` (defensa), `petF` y `REFN`, la vida, el ataque y la defensa de referencia por nivel: ahí se ajusta la dificultad general.
- `js/progresion.js`: `newState`, niveles, equipo recomendado, `MIS` (misiones) y `ACH` (logros). Las cuentas van en `S.st` con `track`, desde `CUEV`.
- `js/ui/paneles.js`: pestañas (`TABS`, `GRP`, `V`) y tarjeta de objeto. `js/ui/ventanas.js`: `box`, `ask`, `toast`, subir de nivel. `js/ui/inicio.js`: acciones de los botones (`DATA` por `data-*`, `IDS` por id). `js/ui/cuadro.js`: lienzo y `frame`.

## Comandos
`node --test tests/*.test.js 2>&1 | grep -E "^# (pass|fail)|^not ok"` y `npm start` (puerto 8124). `tests/explorador.js` es el bot.

Capturas (opcionales, necesitan Playwright con Chromium y `npm start` en marcha): `node tests/fotos.js 1 clases alas criaturas` guarda `foto_*.png` en `capturas/`, que git ignora.

El plan en curso está en `PLAN.md`: empezar por la primera etapa sin tachar. Rama de trabajo: `mazmorra-accion`. El usuario pide pocos mensajes y cierres cortos.
