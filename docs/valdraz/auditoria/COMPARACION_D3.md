# Etapa D.3: cierre de equipamiento y balance de encuentros · 2026-12-29 (vigente)

Parte de `30e7e72` (D.2). Lo que no se menciona aquí sigue como en [COMPARACION_D.md](COMPARACION_D.md): forja, 70/30, Joya del Guardián, Naira y curva de experiencia no cambiaron.

- **Medido:** reglas reales del juego con un jugador simulado que esquiva 6 de cada 10 ataques avisados. Es un bot, no una persona.
- **Simulado sin combate:** botín y mejoras, con los ritmos medidos.
- **Supuesto:** una persona rinde la mitad que el simulador al farmear. Nadie lo comprobó jugando.

Los valores se cambian en `js/balance.js`.

## Duración de los encuentros (`encuentros.js`, medido, un jugador, 5 peleas por casilla)

Segundos (mediana). "Apropiado": Rara de su nivel, conjunto de 4 y todo en +3. "Óptimo": Legendaria, conjunto de región, +5 y alas.

| Rival | Referencia | D.2 nivel 100 / 200 | D.3 nivel 20 | 60 | 100 | 150 | 200 | Óptimo 100 / 200 |
|---|---|---|---:|---:|---:|---:|---:|---|
| Común | 2–5 s | sin medir por separado | 1,7 | 1,8 | 2,2 | 2,4 | 2,7 | 1,2 / 1,7 |
| Élite | 10–25 s | 5 / 10 | 11 | 12 | 13 | 12 | 21 | 6 / 10 |
| Subjefe | 30–60 s | 13 / 13 | 33 | 36 | 33 | 36 | 40 | 14 / 18 |
| Jefe regional | 1–2 min | 32 / 42 s | 72 s | 92 s | 82 s | 135 s | 128 s | 33 / 43 s |
| Jefe de mazmorra | 2–4 min | 27 / 30 s | 2,3 min | 2,5 min | 2,7 min | 2,8 min | 2,7 min | 65 / 61 s |
| Máxima dificultad | 4–6 min | 32 / 42 s | no aplica | no aplica | no aplica | 4,8 min | 4,6 min | 69 / 105 s |
| El Despojado (hoy `rey`) | 6–10 min | 50 / 65 s | no aplica | no aplica | no aplica | 7,4 min | 7,4 min | 2,4 / 2,6 min |

- **Cómo:** solo vida (`RIVAL`): élite ×2,5, subjefe ×3,4, regional ×3, mazmorra ×7, máxima ×7 y final ×9. **El daño base no cambió.**
- **Al empezar entra de a poco** (`rivalVida`): 40% de esa vida extra en el nivel 1, completa en el 20. Con todo desde el nivel 1, el bot perdía 5 de 10 viajes a la primera mazmorra; ahora completa los 10. En los niveles 5 y 10: élite 5 y 9 s, subjefe 13 y 19 s, mazmorra 1,4 y 2,1 min.
- **Supervivencia:** el bot ganó todas las peleas finales. Pierde de 0,8 a 1,6 vidas por minuto y las repone. Sin comida ni respiro, una pelea de 7 minutos no sería posible.
- **Consumo:** el jefe suelta comida a medida que pierde vida (8 porciones un regional, 26 el final, para cada participante) y descansa 1,6 a 2,6 s después de cada vuelta de ataques. No hay invulnerabilidad nueva.
- **Regional con equipo óptimo:** 33 a 43 s en el simulador; la referencia era 40–60 s. Una persona, que pega menos seguido, debería caer dentro.
- **Curaciones de los rivales:** iban en proporción a su vida máxima. Ahora usan la vida de antes de estos cambios, así que ni tener más vida ni pelear en grupo los hace curarse más.
- **Error del simulador corregido:** en grupo, el bot iba a buscar el botín de su compañero, que no puede recoger, y se quedaba quieto. Era del bot, no del juego, y no afecta las peleas contra jefes de estas tablas.
- **Experiencia:** los premios subieron con la duración (élite 3,5 → 8; subjefe 7 → 14; jefe 12 → 26, 38, 80 o 130). Farmear sigue dando el nivel 200 en **58,3 h** (clases de 54,5 a 65,4; 6 h simuladas) contra 58,4 h en D.2.

