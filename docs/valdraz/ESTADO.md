# Estado del proyecto

- Fecha base: 2026-12-28.
- Diseño v1.0 consolidado. No implica que las mecánicas estén programadas.
- Nombre, logo y concepto de menú aprobados. El menú de referencia es un mockup independiente, no una pantalla integrada.
- Repo indicado por Darío: dariososa-str/barro-bravo. Inventario técnico hecho sobre `e6a9540`: ver auditoria/INVENTARIO.md. Ese inventario describe el código de antes de las etapas A, B y C.
- Auditoría completa: INVENTARIO.md, DIAGNOSTICO.md, BALANCE.md (propuesta vigente), ARQUITECTURA.md y MUNDO.md, en auditoria/. Etapas A, B y C hechas; el balance vigente está en COMPARACION_C.md.
- Pendientes de medición: ritmo con una persona y rendimiento en una PC real.
- Propuestas aún abiertas: nombres finales de biomas/NPC, cifras exactas de balance, tarifas, capacidades, tiempos de respawn y detalles de sincronización; alcance por etapa se determina por auditoría.

## Continuar desde otra computadora
- **Empezar por** CONTINUIDAD.md: resumen del proyecto y qué leer para cada tarea.
- **Rama más avanzada:** `valdraz/prueba-grafica-brisavalle` (etapas A a D.3, G.1 y G.1.1). `valdraz/etapa-a` llega hasta D.3 y `main` sigue en la versión anterior, Barro Bravo.
- **Traerla:** `git clone -b valdraz/prueba-grafica-brisavalle https://github.com/dariososa-str/barro-bravo.git`, o en una copia existente `git fetch` y `git switch valdraz/prueba-grafica-brisavalle`.
- **Usarla:** necesita Node.js, sin instalar paquetes. `npm start` abre el juego en http://localhost:8124 y `node --test tests/*.test.js` corre las pruebas (unos 3 minutos).
- **Partidas:** no viajan con el repositorio. Para llevar un personaje, usar en el juego Campamento, Partida, que guarda y trae el archivo `valdraz.json`. No agregar ese archivo a git.
- **Hecho:** A (guardado, sin internet, nombre), B (varios jugadores en la simulación, sin red) y C (nivel 200, regiones fijas, dificultad y clases).
- **Hechas además:** D y D.2 (equipo, conjuntos, botín y forja) y D.3 (encuentros, especializaciones, durabilidad), ver la última entrada.
- **G.1 y G.1.1 (gráficos):** hechas. La prueba manual de G.1 encontró defectos, corregidos en G.1.1 (auditoria/GRAFICOS_G1_1.md), que Darío **aprobó el 2026-12-30**.
- **Sigue:** esperar instrucciones de Darío, que evalúa recursos artísticos externos y define la nueva dirección visual. G.2 (auditoria/GRAFICOS_G1.md, sección 10) y la etapa E (auditoria/ARQUITECTURA.md) no están empezadas.

## Registro para futuras sesiones
Agregar entradas breves con fecha, tarea, decisiones aprobadas, archivos modificados, pruebas, hallazgos, bloqueos y próximo paso. No duplicar documentos completos.

### 2026-12-28 · Inventario técnico
- **Hecho:** inventario de sistemas y contenido, contrastado con los módulos 01 a 08. Sin cambios en el código.
- **Archivos:** auditoria/INVENTARIO.md (nuevo), ESTADO.md, y sección Valdraz en CLAUDE.md.
- **Copia local:** estaba 35 commits detrás de GitHub, con el juego viejo por turnos. Se actualizó con avance directo a `e6a9540`.
- **Pruebas:** 127 de 127.
- **Hallazgos:** los enemigos siguen el nivel del jugador; el mundo termina en nivel 50; el botín solo cae para la clase propia y el guardado borra lo ajeno; no hay +1 a +5, oficios, especializaciones ni red; la simulación supone un solo jugador (`C.h`).
- **Riesgos:** no hay migración de partidas; escribir mecánicas nuevas para un solo jugador encarece el cooperativo.
- **Decisiones pendientes:** resueltas en la entrada siguiente.
- **Sin verificar:** rendimiento en placa real y sensación de juego.
- **Reanudar en:** ver la entrada siguiente.

