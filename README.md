# Tienda en línea — Proyecto Final

Programación Web — Full Stack · Docente: Luis Soto

Tienda en línea con panel de administración. Los clientes ven el catálogo con fotos, buscan y filtran por categoría, arman un carrito y hacen pedidos; el administrador gestiona los productos (con foto) y cambia el estado de los pedidos.

- **Backend:** Node.js, Express, MongoDB con Mongoose, JWT y multer, con arquitectura MVC.
- **Frontend:** HTML, CSS y JavaScript puro.

## Enlaces

- **Repositorio:** https://github.com/ArsonTD/tienda-en-linea-fullstack
- **Video de la presentación:** https://youtu.be/kw6srPj9-zA

## Integrantes

| Integrante | Matrícula | Área |
| --- | --- | --- |
| Anderson Tejeda Duarte | 2025-1933 | Backend: modelos, autenticación (JWT y roles), CRUD de productos con foto, pedidos y stock, seed y documentación |
| Lenny Nicole | 2025-1878 | Frontend: registro e inicio de sesión, catálogo y detalle, carrito, mis pedidos, panel de administración y estilos |

## Requisitos

- [Node.js](https://nodejs.org/) 18 o superior
- MongoDB: instalado en la computadora o una base gratuita en [MongoDB Atlas](https://www.mongodb.com/atlas)

## Instalación y ejecución

### 1. Backend

```bash
cd backend
npm install
```

Crear el archivo `.env` a partir de `.env.example` (en Windows: `copy .env.example .env`; en Mac/Linux: `cp .env.example .env`) y completar los valores:

| Variable | Para qué sirve | Ejemplo |
| --- | --- | --- |
| `MONGODB_URI` | Cadena de conexión a MongoDB | `mongodb://127.0.0.1:27017/tienda` (local) o `mongodb+srv://usuario:clave@cluster.mongodb.net/tienda` (Atlas) |
| `PORT` | Puerto de la API | `3000` |
| `JWT_SECRET` | Clave para firmar los tokens; cualquier texto largo y difícil de adivinar | `una-frase-larga-y-secreta-123` |

Llenar la base de datos con los datos de prueba y arrancar el servidor:

```bash
npm run seed
npm run dev
```

La API queda en `http://localhost:3000`. `npm run seed` borra los datos anteriores, así que se puede ejecutar las veces que haga falta.

### 2. Frontend

Con el backend corriendo, servir la carpeta `frontend/` con cualquier servidor estático, por ejemplo la extensión **Live Server** de VS Code sobre `frontend/index.html`, o:

```bash
cd frontend
npx serve -l 5500 .
```

y abrir `http://localhost:5500`. La dirección de la API se configura en `frontend/js/config.js` (`API_URL`).

## Credenciales de prueba

Las crea `npm run seed`:

| Rol | Email | Contraseña |
| --- | --- | --- |
| Administrador | `admin@tienda.com` | `admin123` |
| Cliente | `cliente@tienda.com` | `cliente123` |

El seed también crea 8 productos con foto en 3 categorías: `accesorios`, `audio` y `almacenamiento`.

## Endpoints

Todas las respuestas son JSON. Los errores siempre tienen la forma `{ "mensaje": "..." }`. Las rutas protegidas necesitan el header `Authorization: Bearer <token>`; el token dura 1 día.

| Método | Ruta | Acceso | Envía | Respuesta |
| --- | --- | --- | --- | --- |
| POST | `/auth/registro` | Público | `{ nombre, email, password }` | 201 `{ token, usuario }` |
| POST | `/auth/login` | Público | `{ email, password }` | 200 `{ token, usuario }` |
| GET | `/productos` | Público | query opcional `buscar`, `categoria` | 200 `[producto]` |
| GET | `/productos/:id` | Público | — | 200 `producto` |
| POST | `/productos` | Admin | `multipart/form-data`: `nombre, descripcion, precio, categoria, stock, imagen` (archivo) | 201 `producto` |
| PUT | `/productos/:id` | Admin | `multipart/form-data`; todos los campos opcionales, `imagen` reemplaza la foto | 200 `producto` |
| DELETE | `/productos/:id` | Admin | — | 200 `{ mensaje }` |
| POST | `/pedidos` | Cliente | `{ items: [{ producto, cantidad }] }` | 201 `pedido` |
| GET | `/pedidos/mis-pedidos` | Cliente | — | 200 `[pedido]` (más reciente primero) |
| GET | `/pedidos` | Admin | — | 200 `[pedido]` con `usuario: { nombre, email }` |
| PUT | `/pedidos/:id/estado` | Admin | `{ estado }`: `pendiente`, `enviado` o `entregado` | 200 `pedido` |

Ejemplo de búsqueda con filtro: `GET /productos?buscar=mouse&categoria=accesorios` (la búsqueda no distingue mayúsculas ni acentos).

Las fotos se sirven como archivos estáticos: un producto con `"imagen": "uploads/seed/mouse.jpg"` se ve en `http://localhost:3000/uploads/seed/mouse.jpg`.

### Códigos de estado

| Código | Cuándo |
| --- | --- |
| 200 | Lectura o actualización correcta |
| 201 | Recurso creado (registro, producto, pedido) |
| 400 | Datos inválidos o stock insuficiente |
| 401 | Sin token, token inválido o vencido, o credenciales incorrectas |
| 403 | Token válido pero el rol no tiene permiso |
| 404 | El producto, pedido o ruta no existe |
| 409 | El email ya está registrado |
| 500 | Error inesperado del servidor |

### Colección de Postman

`backend/postman/tienda-en-linea.postman_collection.json` tiene todos los endpoints listos para probar, incluidos los casos de error (401, 403, 409, 400 por stock). Importarla en Postman y ejecutar primero los dos requests de login: guardan los tokens automáticamente.

## Reglas de negocio

- **Contraseñas:** se guardan encriptadas con `bcryptjs` y nunca se devuelven (`select: false` en el modelo).
- **Registro:** siempre crea usuarios con rol `cliente`, aunque el body traiga otro rol.
- **Rutas protegidas:** middleware `verificarToken` (401) seguido de `permitirRoles('admin')` o `permitirRoles('cliente')` (403). La protección está en el backend, no solo en el frontend.
- **Pedidos:** el backend toma el nombre y el precio de cada producto de la base de datos (no confía en los precios del navegador), calcula el total, comprueba el stock de todos los productos antes de descontar y responde 400 con un mensaje claro si no alcanza. El stock se descuenta con una operación atómica (`stock >= cantidad`), así dos compras simultáneas no pueden dejarlo negativo.
- **Privacidad:** `GET /pedidos/mis-pedidos` filtra por el id del token; un cliente solo ve sus pedidos y solo el admin ve todos.
- **Fotos:** se aceptan JPG, PNG y WEBP de hasta 2 MB. Al eliminar un producto o reemplazar su foto se borra el archivo viejo de `uploads/`. Las fotos del seed están en `uploads/seed/` y nunca se borran, para que `npm run seed` siempre las encuentre. Son fotos de Wikimedia Commons con licencia libre; los autores y licencias están en [`backend/uploads/seed/CREDITOS.md`](backend/uploads/seed/CREDITOS.md).

## Estructura del proyecto

```
├── README.md
├── backend/
│   ├── app.js              Express: CORS, JSON, archivos estáticos, rutas y manejo de errores
│   ├── seed.js             Datos de prueba (productos con foto, admin y cliente)
│   ├── package.json        Scripts: start, dev, seed
│   ├── .env.example        MONGODB_URI, PORT, JWT_SECRET (sin valores)
│   ├── config/db.js        Conexión con MongoDB
│   ├── models/             Usuario, Producto, Pedido
│   ├── controllers/        authController, productoController, pedidoController
│   ├── routes/             authRoutes, productoRoutes, pedidoRoutes
│   ├── middlewares/        auth (JWT y roles), upload (multer), errores
│   ├── postman/            Colección de Postman
│   └── uploads/            Fotos de los productos (uploads/seed/ = fotos del seed)
└── frontend/
    ├── index.html          Catálogo
    ├── producto.html       Detalle
    ├── carrito.html        Carrito
    ├── login.html, registro.html
    ├── pedidos.html        Mis pedidos
    ├── admin.html          Panel de administración
    ├── css/
    └── js/
```
