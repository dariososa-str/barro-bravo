# Equipo, forja, oficios y economía

## Equipamiento
Piezas con rareza, nivel requerido, stats base y bonus aleatorios ordenados por utilidad y formato; mostrar comparación clara entre piezas. Claude audita catálogo, nomenclatura y rangos. Algunos legendarios singulares tienen habilidad/pasiva exclusiva, historia y apariencia, otros solo stats de calidad. Efectos únicos inmutables al encantar; límites de acumulación/enfriamiento. Un singular no debe superar automáticamente a todo normal. Legendarios por combate o fabricación exclusivamente (NPC no venden directamente, sí libre comercio entre jugadores). Conjuntos escalables y bonuses según 04.

## Forja
Máximo +5 (reemplaza +15). Decidido en la etapa D.2 (valores en `js/balance.js`, mediciones en auditoria/COMPARACION_D.md):

| Intento | Éxito | Fallo | Poder de la pieza |
|---|---:|---|---:|
| +1 | 100% | no hay | +3% |
| +2 | 90% | conserva | +7% |
| +3 | 80% | conserva | +11% |
| +4 | 65% | conserva | +16% |
| +5 | 50% | baja a +3 | +21% |

Nunca se destruye equipo; oro y joyas se consumen siempre. Joya del Guardián: 15% en jefes elegibles, una tirada personal y como máximo una por jugador y derrota; tiene grado (I hasta el nivel 50, II hasta 100, III hasta 150, IV después) y solo protege piezas de su grado o menor. Se usa solo en el intento de +5: evita el descenso, no sube el éxito y se consume. Desmantelar devuelve el 70% de las joyas invertidas.

Visual previsto (no implementado; el dibujo recibe los datos por `aspectoDe`): +0 natural, +1 brillo tenue, +2 resplandor ligero, +3 brillo de color y partículas, +4 aura visible, +5 aura intensa y descargas eléctricas. Efectos graduables en opciones. Bono de las cinco piezas según la menor mejora: +2 1%, +3 2%, +5 3% de daño y vida; solo el tramo mayor.

## Durabilidad y reparación (D.3)
Cada pieza tiene 100 puntos. Solo una muerte definitiva gasta: 5 puntos a cada pieza puesta. No gastan el combate, los golpes, los hechizos ni un derribo si te levantan. En 0 la pieza no se destruye: pierde atributos, mejora, poder y conjunto hasta repararla, y conserva su base para que nadie quede sin poder pelear. Repara Borin en la aldea y un herrero en cada refugio, por pieza o todo junto; el precio depende del desgaste, el nivel y la rareza, y si no alcanza se repara una parte. Números en auditoria/COMPARACION_D3.md.

## Naira: encantamiento y estética
Un solo atributo por objeto, elegido por el jugador, y una sola vez en toda la existencia del objeto (etapa D.2; reemplaza los reintentos ilimitados). Sale otro atributo de la misma categoría, al azar, dentro del rango de la pieza. Cuesta oro y materiales del bioma de origen. Se avisa que es irreversible, se muestran las opciones y se confirma antes de cobrar. El estado queda en el objeto (`rt`) al vender, mejorar, guardar o pasar a otro personaje. Rareza, nivel, mejora, efecto único y conjunto se conservan.
Transfiguración: la misma NPC, cobra oro, desbloqueo permanente de apariencia al conseguir equipo, compartida entre personajes de cuenta; respetar tipo de arma/clase; volver al original libremente según coste que se calibre. Stats intactas y VFX según mejora real. Tintes, capas y alas cosméticos; las alas no dan vuelo.

## Oficios
Máximo tres oficios por personaje, nivel 100 cada uno, XP independiente. Primero libre, segundo al llegar a 10 con primero, tercero al llegar a 20 con primero y 10 con segundo. Desbloqueo de espacios permanente. Cada maestro administra oficio, aprendizaje, olvido, herramientas, recetas y encargos. Abandonar borra nivel, XP y recetas; reaprender desde 1. Conserva herramientas/material/objetos fabricados; cobra oro según nivel olvidado; confirmación de pérdida permanente.
- Herrería (Borin), minería (Durgan), tala (maestro a nombrar; posible nombre repetido Rowan), pesca (Silas), herboristería (Elowen), alquimia (Althea), cocina (Oren), encantamiento (Naira). Ajustar a NPC existentes.
- Recetas y herramientas progresivas, materiales del mundo; artesanos fabrican equipo de máxima rareza comparable a combate con materiales exclusivos de jefes/mazmorras y oficio elevado. Regla de legendarios sin venta directa NPC. Mantener obtención y comercio relevantes.

## Comercio/inventario
RPG solo/coop, sin subasta/mercado global inicialmente. NPC vendedores con inventario básico, consumibles, herramientas, materiales comunes, variación regional y renovación. Equipamiento, oro, materiales, mascotas/monturas comerciables y regalables entre jugadores de la partida incluso si equipo usado, encantado, +5 o singular. Solo excluir llaves y objetos de misión. Intercambio directo confirmación de ambas partes, mostrar cambios y reconfirmar; transacción atómica validada por host. No duplicación. Recompra últimos 20 objetos durante 30 min (valores iniciales), mismo precio recibido y objeto original con ID, stats y mejoras. Proteger para no vender/desmantelar. Inventario individual y banco de cuenta compartido entre personajes del mismo ámbito de confianza; no puente entre local/protegido. Capacidades orientativas: 60–150 inventario, 100–300 banco, 500 por tipo de material; ampliaciones con oro. Orden, búsqueda, comparación rápida, filtros, pestañas mascota/montura/misión, bloqueo y venta múltiple. Evaluar inflación y costes de reparación, cambio, forja, oficios, encantamiento y apariencias.
