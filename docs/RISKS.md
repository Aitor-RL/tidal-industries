# Riesgos y respuestas

Evaluación inicial cualitativa. P es probabilidad e I es impacto, ambos entre baja, media y alta. Los umbrales son alarmas internas. Revisar al cerrar cada hito y tras cualquier incidencia crítica.

| ID | Riesgo · P/I | Indicador temprano | Prevención y respuesta si ocurre | Responsable y revisión |
|---|---|---|---|---|
| R01 | Esperar domina la sesión · alta/alta | Dos personas citan la misma espera o se pierde por segundos la reserva de Canal | Mostrar dos fases y previsión. Probar preorden o reducir coste de B, una variable cada vez | Diseño, H0/H2/H5 |
| R02 | Una rama de investigación carece de valor · media/alta | Todos eligen la misma y no pueden justificar la otra | Contrastar sesiones activas y ausentes. Revisar capacidad, coste de potencia o explicación según causa | Economía, H2 |
| R03 | El progreso ausente elimina decisiones · alta/media | Al volver se compran todas las máquinas sin mirar el mapa | Conservar activaciones manuales y requisitos de zona. Evaluar encargos de restauración con condiciones distintas en expansión | Economía, H3/H5 |
| R04 | Guardado perdido o duplicado · media/alta | Dos escritores, saldo distinto al recargar o escritura sin confirmar | Exclusión por ranura, transacción y generaciones. Bloquear salida de versión, recuperar copia, repetir AC09–AC12 | Arquitectura, H3 |
| R05 | Simulación distinta en suspensión · media/alta | Falla un límite de fase o se aplica dos veces una ausencia | Un solo avance con reloj inyectado. Reproducir la traza mínima en los dos navegadores y corregir antes de balancear | QA, H1/H3 |
| R06 | Bajo rendimiento o calentamiento · alta/alta | Peor p95 en baja superior a 33,4 ms o actividad de render en pestaña oculta | Medir instancias, resolución, agua y pasadas. Recortar efectos, parar render oculto y repetir medición | 3D, H4 |
| R07 | La animación contradice el saldo · media/alta | El robot parece recoger en una zona cerrada o el contador cambia dos veces | Vincular viajes a eventos y razón de ruta. Priorizar señal de destino y simplificar movimiento al recibir órdenes tardías | IA y 3D, H2/H4 |
| R08 | Mapa ilegible o inaccesible · media/alta | No se distingue la zona protegida sin color o teclado no alcanza el faro | Probar siluetas y lista HTML desde el mapa esquemático. Rehacer contraste y enfoque antes de añadir detalle | Frontend y QA, H2/H4 |
| R09 | Exceso de alcance para una persona · alta/alta | Se añaden barcos, multijugador o servidor antes de validar la bahía | Mantener tabla de exclusiones. Trasladar ideas a H6, revisar estimación y proteger la partida completa | Dirección, cada hito |
| R10 | Producto difícil de distinguir · alta/alta | Se describe solo como recogida de plástico | Presentar primero el desvío y el regreso de vida. Repetir prueba de recuerdo. Si persiste, revisar la mecánica antes de promoción | Diseño, H0/H5 |
| R11 | Interés insuficiente para pagar · media/alta | Pocas solicitudes de otra región o coste de producción sin retorno plausible | Probar demo y escenarios de coste. Posponer tienda y conservar el caso de portfolio | Dirección, H5/H6 |
| R12 | Nombre o recursos sin derechos comprobados · media/alta | Coincidencia comercial relevante o activo sin procedencia | Mantener nombre provisional e inventario. Sustituir recurso dudoso o renombrar antes de difusión | Dirección y arte, H4/H6 |
| R13 | El empaquetado invalida partidas web · media/alta | El cliente nuevo no lee el origen del navegador | Ensayar exportación e importación con varias versiones. No anunciar transferencia hasta completar pruebas | Arquitectura, H6 |
| R14 | La restauración parece una fuente infinita de basura · media/media | Jugadores creen que el arrecife vuelve a contaminarse | Mostrar deriva exterior y agua interior limpia, revisar la cesta del filtro y el texto de retorno | Arte y diseño, H4/H5 |

Prioridad inmediata para H0: R01, R02 y R10. Son los riesgos que pueden invalidar la premisa antes de programar. Durante desarrollo cualquier indicio de R04 tiene prioridad sobre funciones nuevas.

Para registrar una incidencia anotar ID, versión, pasos, estado inicial, esperado, observado, gravedad, evidencia, responsable y prueba que impida repetirla. No adjuntar datos personales de participantes.
