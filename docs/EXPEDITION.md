# Expedición 0.3 · De la isla al muelle

Esta es la referencia de la versión jugable. Sustituye el arranque en balsa y el procesamiento manual de 0.2. Los documentos de preproducción 0.1 describen la edición clásica. Véanse [D17 y D18](DECISIONS.md).

## Primera partida

1. Empiezas en Bahía Aguja con una refinadora costera, un depósito de cinco unidades y 0 $. No hay grúas ni casillas compradas.
2. Arrastra un residuo flotante hacia la máquina. Su imán lo recoge al entrar en el área de atracción. También puedes tocar el objeto y luego la máquina. R entrega un lote disponible. La rueda o dos dedos ajustan la cámara, 0 la centra y Esc cancela la selección.
3. La máquina empieza al recibir material. Cada ciclo inicial produce una venta de 5 $ en tres segundos. El depósito muestra la carga en espera, sin contar la que procesan las máquinas. Si se llena, el imán sostiene el resto de un objeto. Vuelve a recoger cuando el imán se libere.
4. Tras la primera venta aparece la próxima casilla. Toca su contorno o abre **Muelle** para ver el precio y confirmar. La primera cuesta 50 $. Al tocar el **+** de una casilla comprada se abre su tienda. La primera grúa cuesta 150 $.
5. Cada grúa completa un viaje antes de entregar la carga. Puedes seguir recogiendo a mano. Con la primera grúa aparecen los terrenos de la isla. El césped cuesta 35 $ y permite recoger cuatro unidades de madera cada 30 segundos. La base costera cuesta 90 $ y admite una grúa, comprada aparte o trasladada desde el muelle.

## Economía y controles

Todas las compras se pagan con dinero. Los proyectos ambientales siguen en pausa y se conserva el historial de placas. Las casillas se compran de una en una en un orden fijo, hasta 20. Las cuatro primeras cuestan 50, 200, 600 y 1.500 $. Cada máquina ocupa una casilla. Tócala para mejorarla, moverla a un hueco libre o venderla con confirmación. Recuperas el 70 % de la inversión redondeado hacia abajo.

| Equipo | Coste inicial | Capacidad y ciclo inicial | Mejoras |
|---|---:|---|---|
| Refinadora de la isla | Instalada | 1 unidad cada 3 s | Niveles por 240, 750 y 2.300 $ |
| Grúa Poseidón | 150 $ | 2 unidades cada 12 s | Velocidad y capacidad |
| Refinadora flotante Neptuno | 300 $ | 1 unidad cada 6 s | Velocidad y capacidad independientes |
| Almacén Atlas | 120 $ | 24 plazas adicionales | Capacidad |

Los cuatro niveles de la isla procesan hasta 1, 1, 2 y 3 unidades por ciclo. Los ciclos duran 3, 1,8, 1,7 y 1,5 segundos respectivamente. El depósito base crece a 5, 10, 18 y 30 unidades y el valor de venta sube de 5 a 8 $ por unidad. Las mejoras de las máquinas individuales llegan al nivel 10 por atributo. Los precios completos y el orden de las casillas están en [factory.ts](../src/domain/factory.ts).

**Objetivo de ritmo a 1×.** Con suministro continuo y sin otras compras, 10 unidades financian el muelle en 30 segundos y 30 más pagan la grúa en otros 90. El objetivo real es llegar a la primera grúa en 2–3 minutos. Con 10 unidades por minuto cubre la mitad de la capacidad inicial. La segunda casilla y la segunda grúa cuestan 600 $ en conjunto. A 100 $ por minuto se requieren seis minutos más. Son cálculos de diseño pendientes de validación con jugadores.

## Simulación y continuidad

El Worker avanza por finales de ciclo. Liquida las ventas, incorpora las grúas que regresan a la cola de descarga y asigna material a la isla y a las refinadoras flotantes libres. Cada máquina reserva una sola vez las unidades que va a vender. Las cargas del imán y de las grúas se descargan en orden de llegada. Mover un equipo conserva su ciclo. Venderlo devuelve su carga al depósito aunque quede temporalmente por encima del límite. El tiempo ausente se limita a ocho horas a 1×.

El [lector de guardados](../src/persistence/save.ts) convierte los esquemas 2 y 3 a 4 en IndexedDB. Los antiguos rectángulos equivalen a 4, 6, 9, 12, 16 o 20 casillas. Se conservan el dinero, las máquinas y la carga, con los ritmos y precios de la nueva economía. La conversión admite la refinadora terrestre de nivel 4. El esquema nuevo guarda también la cola y la carga reservada por cada máquina. Clásico usa otra base. Los guardados dependen del origen exacto del navegador y se pueden exportar e importar en Ajustes.

## Revisión EX09

- [ ] Medir el tiempo hasta la primera venta, el muelle y la grúa en partida nueva.
- [ ] Comprobar con ratón y dedo la atracción, los dos toques, la cancelación, la pinza y el toque sobre una casilla inmediatamente después de entregar.
- [ ] Llenar el depósito, dejar el imán y dos grúas en espera, recargar y contar ventas únicas.
- [ ] Instalar dos refinadoras flotantes. Mejorar solo una, moverla y confirmar que las tres máquinas venden en paralelo.
- [ ] Revisar las 20 ampliaciones y el encuadre en móvil vertical y horizontal.
- [ ] Probar migración, exportación y ocho horas de ausencia. Véanse los [casos de Vitest](../tests/factory.test.ts).
