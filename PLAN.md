# Plan: Barro Bravo como mundo abierto

Pedido: solo mundo abierto, para un jugador, dejando abierta la opción de varios más adelante. Mapa unas 20 veces más grande y procedural, 30 a 50 clases de criaturas, 5 clases con hechizos, armas y conjuntos propios, pasivas comunes por nivel, al menos 15 alas que caen de los monstruos, mazmorras más orgánicas y con mejores monstruos. Estilo nuevo sin plastilina. Sin pelea por turnos.

## Etapas (una por vez: probar, commit, tachar)
1. [ ] **Estilo.** Muestra hecha en `js/figura3d.js` (5 clases, 16 alas, 6 criaturas); se mira con `tests/galeria.html?v=clases|alas|criaturas|una:clase:ala:giro`. Falta el visto bueno del usuario.
2. [ ] **Clases.** Elegir clase al empezar. Reglas: 6 hechizos por clase, golpe propio (cuerpo a cuerpo o a distancia), armas y conjuntos que solo caen para tu clase, pasivas comunes por nivel, alas como pieza de equipo con bonificación. Animaciones de golpe, hechizo, rodar y caer con `posa`.
3. [ ] **Mundo procedural.** Unas 260x260 baldosas (20 veces la superficie actual). Tamaño por mapa (hoy `CN` es una constante compartida con la cueva). Aldea fija en el centro y el resto por semilla. Biomas: pradera, bosque, pantano, nieve, desierto, volcán. Viaje rápido. Prueba: 200 semillas donde se llega a todo.
4. [ ] **Rendimiento.** Dibujar y simular por zonas cercanas. Cada persona ronda las 30 llamadas de dibujo y 50 mil triángulos: hacer una versión liviana para lo lejano y para el celular.
5. [ ] **Criaturas.** 40 clases sobre armazones comunes (cuatro patas, bípedo, araña, volador, serpiente, amorfo, gigante), con unas 12 formas de atacar combinadas. Botín propio y alas.
6. [ ] **Mazmorras.** Cuevas de forma orgánica (no salas cuadradas), 25 a 30 zonas, 4 temas, varios jefes.
7. [ ] **Quitar la arena.** El juego abre en el mundo. Sacar turnos, pisos, expediciones, retos y modo 2D. Lo que siga sirviendo pasa a menús dentro del mundo.

## Decisiones
- La dificultad depende de la distancia a la aldea, no del piso récord (`S.best`).
- Las partidas guardadas conservan nivel, monedas y mascotas. El equipo viejo se cambia por uno equivalente de la clase elegida.
- Para varios jugadores a futuro: las reglas siguen sin DOM, la entrada va separada del estado y `C.h` pasará a lista. No se programa la conexión todavía.
- Los talentos de clan se reemplazan por los hechizos de clase y las pasivas.
- Figuras hechas con código y no con modelos descargados: así cada arma, conjunto y ala combina con todas las clases, sin archivos pesados.
- Se trabaja en la rama `mazmorra-accion`; `main` no se toca sin permiso.
