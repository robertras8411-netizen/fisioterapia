# MoveWell Fisioterapia

Web de una página, sin instalación: abre `index.html` con doble clic. Necesita internet para las fotos (Unsplash) y la letra (Google Fonts).

## Qué editar

| Quiero cambiar… | Dónde |
|---|---|
| Textos, teléfono, dirección, horario | `index.html` |
| Colores | `css/styles.css`, bloque `:root` |
| Textos de la ventana de servicios | `js/main.js`, `SERVICES` |
| Correo que recibe las solicitudes | `js/main.js`, `EMAIL` (y el pie en `index.html`) |
| Fotos | `index.html`: cambia la dirección de cada `<img>` por la de tu foto |

## Por validar antes de publicar

- **Datos tomados del diseño, sin comprobar:** 4,9 y 450 reseñas, 15+ años, 10K+ pacientes, 20+ terapeutas, 98 % de satisfacción, los tres testimonios, el 20 % de descuento, dirección, teléfono, correo y horario. Publica solo los reales.
- **Textos de los servicios** (ventana «Saber más»): los redacté yo; que los revise un fisioterapeuta.
- **Fotos:** son de archivo (Unsplash, licencia gratuita), no de tu clínica. Lo ideal es sustituirlas por propias.
- **Logo:** lo redibujé a partir de la imagen. Sustitúyelo por el archivo original si lo tienes.
- **Redes sociales:** apuntan a la portada de cada red; faltan tus perfiles.
- **Política de privacidad y Términos:** faltan. Son necesarios porque el formulario pide datos personales.

## Formularios

La reserva y el boletín abren el programa de correo del visitante con el mensaje escrito. Para recibirlos directamente hace falta conectar un servicio (Formspree, Calendly o similar).

## Movimiento

- **Firma:** la banda elástica bajo el titular. Se estira con el puntero y vuelve con física de muelle.
- Entradas: `cubic-bezier(.23,1,.32,1)`, 600–700 ms. Menús 190 ms; ventanas 260 ms al abrir y 200 ms al cerrar; botones, escala 0,97 al pulsar.
- Las tarjetas de opiniones se mueven con `cubic-bezier(.645,.045,.355,1)`, 380 ms.
- Solo se animan posición, escala y opacidad, salvo el trazo de la banda, su despliegue inicial y los colores al pasar el ratón.
- Con «Reducir movimiento» activado en el sistema, nada se anima. Sin JavaScript se ve todo el contenido.
