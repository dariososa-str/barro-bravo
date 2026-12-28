# Endgame y hoja de ruta

## Actividades
Nivel 200 y derrota de Aldren no finalizan el juego. Repetir mazmorras (incluidas míticas y algunas grupales), ecos de guardianes, élites, jefes regionales, equipamiento legendario/singular, varias builds, sets +5, oficios a 100, exploración, reconstrucción y eventos regionales, colección de monturas/mascotas/apariencias. No pity ni compra NPC de legendarios. 
Torre de los Desafiantes: dificultad/pisos progresivos, jefe cada cinco pisos, solo o grupo, récords personales/grupales, recompensa al azar y cosméticos exclusivos, intentos ilimitados. Determinar número de pisos y escalado tras auditoría. 
Logros de combate, exploración, oficios, equipo, coop, historia, colección y secretos. Títulos visibles solo estéticos, sin stats, elegir libremente. Eventual integración Steam.

## Propuesta de orden de desarrollo (no fechas comprometidas)
0. Auditoría numérica y técnica antes de modificar. Revisar deudas, duplicados, persistencia, estado real y pruebas. Acordar alcance de cada etapa. 
1. Base: configurar datos de combate, nivel 200, fórmulas XP/atributos, niveles por regiones, enemigos/drop, sets escalables, forja +5 y guardado migrable. Simulaciones y pruebas. 
2. Corte jugable: zona inicial con bucle combate/loot/forja/misiones/primer jefe, UI/controles y arte/audio básicos, recursos y evasión diferenciados, selección nivel 20. Establecer estructura de NPC y oficios. 
3. Cooperativo 2 jugadores primero: lógica autoritativa host, identidad y persistencia, modos libre/protegido/sincronizado, party, XP, loot privado, trade, reanimación y pruebas de desconexión; escalar gradualmente a 10. No posponer decisiones estructurales que condicionen etapas 1 y 2; definir interfaces desde inicio.
4. Mundo/campaña: ampliar de forma medida superficie, contenido y población, nueve biomas, NPC y seis llaves/guardianes, mazmorras fijas con ramas, historia final; herramientas para generar variaciones y probar rendimiento.
5. Sistemas de economía/colección/profesiones, encantamiento/transfiguración, especiales y endgame; torre y dificultades; pulido de ramas y sets.
6. Pulido audiovisual, UX, opciones, QA de solo/coop, compatibilidad de guardado, instalación y rendimiento. Evaluar mando/accesibilidad y Steam (publicación, logros, requisitos legales de licencias) en su fase, no bloquear jugabilidad inicial. Arena amistosa si está dentro del alcance; prueba cerrada con amigos.
7. Futuro: servidor dedicado, isla olvidada/origen de Restitución, razas/civilizaciones adicionales, nuevos niveles si expansión lo requiere, MMO y PvP de riesgo. No introducir ahora mercado global/gremios ni infraestructura innecesaria.

Criterio general: cambios pequeños, medibles, reversibles, mantener versión funcional. No asumir que todo debe terminar en una única sesión. Tras aprobación del usuario y pruebas, hacer commits focalizados y subir al repo autorizado cuando corresponda.
