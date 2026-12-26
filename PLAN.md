# Plan: Barro Bravo como mundo abierto

Pedido: solo mundo abierto. Mapa unas 10 veces más grande y procedural, más monstruos, estilo nuevo sin plastilina con luchadores que parezcan personas, y sin la pelea por turnos.

## Etapas (una por vez: probar, commit, tachar)
1. [ ] **Estilo.** Muestra de un personaje estilizado: proporciones humanas, cara, pelo, ropa, sin huellas de barro. Comparar modelos hechos con código contra modelos libres (CC0) con animaciones. Mostrar una imagen antes de rehacer el resto.
2. [ ] **Mundo procedural.** Tamaño por mapa (hoy `CN` es una constante compartida con la cueva), unas 183x183 baldosas. Aldea fija en el centro; el resto sale de una semilla nueva en cada entrada. Biomas: pradera, bosque, pantano, nieve, volcán. Prueba: 200 semillas donde se llega a todo.
3. [ ] **Rendimiento.** Dibujar por zonas cercanas y simular solo los monstruos cercanos.
4. [ ] **Contenido.** 8 monstruos nuevos por bioma, viaje rápido, algo para encontrar cada pocos segundos. Mazmorras de 25 a 30 salas, varias entradas en el mundo.
5. [ ] **Quitar la arena.** El juego abre en el mundo. Sacar turnos, pisos, expediciones, retos y modo 2D. Equipo, habilidades, talentos, forja y mascotas pasan a menús dentro del mundo.
6. [ ] **Estilo en todo lo demás.** Monstruos, gente, aldea y equipo.

## Decisiones
- La dificultad depende de la distancia a la aldea, no del piso récord (`S.best`). Al migrar, `S.best` se convierte en el nivel de zona alcanzado.
- Las partidas guardadas se conservan: nivel, equipo, talentos, mascotas y monedas.
- Muñecos y cofres cambian de lugar en cada mundo; se guarda la cuenta.
- Talentos y legendarios con efectos solo de turnos se traducen a la acción o se reemplazan en la etapa 5, nunca quedan sin efecto.
- Pensar las reglas para varios luchadores (`C.h` pasará a lista) por el cooperativo futuro.
- Se trabaja en la rama `mazmorra-accion`; `main` no se toca sin permiso.
