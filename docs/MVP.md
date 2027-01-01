# MVP · Una bahía completa

Para Expedición 0.3 se aplican los [criterios EX09](EXPEDITION.md#revisión-ex09). Las tablas siguientes corresponden al diseño clásico.

**Pregunta de producto.** ¿Resulta divertido pasar de recoger a mano a dirigir una estación capaz de ceder una corriente para restaurar el mar? El producto mínimo es una misión local completa, repetible, con un final que se reconoce en la propia escena.

## Límite de entrega

| Incluido | Fuera de esta versión |
|---|---|
| Un mapa fijo, dos bocanas, una pasarela, dos arrecifes y un faro | Mundo abierto, construcción libre, biomas adicionales |
| Un robot, prensa, tolva, sonda, cilindro y turbina | Flotas, barcos de carga, cintas, varias fábricas o mercado |
| Dos recursos materiales, potencia, una bifurcación de investigación, ruta fija y seguimiento | Prestigio, árboles extensos, IA aprendida y progresión competitiva |
| Vista 3D ortográfica, controles HTML en español, ratón, teclado y sonido opcional | Aplicación móvil, mando, realidad virtual, doblaje o música |
| Guardado local, recuperación, exportación e importación y hasta 8 h ausente | Cuenta, servidor, nube, apertura web sin red garantizada |
| Compilación web para pruebas privadas | Cobros, anuncios, Steam, analítica remota y publicación pública |

## Criterios de aceptación

Todos los casos están pendientes. Para cada uno registrar revisión de Git, escenario, entradas, resultado real, entorno, evidencia y responsable. Los importes corresponden a [ECONOMY](ECONOMY.md). Probar con tiempo controlado y repetir los recorridos críticos en la interfaz.

| ID | Preparación y acción | Resultado exigido | Evidencia |
|---|---|---|---|
| AC01 | Partida vacía, preparar dos veces antes de 5 s, continuar seis intervalos en total | Primer cierre da 2 M una sola vez. Tras seis, 12 M y robot disponible. No hay producción inicial sin entrada | Vitest y captura |
| AC02 | Comprar D en 00:30, reenviar la compra y soltar controles 90 s | Un robot, una deducción, 36 M al final. No se repite el lance manual | Prueba de comandos y vista |
| AC03 | Comprar E y observar 36 cierres con ruta fija a Cala | Dos destinos. Cala ofrece 3 durante 18 cierres y 1 durante 18. Termina con 72 M y R = 0 desde cero, prensa base | Traza y cambio visible |
| AC04 | Comprar S y C en ambos órdenes. Cambiar módulo antes y después de T | Antes de T solo uno activo, nunca más de 3 P. Con T ambos activos por 4 P. Cada ficha explica el efecto | Tabla de combinaciones |
| AC05 | Ensayar seguimiento y ruta fija, reversión de marea, reserva y reanudación | Seguimiento apunta a fuerte, fija conserva destino salvo exclusión. Al terminar el reposo recupera la preferencia. Motivo y tiempo visibles | Cuatro trazas, dos sentidos |
| AC06 | Con la primera mejora, reservar, intentar repetir y dejar pasar 18 cierres de reposo | Un cobro de 96. La segunda orden se rechaza sin gasto. No hay entrada del robot desde el vivero. Al finalizar aporta 1 R solo si queda sin robot | Comparar previsión y resultado |
| AC07 | Ensayar la partida de referencia y la variante C primero | A los 17 min la referencia termina con 33 M y tolva vacía. La alternativa restaura B en 08:00 y termina en 14:30 con 0 M y 21 R. No se exige que toda partida dure lo mismo | Registro de acciones reproducible |
| AC08 | Intentar F antes de cumplir requisitos y después con saldo. Recargar y continuar | Primer intento rechazado, un único coste de 108, victoria persistente y resumen de primera finalización estable | Prueba de recorrido |
| AC09 | Partir con D sin E, saldos cero y ausencias de 0, 1, 8 y 12 h. Reanudar dos veces | 0, 1.440, 11.520 y 11.520 M respectivamente. Sin pago duplicado. En 12 h se explica el recorte de 4 h | Reloj falso e informe |
| AC10 | Dividir el mismo avance alrededor de 4.999 + 1 ms, una inversión y un reposo. Simular retroceso de reloj | Estado económico idéntico al avance continuo sin nuevas órdenes. Retroceso da cero extra y no resta recursos | Comparación de estados y persistencia |
| AC11 | Guardar, recargar, exportar, importar, probar versión futura, cuota agotada y generación corrupta | Importación válida conserva datos. Errores dejan copia recuperable o exportación en memoria. Nunca reinicio silencioso | Navegador real e inyección de fallos |
| AC12 | Abrir dos pestañas, cerrar la primera y reintentar en la segunda. Interrumpir un guardado | Como máximo un escritor. Se carga la última revisión confirmada. Una transacción incompleta no destruye la anterior | Prueba de integración |
| AC13 | Completar misión con teclado, sonido apagado y movimiento reducido en 1280 × 720 y revisar 1920 × 1080 | Foco visible, previsión y confirmación accesibles sin pasar el ratón, sin solapes que oculten controles. Contraste medido según guía | Lista de comprobación y capturas |
| AC14 | Ejecutar escenario final, arranque y reanudación según protocolo técnico | Se cumplen los objetivos de baja, transferencia, latencia, recuperación y estabilidad en los dos navegadores objetivo | Perfiles y ficha de equipo según [arquitectura](ARCHITECTURE.md) |
| AC15 | Reiniciar con confirmación, probar pérdida de WebGL y cambiar calidad | Reinicio limpio solo tras confirmar. La pérdida de render no altera recursos. Se puede exportar y recuperar la vista | Prueba manual |
| AC16 | Presentar tres estados de la bahía sin interfaz, en color y escala de grises | Al menos 4 de 5 ordenan las etapas e identifican el vivero en reposo en la imagen intermedia | Prueba de lectura visual |

## Prueba de diversión y comprensión · AC17

Reclutar cinco personas nuevas para la sesión jugable, idealmente tres que conozcan los incrementales y dos que no. Registrar por separado experiencia previa y tiempos. Una muestra pequeña sirve para localizar problemas recurrentes, sin extrapolar tasas a todo el mercado.

1. Dar la consigna «Devuelve la vida a la bahía». Evitar pistas de estrategia. Registrar el tiempo hasta el primer lance, D, E, primera investigación, reserva y final. Anotar ayudas y pausas externas.
2. En la primera elección preguntar qué esperan ganar con cada mejora. Antes del primer reposo pedir una predicción. Registrar si entienden por qué el robot se desvía y de dónde viene el beneficio futuro.
3. En una segunda prueba breve con una copia preparada, ocultar la pestaña durante dos minutos. Comparar predicción y resultado. Mantener esta prueba fuera de la medición de duración principal.
4. Al terminar preguntar «¿Qué cambiarías en la siguiente partida?», «¿Cuándo te aburriste?» y «¿Qué recuerdas de la bahía?». Ofrecer continuar o parar con libertad. Tomar notas anónimas, sin grabaciones ni analítica automática por defecto.

| Señal para aceptar la hipótesis | Umbral de la primera ronda |
|---|---|
| Aprende y automatiza | 4 de 5 compran D en ≤ 90 s sin ayuda |
| Entiende la decisión distintiva | 4 de 5 explican el coste del reposo y el beneficio del filtro sin recibir la respuesta |
| Llega al cierre | Al menos 4 terminan sin intervención en ≤ 30 min y la mediana de quienes terminan está entre 15 y 25 min |
| Quiere explorar alternativas | Al menos 3 de 5 describen una ruta distinta que probarían y por qué |
| El ritmo deja decidir | Menos de 2 de 5 señalan la misma espera como motivo para abandonar |

## Definición de terminado

AC01–AC17 con evidencia revisada, cero incidencias críticas o graves abiertas y documentación coherente con la versión evaluada. Crítica significa pérdida de partida, corrupción o bloqueo total. Grave significa objetivo imposible, duplicación de saldo, acción esencial inaccesible o incumplimiento sostenido del presupuesto mínimo. El resto se prioriza con impacto y condición de reproducción. Si falla AC17, revisar la mecánica o el ritmo y repetir con personas nuevas antes de invertir en la campaña. Una prueba técnica verde por sí sola no acredita diversión.