### 2026-12-28 · Decisiones y diagnóstico numérico
- **Aprobado por Darío:** medir antes de fijar el tamaño del mundo (25x como techo); reemplazar selva y cristal; empezar de cero con guardado nuevo, sin borrar las partidas viejas; mapa fijo con semilla única.
- **Archivos:** auditoria/DIAGNOSTICO.md y auditoria/scripts/ (nuevos), INVENTARIO.md y ESTADO.md. Sin cambios en el código del juego.
- **Pruebas:** 2520 peleas, 25 recorridos y 40 mazmorras simuladas.
- **Hallazgos:** nivel 200 en unas 10 h simuladas; la dificultad se rompe después del 50; +40 de Fuerza pasa de 29% a 3%; los conjuntos aportan 6 a 7% de daño; las mejoras se agotan cerca del nivel 125.
- **Por aprobar:** botín 60% de la clase propia, Joya del Guardián al 15–25%.
- **Riesgo:** los ritmos salen de un jugador simulado; falta contrastarlos con una persona.
- **Reanudar en:** ver la entrada siguiente.

### 2026-12-28 · Arquitectura y mundo
- **Aprobado por Darío:** 100 horas hasta el nivel 200 (reemplazado: ver la entrada siguiente).
- **Archivos:** auditoria/ARQUITECTURA.md, auditoria/MUNDO.md, scripts/escala.js y scripts/costo.js (nuevos). Sin cambios en el código del juego.
- **Hallazgos:** a ×25 el paso sin pelear consume 29 ms (límite: 16,7), 82% por recorrer todos los objetos; el resultado de una pelea depende de los cuadros por segundo, así que debe decidir el anfitrión; el tráfico estimado es bajo (13 a 31 KB/s por invitado).
- **Propuestas:** no cambiar de motor; adaptar a varios jugadores antes de rehacer progresión y equipo; crecer primero a ×4.
- **Por aprobar:** orden de etapas A a G, crecer a ×4, correspondencia de regiones, jefes y NPC, y lo pendiente de DIAGNOSTICO.md.
- **Sin verificar:** red real, rendimiento gráfico en una PC, licencias, ritmo de una persona.
- **Reanudar en:** etapa A de ARQUITECTURA.md sección 6, solo con autorización.

### 2026-12-28 · Balance para 60 horas
- **Decidido por Darío:** 60 horas de farmeo efectivo hasta el nivel 200, en solitario y con equipo acorde al nivel. Misiones, mazmorras y jefes dan experiencia significativa. El tiempo real se evalúa aparte.
- **Archivos:** auditoria/BALANCE.md, scripts/farmeo.js y scripts/balance60.js (nuevos); DIAGNOSTICO.md, ARQUITECTURA.md y 04_progresion_botin.md. Sin cambios en el código del juego.
- **Hallazgos:** unas 107 h reales si solo se farmea (88 a 131) y unas 100 h combinando fuentes; de 48 a 72 h según la clase; cada caída costaría unos 6 min de farmeo.
- **Supuesto clave:** una persona rinde la mitad que el simulador. Si no, la meta se corre a 43 u 86 h.
- **Por aprobar:** reparto de fuentes, margen de ±10% entre clases, bonos de grupo (+3% de dos a +30% de diez) y dificultad corregida.
- **Sin resolver:** en campo abierto el simulador cae 18 a 32 veces por hora desde el nivel 50; los grupos son un modelo, no una medición.
- **Reanudar en:** medir el ritmo de una persona, o etapa A de ARQUITECTURA.md con autorización.

