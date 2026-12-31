# Economía y reglas numéricas · v0.1

Esta es la referencia de balance para el primer escenario. Las cifras son hipótesis calculadas a mano. Falta medirlas con jugadores. Se busca que una decisión cambie **dónde y cuándo** trabaja la fábrica y que la persona pueda anticipar su resultado.

## Unidades y límites

| Símbolo | Significado | Inicio | Límite y destino |
|---|---|---|---|
| R | Lotes de residuos en la tolva compartida | 0 | 24. Solo entran lotes con hueco |
| M | Placas de material reciclado | 0 | Sin tope jugable en el escenario. Se gastan al confirmar una compra |
| P | Potencia simultánea disponible | 3 | 4 tras la turbina. No se acumula ni se consume con el tiempo |
| t | Tiempo simulado desde el inicio | 0 s | Intervalos de producción de 5 s. Se conserva la fracción de intervalo |

Un lote procesado produce una placa. Cada acción se paga una sola vez. No hay moneda secundaria, intereses ni gastos de mantenimiento. La recogida rechazada por falta de espacio sigue en el mar y queda fuera de las estadísticas de recuperación. La potencia se muestra como demanda activa sobre capacidad.

## Catálogo único

| ID | Elemento | Coste en M | Requisito | Efecto |
|---|---|---:|---|---|
| Base | Prensa y cabrestante | 0 | Inicio | Prensa hasta 2 R por intervalo por 1 P. Cabrestante manual sin coste eléctrico |
| D | Robot recolector | 12 | Base | Sustituye el cabrestante. Usa 1 P. Recoge 2 R por intervalo en la dársena inicial |
| E | Pasarela a Canal | 36 | D | Une dos bocanas, activa mareas y selección de ruta. Primera fase fuerte en Cala |
| S | Sonda de corriente | 36 | E | Activa el seguimiento de la corriente fuerte por 1 P |
| C | Cilindro doble | 36 | E | Eleva la prensa de 2 a 3 R por intervalo por 1 P adicional |
| T | Turbina | 24 | S y C | Añade 1 P. Permite mantener ambas mejoras encendidas |
| A | Arrecife de Cala | 96 | S o C | Reserva el siguiente inicio de fase fuerte de Cala para el reposo |
| B | Arrecife de Canal | 96 | S o C | Igual para Canal. Solo un arrecife pendiente o en reposo a la vez |
| F | Faro de relevo | 108 | A y B restaurados, T | Enciende la baliza de la bahía y completa la misión |

Cada elemento es único. S y C se pueden comprar en cualquier orden, incluso antes de restaurar. La primera queda activa. La segunda queda instalada pero apagada hasta elegirla o comprar T. Si solo hay una mejora disponible, permanece encendida. T enciende las dos. Con S encendida se puede elegir seguimiento o fijar destino, manteniendo el consumo reservado. Al apagar S se conserva la última preferencia fija, Cala por defecto. Al reactivarla se selecciona seguimiento. Cambiar entre S y C antes de T es gratuito, nunca afecta a la prensa base ni al robot.

**Coste total de la misión** = 12 + 36 + 36 + 36 + 24 + 96 + 96 + 108 = **444 M**. No escalar precios por repetición en esta versión. Los cambios de capacidad se deben ver en la escena. Reconsiderar una curva creciente solo si hay máquinas repetibles en otra región.

## Orden de resolución

La producción se liquida al final de cada intervalo. Una acción entre dos cierres afecta al próximo cierre. Si la orden coincide con un cierre, primero se liquida el intervalo vencido, después se aplican las órdenes por secuencia de llegada. Todo el texto de la interfaz usa esa misma convención.

1. Antes de D, un lance manual deja preparados 2 R para el próximo cierre. Hay un único lance pendiente posible por intervalo. Mantener el control pulsado lo rearma al empezar el siguiente intervalo visible. Soltarlo conserva el lance ya preparado. D cancela cualquier lance pendiente con aviso previo y no duplica la captura.
2. Con D, resolver el destino y el caudal de ese intervalo según la tabla inferior. La producción manual desaparece. La recogida y descarga forman un viaje de 5 s, sin tiempo de tránsito adicional.
3. Sumar primero la entrada. **Admitidos = mínimo(oferta, 24 − R)**. A continuación **procesados = mínimo(R + admitidos, capacidad de prensa)**. Restar procesados de la tolva, sumar la misma cantidad a M. Los aportes pasivos se admiten después del robot.
4. Si termina una fase, completar el reposo vigente, conceder su efecto para el siguiente intervalo, invertir la corriente e iniciar el reposo reservado si corresponde. Aplicar después las órdenes recibidas para ese instante. No se puede reservar una fase ya iniciada, aunque no haya cerrado aún su primer intervalo.
5. Validar requisitos y saldo de cada orden de forma atómica. Un rechazo conserva el estado y devuelve el motivo. El faro registra la primera victoria una sola vez. La simulación puede continuar.

