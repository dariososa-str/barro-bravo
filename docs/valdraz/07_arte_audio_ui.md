# Arte, audio e interfaz

## Identidad visual
Valdraz: The Keybearers. Logo aprobado dorado medieval, gema turquesa y llave integrada en V (ver referencias/logo.png). Menú conceptual aprobado con castillo, montaña, río, fogata y cinco clases en escena (referencias/menu.png); implementar animación ambiental de brasas, luz y destellos, botones reales y selección. Posible evolución visual según llaves, crisis y amanecer final, propuesta para futuro pulido. Estilo medieval fantástico ilustrado, principio colorido y progresiva inquietud por Merma. Mantener coherencia de formas, proporciones, siluetas, texturas y paleta. No tomar assets protegidos; usar materiales originales o licencias aptas para distribución, registrar procedencia.

Cámara isométrica fija, zoom configurable; sin rotación obligatoria. Oclusión (árboles/edificios parcialmente transparentes al ocultar personaje). Mejorar animaciones de caminar/correr/atacar/esquiva/muerte, transiciones, impacto; texturas de terreno/personajes, sombras, vegetación y clima; VFX diferenciados por rama (ver 03), brillos y rayos de equipo +5 (05). Priorizar lectura de zonas peligrosas sobre efectos vistosos. Apariencia visible de armas/armadura, alas y capas cosméticas; sin vuelo. 
Calidad gráfica baja/media/alta/ultra, sombras, partículas/auras, distancia render, resolución, FPS 30/60/120/ilimitado según factibilidad, pantalla completa/ventana/sin bordes. Ajuste de escala UI. Evaluar rendimiento de mapa y hasta diez jugadores con invocaciones; carga y culling por proximidad, medir FPS/frame time, CPU, GPU y memoria dependiendo del motor. Evitar reescribir renderer sin diagnóstico.

## Personaje y compañeros
Creador sencillo humano con presets masculino/femenino, rostro, peinado/color, piel, ojos y barba; nombre y clase. Cantidades orientativas (5 rostros, 8 peinados, 12 colores pelo, 8 piel/ojos, 5 barbas). Vista previa. NPC permite cambiar apariencia por oro. Sin personalización corporal avanzada ni razas jugables nuevas inicialmente.
Mascotas y monturas de ambientación coherente (retirar mamuts y cualquier criatura fuera de contexto); perros, gatos, conejos, zorros, aves y criaturas fantásticas acordes; caballos, ciervos, lobos gigantes, corceles espectrales como ideas. No atacar automáticamente ni entrar a combate, atraer enemigos, bloquear movimiento o farmear AFK. Mascotas recogen oro y materiales propios y pueden aportar pequeños bonus de recolección/exploración; monturas aumentan desplazamiento, desmontar al atacar; beneficios modestos sin combate. Rarezas, animaciones y apariencias exclusivas, colección y comercio. Monturas voladoras reservadas. Invocaciones del Nigromante son sistema de combate independiente (contribución del invocador).

## UI y controles
- Ataque básico clic izquierdo; habilidades 1–5, ulti R, poción vida Q, poción recurso E, esquiva Espacio, interacción F, mapa M, inventario Tab (reemplaza I). Todas personalizables, verificar controles existentes.
- HUD vida/recurso de clase/ulti, oro, barra de skills y cooldowns, minimapa con portales y misiones, panel party y estados derribados, enemigos/jefes con nivel, vida, fase, resistencias y debilidades. Números de daño flotantes por tipo/color (normal, crítico, periódico, cura) con opción desactivar.
- Bestiario con hábitat, lore, nivel, ataques/resistencias, derrotas, objetos y porcentajes efectivos de drop por dificultad; buscador de fuentes. Inventario/bonus claros, stats con comparación y unidad coherente, tooltip de encantamiento 1 propiedad, estado de mejora, bonus de set, filtro y protecciones. Registro de combate. Contraste y escala, efectos reducibles.
- Menú Nueva partida, Cargar partida, Opciones, Salir; incorporar cooperativo según implementación. Selección e invitaciones/privacidad.

## Audio
Banda sonora orquestal medieval original diferenciada por bioma, exploración tranquila y combate épico, jefes con tema propio; Aldren trágico. Brisavalle laúd/flautas, aves, fogata; bosque viento/hojas; mazmorras ecos/agua. Efectos de clima (lluvia, trueno, viento), animales, pasos por superficie, golpes y armas/armaduras, habilidades e interfaz. Audio espacial según distancia, variantes de sonidos, transiciones suaves, límites de voces simultáneas, volumen independiente música/ambiente/combate/UI. Auditar audio existente y plan de recursos originales o licenciados; implementar por etapas, no exigir banda completa en primera entrega.