### 2026-12-28 · Etapa A: base
- **Rama:** valdraz/etapa-a, sin commit ni publicación.
- **Hecho:** guardado versión 3 con conversión entre versiones y copia de la original; identificadores permanentes de objetos y personajes; Three.js r128 y tipografías en lib/ con licencias; nombre Valdraz en el juego y en el archivo de guardado.
- **Partidas de Barro Bravo (decidido por Darío):** se conserva la compatibilidad. Se ofrecen al empezar y en Campamento, Partida; se elige cada personaje, se copia el original antes y las claves barro-bravo-* nunca se escriben. También sirven sus archivos y códigos.
- **Revisión de la auditoría:** solo agregó documentación y 11 scripts aislados en docs/valdraz/auditoria, más 10 líneas en CLAUDE.md. El código real no tenía cambios locales antes de esta etapa: coincidía con e6a9540, lo publicado en GitHub. Lo único previo fue actualizar main local, que estaba 35 commits atrás.
- **Pendientes de balance, sin implementar:** desplazamiento (sin quitar el viaje entre portales), muertes (antes de la penalización) y tiempos entre clases. Ver auditoria/BALANCE.md, sección 11.
- **No incluido:** separar Cuenta y Mundo en el guardado, y personajes protegidos. Llegan con el banco y el cooperativo, usando la conversión entre versiones.
- **Pruebas:** 141 de 141 pasan (14 nuevas). En el navegador: traer un personaje de ejemplo hecho con el código de Barro Bravo, jugar, equipar, proteger, vender, comprar y elegir para forjar; al recargar se conservan los identificadores; ningún pedido a internet. Sin probar: abrir index.html con doble clic y sin conexión, la carpeta sincronizada y una partida real.
- **Decidido por Darío:** su partida actual no le importa, así que no se prueba con ella. **Riesgos:** La dirección web sigue siendo la de barro-bravo; cambiarla dejaría las partidas del navegador en la dirección vieja.
- **Reanudar en:** etapa B (varios jugadores en la simulación), con autorización.

### 2026-12-28 · Etapa B: varios jugadores en la simulación
- **Rama:** valdraz/etapa-a, con commit local y sin publicar. Sin red y sin cambios visibles: en pantalla se sigue jugando solo.
- **Hecho:** js/jugadores.js con hasta 10 jugadores, cada uno con su entrada, luchador, hechizos, aliados, dones y morral. Los monstruos eligen blanco por distancia y daño recibido. Experiencia, objetos, bestiario, encargos e historia son personales para quien participó hace menos de 12 s y está cerca. Los objetos del piso solo los junta su dueño. El mapa, los cofres y los tótems quedan en la partida del anfitrión.
- **Caídas en grupo (valores propuestos):** 60 s para recibir ayuda, 3 s con un compañero quieto al lado, vuelve con 40% de vida. Si nadie llega, despierta en un tótem; en la mazmorra, al despejar la zona. Termina solo si caen todos.
- **Paso fijo:** la simulación avanza de a 1/60 s y da lo mismo a 30, 60 o 144 cuadros por segundo. El dibujo se suaviza entre pasos.
- **Pruebas:** 158 pruebas, 17 nuevas; todas pasan en una corrida completa. Con un jugador, 35 partidas simuladas (5 clases; 6 mazmorras y mundo abierto) dieron el mismo resultado exacto que antes del cambio.
- **No incluido:** red, dibujar a los compañeros, vida de enemigos según el grupo, bono de experiencia por grupo ni modo sincronizado. Las trampas del templo reaccionan al jugador más cercano. Sigue pendiente comparar criaturas solo con sus vecinas para bajar el costo con muchas activas.
- **Reanudar en:** etapa C de ARQUITECTURA.md, con autorización.

### 2026-12-28 · Etapa C: progresión y dificultad
- **Rama:** valdraz/etapa-a. Las etapas A y B están en el commit 8206f86; la C, en el siguiente. Rama subida a GitHub por pedido de Darío, sin fusionar con main.
- **Pedido por Darío:** tope 200, niveles fijos por región, curva de 60 horas, menos muertes, clases parejas y compatibilidad con partidas. Mantener provisionalmente 3 s de reanimación y 40% de vida.
- **Hecho:** ver auditoria/COMPARACION_C.md, con todos los números. Medido: 58,2 horas efectivas, clases de 55 a 61 y 2 caídas en 11,9 horas simuladas, ambas en regiones ajenas.
- **Corregido de la etapa B:** en la mazmorra, el derribado podía esperar más de 60 s. Ahora vuelve en la entrada con 40% de vida.
- **Decisiones provisionales mías, a confirmar:** Cristal 150–175 e Isla 175–200 hasta que existan la Capital y el Abismo; Selva 70–90; experiencia menor por diferencia de nivel (completa hasta 5, después 10% por nivel); más experiencia en Desierto, Selva (1,2) e Isla (1,65).
- **Guardado:** versión 4, con copia previa y partida de ejemplo.
- **Pruebas:** 168 de 168 en una corrida completa, 10 nuevas. Navegador: partida versión 3 convertida con copia, sin errores.
- **Pendiente:** ritmo de una persona, caminata, penalización por muerte, dificultad de jefes, vida y experiencia según el grupo.
- **Reanudar en:** etapa D (equipo), con autorización.

