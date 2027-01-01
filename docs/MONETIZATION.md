# Producto, portfolio y monetización

## Lanzamiento en navegador y apoyo voluntario

El propietario quiere publicar Expedición como juego web gratuito, accesible desde el navegador del ordenador o el móvil. Para el lanzamiento se plantea un botón «Apoyar el desarrollo» junto a los créditos. La aportación sería puntual, voluntaria y sin recompensas, ventajas ni desbloqueos. El texto explica que el dinero apoya al creador de Tidal Industries. La campaña de pago y la edición descargable pasan a ser ideas para más adelante.

La opción inicial es un enlace a Ko-fi con un PayPal del titular conectado. Ko-fi Free permite recibir propinas puntuales sin comisión de plataforma y el procesador aplica sus propias tarifas. El juego solo enlaza a la página de apoyo. No necesita servidor de pagos ni credenciales. [Comisiones de Ko-fi](https://help.ko-fi.com/hc/en-us/articles/360002506494-Does-Ko-fi-take-a-fee).

Vercel Hobby está limitado al uso personal o no comercial. Confirmar con Vercel si admite el enlace de apoyo para este juego concreto antes de elegir ese plan. Si el titular tributa en España, consultar con su gestoría la calificación fiscal de las aportaciones y cómo registrarlas. El nombre del botón por sí solo no determina su tratamiento. Conservar los movimientos y comisiones de PayPal. [Condiciones de Vercel](https://vercel.com/legal/terms) y [Agencia Tributaria sobre donaciones](https://sede.agenciatributaria.gob.es/Sede/todas-gestiones/impuestos-tasas/impuesto-sobre-sucesiones-donaciones/modelo-651-impue_____aciones-autoliquidacion-adquisicion-intervivos_/cuadro-delimitacion-competencias.html).

## Opciones de pago para una fase posterior

Mantener la bahía actual como demo jugable en navegador, también desde el móvil. El primer producto de pago sería una campaña completa con nuevas regiones, maquinaria logística y contratos propios. Probar un precio de referencia de 9,99 EUR en cuanto pueda mostrarse el contenido real de una segunda región. El precio y la campaña son hipótesis pendientes de aprobación.

Como primer canal comercial, evaluar una edición descargable en itch.io con **Collected by itch.io**. La plataforma figura como vendedor frente al jugador, gestiona el IVA de esa venta y permite solicitar la liquidación a PayPal en USD. Revisar la entrevista fiscal, posibles retenciones, comisiones y conversión de divisa al estimar el neto. La modalidad HTML5 incrustada admite aportaciones voluntarias. Para vender el juego en itch.io, su documentación remite a la modalidad descargable. [Cobros de itch.io](https://itch.io/docs/creators/payments) y [publicación HTML5](https://itch.io/docs/creators/html5).

Si la edición de pago debe jugarse en navegador, incluso desde el móvil, comparar una plataforma que actúe como vendedor con PayPal Business directo. En el segundo caso, el cobro comercial entra en la cuenta del titular y el estudio asume la venta al consumidor. La entrega requiere verificar el pago capturado y asociar el acceso al comprador en servidor. IndexedDB sigue sirviendo para el progreso local. [PayPal Checkout](https://developer.paypal.com/studio/checkout/standard/integrate).

Con residencia fiscal en España, confirmar antes de vender el alta o modificación censal con la administración competente y el alta en RETA si la actividad es habitual. Consultar con una gestoría cómo registrar las liquidaciones y el tratamiento del IVA en función del canal y los países de venta. Para la venta directa, preparar identidad y contacto del vendedor, precio total, compatibilidad, confirmación y condiciones de desistimiento. Si se entrega contenido digital inmediatamente y se aplica la excepción legal, registrar el consentimiento expreso, el reconocimiento de la pérdida de ese derecho y la confirmación correspondiente. [Agencia Tributaria](https://sede.agenciatributaria.gob.es/Sede/censos/plazo-presentacion-modelo-306-037.html), [Importass](https://portal.seg-social.gob.es/wps/portal/importass/importass/Categorias/Colectivos/Trabajo%2BAutonomo/Guia) y [BOE, arts. 97, 98 y 103](https://www.boe.es/buscar/act.php?id=BOE-A-2007-20555).

Para una edición futura en Steam, prever que Valve liquide al desarrollador por transferencia bancaria. [Steamworks](https://partner.steamgames.com/doc/finance/payments_salesreporting/faq).

## Hipótesis comercial

Usar la primera bahía como misión web gratuita y autocontenida. Si genera interés, evaluar una edición de escritorio de pago único con una campaña de rutas, barcos y regiones nuevas. La demo conserva su final y permite exportar la partida. La edición ampliada debería importar esa partida mediante un formato validado. No prometer compatibilidad hasta probarla.

La propuesta para presentar al público sería «Construye una fábrica flotante que sepa cuándo dejar descansar el mar». El tráiler debe mostrar cuándo conviene parar el robot, cómo responde la prensa y qué queda después. Una promesa genérica de limpiar plástico se solapa con [otras propuestas](RESEARCH.md).

Sin anuncios, ventajas de pago, límite offline de pago, esperas artificiales para vender aceleradores, recompensas diarias ni monetización en el MVP. Si la campaña se agota pronto, revisar su contenido y precio. No añadir una tienda para compensarlo.

## Validación escalonada

1. **Antes de gastar.** Superar [AC17](MVP.md). Si la decisión distintiva no se entiende, mantener el proyecto como prototipo de portfolio y corregir el diseño.
2. **Demostración privada.** Con autorización, enseñar una captura breve y una demo a 20 personas del público objetivo ajenas a las pruebas anteriores. Contar cuántas la inician, llegan al faro y solicitan probar una segunda bahía. Registrar denominadores y motivos de abandono. Como umbral interno para investigar más, buscar al menos 10 finales y 6 solicitudes espontáneas entre esas 20. Si falla, revisar primero cómo se presentó o dónde se interrumpe el juego.
3. **Prueba de valor.** Enseñar el contenido real de una región adicional y preguntar qué debería incluir una edición completa. Contrastar dos supuestos de precio, por ejemplo 6,99 y 9,99 EUR, en grupos comparables. Son hipótesis para entrevistas, no precios fijados. No inferir conversión de comentarios positivos.
4. **Inversión.** Estimar coste restante, capacidad de soporte y compras necesarias para cubrirlo. Solo entonces decidir si conviene abrir una ficha y pagar una cuota. Separar visitantes, listas de deseados, compras y devoluciones. Registrar periodo y procedencia de cada grupo.

### Ejemplo de decisión presupuestaria

Separar gasto en efectivo de horas propias. Con un supuesto de 600 EUR de desembolso, 200 horas valoradas internamente a 15 EUR y un ingreso neto hipotético de 5 EUR por copia, el coste completo sería 3.600 EUR. Cubrir caja exigiría 120 copias y cubrir también el tiempo, 720. A 3 EUR netos serían 200 y 1.200 respectivamente. Redondear al entero superior al dividir el coste por el neto de cada escenario. Estas cifras no describen comisiones reales, ingresos previstos ni precios del mercado. Sustituirlas por costes e ingresos netos contrastados antes de comprometer dinero.

## Ruta posible hacia Steam

| Decisión futura | Comprobación antes de actuar |
|---|---|
| Nombre y derechos | Verificar disponibilidad de Tidal Industries en tiendas y mercados previstos, titularidad de recursos, licencias y requisitos vigentes de declaración de contenido. El nombre sigue siendo provisional |
| Cliente | Comparar un envoltorio de escritorio con otra distribución web. Medir tamaño, uso de GPU, arranque sin red, guardado en disco y actualización. Ensayar migración y desinstalación con copias |
| Alta y calendario | Steam indica una cuota de 100 USD o equivalente por producto y recuperación condicionada a alcanzar 1.000 USD de ingresos brutos ajustados. Prever alta, revisión y plazos mínimos aplicables. Comprobarlos de nuevo antes de fijar fecha. [Cuota de Steam Direct](https://partner.steamgames.com/doc/gettingstarted/appfee) y [proceso de alta](https://partner.steamgames.com/steamdirect/) |
| Página | Preparar cápsula propia, vídeo de jugabilidad real, idiomas comprobados y requisitos medidos. Steam Direct señala un mínimo de dos semanas de página pública de próximo lanzamiento para los primeros títulos. [Steam Direct](https://partner.steamgames.com/steamdirect/) |
| Demo y seguimiento | Distinguir las funciones de la demo de las del producto base. Medir interés sin asignar a cada deseo una venta futura. [Documentación de demos](https://partner.steamgames.com/doc/store/application/demos) y [listas de deseados](https://partner.steamgames.com/doc/marketing/wishlist) |
| Soporte | Preparar canal de incidencias, política de versiones de guardado y pruebas de actualización. Revisar privacidad y obligaciones aplicables antes de introducir servicios o recogida de datos |

## Valor profesional independiente de las ventas

Una futura página de portfolio debería permitir jugar la misión y entender el trabajo técnico en menos de dos minutos. Preparar una grabación propia de 30–45 s con la transformación del muelle, tres capturas desde el mismo encuadre y una explicación breve de la decisión de reposo. Acompañarla de un diagrama del Worker, la comparación de avance continuo y ausente, y tiempos medidos antes y después de una optimización real. Indicar equipo, resolución y versión.

Explicar la contribución personal, herramientas, uso de asistentes y procedencia del arte. Evitar cifras de usuarios sin evidencia. Se puede mostrar el resultado manteniendo privado el repositorio. La publicación del juego, el envío del proyecto a GitHub y cualquier gasto quedan como acciones separadas de esta planificación.
