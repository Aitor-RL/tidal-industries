# Tidal Industries

**Primera versión jugable local · v0.1 · 31 de diciembre de 2026**

Incremental para navegador de escritorio, para una persona. Nombre provisional. Pendiente de la primera revisión del propietario, con pruebas y publicación aplazadas.

Una grúa, dos bocanas y una marea que cambia cada minuto y medio. Para devolver la vida a una ensenada tendrás que dejar pasar su mejor oportunidad de pesca de residuos. Si preparas bien la fábrica, seguirá trabajando mientras vuelve el arrecife.

## Por dónde empezar

1. Abrir [la partida local](http://127.0.0.1:4173/). Mantener pulsado **Lanzar red** hasta conseguir 12 placas, abrir **Taller** y construir el robot. Usar el botón **1×** para acelerar a 2× o 5×. El diario explica los pasos siguientes.
2. Comparar [las dos partidas de papel](docs/ECONOMY.md). La sonda primero da un recorrido de 17 min y el cilindro primero, uno de 14 min 30 s. Son cálculos con órdenes puntuales, pendientes de prueba con jugadores.
3. Revisar [el límite del MVP y sus pruebas](docs/MVP.md). La revisión de esta vista previa local se adelanta a la validación del MVP.

## Desarrollo local

Se usaron Node 22.23.2 y npm 10.9.0. Desde esta carpeta, en una nueva instalación, ejecutar `npm ci --legacy-peer-deps`. Para desarrollo con recarga usar `npm run dev`. Para la vista previa usar `npm run build` y luego `npm run preview`. La vista previa se sirve solo en 127.0.0.1, puerto 4173. Para cerrarla desde una terminal interactiva, pulsar Ctrl+C.

El guardado IndexedDB se asocia a la dirección exacta. La versión de desarrollo usa otro puerto. Exportar en Ajustes antes de cambiar de origen. Se necesita un navegador moderno con WebGL 2 y aceleración gráfica. Para una revisión futura están previstos `npm run typecheck` y `npm test` con Vitest. Las pruebas aún no se han escrito ni ejecutado.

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