La pasarela comienza su primera fase en el próximo intervalo productivo, contando **18 cierres** por fase y **36** por ciclo. Mostrar el tiempo exacto hasta la rotación, incluyendo la fracción del intervalo actual. Si se compra a mitad de intervalo, el primer cierre sigue en su horario original. Las fases posteriores duran 90 s completas.

## Enrutado y restauración

| Situación | Ruta efectiva | Oferta del robot por cierre |
|---|---|---:|
| Solo D | Dársena | 2 |
| Dos bocanas, orden fija | Destino elegido | 3 en fuerte, 1 en débil |
| S en seguimiento | Bocana fuerte | 3 |
| Reposo en la fuerte | La otra, débil, incluso si se había fijado la fuerte | 1 |

Una reserva se paga al confirmar y no se cancela. La vista previa muestra bocana, comienzo y duración. Durante los 18 cierres del reposo el robot queda excluido de la zona protegida. Al terminar, vuelve a regir la preferencia guardada. Un arrecife restaurado intercepta de forma pasiva **1 R adicional por cierre si el robot trabaja en la otra bocana**. Durante el reposo del segundo arrecife el robot trabaja en el primero, por lo que no recibe ese extra. Los arrecifes filtran residuos entrantes de mar abierto, sin ensuciar de nuevo el hábitat recuperado.

Prioridad de IA de mayor a menor: exclusión por reposo, seguimiento habilitado, ruta fija. El orden inicial de las bocanas es Cala y después Canal. No existe empate de caudal en este escenario. La ruta no cambia para vaciar una tolva saturada. Mostrar el cuello de botella y su remedio, sin cambiar tecnología automáticamente.

## Qué rinde cada configuración

| Caso estable durante 180 s | Entrada ofrecida | Procesado, partiendo de R = 0 |
|---|---:|---:|
| D antes de E | 72 | 72 |
| Ruta fija, primero fase fuerte, prensa base, sin arrecifes | 72 | 72 |
| Ruta fija, primero débil, prensa base, sin arrecifes | 72 | 54 y quedan 18 R |
| Seguimiento y prensa base, sin arrecifes | 108 | 72 y quedan 22 R, 14 quedan fuera |
| C y dos cambios manuales bien sincronizados, sin arrecifes | 108 | 108 |
| S + C + T en seguimiento, sin arrecifes | 108 | 108 |

El seguimiento evita supervisión. C recompensa anticipar el cambio. Con un arrecife, fijar el robot en la bocana aún sin restaurar ofrece 4 y 2 por cierre en fases alternas. Una prensa de 3 puede suavizar esa oscilación. Con 18 R en reserva, la prensa base puede sostener el ritmo durante un reposo completo. La prensa de 3 necesitaría 36 R para mantenerlo, más que la tolva. Así se anticipa una caída real sin impedir el avance.

## Partida de referencia para comprobar a mano

Reloj ideal, acciones justo después de los cierres indicados. Se mantiene la recogida inicial durante seis intervalos y se elige S antes de C. Seguir siempre la corriente, salvo el desvío obligatorio. Las cantidades de la tabla son posteriores a la acción.

