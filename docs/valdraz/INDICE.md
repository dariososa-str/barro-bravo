# Valdraz · GDD v1.0
Nombre oficial: Valdraz: The Keybearers (Los Portadores de las Llaves). Antes: Barro Bravo. Objetivo: eventual lanzamiento en Steam. El nombre y logo fueron aprobados como identidad de desarrollo; no equivalen a registro de marca.

## Regla de lectura
Consultar ESTADO.md y solo el módulo relevante; las cifras ilustrativas se calibran tras auditoría. Requisitos aprobados prevalecen sobre documentación antigua. El estado de implementación es desconocido hasta revisar el código.

| Módulo | Contenido |
|---|---|
| 01_historia.md | Aldren, la Merma, Restitución, campaña, guardianes, NPC y secundarias |
| 02_mundo.md | Biomas, expansión de superficie, población, portales, eventos y mazmorras |
| 03_clases_combate.md | Clases, especializaciones, atributos, skills, evasión, ulti, enemigos y muerte |
| 04_progresion_botin.md | XP, nivel 200, botín, conjuntos escalables, auditoría numérica |
| 05_equipo_economia.md | Forja +5, encantamiento, oficios, banco, comercio, transfiguración |
| 06_cooperativo.md | Party, autoridad, persistencia, antiabuso, PvP futuro |
| 07_arte_audio_ui.md | Logo, menú, cámara, interfaz, audio, VFX, creación de personaje |
| 08_endgame_roadmap.md | Logros, actividades, alcance y orden de desarrollo |
| CONTINUIDAD.md | Punto de entrada para una conversación o PC nueva |
| ESTADO.md | Estado real, decisiones y registro |
| referencias/ | Logo y concepto visual de inicio, solo para tareas visuales |

## Requisitos de lanzamiento
Acción RPG individual/cooperativo, no MMO. Humanos jugables, 5 clases principales, 11 especializaciones previstas en nivel 20. Nivel 200, mejoras +5, mundo continuo de nueve biomas como referencia inicial, seis llaves y guardián final. Solo PvE salvo arena amistosa; cooperativo privado escalable hasta 10. Progreso por zonas fijas, botín personal por participación, economía libre entre jugadores de la partida. Sin mercado global ni gremios inicialmente. Oficios hasta tres por personaje y nivel 100. No mascotas que ataquen automáticamente. Sin isla de gallinas. PvP de riesgo, servidor dedicado y nuevas razas/islas quedan para fases futuras conforme al plan.

- [Etapa C: balance anterior y nuevo](auditoria/COMPARACION_C.md): niveles, curva, dificultad y clases vigentes.
- [Etapa D: equipo, botín y forja](auditoria/COMPARACION_D.md): conjuntos, reparto por clase, mejora +1 a +5, Naira y límites vigentes (sección D.2).
- [Etapa D.3: encuentros, conjuntos y durabilidad](auditoria/COMPARACION_D3.md): duración de jefes, escalado cooperativo, especializaciones, Vigía Ancestral y reparación. Es lo vigente donde contradiga a D.2.
- [Etapa G.1: gráficos](auditoria/GRAFICOS_G1.md): auditoría del dibujo, técnicas, calidades, rendimiento, comparaciones y prioridades de G.2. Hecha; se probó con la [prueba manual](auditoria/PRUEBA_MANUAL_G1.md).
- [Etapa G.1.1: corrección de defectos gráficos](auditoria/GRAFICOS_G1_1.md): agua y lava, orillas, puentes, rótulos de combate, causas y rendimiento. Aprobada el 2026-12-30.
- [Isla de las Gallinas](auditoria/ISLA.md): dependencias y condiciones para sustituirla.
