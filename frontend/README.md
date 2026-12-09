# Frontend – Tienda en línea

HTML, CSS y JavaScript puro (sin framework ni paso de compilación).

## Ejecución

1. Levanta el backend (`cd backend && npm install && npm run seed && npm run dev`).
2. Verifica en `js/config.js` que `API_URL` apunte al backend (por defecto `http://localhost:3000`).
3. Sirve esta carpeta con cualquier servidor estático, por ejemplo:

   ```
   cd frontend
   npx serve .
   ```

   o con la extensión *Live Server* de VS Code sobre `index.html`.

> El backend debe permitir CORS desde el origen del frontend (`app.use(cors())`).

## Pantallas

| Archivo | Pantalla | Acceso |
|---|---|---|
| `index.html` | Catálogo con buscador y filtro por categoría | Público |
| `producto.html?id=` | Detalle del producto | Público |
| `carrito.html` | Carrito (localStorage) y realizar pedido | Cliente / visitante |
| `login.html`, `registro.html` | Autenticación con validación | Público |
| `pedidos.html` | Historial del cliente | Cliente |
| `admin.html` | CRUD de productos con foto y gestión de pedidos | Admin |

## Contrato con la API que consume

- `POST /auth/login` → `{ token, usuario? }` (si no viene `usuario`, el rol se lee del JWT).
- `GET /productos?buscar=&categoria=`, `GET /productos/:id`.
- `POST /productos` y `PUT /productos/:id` con `multipart/form-data`
  (`nombre, descripcion, precio, categoria, stock, imagen` = archivo).
- `POST /pedidos` con `{ items: [{ producto, cantidad }] }` (el backend recalcula precios y total).
- `PUT /pedidos/:id/estado` con `{ estado }`.
- Las imágenes se piden a `API_URL + "/" + imagen` (p. ej. `uploads/mouse.jpg`).
- El token se envía en `Authorization: Bearer <token>`.