### 2026-12-29 · Etapa D: equipo, conjuntos, botín y forja
- **Rama:** valdraz/etapa-a, sobre `4ac55af`. Sin commit ni publicación.
- **Hecho:** atributos ordenados por rareza y casilla; nivel requerido; botín 60% propio y 10% por cada otra clase; conjuntos de 2 a 5 piezas que escalan con el nivel; mejora +1 a +5 con joyas, Joya del Guardián y desmantelar (reemplaza el "Mejorar" que subía el nivel). Números en auditoria/COMPARACION_D.md.
- **Archivos:** js/{datos,objetos,combate,clases,progresion,economia,persistencia,cueva,isla,historia,jugadores,pradera}.js; js/ui/{paneles,clases,inicio,ventanas,cueva}.js; tests/equipo.test.js y tests/partidas/v5.json (nuevos), ajustes en clases, guardado, isla, jugadores y progresion; auditoria/COMPARACION_D.md y scripts/equipo.js (nuevos), scripts/regiones.js; 07_arte_audio_ui.md (técnicas gráficas a evaluar, sin implementar).
- **Guardado:** versión 5, con copia previa. Probado con las partidas de ejemplo, no con una partida real.
- **Medido:** 56,7 h al 200 (antes 58,2), clases de 54 a 59 h; conjunto completo ×1,11 (4) y ×1,20 (5).
- **Decisiones provisionales, a confirmar:** reparto 60/40; nivel requerido = nivel del objeto − 5; tabla de costos y joyas; devolución del 70%; Joya del Guardián al 5%; bonos de 3 y 5 piezas iguales para todos los conjuntos; +5 en las cinco piezas da 6%.
- **Riesgos:** con todo en +5 el poder sube unos 45% y los jefes pueden quedar fáciles; los objetos de otras clases aún no se pueden pasar a nadie.
- **Sin verificar:** sensación de juego y ritmo de una persona. En el navegador se probó mejorar y ver la mochila, sin errores.
- **Reanudar en:** revisar las decisiones; luego etapa E (tramo jugable), con autorización.

### 2026-12-29 · Etapa D.2: cierre de equipo, botín, conjuntos y forja
- **Rama:** valdraz/etapa-a, sobre `6c638ac`. Commit local, sin publicar.
- **Hecho:** valores reunidos en js/balance.js; límites con rendimiento decreciente; botín 70/7,5; familias de conjuntos por plantilla con 12 estilos; forja 100/90/80/65/50 con poder 3/7/11/16/21%; Joya del Guardián 15% con cuatro grados; Naira (un atributo, una vez por objeto); tarjeta de objeto por secciones con rangos y comparación a igual mejora; datos listos para el dibujo (`aspectoDe`).
- **Archivos:** js/balance.js (nuevo); js/{clases,combate,cueva,datos,economia,isla,jugadores,objetos,persistencia,pradera,pradera3d,progresion}.js; js/ui/{clases,inicio,paneles,pradera,ventanas}.js; css/estilo.css; index.html; tests/{cargar,equipo,guardado,jugadores,progresion}; tests/partidas/v6.json; scripts perfiles, vida, conjuntos y grupo (nuevos), equipo, botin y regiones; COMPARACION_D.md, 05, 07, INDICE y CLAUDE.md.
- **Guardado:** versión 6, con copia previa.
- **Medido:** 58,4 h al 200; todo en +5 da 35% más de poder; el jefe con equipo promedio dura de 31 a 54 s desde el nivel 10.
- **Pruebas:** 191 de 191. La de dos jugadores usa las semillas 1, 3 y 4: en la 2 nadie peleaba, ni antes ni ahora; mismo umbral. Las de guardado aceptan los campos nuevos y que una copia exacta se descarte. Navegador: tarjeta, comparación, forja y Naira, sin errores en consola.
- **Decisiones, riesgos y pendientes:** auditoria/COMPARACION_D.md, secciones "Espera tu aprobación" y "Pendiente".
- **Reanudar en:** respuestas a esas cinco decisiones; luego etapa E, con autorización.

