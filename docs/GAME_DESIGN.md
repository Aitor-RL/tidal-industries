# Tidal Industries · Documento de diseño de juego

**Versión 0.1 · Propuesta para probar en papel.** Una persona, navegador de escritorio, cámara ortográfica isométrica, textos iniciales en español. Primera misión con final propio, estimada en 15–25 minutos de juego atento. La visión de campaña es posterior al MVP.

## 1. Fantasía, público y promesa

Diriges una pequeña estación de recuperación en Bahía Aguja. El mar arrastra residuos de rutas lejanas. Con los primeros lotes fabricas las placas de un pequeño catamarán autónomo. Cuando por fin podrías recogerlo todo, descubres que la fauna necesita una marea completa sin motores para volver a asentarse. Diseñar una fábrica capaz de parar en el sitio adecuado es el último encargo.

El público principal disfruta haciendo crecer máquinas, observando procesos y volviendo a una partida sin castigo. El público secundario busca resolver pequeños problemas logísticos sin aprender a programar rutas. Quien quiera optimizar podrá comparar tiempos y excedentes en privado. No se compite con otras personas.

**Promesa verificable.** Tras una sesión, el jugador debe poder señalar en pantalla qué cambió en el agua gracias a una decisión suya, explicar una ruta del robot y reconocer cuándo conviene intervenir o dejarlo trabajar.

| Pilar | Conducta buscada | Decisión de diseño |
|---|---|---|
| El océano marca el ritmo | Mirar la corriente antes de gastar | Dos bocanas alternan su mayor caudal con previsión visible |
| El trabajo se hace visible | Seguir un lote hasta la prensa | Animación de recogida, descarga, procesado y salida ligada a cada cierre |
| Automatizar permite ausentarse | Elegir cuánta atención dedicar | Seguir la marea o invertir primero en capacidad y dirigir el robot |
| Recuperarse cambia la industria | Preparar un parón y observar el regreso de vida | Una zona restaurada intercepta parte del flujo cuando el robot está lejos |

## 2. Bucle jugable

- **Cinco segundos.** Preparar un lance o mirar el siguiente viaje. El indicador de la tolva anticipa la descarga. La prensa transforma lotes y el contador confirma la cantidad real.
- **Una marea.** Leer las flechas y la previsión. Fijar destino, activar seguimiento o acumular reserva en la tolva. Evaluar la variación de placas producidas.
- **Varias mareas.** Invertir en potencia, ampliar la red y decidir cuándo dejar una bocana en reposo. Encender el faro al completar la restauración.
- **Entre sesiones.** Dejar una orden entendible, volver a un informe breve y elegir la próxima obra. El estado permanece incluso si se agotó el límite de tiempo ausente.

### Una decisión de ejemplo

Quedan veinte segundos para la corriente fuerte de Cala. Se tienen 96 placas y 8 lotes en la tolva, con prensa base. Reservar ahora desvía al robot durante los próximos 18 viajes. Con 8 lotes al inicio del reposo se producirían 26 placas en vez de las 36 habituales. La interfaz distingue la reserva actual de la prevista al comenzar. Esperar permite llenar la tolva o mejorar la prensa, pero la siguiente oportunidad de Cala llegará un ciclo después. La restauración devuelve un filtro pasivo permanente. El dilema es cuándo asumir esa caída.

## 3. Espacio y expansión

La cámara mira desde el sureste. La estación ocupa el centro inferior. **Cala** está arriba a la izquierda, marcada con una boya triangular, y **Canal** arriba a la derecha, con boya cuadrada. Una línea de espuma que cruza por detrás une la composición. El oeste arranca jugable y el este se ve tras una baliza apagada.

| Lugar | Interacción | Transformación persistente |
|---|---|---|
| Plataforma | Seleccionar prensa, potencia o proyectos | Aparecen brazo, cilindro, antena y turbina en anclajes fijos |
| Dársena | Primeros lances y compra del robot | El cabrestante se pliega y queda un puesto de carga |
| Pasarela | Vista previa desde la boya este, compra única | Se abre la segunda bocana y se activa el calendario de mareas |
| Cala y Canal | Fijar ruta y reservar arrecife por separado | Cada banco adquiere un vivero, filtración y fauna propia |
| Islote central | Consultar requisitos del faro | El haz marca la victoria y deja la bahía visitable |

