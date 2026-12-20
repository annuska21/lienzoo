# Lienzoo

*[Versión en español](README.md)*

Lienzoo is a free web tool that turns a PDF or a PowerPoint file into an accessible, responsive SCORM 1.2 course, ready to upload to any LMS (Moodle, Canvas, Blackboard, Cornerstone…). It runs in the browser: your file is processed on your own computer and is not uploaded to any server.

Published version: **1.3.7** · Website: <https://lienzoo.app>

## What is in this repository

The website files exactly as published on lienzoo.app (HTML, CSS and JavaScript, no build step), plus these documents:

| File | Contents |
|---|---|
| `LICENSE` | Full text of the GNU AGPL-3.0 license |
| `THIRD-PARTY-LICENSES.md` | Third-party components included and their licenses |
| `SECURITY.md` | How to report a security issue |
| `CONTRIBUTING.md` | How to contribute |
| `TRADEMARKS.md` | Use of the name and logo |

Main folders: `index.html` and `js/` (editor), `scorm-engine.js` (builds the SCORM package), `css/` and `styles.css`, `ayuda/` (help centre), `en/`, `pt/` and `fr/` (English, Portuguese and French versions), `accesibilidad/`, `aviso-legal/`, `privacidad/` and `cookies/` (lienzoo.app legal pages), `lib/` (third-party libraries and fonts), `api/` (two optional PHP services), `banco/` and `img/` (image bank catalogue and website images).

## What is not included

This repository does not include the image bank photos and illustrations, the illustrated characters, the backgrounds, the sample courses, the introduction video or the clips of the lienzoo.app features page and help centre. The tool works the same without them: the image bank is empty (you can upload your own images, or use the Pixabay search if you set it up), no sample courses are offered, the home page has no video button, and the features page and help show still screenshots instead of clips.

The legal pages (legal notice, privacy, cookies and accessibility) describe the lienzoo.app service. If you publish your own installation, replace them with your own.

It does not include usage analytics either: the Google Analytics ID is empty in `js/medicion.js`, so nothing from Google is loaded and no statistics notice is shown. To measure your own installation, put your own ID there.

## Running it locally

The editor uses JavaScript modules, so it must be served by a local web server (double-clicking `index.html` will not work). From the repository folder:

```sh
python3 -m http.server 8000
```

then open <http://localhost:8000/> (or <http://localhost:8000/en/> for the English interface). Nothing else is needed to convert PDF and PowerPoint files and export SCORM packages.

Two features use PHP on the server and are optional: the anonymous questions sent from the help assistant (`api/preguntas.php`) and the Pixabay image search (`api/imagenes.php`). Everything else works without them. To try them locally, run `php -S localhost:8000` instead of the Python server and check the settings at the top of each PHP file: they store their data in `../lienzoo-datos/`, outside the web folder, and the image search needs your own Pixabay API key in `../lienzoo-datos/pixabay-clave.txt`. Security headers are set in `.htaccess` (Apache).

## License

© 2026 Ana Fernández Galarza.

Lienzoo is free software: you can redistribute it and/or modify it under the terms of the GNU Affero General Public License (GNU AGPL), version 3, as published by the Free Software Foundation. It comes with no warranty. See the [`LICENSE`](LICENSE) file.

If you offer a modified version of Lienzoo to other people over a network (for example, on your own website), the AGPL requires you to make the source code of that version available to them as well.

The name "Lienzoo" and its logo are **not** licensed under this license: see [`TRADEMARKS.md`](TRADEMARKS.md).

Third-party components (pdf.js, JSZip, MiniSearch, Lucide icons and the fonts under the SIL OFL) keep their own licenses: see [`THIRD-PARTY-LICENSES.md`](THIRD-PARTY-LICENSES.md).

## Paid version

A paid version with additional features (for example, user accounts, cloud saving or AI features) is planned. It will have its own code, separate from this repository. This repository contains the free version.

## Contributing and security

- Before contributing, write to hola@curiosea.org; accepted contributions require signing a CLA (see [`CONTRIBUTING.md`](CONTRIBUTING.md)). Bugs and suggestions: open an issue.
- Security issues: please do not post them in an issue; write to hola@curiosea.org (see [`SECURITY.md`](SECURITY.md)).