### 2026-12-29 · Etapa D.3: cierre de equipamiento y balance de encuentros
- **Estado:** terminada, publicada y con las 211 pruebas superadas.
- **Rama:** valdraz/etapa-a, sobre `30e7e72`. Commit `ea47ffc`, publicado en GitHub el 2026-12-29 con autorización de Darío; `main` sin cambios.
- **Hecho:** más vida para élites, jefes y el rey sin subir su daño, con comida y respiro; vida según los participantes (0,70); 11 especializaciones definitivas con su conjunto; iniciación para 1–19; Vigía Ancestral en lugar del conjunto de gallina; durabilidad solo por muerte y herreros; soporte para mecánicas de jefes (`MECANICA`); narrativa de guardianes documentada.
- **Archivos nuevos:** js/vigia.js, js/conjuntos3d.js; tests/{durabilidad,encuentros,vigia}.test.js, tests/partidas/v7.json; scripts encuentros, mejoras y botin-medido.json; COMPARACION_D3.md, ISLA.md.
- **Archivos cambiados:** js/{balance,clases,clases3d,criaturas,cueva,economia,efectos3d,figura3d,isla,isla3d,jefes,jugadores,maldita,objetos,persistencia,pradera,pradera3d,progresion,selva}.js; js/ui/{clases,cueva,inicio,paneles,pradera}.js; index.html; tests/{cargar,explorador,clases,equipo,guardado,isla,jugadores,selva}, galeria.html; docs 01, 03, 05, 06, INDICE y CLAUDE.md.
- **Guardado:** versión 7, con copia previa. Convierte las piezas de gallina en piezas del Vigía sin perder nada.
- **Medido:** 58,3 h al 200 (medido antes de suavizar el tramo 1–19, que dura menos de una hora; el nivel 8 se repitió y rinde parecido); regional 72–135 s, mazmorra 2,3–2,8 min, final 7,4 min. Con bots, no con personas.
- **Pruebas:** 211 de 211 (196 más 15 generadas en bucle). Navegador: reparar, elegir especialización, morir y avisos, sin errores ni conexiones externas. El respiro de un jefe se comprobó con pruebas automáticas; en el navegador se vio con un jefe colocado a mano.
- **Decisiones mías, a confirmar:** vida extra gradual hasta el nivel 20; inclinación de 10% hacia el conjunto elegido; más objetos en 172–200; multiplicadores de `RIVAL`; ventana de 25 s para contar como participante; en 0 la pieza conserva su base.
- **Riesgos y recomendaciones:** auditoria/COMPARACION_D3.md, al final. En el juego el pueblo aún se llama Aldea Terracota y el rey final no es Aldren.
- **Reanudar en:** etapa G.1, auditoría y evolución gráfica (decidido por Darío el 2026-12-29), antes de continuar con la etapa E.

