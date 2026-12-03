# albertglosada.com · código propio

Estilos y scripts propios del portfolio [albertglosada.com](https://albertglosada.com), que está hecho con Notion + Super.
El contenido vive en Notion. Aquí solo está el código que cambia cómo se ve y se comporta la web.

## Carpetas

| Carpeta | Qué contiene |
|---|---|
| `css/` | Hojas de estilo propias, legibles y comentadas. Aquí se edita. |
| `dist/` | Las mismas hojas compactadas. Esto es lo que carga la web. |
| `vendor/` | Código de terceros copiado tal cual, una carpeta por proveedor y versión (p. ej. `vendor/material-symbols/0.49.0/`). No se edita. |

## Archivos

- `css/case-system.css` → `dist/case-system.min.css`: estilo común de todas las páginas de caso (`/work/...`).

## Cómo lo carga la web

Super enlaza los archivos de `dist/` desde la cabecera del sitio a través de jsDelivr, fijando una versión:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/albertglosada06/<repo>@v1.0.0/dist/case-system.min.css">
```

Cada cambio se publica como una versión nueva (`v1.0.1`, `v1.1.0`…) y se actualiza ese número en Super.
Así un cambio nunca llega a la web sin querer, y volver atrás es cambiar el número.

## Convenciones

- Un repositorio por proyecto o web, con nombre en minúsculas y guiones: `<proyecto>-site` (p. ej. `albertglosada-site`).
- Misma estructura de carpetas en todos: `css/`, `dist/`, `vendor/` (y `js/` si hace falta).
- Nombres de archivo en minúsculas y con guiones, que digan qué son (`case-system.css`, no `estilos2.css`).
