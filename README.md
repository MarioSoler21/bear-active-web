# BEAR Active Wear · sitio web

Sitio estático (HTML, CSS y JavaScript). No necesita servidor ni instalación: todo, incluidas las librerías y las fuentes, viene dentro de la carpeta.

## Subirlo a Render

1. Crea un repositorio en GitHub (por ejemplo `bear-active-web`) y sube **el contenido de esta carpeta** a la raíz del repositorio. `index.html` y `render.yaml` deben quedar en la raíz, no dentro de una subcarpeta.
2. En [dashboard.render.com](https://dashboard.render.com) elige **New → Blueprint**, conecta tu cuenta de GitHub y selecciona el repositorio. Render lee `render.yaml` y crea el sitio solo.
   - Otra opción: **New → Static Site**, selecciona el repositorio y llena así:
     - Build Command: `echo ok`
     - Publish Directory: `.`
3. Espera el primer deploy (menos de un minuto). Render te da una dirección como `https://bear-active-wear.onrender.com`.
4. Para usar `bearactivehn.com`: en el sitio de Render ve a **Settings → Custom Domains**, agrega el dominio y copia los registros DNS donde compraste el dominio.

Cada vez que subas cambios al repositorio, Render vuelve a publicar el sitio automáticamente.

## Probarlo en tu computadora

El 3D usa módulos de JavaScript, así que no funciona abriendo `index.html` con doble clic. Desde esta carpeta corre:

```
python -m http.server 8000
```

y abre `http://localhost:8000`.

## Cosas que puedes cambiar

| Qué | Dónde |
|---|---|
| Número de WhatsApp del negocio | `assets/js/app.js`, línea `const WHATSAPP = ""` (formato `504XXXXXXXX`, sin `+` ni espacios) |
| Productos, precios, colores y existencias | `assets/js/app.js`, listas `PRODUCTS` y `LIMITED` |
| Costo de envío | `assets/js/app.js`, `const SHIP = 100` |
| Fotos | `assets/img/` (formato 4:5 para productos) |
| Textos de secciones y políticas | `index.html` |
| Colores y tipografía | `assets/css/styles.css`, bloque `:root` |
| Escena 3D de la portada | `assets/js/hero3d.js` |

## Importante

- El carrito, el inventario y el Loyalty Club se guardan **en el navegador de cada visitante** (localStorage). Sirve como prototipo funcional, pero el inventario no se comparte entre clientes ni llega al negocio. Para ventas reales hace falta un backend o una plataforma de pagos.
- Los precios de las calcetas y las existencias por talla son de ejemplo.

## Librerías incluidas

- [three.js](https://threejs.org) r170 (licencia MIT): escena 3D
- [Lenis](https://lenis.darkroom.engineering) 1.1 (licencia MIT): scroll suave
- Fuentes Josefin Sans, Josefin Slab, Nunito, Oswald y Allura (SIL Open Font License), servidas desde `assets/fonts`