## Cooperativo (medido, jefe regional nivel 100, 4 peleas por casilla)

Segundos hasta vencerlo.

| Participantes | D.2 | 0,55 | **0,70** | 0,85 | Vidas perdidas por minuto con 0,70 |
|---:|---:|---:|---:|---:|---:|
| 1 | 32 | 81 | **81** | 81 | 1,2 |
| 2 | 13 | 58 | **61** | 68 | 0,8 |
| 3 | sin medir | 62 | **68** | 81 | 0,8 |
| 4 | 9 | 52 | **66** | 72 | 0,8 |
| 5 | sin medir | 55 | **67** | 77 | 0,7 |
| 10 | sin medir | 49 | **61** | 71 | 0,5 |

**Queda 0,70:** el grupo vence entre 16 y 25% antes y cada uno recibe entre 30 y 60% menos daño. Con 0,85 tres jugadores tardan igual que uno; con 0,55 la ventaja crece de más.

- **Composición (4 jugadores, jefe de mazmorra; uno solo tarda 163 s):** guerreros 128 s, mixto 110 s, magos 161 s, nigromantes 108 s, guerrero + 2 magos + nigromante 135 s. Todas ganan.
- **Participa** quien pegó, lanzó un hechizo (también curar o proteger) o levantó a alguien hace menos de 25 s y a menos de 45 pasos. Quien cayó peleando sigue contando. No cuentan: mirar, solo recibir golpes, estar lejos, haberse ido, mascotas ni invocaciones.
- **Entradas y salidas:** el rival conserva la misma parte de su vida. Probado con 200 cambios seguidos: ni se cura ni pierde vida.
- Vale para jefes, subjefes y élites. Las criaturas comunes y los niveles de las regiones no cambian.
- **Límite:** son bots en un claro. No se midió red, ni coordinación real, ni un curador dedicado, porque todavía no existen las ramas.

## Conjuntos y especializaciones
- Once definitivas, cada una con su conjunto propio: Furia Roja, Juramento, Baluarte, Astrolabio, Santuario, Umbral, Loto Negro, Ojo Certero, Vendaval, Huestes y Segador. Se eligen desde el nivel 20 en Campamento, Personaje.
- Elegir **no cambia el combate**: solo inclina un poco el botín (10%). Se cambia gratis mientras no haya árboles; después vale lo aprobado en 03 (el primer cambio gratis, los demás con oro).
- Los conjuntos de iniciación caen en objetos de hasta nivel 24, que se usan desde el 19 o antes. Los que ya se tienen siguen funcionando a cualquier nivel.
- Bono de 4 piezas frente a las mismas sin conjunto: de ×1,19 a ×1,34; parejo con los anteriores.
- Las familias futuras (niveles 50, 75, 100, 135 y 170) siguen siendo una línea de `creaFamilia`.

## Vigía Ancestral
Reemplaza al conjunto de gallina: campana, brasero, arco de almena, candil y hojas de relevo. Con 4 piezas, rodar deja una luz de guardia que quema y resta 10% del daño que recibe quien está dentro, compañeros incluidos. Las piezas viejas se convierten al cargar (guardado versión 7, con copia previa) y conservan identidad, rareza, nivel, atributos, mejora, retemplado, durabilidad y protección. Hoy cae en la región 175–200. Ver [ISLA.md](ISLA.md).

## Frecuencia de mejoras y conjuntos (`mejoras.js`, simulado sin combate, horas de una persona)

**Corrección a D.2:** los 39 objetos por hora eran los que el bot juntaba. Se iba antes de recoger el resto: en realidad caen entre 61 y 106 por hora. El botín no cambió; cambió la medida.

