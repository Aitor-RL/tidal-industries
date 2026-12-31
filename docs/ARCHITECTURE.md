# Arquitectura técnica propuesta

## Objetivo y límites

Una aplicación web de escritorio, estática, para una persona. La partida reside en el navegador. El estado económico es pequeño y debe poder reproducirse sin WebGL. Se propone TypeScript estricto, React, Vite, Three.js y React Three Fiber (R3F), Zustand, un Dedicated Worker, IndexedDB y Vitest. Seleccionar versiones compatibles, registrar la versión de Node para herramientas y fijar el archivo de bloqueo cuando se abra H1. Sin dependencias instaladas en preproducción.

~~~text
Controles HTML / selección 3D ── intenciones ──→ adaptador principal
       ↑                                             ↕ mensajes versionados
Zustand (vista y selección) ←── instantáneas ── Worker por partida
       ↓                                         ├─ núcleo puro + catálogo
React (paneles) y R3F (escena interpolada)        └─ persistencia IndexedDB
~~~

El hilo principal adquiere la exclusividad de la partida antes de abrir el Worker escritor. El Worker coordina tiempo, comandos y persistencia. El núcleo calcula los cambios. La escena interpola objetos entre eventos confirmados, sin registrar las animaciones como producción. El intercambio por mensajes es la base del [modelo de Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers).

## Reparto futuro del código

| Ubicación prevista | Responsabilidad | Límite |
|---|---|---|
| src/domain | Estado, reducción de órdenes, avance temporal, pronóstico, invariantes | Sin React, navegador, almacenamiento, temporizadores internos ni azar implícito |
| src/content | Catálogo de IDs persistentes, requisitos y costes, textos por clave | Validar referencias, enteros y ciclos. Sin funciones de UI |
| src/worker | Sesión, cola de órdenes, reloj, proyecciones y publicación | Único escritor económico. Depende de interfaces de tiempo y guardado |
| src/persistence | IndexedDB, validación, generaciones, exportar, migrar | Solo devuelve estados validados. Sin decidir rendimientos |
| src/app y src/ui | Arranque, Web Locks, visibilidad, preferencias, accesibilidad y Zustand | La tienda conserva la última vista y estado local de selección |
| src/scene | Cámara, luces, instancias, animaciones, pérdida de contexto | Puede desmontarse sin modificar la partida |
| assets y tests | Fuentes visuales con procedencia, muestras y casos de prueba | Sin volcados privados ni paquetes compilados |

Construir un módulo por responsabilidad cuando aparezca su primera tarea. La jerarquía es una previsión. No crear un motor de entidades, infraestructura de microservicios ni un protocolo en red para un mapa de dos rutas.

## Contrato de dominio

Una partida contiene versión de esquema y balance, ID y revisión, tiempo simulado entero en ms, intervalo pendiente, contador de cierres, lance preparado, R, M, contadores acumulados, compras únicas, módulo eléctrico activo, preferencia fija, seguimiento, bocana fuerte, cierres restantes de fase, estado y reserva de arrecifes, historial circular de 12 cierres y primera victoria. Derivar capacidad, potencia, destino y requisitos. Las estadísticas deben sobrevivir a una exportación. Cámara, enfoque, audio y pulsación mantenida son efímeros o preferencias independientes.

El avance recibe un estado válido y duración entera no negativa. Conserva el resto de dividir por 5.000 y procesa los cierres completos con el [orden de economía](ECONOMY.md). Nunca redondear hacia arriba. El resultado depende solo del estado, los comandos ordenados y el tiempo. Pronosticar implica avanzar una copia con y sin reserva, sin publicar eventos, escribir ni gastar en el original. Usar enteros seguros de JavaScript validados y rechazar importaciones fuera de rango. Revisar representación antes de economías exponenciales.

### Mensajes y consistencia

