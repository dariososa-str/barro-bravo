# Continuidad

Punto de entrada para seguir desde otra conversación u otra PC. Resume y enlaza; el detalle está en cada documento. Si algo contradice a [ESTADO.md](ESTADO.md), vale ESTADO. Actualizado el 2026-12-30.

## 1. Estado actual
- Valdraz: The Keybearers (antes Barro Bravo), RPG de acción isométrico. Hoy se juega de a uno; la simulación ya admite varios jugadores, sin red.
- Última etapa cerrada: **G.1.1**, aprobada por Darío el 2026-12-30 después de probar visualmente el juego. 220 pruebas de 220.
- **En pausa por decisión de Darío:** evalúa recursos artísticos externos y define la nueva dirección visual. No empezar G.2, Brisavalle ni la etapa E, ni sumar recursos o dependencias, sin su autorización.

## 2. Arquitectura y tecnologías
- JavaScript sin compilar: scripts clásicos con ámbito global. Three.js r128 incluido en `lib/`. Sin paquetes que instalar ni conexiones externas.
- Reglas sin DOM en `js/`, probadas con Node; dibujo en `js/*3d.js`; pantallas en `js/ui/`. Figuras, texturas y sonidos se fabrican por código.
- Mapa de archivos y reglas para tocarlos: [CLAUDE.md](../../CLAUDE.md), que Claude Code carga solo. Diseño de red y guardado compartido: [ARQUITECTURA.md](auditoria/ARQUITECTURA.md).

## 3. Etapas y documentos

| Etapa | Estado | Leer |
|---|---|---|
| Auditoría inicial | Hecha | [INVENTARIO](auditoria/INVENTARIO.md) (código anterior a A), [DIAGNOSTICO](auditoria/DIAGNOSTICO.md) |
| A. Base y guardado | Hecha | [ESTADO](ESTADO.md), entrada de la etapa |
| B. Varios jugadores en la simulación | Hecha, sin red | [ARQUITECTURA](auditoria/ARQUITECTURA.md) |
| C. Nivel 200 y dificultad | Hecha | [COMPARACION_C](auditoria/COMPARACION_C.md), [BALANCE](auditoria/BALANCE.md) |
| D, D.2. Equipo, botín y forja | Hechas | [COMPARACION_D](auditoria/COMPARACION_D.md) |
| D.3. Encuentros y durabilidad | Hecha; vale sobre D.2 | [COMPARACION_D3](auditoria/COMPARACION_D3.md) |
| G.1. Evolución gráfica | Hecha; sus defectos se corrigieron en G.1.1 | [GRAFICOS_G1](auditoria/GRAFICOS_G1.md) |
| G.1.1. Corrección de defectos | **Aprobada** | [GRAFICOS_G1_1](auditoria/GRAFICOS_G1_1.md) |
| G.2. Continuación gráfica | Sin empezar, espera autorización | GRAFICOS_G1, secciones 9 y 10; [07](07_arte_audio_ui.md) |
| E. Tramo jugable, niveles 1 a 20 | Sin empezar, espera autorización | ARQUITECTURA, sección 6; [01](01_historia.md), [MUNDO](auditoria/MUNDO.md) |
| F. Red | Sin empezar | ARQUITECTURA; [06](06_cooperativo.md) |
| G. Contenido (regiones, oficios, final) | Sin empezar | MUNDO; [02](02_mundo.md), [05](05_equipo_economia.md), [08](08_endgame_roadmap.md) |

Las etapas gráficas (G.1, G.2) no son la etapa G de contenido.

## 4. Decisiones de diseño aprobadas
- Lista de lanzamiento: [INDICE](INDICE.md), "Requisitos de lanzamiento". Aprobaciones con fecha: registro de [ESTADO](ESTADO.md).
- Las que más condicionan: 60 horas efectivas hasta el nivel 200; regiones de nivel fijo; mapa fijo por personaje; empezar de cero sin borrar partidas viejas; no cambiar de motor por ahora; retirar la Isla de las Gallinas ([ISLA](auditoria/ISLA.md)).
- Las cifras marcadas "a confirmar" o "propuesta" no son definitivas.

