# Prueba manual de G.1 (unos 20 minutos)

Sirve para aprobar o corregir la etapa gráfica G.1. No mide balance.

## Preparación (1 minuto)
1. En la carpeta del juego: `npm start`. Dejar esa ventana abierta.
2. Abrir **http://127.0.0.1:8124** en Chrome o Edge. No usar `localhost`: ahí está tu partida personal, y el navegador guarda cada dirección por separado.
3. Tocar **Cargar un archivo** y elegir `docs/valdraz/auditoria/prueba_g1/valdraz-prueba.json`. Después, **Continuar**.
4. No tocar "Traer mi carpeta de guardado": conectaría tu partida real.

Trae dos personajes inventados: **Bruno**, guerrero de nivel 10, y **Lía**, maga de nivel 200 con alas, todos los tótems encendidos, las guaridas abiertas y las llaves de las mazmorras. Se cambia de uno a otro en Campamento, Partida, Cambiar de personaje.

**Controles:** WASD o flechas para caminar, clic izquierdo o J para pegar, 1 a 6 hechizos, Espacio o clic derecho para rodar, Q caldo, F furia, E hablar o usar, M mapa, C campamento, Escape pausa, rueda del mouse para la cámara.

## Lista
| Min | Qué hacer | Está bien si |
|---|---|---|
| **1. Desplazamiento y pueblo** (3 min, Bruno) | Recorrer toda la aldea, bordear casas y cercos, rodar y frenar de golpe | Se mueve parejo, sin tirones; los pies y los objetos se ven apoyados; nada tiembla en las sombras |
| **2. Cámara** (2 min, Bruno) | Rueda del mouse de cerca a lejos; pararse detrás de una casa y de un árbol | Lo que tapa a Bruno se vuelve calado de a poco y vuelve solo; Bruno siempre se ubica |
| **3. Combate** (4 min, Bruno) | Subir desde la fogata hasta La Huerta (22 baldosas al norte). Pelear con todos los hechizos, rodar para esquivar, tomar caldo | Los avisos rojos en el suelo se ven a tiempo; se distinguen enemigos, golpes y números; ninguna muerte por no haber visto el ataque |
| **4. Guardado** (2 min, Bruno) | Campamento, Partida: poner calidad **Ultra** y la cámara en otra distancia. Anotar nivel, monedas y lugar. Recargar con F5 | Vuelven el nivel, las monedas, el lugar, Ultra y la cámara |
| **5. Cambio de bioma** (3 min, Lía) | Cambiar a Lía. Mapa (M) y viajar a un tótem del Bosque, la Nieve, el Volcán y el Bosque de Cristal. Caminar un poco en cada uno | Cada región tiene su color y se lee bien; no aparecen cosas de golpe cerca; el viaje no deja la imagen congelada |
| **6. Efectos** (2 min, Lía) | Cerca del Refugio de Cristal, pelear con los seis hechizos y la furia. Repetir de noche si toca (el día completo dura 8 minutos) | Fuego, hielo y rayo se distinguen; el resplandor no tapa los avisos; los FPS no se hunden |
| **7. Mazmorras** (3 min, Lía) | Viajar al Templo de las Trampas y entrar. Pasar dos o tres zonas. Salir con Escape, Salir de la cueva | Paredes, trampas y puertas se leen; las antorchas iluminan sin quemar; al salir, el mundo se ve igual que antes. Cerrar la página adentro pierde ese viaje: ya era así |
| **8. Rendimiento** (1 min, Lía) | En la aldea: Campamento, Partida, **Medir rendimiento**. Esperar 20 segundos y **Copiar informe** | En Alta, 60 cuadros por segundo o más sin cortes. El navegador no pasa de los hercios de tu monitor, así que el número puede ser menor que el de [GRAFICOS_G1.md](GRAFICOS_G1.md) |

Opcional: repetir los puntos 1 y 5 en calidad **Baja**, que perdió cerca de un tercio de sus FPS.

## Ya se sabe, no hace falta anotarlo
Interfaz que desentona, borde punteado en las alas de Alma, tiendas y hongos planos, grietas de lava deshilachadas, y casas y personajes con la forma de siempre. En el juego el pueblo todavía se llama Aldea Terracota.

## Resultado
Copiar y completar:

```
1 Desplazamiento:  bien / mal
2 Cámara:          bien / mal
3 Combate:         bien / mal
4 Guardado:        bien / mal
5 Biomas:          bien / mal
6 Efectos:         bien / mal
7 Mazmorras:       bien / mal
8 Rendimiento:     (pegar el informe)
Tirones: dónde y cuándo
Avisos difíciles de ver: qué ataque y en qué lugar
¿Apruebo G.1?: sí / con correcciones / no
```

Los personajes se rehacen con `node docs/valdraz/auditoria/scripts/personajes_prueba.js`. Para repetir la prueba desde cero, volver a cargar el archivo.
