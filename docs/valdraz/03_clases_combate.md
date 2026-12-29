# Clases, habilidades y combate

## Clases y especializaciones
Solo humanos jugables inicialmente. Cinco clases principales permanentes; Hechicero reemplaza nombre de Mago. Elegir especialización al nivel 20 mediante misión del maestro, vista previa de habilidades, armas y rol. Once ramas, nombres definitivos (D.3). Hoy se eligen en Campamento y solo inclinan el botín hacia su conjunto; faltan el maestro, los árboles y las definitivas:

| Clase | Rama | Rol | Definitiva propuesta |
|---|---|---|---|
| Guerrero | Berserker | daño físico, furia | Ira Desatada |
| Guerrero | Paladín | daño, curación/protección | Juicio Sagrado |
| Guerrero | Bastión (tanque) | amenaza, defensa | Muralla Inquebrantable |
| Hechicero | Arcanista | daño mágico elemental | Cataclismo |
| Hechicero | Hierofante | curaciones, escudos | Milagro del Alba |
| Asesino | Sombra | dagas dobles, burst | Danza de las Sombras |
| Asesino | Shinobi | shurikens, distancia/movilidad | Lluvia de Acero |
| Arquero | Tirador | precisión, críticos, alcance | Flecha del Horizonte |
| Arquero | Vendaval | cadencia, área/multiproyectil | Tormenta de Flechas |
| Nigromante | Señor de las Huestes | esbirros con órdenes | Legión de los Caídos |
| Nigromante | Segador de Almas | maldiciones, absorción de vida | Cosecha de Almas |

No centrar el Arquero en trampas. Diferenciar habilidades/armas, pasivas, animaciones y efectos. Todos deben poder completar contenido solitario apropiado, incluso sanadores/tanques. Cooperativo premia complementar roles sin depender obligatoriamente de una composición fija para la mayoría de contenido.

Cambio de subclase con maestro de clase, únicamente dentro de clase original; primer cambio gratis, siguientes con oro proporcional a nivel, ilimitados, fuera de combate y mazmorras. Conservar nivel, XP, inventario, equipo (con restricciones originales), oficios, misiones. Redistribuir puntos de habilidades al cambiar. Clase principal no cambia.

## Puntos y atributos
Habilidades comunes de clase + exclusivas de rama. Árbol con puntos limitados al 200; elegir build, no maximizar todo. Reinicio mediante maestro pagando oro. Crecimiento mixto: atributos automáticos por clase/nivel más puntos libres. Propuesta de atributos: Fuerza (melee), Destreza (distancia/precisión), Agilidad (velocidad/esquiva), Inteligencia (magia/maná), Espíritu (curas/escudos/regeneración), Vitalidad (vida/resistencia). Claude evalúa relevancia, conversiones, diminishing returns, fórmulas, caps y balance entre clases. No usar valores del ejemplo como canon.

## Recursos, evasión, ulti
| Clase | Recurso normal | Evasión (Espacio) |
|---|---|---|
| Guerrero | Furia | dash/embestida con polvo |
| Hechicero | Maná | teletransporte corto con estela a lo largo del recorrido |
| Asesino | Energía | rueda/voltereta con sombras |
| Arquero | Concentración | salto acrobático con viento/hojas |
| Nigromante | Esencia | levitación corta con humo espectral (no vuelo libre) |

Desplazamiento dirigido, breve invulnerabilidad, colisiones consistentes, distancia/enfriamientos balanceados y posibles mejoras de rama. Bloqueo, parada perfecta, interrupciones y ataques enemigos telegrafiados según capacidades. Evitar invulnerabilidad permanente. Diferenciar recursos normales de la carga de definitiva aunque se reutilice el sistema actual de furia que se carga pegando. Cada subclase tiene una ultimate única con animación propia. Carga por actividad real (daño, golpes, curación efectiva, escudos/absorción/bloqueos, daño de invocaciones, maldiciones y combos según rol), no farmeo vacío ni abuso AFK. Evaluar tiempos, límites, umbrales y consumo con datos.

## Enemigos y muerte
IA pasivos, agresivos, sociales, melee, a distancia, sanadores, élites. Amenaza/aggro para tanques; ataques con telegráficos, patrones y fases. Distancia máxima y retorno a zona; reset y curación coherentes para evitar exploits. Niveles fijos por región.

Muerte PvE: no bajar nivel. Si progreso XP del nivel está en 50% o más, volver a 50%; si es menor de 50%, volver a 1% (si ya está por debajo, no regalar XP). Ejemplos 32/87%→32/50%; 32/49%→32/1%. Pérdida de 5 puntos porcentuales de durabilidad de equipo equipado como interpretación inicial, nunca debajo de cero; reparar con herrero. No perder oro ni objetos. Reaparecer en último punto de descanso. En party, estado derribado hasta 60 s, compañeros pueden reanimar; propuesta de no aplicar pérdidas cuando se reanima a tiempo. Si todos caen, reiniciar solo encuentro actual. En PvP amistoso no aplicar penalizaciones. PvP de riesgo es futura expansión, ver 06.

### Diseño de jefes (D.3; el soporte está en `js/jefes.js`, los encuentros nuevos no)
- **Duración con equipo apropiado:** élites 10–25 s, minijefes 30–60 s, regionales 1–2 min, mazmorra 2–4 min, máxima dificultad 4–6 min, El Despojado 6–10 min. Se logra con vida y resistencia, nunca con más daño base ni con largas invulnerabilidades. Mediciones en auditoria/COMPARACION_D3.md.
- **Fases según la vida:** cada jefe tiene listas de ataques por tramo (`fases`). Una fase nueva cambia qué hay que hacer, no solo la velocidad.
- **Ritmo:** vuelta de ataques avisados, respiro para pegar o curarse, vuelta siguiente.
- **Avisos:** todo ataque fuerte se dibuja antes en el suelo y da tiempo a salir. Posicionamiento: frente, espalda, distancia y zonas seguras.
- **Escenario:** pilares que cortan la vista, piso que se rompe, palancas, luz. Ya existen piezas: cristales, rastrillos, charcos y paredes que marean al que embiste.
- **Cooperativas:** siempre con alternativa para uno solo. Ejemplos: dos marcas que se pisan a la vez (solo: una después de la otra, con más tiempo), un compañero atrapado al que se libera, un escudo que se rompe desde dos lados. `m.np` dice cuántos participan.
- **Comportamiento propio:** cada jefe con una regla que se aprende y una forma de castigarlo. Se agrega con `MECANICA[criatura]`: `fase`, `paso`, `vuelta`, `herido` y `muere`.
- Pendiente: rehacer los encuentros uno por uno, cinemáticas y el combate de El Despojado.
