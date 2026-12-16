# ah-medida — tienda online de comida (solo frontend)

HTML + CSS + JavaScript + Tailwind + GSAP (ScrollTrigger). Sin backend todavía: los datos de muestra
viven en el navegador (localStorage) a través de una **API simulada** con las mismas rutas REST que
tendrá Django REST Framework más adelante.

## Abrirla

Es una página estática. Ábrela desde cualquier hosting estático o servidor de archivos.
Los scripts no son módulos ES, así que también funciona al abrir `index.html` directamente en
Chrome o Edge. Algunos navegadores restringen localStorage en `file://`; si pasa, súbela a un hosting estático.

GSAP y Tailwind están incluidos en `vendor/` (no dependen de CDN). Solo las fuentes vienen de Google Fonts.

## Usuarios de prueba

| Rol     | Correo               | Contraseña  |
|---------|----------------------|-------------|
| Cliente | cliente@orbita.test  | cliente1234 |
| Admin   | admin@orbita.test    | admin1234   |

En el pie de página hay un botón para **restablecer los datos de muestra**.

## Rutas de la página (hash)

`#inicio` · `#tienda` · `#producto-<id>` · `#carrito` · `#checkout` · `#pedido-<código>` ·
`#login` · `#registro` · `#cuenta` (historial, requiere sesión) · `#admin` (solo rol admin)

## Estructura

```
index.html            Layout, header, footer, cortina de transición
css/styles.css        Componentes (capa components; Tailwind gana con sus utilidades)
js/data.js            Datos de muestra (categorías, 15 productos, usuarios, pedidos)
js/api.js             API simulada: rutas REST, validaciones, stock, sesiones
js/ui.js              Utilidades, carrito persistente, sesión, tarjetas, validación
js/app.js             Router por hash + transiciones GSAP entre páginas
js/pages/home.js      Landing: hero, sección fija con plato girando 360°, galería horizontal
js/pages/shop.js      Catálogo con filtros y página de producto
js/pages/cart.js      Carrito, checkout y confirmación
js/pages/account.js   Login, registro e historial
js/pages/admin.js     Panel: CRUD de productos, stock y estados de pedidos
vendor/               gsap 3.12.5, ScrollTrigger, Tailwind 4 (navegador)
assets/img/           Fotos recortadas de las imágenes de ejemplo
```

## Contrato de la API (para el backend en Django)

Toda la app llama solo a `API.get/post/put/patch/del(path, body)`. Para conectar Django, reemplaza
`request()` en `js/api.js` por un `fetch(BASE_URL + path, …)` con el token en `Authorization`.

| Método | Ruta | Acceso | Notas |
|---|---|---|---|
| GET | `/api/categories/` | público | |
| GET | `/api/products/?category&offer=1&featured=1&min&max&search&ordering` | público | ordering: `price-asc`, `price-desc`, `name`, `stock` |
| GET | `/api/products/:id/` | público | |
| POST | `/api/products/` | admin | 400 con `fields` si falla la validación |
| PUT | `/api/products/:id/` | admin | |
| PATCH | `/api/products/:id/stock/` | admin | `{ stock }` |
| DELETE | `/api/products/:id/` | admin | |
| POST | `/api/auth/register/` | público | → `{ token, user }` |
| POST | `/api/auth/login/` | público | → `{ token, user }` |
| POST | `/api/auth/logout/` | sesión | |
| GET | `/api/auth/me/` | sesión | |
| POST | `/api/orders/` | público | `{ items:[{productId, qty, options, note}], shipping }`. Recalcula precios, valida stock (409 si no alcanza) y lo descuenta de forma atómica |
| GET | `/api/orders/mine/` | sesión | historial del cliente |
| GET | `/api/orders/` | admin | |
| GET | `/api/orders/:code/` | público | confirmación |
| PATCH | `/api/orders/:code/status/` | admin | `pendiente` · `enviado` · `entregado` |

Producto: `{ id, name, category, description, price, offerPrice|null, stock, featured, images[], sizes[{id,label,delta}], combos[{id,label,delta,desc}], adicionales[{id,label,price}], extras[{id,label,price}] }`

## Accesibilidad y movimiento

Con `prefers-reduced-motion: reduce`, la landing no fija secciones ni anima nada: la sección del plato
se muestra como lista estática y la galería pasa a ser un carrusel nativo con botones.