## 5. Comandos
Requiere Node.js y Git. En una PC nueva:

```powershell
git clone -b valdraz/prueba-grafica-brisavalle https://github.com/dariososa-str/barro-bravo.git
```

| Qué | Comando |
|---|---|
| Jugar | `npm start`, puerto 8124 |
| Pruebas (unos 3 minutos) | `npm test` |
| Fotos y mediciones (opcional: Python, Playwright y Chromium) | `python docs/valdraz/auditoria/scripts/graficos.py` con `fotos`, `medir`, `par`, `costos` o `fugas` |

## 6. Guardado y precauciones
- Cada personaje se guarda en el navegador y, si se elige, en `valdraz.json`. **No viaja con git.** Para llevarlo: Campamento, Partida. Nunca subir ese archivo al repositorio.
- **`http://localhost:8124` tiene las partidas personales de Darío: no abrirlo para probar.** Usar `http://127.0.0.1:8124`, que guarda aparte, o un navegador vacío, con los personajes inventados de [prueba_g1](auditoria/prueba_g1/) ([guía](auditoria/PRUEBA_MANUAL_G1.md)). No tocar "Traer mi carpeta de guardado".
- Formato 7 (`SAVEV`). Si cambia: subir la versión, agregar el paso en `MIGRA` y una partida en `tests/partidas`. Las claves `barro-bravo-*` nunca se escriben.

## 7. Problemas conocidos y deuda técnica
- **Gráficos:** Baja perdió un tercio de sus FPS en G.1; sin medir en placas integradas; interfaz desentonada; alas de Alma con borde punteado. Lista completa: GRAFICOS_G1 sección 8 y GRAFICOS_G1_1 sección 5.
- **Balance:** todo está medido con bots, no con personas. Riesgos y decisiones a confirmar: COMPARACION_D3 y la entrada D.3 de ESTADO.
- **Contenido:** la Isla sigue siendo la única región de 175 a 200 y no tiene reemplazo definido. En el juego el pueblo aún se llama Aldea Terracota y el rey final no es Aldren.
- **Código:** ámbito global (no repetir nombres) y líneas muy largas (buscar con grep y recortar, no volcar archivos). Three.js r128 es antiguo: sumar modelos glTF exige agregar un cargador compatible.
- `PLAN.md` es de Barro Bravo: solo historia.

## 8. Ramas y commits
- `valdraz/prueba-grafica-brisavalle`: la más avanzada y la de trabajo. `valdraz/etapa-a`: llega hasta D.3. `main`: Barro Bravo, sin cambios. Las demás son anteriores.
- Un commit por etapa, en español, con las pruebas pasando y ESTADO actualizado. Push, merge y cambios en `main` o `valdraz/etapa-a` solo con autorización de Darío. Nunca force push.
- Antes de cambiar de PC: commit y push. Al llegar: `git pull --ff-only`.

## 9. Las 12 técnicas gráficas
Costo, dependencias y etapa de cada una: GRAFICOS_G1, sección 4.
- **Hechas o mejoradas:** ruido procedural (03), oclusión ambiental (04), sombras suaves (05, falta optimizar), contorno de tinta (06), luz de borde (09), resplandor (11), mapeo tonal (12).
- **Aproximadas:** dispersión subsuperficial (07), niebla volumétrica (10, hoy simple).
- **Sin hacer:** mallas esculpidas (01) y esqueletos con piel (02), que dependen de los recursos externos en evaluación; reflejos planares (08), con recomendación de descartarlos.

## 10. Prioridades de G.2
Fijadas por Darío; detalle en GRAFICOS_G1, sección 10. La dirección visual en definición puede cambiarlas.
1. Sombras y rendimiento en Baja.
2. Interfaz acorde al arte nuevo.
3. Personajes, criaturas y animaciones.
4. Brisavalle de a poco, desde una casa y una plaza de muestra.
5. Borde punteado de las alas de Alma.
