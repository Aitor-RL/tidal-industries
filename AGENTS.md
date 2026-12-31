# Normas de trabajo de Tidal Industries

Se aplican a todo este repositorio. Escribir la documentación y los informes en español. Mantener identificadores técnicos en inglés, nombres de dominio coherentes y textos de interfaz separables para traducirlos.

## Estado y autoridad

- Estamos en preproducción. En esta etapa se permite investigar, revisar, calcular sobre papel y documentar. Para iniciar la implementación debe haber una instrucción del propietario que abra esa fase. Al recibirla, registrar el cambio de estado aquí y en [decisiones](docs/DECISIONS.md).
- El propietario dirige el producto con ChatGPT. Codex ejecuta las tareas acordadas y explica los compromisos. Trabajar en una conversación. Los [perfiles](agents/README.md) son responsabilidades, sin procesos ni agentes configurados. No iniciar múltiples agentes por el mero hecho de leer sus nombres.
- Leer [inicio](README.md), [decisiones](docs/DECISIONS.md), [roadmap](docs/ROADMAP.md) y [aceptación](docs/MVP.md) antes de intervenir. Consultar la especificación relacionada. Ante discrepancias, documentarlas y reconciliarlas con la instrucción vigente del propietario antes de cambiar alcance.
- La economía define magnitudes y orden. El GDD define intención, reglas de interacción y contenido. Arquitectura define contratos. El MVP define qué se entrega. Registrar cambios transversales en todos los documentos afectados en la misma revisión.

## Ciclo de una tarea

1. Elegir un identificador de hito y criterio, concretar objetivo, exclusiones y prueba de salida. Revisar el estado de Git y preservar cambios ajenos.
2. Hacer el menor cambio completo que permita validar la hipótesis. Si se altera una decisión importante, añadir entrada a DECISIONS con alternativas, razón, impacto y condición de revisión.
3. Verificar los casos nominales, límites y regresiones. Informar entorno, resultados y pasos que no se pudieron ejecutar. No marcar una casilla por haber redactado la prueba.
4. Actualizar el hito con un enlace a evidencia reproducible, dejar el siguiente paso y resumir cambios y riesgos. Usar commits pequeños y descriptivos. No publicar, enviar a remotos ni contratar servicios sin autorización.

## Para la futura implementación

- TypeScript estricto. Separar simulación pura, catálogo de balance, adaptadores de navegador, interfaz y escena. Una regla vive en un solo lugar. No introducir clases base genéricas ni dependencias sin un caso concreto.
- Solo el motor muta la economía. Trabajar con enteros, tiempo inyectado, orden estable e identificadores persistentes. El mismo avance debe servir en directo y al volver. Prohibido basar recursos en fotogramas, animaciones o temporizadores de React.
- Cada nueva compra, regla de automatización o curva requiere ejemplo calculado, prueba Vitest y revisión de bloqueos. Cada cambio de guardado requiere versión, muestra anterior, migración y prueba de recuperación. No descartar silenciosamente partidas.
- Medir con compilación de producción antes de optimizar. Respetar los presupuestos de [arquitectura](docs/ARCHITECTURE.md), comprobar teclado, contraste, movimiento reducido y calidad baja. Documentar una excepción con medición y plan de corrección.
- Antes de cerrar cambios de código, ejecutar comprobación de tipos, pruebas pertinentes y build con los comandos reales definidos en el proyecto. Añadirlos al README cuando existan. Para cambios documentales, revisar rutas, cifras, referencias y coherencia de criterios.
- Priorizar herramientas gratuitas y recursos propios. Registrar fuente, autor, licencia, permisos de distribución y cambios de cada recurso externo. No incluir material ajeno sin derechos claros, secretos, datos de jugadores, binarios de compilación ni copias de trabajo de terceros.
- Evitar servicios en línea, compras, telemetría y cuentas en el MVP. No usar un modelo generativo en tiempo de juego para las decisiones del robot. Toda automatización debe poder explicarse y probarse.
