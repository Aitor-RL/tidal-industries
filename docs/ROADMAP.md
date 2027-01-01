# Hoja de ruta por hitos

**EX09 · 2027-01-01 · Expedición 0.3 local.** Inicio en isla, imán, ampliación por casilla y refinadoras en paralelo. Se completaron la comprobación de tipos, la compilación y la revisión visual de la escena inicial en el navegador de Codex. El propietario revisa la partida antes de ejecutar la [batería de Vitest](../tests/factory.test.ts) y las [comprobaciones de jugabilidad y migración](EXPEDITION.md#revisión-ex09). La versión permanece en local.

**Revisión v0.2.** Tras la primera revisión del propietario se han adelantado colocación, economía comercial y mejoras individuales. La [entrega de Expedición](EXPEDITION.md) incluye alcance, criterios nuevos y pendientes. La tabla histórica de v0.1 no representa resultados de QA.

Plan para una persona con apoyo puntual por especialidad. Las cifras son rangos iniciales de jornadas de trabajo efectivo, sin fechas comprometidas, reclutamiento, esperas externas ni revisiones extraordinarias. Revisarlas al cerrar cada hito. La [decisión D11](DECISIONS.md) adelanta la entrega de una vista previa local a las validaciones de H0–H5. Las casillas de aceptación siguen pendientes de evidencia.

## P0 · Preproducción y prueba de papel — H0 · 1–3 jornadas de validación

- [x] Documentar investigación, promesa, catálogo, ejemplo económico, arquitectura, normas, riesgos y alcance.
- [ ] **H0.1 · Diseño.** Dibujar dos bocanas y una tolva. Usar 24 fichas y marcar las fases a intervalos de 18 viajes. Enseñar la próxima corriente sin explicar qué decisión es óptima.
- [ ] **H0.2 · Economía.** Repetir la referencia y la variante C con otra persona. Comparar la hora del primer arrecife, los lotes rechazados y el tiempo a la espera de la segunda ventana.
- [ ] **H0.3 · Dirección.** Probar las dos situaciones de reserva de la ficha inferior con tres personas. Anotar qué harían, por qué y qué creen que ganan. Decidir si mantener el reposo o revisarlo.
- [ ] **H0.4 · Dirección.** La autorización de desarrollo consta en D11. Queda por identificar el equipo de prueba.

**Salida.** Dos recorridos comprobados, al menos dos de tres personas explican la contrapartida y hay decisión de dirección registrada. Si fallan, probar una previsión más clara antes de aumentar el número de sistemas.

### Ficha para la primera prueba

Empezar con 96 M, prensa base, S activa, sin arrecifes, a un cierre de la fase fuerte de Cala. El robot sigue la corriente. La zona actual fuerte es Canal. Probar una vez con 7 R y otra con 17 R, alternando el orden entre participantes. Ofrecer reservar Cala o esperar y anotar el razonamiento. Mostrar una tarjeta con la corriente siguiente y otra con el filtro permanente.

Para quien facilita la prueba, el último cierre antes del reposo deja 8 o 18 R. Reservar produce 26 o 36 M durante el reposo, frente a 36 M sin reservar. No dar estos números hasta que la persona haya hecho su predicción. Si ambos casos provocan la misma elección, preguntar cómo influiría tener otro proyecto en mente. No asignar una respuesta correcta a una preferencia.

## P1 · Fundamentos — H1 · 3–5 jornadas, depende de H0

- [ ] **H1.1 · Arquitectura.** Preparar proyecto, versiones y comandos de instalación, tipos, pruebas y compilación. Verificar instalación limpia en otra carpeta.
- [ ] **H1.2 · Economía.** Modelar tiempo, lote, compra y progresión D/E. Verificar AC01–AC03 y conservación con comandos inválidos.
- [ ] **H1.3 · QA.** Registrar una traza repetible con reloj controlado y dos particiones distintas de tiempo.

**Salida.** Compilación reproducible y economía inicial demostrable sin escena. Si no coincide la traza, resolver el orden de eventos antes del arte.

## P2 · Misión de principio a fin — H2 · 4–7 jornadas, depende de H1

- [ ] **H2.1 · IA y economía.** Completar S/C/T, rutas, filtros y faro. Cubrir AC04–AC08 en dominio, incluyendo vista previa sin mutación.
- [ ] **H2.2 · Frontend.** Conectar el Worker a una vista HTML y mapa esquemático. Permitir terminar con teclado.
- [ ] **H2.3 · Diseño.** Observar dos partidas guiadas solo por las pistas internas. Registrar esperas, decisiones y errores. Comparar con el cálculo manual.

**Salida.** Una partida completa sin herramientas de desarrollo. Si la mayoría del tiempo se consume esperando una sola ventana, revisar el coste o la previsión antes de producir modelos.

## P3 · Persistencia fiable — H3 · 3–6 jornadas, depende de H2

- [ ] **H3.1 · Arquitectura.** Guardar generaciones, controlar pestañas, exportar e importar. Verificar AC11–AC12.
- [ ] **H3.2 · QA.** Cubrir reanudación, ausencias largas, suspensión, repetición de mensajes y cortes de escritura. Verificar AC09–AC10.
- [ ] **H3.3 · Diseño.** Hacer que una persona prediga el informe de regreso y encuentre la siguiente decisión sin instrucciones.

**Salida.** Evidencia de recuperación y de equivalencia temporal. No ampliar economía si persiste una duplicación o pérdida de partida.

## P4 · Escena y experiencia — H4 · 6–10 jornadas, depende de H3

- [ ] **H4.1 · Arte.** Bloquear volúmenes y cámara. Validar AC16 antes del detalle. Registrar procedencia de recursos.
- [ ] **H4.2 · 3D.** Integrar animación, cambios de hábitat, potencia, dos calidades, audio y recuperación de contexto. Completar AC15.
- [ ] **H4.3 · Frontend.** Revisar navegación completa, contraste, tamaños y movimiento reducido. Completar AC13 y repetir los recorridos con la escena.
- [ ] **H4.4 · Rendimiento.** Medir AC14 y adjuntar capturas de perfiles con hardware y navegador. Reducir efectos antes de recortar información de juego.

**Salida.** Versión candidata privada que cumple AC01–AC16, preparada para observación sin ayuda.

## P5 · Validación del MVP — H5 · 3–6 jornadas, depende de H4

- [ ] **H5.1 · QA.** Ejecutar AC17 con cinco participantes nuevos. Documentar fallos por gravedad y anotar resultados individuales anónimos.
- [ ] **H5.2 · Diseño y economía.** Cambiar una variable por iteración, repetir pruebas afectadas y revisar duración, comprensión y punto de abandono.
- [ ] **H5.3 · Dirección.** Revisar todos los criterios, decidir continuar, corregir o archivar y preparar material real para el portfolio.

**Salida.** [Definición de terminado](MVP.md) cumplida o informe explícito de criterios fallidos y nueva iteración. Estimación de H1 a H5 de 19–34 jornadas antes de contingencias.

## P6 · Expansión y producto — H6, solo si H5 lo justifica

- [ ] **H6.1.** Probar en papel una ruta de barcaza, dos muelles y una receta de componentes. Comparar si añade una decisión reconocible a la marea.
- [ ] **H6.2.** Ensayar una segunda región solo si la primera sigue siendo comprensible. Repetir perfiles y pruebas de migración.
- [ ] **H6.3.** Evaluar respuesta a una demo, paquete de escritorio, costes y requisitos de tienda según [MONETIZATION](MONETIZATION.md). Decidir inversión por separado.

## Registro de relevo

| Hito | Estado | Evidencia disponible | Siguiente paso |
|---|---|---|---|
| H0 | Desarrollo autorizado, prueba de papel aplazada | [Partida de referencia](ECONOMY.md) y decisión D11 | Recoger la impresión del propietario |
| H1–H4 | Primera integración local sin validar | [Instrucciones de compilación](../README.md) | Recoger cambios antes de ejecutar pruebas |
| H5–H6 | Sin iniciar | Pendientes de revisión | No publicar |

Para cada cierre añadir fecha, responsable, revisión, observación, enlace al informe, criterios pendientes y siguiente acción. No convertir una estimación en una fecha pública.
