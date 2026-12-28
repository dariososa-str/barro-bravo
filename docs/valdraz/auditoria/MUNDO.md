# Mundo: tamaño, regiones y contenido · 2026-12-28

Parte de la auditoría sobre `e6a9540`. Decidido por Darío: mapa fijo con semilla única, reemplazar selva y cristal, y fijar el tamaño después de medir (25 veces como techo).

## Resumen

1. **El mapa de 25 veces no funciona con el código actual:** el jugador quieto, sin pelear, ya consume 29 ms por cuadro, cuando el límite para 60 por segundo es 16,7.
2. **La causa está localizada y tiene arreglo:** cada paso recorre todos los objetos del mundo, estén donde estén. Son el 82% del costo.
3. **Propongo crecer a 4 veces primero** y decidir el siguiente salto con esa versión jugada.
4. **El límite real es el contenido,** no la técnica: 25 veces la superficie con la densidad actual son unos 28.500 lugares.

## 1. Mediciones

El generador se amplió solo en memoria, manteniendo la densidad actual.

| Superficie | Lado | Lugares | Generar | Memoria de reglas | Paso sin pelear | Guardado, todo explorado |
|---|---:|---:|---:|---:|---:|---:|
| Actual | 1,27 km | 1140 | 0,3 s | 12 MB | 1,0 ms | 30 KB |
| ×4 | 2,55 km | 4560 | 1,5 s | 29 MB | 4,8 ms | 123 KB |
| ×9 | 3,82 km | 10.260 | 4,0 s | 82 MB | 10,2 ms | 290 KB |
| ×25 | 6,37 km | 28.500 | 14,4 s | 204 MB | 28,9 ms | 844 KB |

Las filas ×4 y ×9 se midieron con otros procesos en marcha. No incluyen el dibujo ni la memoria de la placa: **falta medirlos en una PC real**.

### Cuánto se tarda en cruzarlo
*Cálculo,* a unos 5,2 m/s y en línea recta, desde el centro hasta un borde:

| Actual | ×4 | ×9 | ×25 |
|---:|---:|---:|---:|
| 2 min | 4 min | 6 min | 10 min |

Como los portales solo funcionarán de portal a portal, estas caminatas pesan más que hoy.

## 2. Qué impide crecer hoy

| Problema | Arreglo | Tamaño |
|---|---|---|
| Cada paso recorre todos los objetos y lugares | Índice por zonas: mirar solo las cercanas | Mediano |
| Anillos de regiones y topes escritos como números fijos | Pasarlos a una tabla de regiones | Mediano |
| La búsqueda de choques entre lugares deja de ser válida por encima de unas 2570 baldosas de lado | Cambiar la clave del índice | Chico |
| Generar tarda 14 s a ×25 | Al ser un mapa único, guardarlo ya generado | Mediano |
| La niebla se guarda como texto | Un bit por zona: unos 8 KB a ×25 | Chico |
| El navegador limita el espacio de guardado, y son varios personajes | Pasar a un almacén mayor o a archivo | Mediano |

## 3. Propuesta de tamaño

| Paso | Superficie | Condición para avanzar |
|---|---|---|
| 1 | Actual | Índice por zonas: el paso sin pelear no crece con el mapa |
| 2 | ×4 | 60 cuadros por segundo en calidad media; una persona no encuentra más de 60 segundos sin algo que hacer |
| 3 | ×9 | Las 9 regiones con contenido propio y monturas en marcha |
| Techo | ×25 | Solo si ×9 queda chico al jugarlo |

## 4. Mapa fijo

1. Generar varios candidatos con distintas semillas y elegir uno mirándolos.
2. Guardarlo como archivo del juego, con su propia versión.
3. Encima, una capa de retoques a mano: Brisavalle, guaridas, portales, entradas y secretos.
4. El mundo guardado solo anota cambios: portales descubiertos, cofres, jefes, eventos.

Las mazmorras siguen el mismo camino: generar, elegir, retocar y congelar.

## 5. Regiones

Correspondencia propuesta entre lo que hay y lo que pide el GDD:

| Región | Nivel | Parte de | Jefe | Trabajo |
|---|---:|---|---|---|
| Praderas de Brisavalle | 1–20 | Pradera | Colmillo Rojo | Reemplazar el mamut |
| Bosque de Eldoria | 20–40 | Bosque | Tharok | Reconvertir la Madre Zarza |
| Pantanos de Nhal | 40–60 | Pantano | Vespera | Jefe nuevo |
| Desierto de Kharum | 60–80 | Desierto | Azrak | Reconvertir el Coloso |
| Cumbres de Skeld | 80–100 | Nieve | Hrothgar | Jefe nuevo |
| Tierras de Ceniza | 100–125 | Volcán | Ignareth | Reconvertir a Ceniza |
| Reino de las Sombras | 125–150 | Tierras Malditas | Nythera | Jefe nuevo |
| Capital Perdida | 150–175 | **Nueva** | Sir Kaelen | Reutilizar piezas del castillo y el combate del Rey Muerto |
| Abismo del Rey | 175–200 | **Nueva** | Aldren | Reutilizar las fases del Rey Hueco |

Las siete regiones conservadas tienen entre 8 y 17 criaturas cada una, así que las dos nuevas necesitarían unas 10 a 15 por región.

**Selva y cristal** se retiran cuando su reemplazo funcione. Vale la pena rescatar sus mecánicas: trampas y veneno para Nhal o Kharum, y luz contra oscuridad para el Abismo.

**Ojo con el recorrido:** hoy las regiones se reparten en anillos y mezcladas. Con niveles fijos de 1 a 200, cada una debe ser un territorio continuo y vecino de la siguiente, para no pasar del nivel 20 al 100 por error.

## 6. Historia y NPC

| Hoy | En Valdraz |
|---|---|
| Abuela Greda, guía | Edran |
| Pucho, cocinero | Oren |
| Trueque, mercader | Mirna |
| Nina | Lía |
| Bruno, cazador | Garrick |
| Ramona, exploradora | Lyra |
| Alma, tejedora de alas | Naira |

La cadena de llaves y puertas (`JEFES`, `S.his`) sirve tal cual: cambian textos, jefes y niveles. Hay que agregar misiones por etapas y con condiciones, porque hoy un encargo es solo un contador.

## 7. Decisiones que requieren aprobación

1. Crecer primero a ×4.
2. La correspondencia de regiones, jefes y NPC de las secciones 5 y 6.

## 8. Reproducir

```
node --expose-gc docs/valdraz/auditoria/scripts/escala.js 5   # 1, 2, 3 o 5 veces el ancho
```