La expansión añade una ruta con rendimiento diferente. El plano es fijo para poder comparar partidas. Las estructuras ocupan anclajes únicos, sin colisiones ni pérdida de materiales por colocación. Distancias y curvas son visuales. Los dos trayectos tardan lo mismo.

## 4. Primera sesión y aprendizaje

| Momento orientativo | Descubrimiento | Interacción y ayuda |
|---|---|---|
| 0–10 s | Qué hacer y dónde mirar | La garra se mueve sobre una mancha. «Lanza la red» y un indicador de cinco segundos. La primera descarga ilumina la prensa |
| 10–60 s | Por qué automatizar | La tarjeta del robot muestra placas reunidas de 12. Se permiten pulsación mantenida y lances separados |
| 1–3 min | Para qué sirve ampliar | Al automatizar, la boya muestra coste y vista previa del Canal. Una sombra anticipa la nueva pasarela |
| 3–6 min | Cómo influye la atención | Comparar las dos investigaciones y previsualizar potencia antes de gastar. Mostrar el primer cambio de marea en ambos destinos |
| 6–12 min | Qué se sacrifica | Seleccionar el vivero. Ver próxima ventana, desvío, estimación de producción y beneficio permanente. Confirmar con nombre de la zona |
| 12–25 min | Cómo terminar | Coordinar segunda reserva y red eléctrica. Consultar lista del faro. Activarlo y comparar el estado inicial con la bahía final |

Los hitos se activan por estado, incluso al volver de una ausencia. Los tiempos orientan la prueba. Solo hay una pista contextual activa. Se puede cerrar y volver a abrir. Si pasan 15 s sin primer lance, destacar también su atajo. No interrumpir una orden con una explicación.

## 5. Investigación y red eléctrica

La investigación instala prototipos al instante con las placas producidas. No hay un segundo contador de ciencia. Los requisitos y precios exactos viven en [ECONOMY](ECONOMY.md).

~~~text
Cabrestante + prensa → D Robot → E Pasarela
                                  ├─ S Sonda ─────┐
                                  └─ C Cilindro ──┴─ ambas → T Turbina
                                  S o C → A y B en el orden que elijas
                                  T + A y B restaurados → F Faro
~~~

Con una plaza de potencia libre, la sonda permite seguir el caudal alto mientras se está fuera. El cilindro permite procesar tres lotes si alguien mantiene la ruta bien orientada. Comprar la segunda mejora abre un selector exclusivo hasta instalar la turbina. La ficha de cada proyecto muestra coste, requisitos pendientes, efecto por viaje y una comparación de consumo. La mejora inactiva se ve instalada, con su indicador apagado.

## 6. Robot, corriente y recuperación

El robot tiene una sola orden persistente. El mapa resalta tanto la preferencia como el destino real. Durante el reposo, el panel explica el motivo del desvío y cuándo se retomará la ruta. Los cambios de orden se reflejan en el siguiente cierre productivo. No hay combustible, daños, naufragios ni navegación física.

La corriente alterna cada 18 viajes tras la expansión. La bocana fuerte trae tres lotes y la débil uno. Reservar el arrecife bloquea **la próxima fase fuerte completa de esa bocana** para que se fijen los primeros organismos. No se permiten reservas simultáneas. El tiempo cubierto por una ausencia también sirve. Las placas se gastan al confirmar. Un resumen previo debe hacer explícito que la obra es irreversible.

Un vivero pasa por disponible, reservado, en reposo y restaurado. En el reposo aparece un cerco flotante y se apagan los motores de esa zona. Después el agua interior se aclara y aparecen fauna y filtros. Los siguientes residuos llegan por fuera del cerco. La recuperación nunca retrocede. El filtro extra se reconoce por una cesta junto a la boya. [Reglas de cálculo y excepciones](ECONOMY.md).

## 7. Interfaz y controles

Pantalla inicial centrada en la bahía. «Nueva partida» o «Continuar», fecha de guardado y ajustes. Con partida previa, crear otra exige confirmación y ofrece exportar. No iniciar el reloj antes de entrar. La cámara encuadra la escena completa al inicio.