### 2026-12-29 · Etapa G.1: auditoría gráfica y evolución del renderizado
- **Estado:** hecha. La prueba manual encontró defectos, corregidos en G.1.1 (aprobada el 2026-12-30).
- **Rama:** valdraz/prueba-grafica-brisavalle, sobre `ea47ffc`. Código en `bd8502b`, publicado en GitHub el 2026-12-29 con autorización de Darío, sin unir a `main` ni a `valdraz/etapa-a`. Los dos commits de documentación de `valdraz/etapa-a` (`e8755d0` y `e125719`) se copiaron acá como `2616d88` y `c367db8`.
- **Hecho:** mapeo tonal, oclusión ambiental, sombras suaves, suelo y materiales pintados, luz de borde, contorno teñido, niebla leve, transparencia de lo que tapa al jugador, casas y árboles nuevos en Brisavalle, paletas apagadas y calidad Ultra. Sin motor, dependencias ni recursos nuevos.
- **Archivos:** js/{cueva3d,efectos3d,figura3d,luz3d,mazmorra3d,persistencia,pradera3d,taller3d}.js, js/ui/calidad.js; scripts/graficos.py, GRAFICOS_G1.md y capturas_g1/ (nuevos); 07, INDICE y CLAUDE.md.
- **Guardado:** la preferencia de calidad acepta 4 (Ultra). Sin cambio de versión.
- **Medido** (navegador automatizado con la RX 6700 XT, no una persona jugando): Brisavalle en alta a 1080p de 213 a 161 FPS, con el 1% de cuadros más lentos en 99; zoom lejano de 196 a 146, con el 1% en 66; Baja en Brisavalle de 518 a 328; ultra a 1440p, 124 o más. Carga de 2,7–3,0 s a 3,5–3,8 s. Se corrigió una fuga de geometrías anterior.
- **Pruebas:** 211 de 211, repetidas sobre el estado final de la rama. Sin errores nuevos en consola ni conexiones externas.
- **Para la validación:** auditoria/PRUEBA_MANUAL_G1.md, con personajes inventados en auditoria/prueba_g1/ (los arma scripts/personajes_prueba.js). Se comprobó en un navegador vacío que cargan, cambian de uno a otro, viajan entre regiones y se conservan al recargar. Usar http://127.0.0.1:8124, que no comparte partidas con http://localhost:8124.
- **Riesgos:** Baja perdió un tercio de sus FPS y no se midió en placas integradas; la interfaz desentona con el mundo nuevo.
- **Sin verificar:** sensación, fluidez y lectura del combate con una persona jugando.
- **Prioridades de G.2, fijadas por Darío (sin empezar):** sombras y rendimiento en Baja; interfaz coherente con el arte nuevo; personajes, criaturas y animaciones; Brisavalle de a poco, desde una casa y una plaza de muestra; borde punteado de las alas de Alma.
- **Reanudar en:** resultado de la prueba manual. No empezar G.2 ni la etapa E sin aprobación de Darío.

### 2026-12-30 · Etapa G.1.1: corrección de defectos gráficos
- **Estado:** **aprobada por Darío el 2026-12-30**, después de probar visualmente el juego. Commit `247dba5`, publicado en GitHub con su autorización, sin unir a `main` ni a `valdraz/etapa-a`.
- **Rama:** valdraz/prueba-grafica-brisavalle, sobre `109d1c2`.
- **Hecho:** el tipo de líquido sale del mapa y no del color; orilla, espuma y profundidad parejas; nada plantado en el agua; puentes de una pieza; piezas que flotaban, apoyadas; nombres, barras y números que no se tapan, con el texto al 60%.
- **Causa de la lava en el agua:** confirmada. G.1 deforma el suelo y el marrón de la orilla pasaba por lava en una condición basada en el color.
- **Archivos:** js/rotulos.js, tests/liquidos.test.js, auditoria/GRAFICOS_G1_1.md y capturas_g1_1/ (nuevos); js/{cueva,luz3d,mazmorra3d,pradera,pradera3d}.js, js/ui/cueva.js, index.html, tests/cargar.js, scripts/graficos.py, INDICE y CLAUDE.md. En `cueva.js` y `pradera.js` solo se agregaron funciones para el dibujo.
- **Reglas del juego:** sin cambios en balance, progresión, estadísticas, colisiones ni mecánicas. Guardado sin cambios.
- **Medido:** sin costo claro; las diferencias quedan dentro del margen de error (hasta 16%). Sin fugas de memoria.
- **Pruebas:** 220 de 220 (9 nuevas) y 25 escenas comparadas antes y después, con personajes inventados.
- **Límites:** los puentes en diagonal siguen escalonados, porque su forma es la de las colisiones.
- **Limitaciones pendientes:** un monstruo puede quedar detrás del minimapa o los botones (se corre su rótulo); las paredes cercanas pueden tapar un charco de mazmorra; el rendimiento en combate dio resultados dispares y no se midió en placas integradas; siguen las de G.1 (GRAFICOS_G1.md, sección 8).
- **Reanudar en:** ver la entrada siguiente.

### 2026-12-30 · Cierre de G.1.1 y continuidad
- **Hecho:** aprobación de Darío registrada, CONTINUIDAD.md nuevo y referencias al día en INDICE, CLAUDE.md y los documentos de G.1. Sin cambios en el juego.
- **Pruebas:** 220 de 220, repetidas antes de publicar.
- **Decidido por Darío:** pausar el desarrollo mientras evalúa recursos artísticos externos y define la dirección visual. Sin recursos ni dependencias nuevas por ahora.
- **Reanudar en:** instrucciones de Darío. No empezar G.2, Brisavalle ni la etapa E sin su autorización.
