# Expedición · Especificación de la vista previa 0.2

## Actualización de la costa

La partida comienza con una parcela de tierra, una refinería básica y la balsa vacía. La refinería empieza instalada y dispone de dos mejoras de 240 y 750 dólares. Cada una añade dos unidades por carga manual y un dólar por unidad reciclada. Preparar una parcela de césped y plantar árboles cuesta 35 dólares. Una vez plantados se pueden recoger cuatro unidades de madera de poda cada 30 segundos. La base costera cuesta 90 dólares y admite una grúa comprada aparte o trasladada desde la balsa. La madera y los residuos se procesan juntos.

El arrastre acepta la superficie de la costa y la cubierta de la balsa. El destino se resalta cuando la carga puede soltarse. También se puede seleccionar un lote y guardarlo con un segundo toque. La grúa inicial cuesta 60 dólares y recoge tres unidades cada 11 s. La recicladora básica cuesta 165 dólares y procesa hasta cuatro unidades cada 9 s. Las cinco ampliaciones cuestan 520, 2.300, 9.500, 42.000 y 180.000 dólares. Las ventas base suben un dólar por nivel de balsa a partir de cinco dólares por unidad. Los proyectos ambientales quedan en pausa para partidas nuevas. Los avances previos se conservan. Esquema de guardado 3 con conversión desde el esquema 2.

Los valores de esta sección tienen prioridad sobre la tabla de balance 0.2 de abajo. La compilación queda lista para publicación. El ritmo y la interacción táctil quedan pendientes de revisión.

Esta revisión reemplaza el inicio, el catálogo, los precios y las restricciones de plataforma fija del diseño 0.1. La documentación anterior sigue sirviendo de referencia para Clásico. La bahía, las mareas y la recuperación ambiental se conservan como una rama de proyectos.

## De la mano a la automatización

La partida comienza con cuatro casillas vacías, sin personaje ni grúa. La balsa tiene un panel de procesado manual en el borde y una bandera para orientar la vista. Los flotadores de color, las superficies claras y las luces cian distinguen la maquinaria del océano. La interacción no requiere mantener una pulsación repetitiva.

1. Arrastrar uno de los diez grupos de objetos flotantes hasta la cubierta deposita entre una y tres unidades en el almacén, hasta llenarlo. El grupo reaparece a los ocho segundos. Al soltar fuera de la cubierta se cancela la acción.
2. Deslizar la palanca hacia la derecha reserva una carga y la procesa durante dos segundos. Se vende automáticamente al terminar. Cada unidad entrega dinero y una placa para proyectos.
3. En el primer nivel, dos cargas de seis unidades dan 12 placas y 60 dólares. Comprar la primera grúa cuesta todo ese dinero. La primera descarga llega al finalizar el viaje de cinco segundos, con un máximo de tres unidades. El jugador puede seguir recogiendo y procesando mientras trabaja la grúa.
4. Una recicladora sustituye el gesto manual cuando hay material en stock. El dinero permite añadir otra grúa, invertir en una máquina concreta, ampliar los almacenes o desbloquear casillas nuevas.
5. Con nivel dos, una grúa y 60 placas se desbloquea el robot. Las placas extra del robot provienen de su propia prensa y no generan dinero ni consumen residuos de la cubierta. Su mapa de rutas y energía se gestiona desde Proyectos y Mapa.

Ratón y pantalla táctil comparten arrastre y palanca. La rueda o dos dedos ajustan la cámara. Las teclas R y Espacio son alternativas para recoger y procesar. El plano de Balsa permite seleccionar una casilla sin acertar sobre un modelo 3D.

## Expansión y catálogo

| Nivel | Casillas | Siguiente nivel | Venta por unidad | Almacén base | Carga manual |
|---|---|---:|---:|---:|---:|
| 1 | 2 × 2 | 180 | 5 | 18 | 6 |
| 2 | 3 × 2 | 1.200 | 7 | 28 | 8 |
| 3 | 3 × 3 | 6.000 | 10 | 40 | 12 |
| 4 | 4 × 3 | 30.000 | 15 | 56 | 16 |
| 5 | 4 × 4 | 160.000 | 23 | 76 | 20 |
| 6 | 5 × 4 | Máximo | 35 | 100 | 24 |