| Tiempo | Acción o evento | Cuenta de M desde la fila anterior | M | R |
|---|---|---|---:|---:|
| 00:00 | Preparar el primer lance | 0 | 0 | 0 |
| 00:30 | D | 6 × 2 − 12 | 0 | 0 |
| 02:00 | E, comienza Cala fuerte | 18 × 2 − 36 | 0 | 0 |
| 03:30 | S, comienza Canal fuerte | 18 × 2 − 36 | 0 | 18 |
| 07:30 | Reservar A | 48 × 2 − 96 | 0 | 22 |
| 08:00 | Empieza reposo de Cala | 6 × 2 | 12 | 22 |
| 09:30 | A restaurado | 18 × 2 | 48 | 4 |
| 09:30 | Instalar C, sigue activa S | −36 | 12 | 4 |
| 10:00 | T, ambas activas | 6 × 2 − 24 | 0 | 16 |
| 12:40 | Reservar B | 32 × 3 − 96 | 0 | 21 |
| 15:30 | Empieza reposo de Canal | 34 × 3 | 102 | 21 |
| 17:00 | B restaurado | 18 de entrada + 21 almacenados | 141 | 0 |
| 17:00 | Encender F | −108 | 33 | 0 |

Control independiente de la suma: 120 cierres a 2 hasta 10:00, 66 a 3 hasta 15:30 y 39 placas más durante el último reposo dan **477 M**, de las que se gastan 444. El segundo pedido pierde por poco la ventana de 12:30. Es el principal punto de fricción que medir. Comparar un pedido anticipado de B antes de comprar C y T.

## Ruta alternativa con dirección manual

Repetir los dos primeros minutos. Elegir C en 03:30 con 18 R en tolva. Fijar Canal y cambiar a Cala en 05:00. El cilindro se mantiene activo al comprar S. Las órdenes y saldos posteriores a cada evento son los siguientes.

| Tiempo | Acción o evento | Cuenta de M | M | R |
|---|---|---|---:|---:|
| 03:30 | Comprar C, fijar Canal | 18 × 2 − 36 | 0 | 18 |
| 06:10 | Tras cambiar a Cala a las 05:00, reservar B | 32 × 3 − 96 | 0 | 18 |
| 06:30 | Empieza reposo de Canal | 4 × 3 | 12 | 18 |
| 08:00 | B restaurado, seguir en Cala | 18 de entrada + 18 almacenados | 48 | 0 |
| 09:20 | Reservar A. El filtro de Canal ha llenado parte de la tolva | 16 × 3 − 96 | 0 | 16 |
| 09:30 | Fijar Canal | 2 × 3 | 6 | 18 |
| 10:20 | Comprar S, queda apagada | 10 × 3 − 36 | 0 | 18 |
| 11:00 | Comprar T al empezar el reposo de Cala | 8 × 3 − 24 | 0 | 18 |
| 12:30 | A restaurado | 18 de entrada + 18 almacenados | 36 | 0 |
| 14:30 | Encender F | 24 × 3 − 108 | 0 | 21 |

Esta ruta procesa 444 M en total y llega 150 s antes que la referencia. Ambas son ejemplos posibles, no límites óptimos. La ventaja se debe a la capacidad inicial y a la elección de las ventanas de reposo. Para aislar el efecto de la investigación, comparar también una partida con S que anticipe la segunda reserva. Observar si el ahorro de tiempo justifica la atención adicional.

## Ausencia y garantías

Aplicar las mismas reglas durante un máximo de 8 h por ausencia continua, hasta 5.760 cierres. Se ejecuta un lance ya emitido, nunca se repite una pulsación mantenida. Se completan reservas, no se compra ni se decide por el jugador. Mostrar tiempo reconocido, tiempo excluido, placas producidas, cambio de tolva y restauraciones. Con D sin E, desde cero, 1 h produce 1.440 M, 8 h o 12 h producen 11.520 M. Tras muchas horas la escasez de placas desaparece. Las reservas aún requieren dos decisiones y sus ventanas, sin perder progreso.

- Invariantes de partida nueva: R entre 0 y 24, M entero no negativo, M más gasto acumulado igual a procesados totales, procesados más R igual a admitidos totales. Unidades fuera de la tolva no cuentan.
- No hay sumideros repetibles. Antes de D siempre se puede lanzar. Después hay al menos 1 R por cierre y capacidad para 2. Incluso la peor asignación con E permite pagar cualquier siguiente compra. Ningún requisito depende de su propio resultado.
- Ajustar una variable por revisión. Si se abandona antes de D, medir si se entendió el lance antes de abaratarlo. Si la espera de la segunda reserva domina, probar una preorden sin cobro hasta reunir saldo y comparar errores. Si la ausencia anula decisiones, probar más objetivos ligados al mapa antes de recortar tiempo offline. Ninguno de estos ensayos alternativos forma parte del alcance actual.