## Técnicas gráficas evaluadas
**Actualizado en G.1 (2026-12-29):** ruido procedural, oclusión ambiental, sombras suaves, contorno, luz de borde, resplandor y mapeo tonal están implementados y medidos; la dispersión subsuperficial está aproximada; mallas, rigging, reflejos y niebla volumétrica siguen pendientes. El estado vigente, con costos, está en [GRAFICOS_G1.md](auditoria/GRAFICOS_G1.md). La tabla de abajo es la evaluación previa y queda como antecedente.

**Dirección de arte vigente:** fantasía medieval pintada a mano; colores apagados y cálidos en Brisavalle, otoño cerca del pueblo; el suelo nunca compite con los avisos de ataque; contorno fino y teñido, no negro; lo que brilla es solo fuego, magia y avisos.

Registradas el 2026-12-29 por pedido de Darío. **No implementadas ni aprobadas; sin cambiar de motor** (Three.js r128 en lib/). Cada una se prueba sola, con opción para apagarla en las calidades bajas, y se mide en una PC real antes de aceptarla. Criterios: compatibilidad con r128, costo por cuadro, lectura desde la cámara isométrica (personajes pequeños) y hasta 10 jugadores con invocaciones. "Ya hay algo" sale de buscar en el código; no se comprobó en pantalla.

| Técnica | Ya hay algo | Compatibilidad r128 | Costo y riesgo con 10 jugadores | Valor en isométrica | Prioridad sugerida |
|---|---|---|---|---|---|
| Mallas esculpidas | No: formas armadas por código | glTF con GLTFLoader (habría que incluirlo en lib/) | Triángulos y llamadas de dibujo por jugador y conjunto; exige niveles de detalle y licencias | Medio: manda la silueta | Baja hasta decidir el estilo |
| Esqueletos y rigging | Huesos propios sin piel deformable (anima3d.js) | SkinnedMesh disponible | Skinning por personaje; rehace figuras, armas y conjuntos | Alto en ataques y esquivas | Media, junto con las mallas |
| Ruido procedural | Parcial en agua y lava (luz3d.js) | Shaders propios u onBeforeCompile | Bajo si es en el suelo; cuidado con el relieve y las máscaras por zona | Alto: rompe la repetición del terreno | **Alta** |
| Oclusión ambiental | No | Por vértice o textura: sí. En pantalla (SSAO): posible, hecha a mano | SSAO es caro; la horneada casi no cuesta | Medio a alto: asienta las piezas | Media, solo horneada o por vértice |
| Sombras suaves | **Sí**: PCFSoftShadowMap | Nativa | El costo crece con lo que proyecta sombra; limitar por distancia | Alto | Ajustar, no rehacer |
| Contornos de tinta | **Sí**: contorno en figuras y props | Hecho | Duplica geometría; lo lejano ya puede ir sin contorno | Alto: separa personajes del fondo | Ajustar grosor y color por aliado o enemigo |
| Dispersión subsuperficial (SSS) | No | Solo aproximación en shader | Bajo aproximada; con sombreado de dibujo casi no se nota | Bajo | Descartable salvo cristal u hongos |
| Reflejos planares | No | Reflector de los ejemplos (habría que incluirlo) | Redibuja la escena: muy caro | Bajo desde arriba | No recomendada; usar reflejo falso en el agua |
| Iluminación de borde (rim) | No comprobado | onBeforeCompile, llamando antes al de T.Material | Muy bajo | Alto: distingue jugadores y élites | **Alta** |
| Niebla volumétrica | Niebla simple (scene.fog) | Sin apoyo nativo; planos o capas de ruido | La volumétrica real es cara | Medio; no debe tapar zonas de peligro | Baja: capas de niebla falsa en mazmorras |
| Resplandor (bloom) | **Sí**: luz3d.js, según la calidad | Hecho | Fijo por resolución; no crece con los jugadores | Alto, con tope para no tapar avisos | Ajustar con las auras de +5. Niveles previstos: +0 natural, +1 brillo tenue, +2 resplandor ligero, +3 brillo de color y partículas, +4 aura visible, +5 aura intensa y descargas eléctricas. Datos listos en `aspectoDe` (js/objetos.js) |
| Mapeo tonal | Parcial: color final propio en luz3d.js | Nativo o en el color final | Muy bajo | Medio: cambia toda la paleta | Media; aplicarlo una sola vez y revisar la paleta |

Orden sugerido: medir en una PC real con la prueba de rendimiento existente; después rim, ruido del suelo y ajuste de contornos y sombras; al final mallas y rigging, que son un proyecto aparte.