| Acción | Ratón | Teclado |
|---|---|---|
| Lanzar | Pulsar o mantener el botón de red | Espacio con foco en el control. Mantener prepara nuevos lances |
| Elegir lugar | Pulsar objeto o su fila de lista | Tabulador, flechas en lista e Intro |
| Enfocar y volver al plano | Rueda limitada y botón de encuadre | +, − y tecla 0 |
| Revisar obras o ruta | Pestañas de la estación | Tabulador e Intro |
| Confirmar o cerrar | Botones con nombre de la acción | Intro sobre la acción, Escape para salir sin gasto |

La franja superior enseña placas, tolva, potencia y estado de guardado. Un indicador junto a las boyas muestra caudal actual, siguiente y reloj. Abajo se ofrece un objetivo y una acción. El panel lateral expone detalles solo al seleccionar. En ancho reducido el panel ocupa la parte baja y conserva la previsión. Todas las compras también se hacen desde controles HTML. Ningún requisito exige acertar sobre un objeto en movimiento.

- **Fábrica.** Mostrar entrada por viaje, capacidad efectiva y producción de los últimos 60 s simulados, indicando muestra parcial al inicio. Si se rechazan lotes, explicar «La tolva se llena. El cilindro aumenta la salida».
- **Pronóstico.** Mostrar próximos dos cambios. Comparar a igualdad de órdenes la previsión con y sin reserva hasta el final del reposo. Rotular «Si mantienes esta ruta». No prometer resultados tras una compra futura.
- **Retorno.** El informe se presenta una sola vez por ausencia de al menos 60 s o si cambió un arrecife. Incluye tiempo acreditado y recortado, producción, cambios relevantes y siguiente acción. No requiere cobrar premios.
- **Accesibilidad.** Foco visible y restaurado al cerrar, texto y silueta además de color, reducción de movimiento, silenciamiento y controles de volumen. Evitar que el lector de pantalla anuncie cada lote. Informar por demanda y en hitos.
- **Ajustes.** Calidad baja o estándar, sonido, movimiento, ayudas, exportar, importar y reiniciar. Los paneles no pausan el trabajo. El tiempo con la pestaña oculta sigue las reglas de ausencia. «Progreso offline» significa acreditar tiempo al regresar. Abrir la web sin conexión queda fuera.

## 8. Resultado, recuperación y rejugabilidad

Se gana al encender el faro. La escena muestra ambas zonas vivas y permite comparar antes y después desde la misma cámara. Resumen con tiempo simulado hasta la primera victoria, placas procesadas y porcentaje de viajes automáticos en seguimiento. Si no hubo viajes, mostrar «sin datos». Se puede seguir observando, exportar o reiniciar voluntariamente. Conservar la marca de victoria al recargar. No hay derrota, rachas diarias ni reinicio forzado.

Sin saldo se muestra cuánto falta. Con un proyecto inactivo se indica su límite eléctrico. Una orden inválida nunca gasta. Si el navegador no consigue guardar, avisar sin ocultar la opción de exportar. El contenido en reposo sigue siendo consultable.

## 9. Visión de campaña después de validar

1. **Estuario.** La primera bahía exporta filtros a dos plataformas. Incorporar una fábrica de componentes y una barcaza con bodega finita. Elegir entre esperar carga completa o salir para aprovechar una marea. Probar primero una sola ruta.
2. **Archipiélago.** Varias estaciones comparten potencia y robots. Priorizar entregas por reserva mínima y plazo ambiental. Las aguas recuperadas sostienen pasos seguros. Una ruta debe poder explicar por qué ha cambiado.
3. **Alta mar.** Astillero, barcos especializados y contratos de restauración regional. Conservar la bahía anterior como puerto productivo. Probar trasladar un plano de máquina a la siguiente región como alternativa a reiniciar toda la economía.

No comprometer número de regiones ni duración comercial hasta medir la primera. Quedan fuera del diseño inicial construcción libre, combate, multijugador, mercados reales, generación procedural, prestigio, tablas en línea y simulación oceanográfica. El tono ambiental es ficción y no atribuye beneficios ecológicos reales al tiempo jugado.