| Sentido | Mensajes previstos | Garantía |
|---|---|---|
| Aplicación → Worker | abrir, ocultar, reanudar, guardar, exportar, importar, cerrar | Versión de protocolo, sesión y número de secuencia. Flujo de control separado de compras |
| Jugador → Worker | preparar lance, comprar ID, elegir ruta, elegir módulo, reservar zona, activar faro | ID de orden único por sesión. La UI nunca dicta saldos, producción ni tiempo acreditado |
| Worker → aplicación | listo, vista, recibo, rechazo con motivo, resumen de ausencia, guardado confirmado, fallo | Sesión y revisión creciente. Ignorar vistas antiguas y no repetir alertas de un recibo |
| Aplicación ↔ Worker | solicitar previsión y devolver comparación | Asociar resultado a revisión y zona. Descartarlo si cambió el estado |

Procesar secuencialmente. Avanzar al momento de recepción antes de una orden. Un cierre vencido precede a la compra. Un ID repetido devuelve su recibo o se rechaza por obsoleto. Para una compra única, revalidar también la propiedad en el dominio. Al reiniciar cambiar la sesión y descartar mensajes en tránsito. Si el canal se interrumpe, bloquear interacción, recuperar la última generación válida e informar la hora efectiva. Nunca reejecutar automáticamente un gasto dudoso.

Publicar de inmediato tras cambios relevantes y limitar actualizaciones periódicas del reloj a 4 Hz. La UI interpola el tiempo entre referencias. Transformaciones 3D por fotograma fuera del árbol de React. Mantener proyecciones pequeñas, sin geometría en los mensajes. No enviar miles de viajes al regresar, solo una vista y un resumen agregado.

## Tiempo activo y ausente

1. **Visible.** Medir deltas con reloj monotónico inyectado. Los temporizadores sirven para despertar. Mantener una referencia civil junto al estado ya liquidado para el siguiente arranque. Detectar suspensión larga del equipo incluso si el reloj monotónico se detiene. Ante una discontinuidad de más de 60 s tratar el hueco como una sola ausencia, sin sumar ambos relojes. Probar este caso por plataforma.
2. **Ocultar.** En el cambio de visibilidad, detener la repetición de entrada, liquidar el tiempo consumido, guardar y suspender los despertares y la escena. La notificación de cierre es un refuerzo, nunca la única oportunidad de guardar. Los navegadores pueden limitar temporizadores en segundo plano. [Page Visibility, MDN](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API).
3. **Volver o cargar.** Desde una única referencia de estado y hora UTC, acreditar el mínimo entre 28.800.000 ms y la diferencia no negativa. Incluir la fracción previa. Si el reloj retrocede, acreditar cero y conservar la referencia civil mayor para no pagar dos veces. Avisar de la anomalía. No descontar producción ya conseguida.
4. **Confirmar.** Avanzar como máximo 5.760 cierres de cinco segundos. Guardar resultado y nueva referencia en una misma transacción, consumiendo también la parte recortada del hueco. Mantener bloqueadas las órdenes hasta resolverla. Si falla, conservar el resultado en memoria, marcarlo como no guardado y reintentar la escritura del mismo estado, sin volver a sumar el hueco. Una doble reanudación no puede acreditar dos veces.
5. **Verificar.** Comparar el estado económico serializado tras avance partido y continuo, excluyendo metadatos de sesión. Probar límites de compra, reserva al borde de la fase, suspensión sin ocultar, doble evento de visibilidad y retroceso del reloj. Un reloj manipulado localmente no ofrece garantías competitivas. El MVP no las requiere.

## Partidas y recuperación