| Niveles | Mejora de 0,5% o más, cada | Referencia | Conjunto elegido: mediana / p90 / p95 | Referencia | Última pieza | Duplicadas | Conjunto perfecto |
|---|---|---|---|---|---|---:|---|
| 1–19 | 3 min | 5–10 | 22 / 42 / 50 min | 20–40 min | 7 min | 5 | 8 h |
| 20–49 | 7 min | 10–20 | 23 / 47 / 55 min | 40–60 min | 9 min | 5 | 10 h |
| 50–99 | 20 min | 20–40 | 1,4 / 3,0 / 3,7 h | 1–2 h | 32 min | 5 | 15 h |
| 100–149 | 58 min | 40–60 | 1,5 / 3,2 / 3,9 h | 2–3 h | 34 min | 5 | 16 h |
| 150–189 | 108 min | 60–90 | 3,1 / 6,6 / 8,1 h | 3–5 h | 1,2 h | 5 | 12 h |
| 190–199 | 117 min | 90–120 | 3,8 / 8,1 / 9,8 h | 4–6 h | 1,5 h | 6 | 12 h |
| 200 | 6 h | según optimización | 3,7 / 7,9 / 9,7 h | 5–8 h | 1,4 h | 6 | 15 h |

- **Funcional:** las 4 prendas del conjunto elegido con la calidad habitual del tramo (cualquiera hasta 19, Buena hasta 49, Rara hasta 149, Épica después). **Perfecto:** las cuatro épicas o mejores con tiradas de 60% o más.
- **Mejoras grandes (3% o más):** cada 3, 16 y 96 min hasta el nivel 99; después, cada 5 h o más. La forja y los conjuntos sostienen esos tramos.
- **Una pieza se usa** (mediana) 8 min, 13 min, 43 min, 1,6 h, 3,3 h, 4,8 h y 11 h por tramo.
- **Fuera de la referencia:** en 1–49 todo llega antes, porque esos niveles duran unas 4 h en total. El conjunto de 100–149 y el de 200 también llegan algo antes.
- **Qué cambié:** inclinación hacia el conjunto propio de 50 a 10% desde el nivel 20 y 80% en iniciación; más objetos en 172–200, donde caía la mitad que en el resto. Todo es azar: no se mira qué falta ni se cuentan intentos.
- **Mochila:** 24 lugares se llenan en 14 a 24 min si no se usa la venta automática.
- No incluye cofres, encargos ni jefes, que suman algo más.

## Durabilidad
- Solo se pierde al **morir de verdad**: 5 puntos por pieza puesta. Pelear, recibir golpes, lanzar hechizos o ser derribado y levantado no gasta nada. Las alas y la mochila, tampoco.
- En grupo cuenta como muerte que venza el minuto sin ayuda, que caigan todos o irse estando caído.
- **En 0 la pieza no se destruye.** Pierde atributos, mejora, elemento, poder y conjunto hasta repararla; conserva su daño o defensa de base, así que siempre se puede pelear.
- **Reparan** Borin, en la aldea, y un herrero en cada refugio. Por pieza o todo junto; si no alcanza el oro, reparan lo que se pueda pagar.
- **Costo:** el precio de la pieza por la parte gastada. Una muerte cuesta de 1 a 2 minutos de farmeo; de 0 a 100 las cinco piezas, de 20 a 40 minutos.
- No agregué pérdida de experiencia ni de recursos.

## Soporte para jefes futuros
`MECANICA[criatura]` en `js/jefes.js` permite agregar mecánicas propias (cambio de fase, paso, fin de vuelta, al ser herido, al morir) sin tocar la inteligencia común. Diseño en 03_clases_combate.md; narrativa de los guardianes en 01_historia.md.

## Riesgos
1. **Todo sale de un bot.** Si una persona pega mucho menos seguido, los jefes pueden sentirse largos: `RIVAL` se cambia en una línea.
2. El promedio del Nigromante (65 h) es el más lento. En una semilla el bot se quedó persiguiendo huevos dorados, así que parte de la diferencia es del bot.
3. Con cinco peleas por casilla, diferencias de menos de 20% son azar. Entre clases el tiempo contra un jefe varía hasta el doble.
4. Las mazmorras no tienen espera para repetirse.
5. La Isla sigue en el juego, y es la única región de 175–200.

## Recomendaciones
1. Jugar una hora con un personaje de nivel 20 y otro de 100 antes de la etapa E, y anotar cuánto dura un jefe.
2. Decidir la región que reemplaza a la Isla antes de crear más contenido alto.
3. Agregar una espera a las mazmorras junto con sus dificultades.
