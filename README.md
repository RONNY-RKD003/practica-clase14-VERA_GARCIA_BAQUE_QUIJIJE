# Catálogo de Productos — Práctica Clase 14

API REST y aplicación web para la gestión de un catálogo de productos con autenticación mediante JWT, control de roles, persistencia en SQLite, pruebas automatizadas y soporte para Docker.

## Tecnologías

- **Backend:** Node.js, Express 5, SQLite3, `compression`
- **Autenticación y seguridad:** `jsonwebtoken`, `bcryptjs`
- **Pruebas:** Jest, Supertest
- **Contenedores:** Docker, Docker Compose

## Estructura del proyecto

- `server.js` / `app.js`: Configuración de Express y arranque del servidor.
- `src/config.js`: Configuración del secreto JWT.
- `src/db.js`: Conexión a SQLite y creación de tablas (`productos` y `usuarios`).
- `src/middleware/auth.js`: Middleware de verificación de token Bearer y roles.
- `src/rutas/auth.js`: Endpoints de registro e inicio de sesión.
- `src/rutas/productos.js`: Endpoints CRUD de productos.
- `src/validaciones.js`: Funciones de validación.
- `public/`: Interfaz web estática (`index.html`, `css/`, `js/`).
- `tests/`: Pruebas automatizadas (`productos.test.js`, `validaciones.test.js`).
- `crear-admin.js`: Script CLI para asignar el rol `admin` a un usuario existente.
- `pruebas.http`: Peticiones HTTP de ejemplo para probar la API.

## Ejecución local

```bash
npm install
npm start
```

Para desarrollo con recarga automática:

```bash
npm run dev
```

El servidor quedará disponible en `http://localhost:3000`.

## Variables de entorno

| Variable | Descripción | Valor por defecto |
| --- | --- | --- |
| `PORT` | Puerto HTTP del servidor | `3000` |
| `JWT_SECRET` | Clave secreta para firmar tokens JWT | `secreto-solo-para-desarrollo` |
| `DB_RUTA` | Ruta del archivo SQLite (`:memory:` en `NODE_ENV=test`) | `./datos.db` |
| `ADMIN_CORREO` | Correo del administrador inicial (opcional) | — |
| `ADMIN_PASSWORD` | Contraseña del administrador inicial (opcional) | — |

También es posible promover un usuario registrado a administrador ejecutando:

```bash
node crear-admin.js correo@ejemplo.com
```

## Ejecución con Docker

```bash
docker compose up --build
```

La aplicación se expone en el puerto `3000` y persiste la base de datos en el volumen `datos-app` (`/app/datos/datos.db`).

## Pruebas

```bash
npm test
```

## Endpoints principales

### Autenticación (`/api/auth`)

- `POST /api/auth/registro` — Registrar un usuario (`nombre`, `correo`, `password` de al menos 8 caracteres).
- `POST /api/auth/login` — Iniciar sesión y obtener token JWT.

### Productos (`/api/productos`)

- `GET /api/productos` — Listar productos (soporta `pagina`, `limite` y `buscar`).
- `GET /api/productos/:id` — Obtener un producto por ID.
- `POST /api/productos` — Crear producto *(requiere rol `admin`)*.
- `PUT /api/productos/:id` — Actualizar producto *(requiere rol `admin`)*.
- `DELETE /api/productos/:id` — Eliminar producto *(requiere rol `admin`)*.