- Una ranura lógica y dos generaciones locales. Guardar cada 15 s mientras haya cambios, tras compras, reservas, final, importación y al ocultar. Serializar escrituras. Actualizar la generación nueva y el puntero en una transacción. Nunca confirmar una escritura antes de completar la transacción. [Uso de IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB).
- Usar un bloqueo exclusivo por origen y ranura mediante [Web Locks](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API). La segunda pestaña muestra un aviso y opción de reintentar sin escribir. Al recuperar el bloqueo, recargar la revisión persistida. Si falta la API, ofrecer sesión temporal explícita con exportación, sin abrir dos escritores. Probar bajo HTTPS o localhost.
- Validar versión, tamaño propuesto de importación de hasta 1 MiB, tipos, rangos, IDs, estados mutuamente excluyentes e invariantes. Exportación JSON con versión y hora. Importar previa vista y confirmación de sustitución. Conservar generación previa, cambiar sesión y usar la hora de importación como nueva referencia, sin bonificar tiempo de archivo.
- Migrar siempre sobre copia, un esquema por paso, con muestra por versión que haya existido. Si el esquema es futuro, conservarlo y explicar incompatibilidad. Si hay corrupción, ofrecer la generación anterior mostrando su fecha. Si ambas fallan, ofrecer descarga de recuperación y reinicio explícito. No sobrescribir una partida desconocida durante el arranque.
- Si falta cuota o IndexedDB está bloqueado, ofrecer exportación, reintento y aviso persistente de modo temporal. Explicar que borrar los datos del sitio o cambiar de origen puede impedir recuperar el progreso. La persistencia del navegador tiene [límites y mecanismos de expulsión](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria).

## Presentación y presupuestos propuestos

Objetivos sin medir. Equipo mínimo de ensayo propuesto: portátil con Intel UHD 620 o comparable, 8 GB de RAM, Windows, conectado a corriente, aceleración activa, área de juego de 1280 × 720 y escala del navegador al 100 %. Registrar equipo real, controlador, resolución y versiones exactas de Chrome y Firefox estables. Una sustitución debe quedar señalada como tal.

| Indicador | Umbral inicial | Cómo medir |
|---|---|---|
| Escena final en calidad baja | p95 de intervalo de fotograma ≤ 33,4 ms. Aspiración de 16,7 ms en estándar en equipo superior | Compilación de producción, calentar 30 s y capturar 3 recorridos de 120 s con zoom, selección y cambio de fase. Informar el peor p95 |
| Escena completa | ≤ 100 llamadas de dibujo y ≤ 100.000 triángulos por fotograma en baja | Estadísticas del renderizador, incluyendo pasadas adicionales |
| Respuesta a órdenes | p95 ≤ 100 ms entre intención y confirmación visible | 100 cambios de ruta con pestaña activa |
| Avance de 8 h | p95 ≤ 250 ms de cálculo en Worker, ≤ 1 s hasta informe con almacenamiento sano | 30 reanudaciones con dos rutas, sin incluir descarga inicial |
| Transferencia inicial | ≤ 5 MiB comprimidos para comenzar, sin mapas de fuentes | Caché vacía, sumar JS, CSS, fuentes, modelos y audio iniciales |
| Estabilidad | Sin crecimiento continuo de escenas, materiales o listeners tras 20 reinicios | Comparar recursos retenidos al terminar ciclos 5, 10 y 20 |

Usar geometrías compartidas e instancias, un plano de agua, pocas luces y resolución limitada. Medir antes de añadir posprocesado. [Guía de rendimiento de R3F](https://r3f.docs.pmnd.rs/advanced/scaling-performance). Si se pierde WebGL, permitir guardar, exportar y recuperar la escena desde la vista actual. Si falla al arrancar, mostrar diagnóstico en HTML. No prometer compatibilidad móvil ni un segundo modo de juego completo.

## Verificación y evolución

Vitest cubrirá el dominio con reloj falso, tablas de casos, comandos inválidos y secuencias reproducibles. Pruebas de integración para mensajes y guardados. Evaluar Playwright como herramienta gratuita para recorridos en navegador real. La persistencia, la suspensión y el rendimiento requieren además dispositivos físicos. [Matriz de salida](MVP.md).

Node.js se limita inicialmente a herramientas de desarrollo y compilación. Considerar servidor Node y PostgreSQL si se aprueba sincronización multidispositivo, cuentas o una función con autoridad remota. Antes de ello, diseñar resolución de conflictos, costes, privacidad, copias y restauración. Para distribución de escritorio, aislar primero el almacenamiento y ensayar el mismo guardado en un empaquetador solo después de validar la demanda.
