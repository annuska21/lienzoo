# Lienzoo

*[English version](README.en.md)*

Lienzoo es una herramienta web gratuita para convertir un PDF o un PowerPoint en un curso SCORM 1.2 accesible y responsivo, listo para subir a cualquier LMS (Moodle, Canvas, Blackboard, Cornerstone…). Se usa en el navegador: el archivo se procesa en tu ordenador y no se sube a ningún servidor.

Versión publicada: **1.3.5** · Web: <https://lienzoo.app>

## Qué hay en este repositorio

Los archivos de la web tal como se publican en lienzoo.app (HTML, CSS y JavaScript sin paso de compilación), más estos textos:

| Archivo | Contenido |
|---|---|
| `LICENSE` | Texto íntegro de la licencia GNU AGPL-3.0 |
| `THIRD-PARTY-LICENSES.md` | Componentes de terceros incluidos y sus licencias |
| `SECURITY.md` | Cómo informar de un fallo de seguridad |
| `CONTRIBUTING.md` | Cómo colaborar |
| `TRADEMARKS.md` | Uso del nombre y del logotipo |

Carpetas principales: `index.html` y `js/` (editor), `scorm-engine.js` (genera el paquete SCORM), `css/` y `styles.css`, `ayuda/` (centro de ayuda), `en/`, `pt/` y `fr/` (versiones en inglés, portugués y francés), `accesibilidad/`, `aviso-legal/`, `privacidad/` y `cookies/` (páginas legales de lienzoo.app), `lib/` (librerías y tipografías de terceros), `api/` (dos servicios PHP opcionales), `banco/` e `img/` (catálogo del banco de imágenes e imágenes de la web).

## Qué no se incluye

Este repositorio no incluye las fotos e ilustraciones del banco de imágenes, los personajes ilustrados, los fondos, los cursos de ejemplo, el vídeo de presentación ni los clips de la página de funcionalidades y de la ayuda de lienzoo.app. La herramienta funciona igual sin ellos: el banco aparece vacío (puedes subir tus propias imágenes o usar la búsqueda de Pixabay si la configuras), no se ofrecen cursos de ejemplo, la portada no tiene el botón del vídeo y las funcionalidades y la ayuda muestran capturas fijas en lugar de clips.

Las páginas legales (aviso legal, privacidad, cookies y accesibilidad) describen el servicio de lienzoo.app. Si publicas tu propia instalación, sustitúyelas por las tuyas.

Tampoco lleva medición de uso: el identificador de Google Analytics está vacío en `js/medicion.js`, así que no se carga nada de Google ni sale el aviso de estadísticas. Si quieres medir tu propia instalación, pon ahí tu identificador.

## Usarlo en tu ordenador

El editor usa módulos de JavaScript, así que hay que abrirlo con un servidor web local (no funciona con doble clic sobre `index.html`). Desde la carpeta del repositorio:

```sh
python3 -m http.server 8000
```

y abre <http://localhost:8000/> en el navegador. Para convertir PDF y PowerPoint y exportar el SCORM no hace falta nada más.

Dos funciones usan PHP en el servidor y son opcionales: las preguntas anónimas del asistente de la ayuda (`api/preguntas.php`) y la búsqueda de imágenes de Pixabay (`api/imagenes.php`). Sin ellas el resto funciona igual. Si quieres probarlas en local, usa `php -S localhost:8000` en lugar del servidor de Python y revisa los ajustes del principio de cada archivo PHP: guardan sus datos en `../lienzoo-datos/`, fuera de la carpeta de la web, y la búsqueda de imágenes necesita tu propia clave de la API de Pixabay en `../lienzoo-datos/pixabay-clave.txt`. Las cabeceras de seguridad están en `.htaccess` (Apache).

## Licencia

© 2026 Ana Fernández Galarza.

Lienzoo es software libre: puedes redistribuirlo y modificarlo según los términos de la Licencia Pública General Affero de GNU (GNU AGPL), versión 3, publicada por la Free Software Foundation. Se distribuye sin ninguna garantía. Consulta el archivo [`LICENSE`](LICENSE).

Si ofreces una versión modificada de Lienzoo a otras personas a través de una red (por ejemplo, en tu propia web), la AGPL te obliga a darles también el código fuente de esa versión.

El nombre «Lienzoo» y su logotipo **no** se ceden con esta licencia: ver [`TRADEMARKS.md`](TRADEMARKS.md).

Los componentes de terceros (pdf.js, JSZip, MiniSearch, iconos Lucide y las tipografías con licencia SIL OFL) conservan sus propias licencias: ver [`THIRD-PARTY-LICENSES.md`](THIRD-PARTY-LICENSES.md).

## Versión de pago

Está prevista una versión de pago con funciones adicionales (por ejemplo, cuentas de usuario, guardado en la nube o funciones con IA). Tendrá su propio código, separado de este repositorio. Este repositorio contiene la versión gratuita.

## Colaborar y seguridad

- Antes de contribuir, escribe a hola@curiosea.org; las contribuciones aceptadas requieren firmar un CLA (ver [`CONTRIBUTING.md`](CONTRIBUTING.md)). Fallos y sugerencias: abre una *issue*.
- Fallos de seguridad: no los publiques en una *issue*; escribe a hola@curiosea.org (ver [`SECURITY.md`](SECURITY.md)).
