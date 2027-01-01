# Tidal Industries

**Expedición · actualización de la costa**

Incremental isométrico para una persona con controles de ratón, teclado y gestos táctiles. Recupera residuos, amplía la balsa y desarrolla la costa de Bahía Aguja.

La referencia actual es [Expedición](docs/EXPEDITION.md). Los documentos de preproducción v0.1 describen el diseño original. Las diferencias de Expedición tienen prioridad para esta versión.

## Por dónde empezar

1. Abrir [Expedición en local](http://127.0.0.1:4173/). Arrastrar residuos a la costa o a la balsa y deslizar la palanca para procesarlos. También se puede tocar un lote y pulsar **Guardar residuos**.
2. Elegir una máquina en **Tienda** y tocar un hueco libre. En **Costa** se pueden plantar árboles para recoger madera, mejorar la refinería o construir una base exclusiva para grúas.
3. En **Balsa** se puede ampliar la plataforma y consultar las casillas. Pulsar sobre una máquina abre sus mejoras individuales. Los proyectos de la bahía están en pausa.

## Publicación en Vercel

Importar el repositorio y elegir **Vite**. Usar `npm ci --legacy-peer-deps` como comando de instalación, `npm run build` para compilar y `dist` como directorio de salida. El juego usa almacenamiento local del navegador y funciona como sitio estático. El guardado del servidor local se puede trasladar mediante exportación e importación en Ajustes.

## Desarrollo local

Se usaron Node 22.23.2 y npm 10.9.0. Desde esta carpeta, en una nueva instalación, ejecutar `npm ci --legacy-peer-deps`. Para desarrollo con recarga usar `npm run dev`. Para la vista previa usar `npm run build` y luego `npm run preview`. La vista previa se sirve solo en 127.0.0.1, puerto 4173. Para cerrarla desde una terminal interactiva, pulsar Ctrl+C.

El guardado IndexedDB se asocia a la dirección exacta. La versión de desarrollo usa otro puerto. Exportar en Ajustes antes de cambiar de origen. Se necesita un navegador moderno con WebGL 2 y aceleración gráfica. El servidor de vista previa es privado a este PC. La interfaz táctil está pendiente de validación en dispositivos físicos. El comando de compilación de tipos es `npm run typecheck`. Las pruebas de Vitest aún no se han escrito ni ejecutado.

| Pregunta | Documento |
|---|---|
| ¿Qué hay en el género y qué probaríamos? | [Investigación y fuentes](docs/RESEARCH.md) |
| ¿Qué hace el jugador y por qué vuelve? | [Documento de diseño](docs/GAME_DESIGN.md) |
| ¿Cuánto cuesta y en qué orden ocurre? | [Economía](docs/ECONOMY.md) |
| ¿Cómo se reconoce y se escucha? | [Dirección artística](docs/ART_DIRECTION.md) |
| ¿Qué corre en cada hilo y qué se guarda? | [Arquitectura](docs/ARCHITECTURE.md) |
| ¿Cuándo podemos darlo por bueno? | [Alcance y aceptación](docs/MVP.md) |
| ¿Qué hacemos después y con qué evidencia? | [Hoja de ruta](docs/ROADMAP.md) |
| ¿Qué puede fallar? | [Registro de riesgos](docs/RISKS.md) |
| ¿Cómo probaríamos su valor comercial? | [Producto, portfolio y Steam](docs/MONETIZATION.md) |
| ¿Cómo se trabaja en este repositorio? | [Normas](AGENTS.md) · [Responsabilidades](agents/README.md) · [Decisiones](docs/DECISIONS.md) |

## Estado del estudio

La implementación se ha repartido entre entorno 3D, modelado industrial, motor y sonido, con interfaz e integración a cargo de dirección. No hay servicios externos ni despliegues públicos. Los recursos gráficos y efectos se generan en el cliente. Véase [procedencia de recursos](assets/README.md).

La raíz de trabajo es la que contiene este archivo y AGENTS.md. Si Codex se abre desde la carpeta superior, entrar en tidal-industries y leer primero sus normas. Para retomar en otra sesión, consultar la última entrada de decisiones y el primer hito abierto. No usar la conversación anterior como única fuente de requisitos.
