# Registro de decisiones

Corte inicial del 31 de diciembre de 2026. **Encargo** identifica instrucciones del propietario. **Propuesta** identifica decisiones de preproducción que se pueden contrastar. **Aplazada** identifica inversiones sin aprobar. Ninguna propuesta equivale a una autorización de desarrollo.

| ID | Estado | Decisión, alternativa y motivo | Reabrir cuando |
|---|---|---|---|
| D01 | Encargo | Proyecto separado del portfolio, una conversación inicial, perfiles escritos. La planificación precede a cualquier código | El propietario abra implementación o pida trabajo en paralelo |
| D02 | Propuesta | Bahía de dos bocanas con corriente alterna y reposo obligatorio. Da un motivo para cambiar rutas además de producir más | H0 muestre que la elección no se entiende o carece de efecto |
| D03 | Propuesta | Una primera misión con final en el faro. Aplazar campaña, multiplicadores de prestigio y flota para medir una experiencia completa | AC17 confirme interés en otras estrategias |
| D04 | Propuesta | Precios fijos, una materia de entrada, una de salida y energía simultánea. Reducen variables al comparar estrategias | Se añada otra cadena o se compruebe que una rama domina |
| D05 | Propuesta | Motor a intervalos de 5 s con la misma lógica en directo y hasta 8 h ausente. Evita aproximar ventanas de marea | El avance supere el presupuesto o la ausencia borre decisiones |
| D06 | Propuesta | Worker local, Zustand para presentación e IndexedDB con copias. Evitar servidor y cuentas mientras la partida sea individual | Se necesite sincronización, autoridad remota o cambie la distribución |
| D07 | Propuesta | Navegador de escritorio, cámara ortográfica fija, anclajes y controles HTML. Facilita legibilidad, rendimiento y navegación por teclado | Los ensayos de cámara o accesibilidad fallen |
| D08 | Propuesta | Reglas de IA deterministas con motivos visibles. La escala actual permite explicar cada decisión sin modelos externos | Aparezcan varias rutas que compitan por barcos y capacidad |
| D09 | Aplazada | Demo web y posible edición ampliada de pago único. Aplazar cuotas, empaquetado y promoción de Steam | H5 y validación comercial aporten evidencia suficiente |
| D10 | Propuesta | Raíz local tidal-industries dentro del espacio vacío Synthetica, repositorio Git propio en main. No hay publicación remota | El propietario indique otra ubicación o una cuenta de destino para GitHub |
| D11 | Encargo, sustituye D01 en cuanto a ejecución | El propietario abre desarrollo en paralelo para entregar primero una versión local jugable. Se adelanta la implementación respecto a la validación en papel. QA y GitHub quedan aplazados | Tras la revisión directa del propietario |
| D12 | Decisión de la vista previa local | Arranque directo con creación o carga automática. Velocidades 1×, 2× y 5× en primer plano para recorrer la bahía con rapidez. Ausencias a 1×. Modelos y efectos procedurales propios. Se prescinde del menú de inicio y de la comparación gráfica antes y después en esta entrega | Revisar presentación, ritmo e interacción con el propietario antes del balance |

| D13 | Encargo, modifica D02–D08. Inicio y procesamiento sustituidos por D17 | Expedición v0.2 introduce una explanada inicial sin grúa, arrastre y procesamiento manual, expansión con dinero, colocación en cuadrícula y mejoras por máquina. Se mantiene la cámara sin personaje y se añaden controles táctiles y estética futurista | Revisar el nuevo inicio y la densidad de casillas en móvil |
| D14 | Propuesta aplicada en la vista previa | Dos partidas independientes. Conservar [Clásico](http://127.0.0.1:4173/clasico/) para no sustituir el progreso anterior por la nueva economía. Detalles en [Expedición](EXPEDITION.md) | Antes de decidir una migración o distribución |

| D15 | Encargo | Lanzamiento como juego gratuito en navegador. Se aplaza la monetización. La costa incorpora césped, árboles, una refinería mejorable y una base costera para grúa. Se reduce el ritmo de escalado y se pausan nuevas compras de proyectos ambientales | Primera revisión de la costa |
| D16 | Encargo | Publicación del código en GitHub público. El propietario elige cuándo desplegar en Vercel | Tras publicar la primera versión web |

## Expedición 0.3 · 2027-01-01

**D17 · Decisión del propietario.** La balsa y la isla ofrecían varios destinos para un mismo residuo. Se empieza solo con una refinadora automática en tierra, recogida manual permanente por imán o dos toques, depósito ampliable y descarga gradual. El toque nuevo en una casilla abre su tienda o sus mejoras. La primera casilla se compra en el mapa y todas las compras cuestan dinero. Se sustituye el inicio de D13. Revisar la lectura de la escena y los gestos en [EX09](EXPEDITION.md#revisión-ex09).

**D18 · Decisión del propietario e integración de Codex.** Las máquinas Neptuno pasan a ser refinadoras independientes que comparten almacén con la isla. El motor reserva material al iniciar el ciclo. Se conserva la carga de las grúas y del imán en orden de llegada. El esquema 4 traduce los tamaños antiguos al número de casillas compradas. El orden de ampliación fijo y las cifras de [Expedición](EXPEDITION.md) son ajustes iniciales para revisar tras jugar. Objetivo de primera grúa en 2–3 minutos a velocidad normal. Evidencia preparada en [pruebas del motor](../tests/factory.test.ts).

## Cómo actualizar

Añadir una entrada fechada por cambio, con identificador nuevo, estado, autor o responsable, problema, alternativas, decisión, razones, efectos, evidencia y condición de revisión. Si sustituye otra, enlazar ambas y marcar la anterior como sustituida sin borrar su historia. Actualizar los documentos afectados y el [registro de relevo](ROADMAP.md).

## Preguntas para la siguiente sesión

- ¿La diferencia entre tener la tolva preparada y vacía cambia la decisión de reservar? Comprobar con la ficha H0.
- ¿La inversión en C recompensa lo suficiente la atención sin volver trivial la alternativa automática? Comparar recorridos.
- ¿Qué equipo real servirá de referencia para rendimiento? Registrar modelo y navegador antes de confirmar presupuestos.
