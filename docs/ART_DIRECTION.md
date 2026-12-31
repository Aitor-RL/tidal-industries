# Dirección artística · Bahía Aguja

## Imagen que debe quedar en la memoria

Vista isométrica de una grúa amarilla plegada sobre una plataforma de esquinas redondeadas. A cada lado, una estela de espuma conduce a una boya distinta. En la zona protegida la espuma se corta en un semicírculo de boyas y se ve el lecho marino. En la otra, un catamarán diminuto vuelve cargado. La parte más luminosa del plano es el lugar donde el jugador puede actuar.

Tono de taller marítimo cuidado, con reparaciones visibles y piezas recuperadas. Formas grandes, caras planas y bordes biselados que recojan luz. Evitar el aspecto de vertedero gris, las texturas fotográficas y la saturación de indicadores flotantes. La bahía debe seguir siendo legible en una captura pequeña sin logotipo.

## Plano y cámara

~~~text
        CALA △          Mar abierto          □ CANAL
         vivero          islote / faro        vivero
              ╲                              ╱
                 puesto de carga ── pasarela
                   tolva    prensa    turbina
                          grúa
                    objetivo y acción
~~~

Proyección ortográfica, giro horizontal de 45° e inclinación de unos 35,3° desde el horizonte. Zoom entre 0,85 y 1,5 veces el encuadre base. Sin rotación libre. Conservar ambas boyas en el plano por defecto. El panel abierto reencuadra el punto elegido sin desplazarlo bajo los controles. Reservar el tercio superior para leer corrientes y el centro inferior para ver la maquinaria.

## Paleta funcional

| Uso | Color base | Segundo canal de lectura |
|---|---|---|
| Océano profundo | Azul petróleo #104459 | Superficie lisa y baja luminosidad |
| Plataforma | Marfil salino #F3EBD4 | Borde grueso y juntas oscuras |
| Estructura | Azul tinta #102A38 | Perfiles anchos, fondo de texto claro |
| Equipo interactivo | Amarillo grúa #FFC44D | Asa, flecha o contorno de selección |
| Área en reposo | Coral #FF8068 | Cerco discontinuo y símbolo de pausa |
| Hábitat restaurado | Verde agua #55DAC0 | Fondo visible, algas y cardumen |
| Residuos | Violeta gastado #8973A8 | Bloques irregulares en racimos |

Texto principal marfil sobre tinta, acción principal tinta sobre amarillo. Medir contraste final en paneles opacos, objetivo de 4,5 a 1 para texto normal y 3 a 1 en controles. No usar texto pequeño directamente sobre el mar. Tipografía de sistema con cifras tabulares. Tamaño base de 16 px y áreas de interacción de al menos 44 × 44 px. Las dos boyas difieren en forma y nombre incluso en escala de grises.

## Kit mínimo de modelos propios

| Grupo | Piezas y lectura a distancia | Presupuesto orientativo |
|---|---|---:|
| Base | Pontón modular, defensas, juntas y pasarela extensible | 12.000 triángulos |
| Taller | Grúa articulada, tolva abierta, prensa y cilindro exterior | 16.000 |
| Logística | Robot de dos flotadores con cesta basculante, estación de carga | 6.000 |
| Potencia e investigación | Sonda de plato orientable y rotor de eje vertical | 8.000 |
| Bahía | Dos boyas, viveros, arrecifes, islote y faro | 20.000 |
| Vida y deriva | Lotes agrupados, algas y cardúmenes por instancias | 12.000 en pantalla |
| Agua y señales | Plano, franjas de espuma, flechas y anillos | 6.000 |

Total orientativo de 80.000 triángulos visibles, dejando margen hasta el [presupuesto técnico](ARCHITECTURE.md). Medir el total renderizado, incluidas repeticiones. Usar Blender para formas propias, exportar glTF/GLB con pivotes en bisagras, escala común de un metro por unidad y origen de cada módulo en su anclaje. Materiales compartidos, colores de vértice y una luz cálida direccional con relleno frío. Sombras de contacto simuladas en baja. Sin reflexión en tiempo real.

## Movimiento y sonido

- Recogida de 5 s. Ida durante los dos primeros segundos, giro y carga durante uno, vuelta y basculado los dos restantes. El contador solo cambia al cierre confirmado. Si cambia la ruta a mitad del viaje, mostrar el nuevo destino con una línea y adaptar el trayecto restante sin saltos bruscos.
- El cambio de fase empieza con una señal de previsión diez segundos antes. Las flechas muestran cuál será la corriente fuerte. La prensa recorre más altura al activar C. La tolva tiene cuatro marcas de seis lotes.
- En reposo cesa la espuma interior y se abre una franja clara. Al restaurar Cala aparecen abanicos de algas, en Canal un pequeño banco de peces. El faro emite un haz lento y estable, sin destellos rápidos.
- En movimiento reducido usar flechas estáticas, reemplazo de estados y cámara inmediata. En calidad baja quitar partículas, reflejos y vaivén secundario, conservando el destino y el estado de cada máquina.
- Sonido opcional. Oleaje tenue, golpe suave de prensa, toque de boya al rotar y señal breve al completar un vivero. Variar la intensidad sin acumular un sonido por lote. No reproducir eventos históricos al volver. Audio solo tras interacción, con silencio global y niveles de ambiente y efectos. Música fuera del MVP.

## Revisión antes de producir recursos definitivos

Preparar tres encuadres con bloques simples, al inicio, tras la bifurcación y al terminar. Probar a 1280 × 720, a 1920 × 1080 y como miniatura de 320 px. Pedir a cinco personas que ordenen las capturas y señalen la zona en descanso. Si menos de cuatro lo consiguen, cambiar primero composición y siluetas. Verificar de nuevo sin color y sin audio.

Herramientas propuestas sin coste de licencia de compra: Blender, Krita, Inkscape y Audacity. Para cada recurso registrar nombre, autor, fuente, licencia, fecha, modificaciones y atribución exigida en un inventario dentro de assets cuando se produzca. Mantener editables separados de lo que se descarga en navegador. No se han creado modelos, sonidos ni imágenes en esta fase.