El plano marca en amarillo las nuevas casillas antes de comprar. En la escena las disponibles reciben una cruz cian y blanca al colocar. Cualquier tipo ocupa una sola casilla. Las grúas apuntan al borde más cercano. Se puede mover la maquinaria a otro hueco libre sin coste ni reiniciar su ciclo. La venta se confirma y recupera el 70 % de la inversión acumulada, redondeando hacia abajo. Vender un almacén no borra el excedente.

| Modelo | Compra inicial | Rendimiento inicial | Mejoras |
|---|---:|---|---|
| Grúa Poseidón | 60 | 3 unidades cada 5 s | Capacidad y velocidad |
| Recicladora Neptuno | 100 | Hasta 4 unidades cada 5 s | Capacidad y velocidad |
| Almacén Atlas | 80 | +24 unidades en stock | Capacidad |

Los equipos repetidos del mismo tipo aplican un factor de 1,65 al coste base por copia instalada. Las mejoras de una máquina llegan al nivel 10 por atributo. El ciclo se multiplica por 0,84 por nivel adicional de velocidad y se redondea a décimas. Los precios de mejora crecen por un factor de 1,95 y se redondean hacia arriba a múltiplos de cinco. La fuente de las curvas es [factory.ts](../src/domain/factory.ts). La previsión del panel de balsa utiliza el mínimo entre las capacidades de entrada y reciclaje. Es una cota teórica de venta automática, sin contar trabajo manual.

Proyectos en placas según [game.ts](../src/domain/game.ts): robot 60, pasarela 120, sonda y cilindro 160 cada uno, turbina 240, cada arrecife 480 y faro 1.200. Se mantienen los requisitos de restauración y corriente de Clásico. El faro concluye la misión ambiental y la fábrica puede seguir creciendo.

## Guardado y continuidad

La simulación del Worker resuelve eventos de la balsa por hora absoluta. Si coinciden, se liquida primero la palanca, después se descargan grúas y por último se procesan las ventas automáticas en orden de instalación. El robot mantiene sus propios viajes de cinco segundos. El progreso ausente sigue limitado a ocho horas a velocidad normal. Se conservan las dos generaciones de guardado y la exclusión de escritores por edición.

Expedición usa IndexedDB tidal-industries-expedition con esquema y balance 2. Clásico conserva la base original. No se convierte ni sobrescribe una partida antigua. La compilación clásica de la revisión 871a781 está en public/clasico en el equipo de desarrollo y queda excluida de Git. Para reproducirla en otra instalación, compilar esa revisión en una carpeta aparte y copiar el contenido de su dist a public/clasico antes de compilar la nueva.

## Pendiente de revisión y pruebas

- [ ] EX01. Empezar sin máquinas. Verificar con ratón y dedo que soltar fuera de la balsa no consume el objeto y que no puede duplicarse durante su regeneración.
- [ ] EX02. Procesar dos cargas completas y poder comprar exactamente una grúa. Confirmar que no entrega nada hasta cerrar el viaje.
- [ ] EX03. Colocar dos grúas. Mejorar la velocidad de una y la capacidad de la otra. Verificar costes, duración, carga y persistencia de cada ID tras mover y recargar.
- [ ] EX04. Comprar los seis tamaños de balsa sin perder posiciones. Comprobar casillas ocupadas, venta de almacén lleno y recuperación de espacio.
- [ ] EX05. Dejar una grúa y una recicladora trabajando, comparar avance visible y ausente, revisar esperas y ventas con el almacén completo.
- [ ] EX06. Abrir la partida original y la nueva independientemente, exportar ambas y rechazar un archivo de la otra edición sin cambiar el saldo.
- [ ] EX07. Revisar iOS y Android en vertical y horizontal, zonas de toque, pinza, visibilidad de la palanca y rendimiento con 20 máquinas.
- [ ] EX08. Medir primeros ingresos, primera automatización, tiempo a la segunda balsa y posibles esperas. Actualizar los criterios AC de la ruta del faro con los precios nuevos.

No hay infraestructura pública, sincronización entre dispositivos, distribución móvil ni validación de jugabilidad en esta entrega.
