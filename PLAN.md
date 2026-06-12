# Plan de Desarrollo: Plataforma Web Viaje Conexión

Este documento es la base principal y el contexto inicial de trabajo para todo el proyecto. Su objetivo es evitar desviaciones: cualquier cambio, análisis o implementación futura debe compararse contra este alcance mínimo obligatorio definido por el Word y contra el estado real del repositorio.

## Estado real validado hoy

- El backend existe en `viaje-backend/` y ya usa Node.js, Express, PostgreSQL, JWT, bcryptjs, cors, dotenv, jest y supertest.
- El backend ya incluye auth, catálogo, favoritos, carrito, checkout, mis reservas y rutas administrativas para listar y cambiar el estado de órdenes.
- El frontend ya tiene una base React + Vite funcional en `ViajeConexionFront/` y ya consume la API para login, registro, catálogo, carrito, checkout, reservas y admin.
- Existe un script SQL funcional en `viaje-backend/script.sql` con las 7 tablas base requeridas.
- El backend ya cubre auth, catálogo, favoritos, carrito, checkout, mis reservas y cancelación de orden del usuario.
- Faltan ajustes finos de integración y, más adelante, completar el flujo de favoritos/controles avanzados si se decide ampliarlo.

## Alcance mínimo obligatorio del Word

- Backend: Node.js + Express + PostgreSQL con API REST.
- Seguridad: JWT para login y bcrypt para contraseñas.
- Base de datos: tablas `usuarios`, `publicaciones`, `favoritos`, `carrito`, `items_carrito`, `ordenes`, `ordenes_detalle`.
- Frontend: React + Vite con Home, catálogo, detalle, carrito, checkout, mis reservas y panel administrativo.
- Módulos: registro, login, perfil, catálogo público, favoritos, carrito, checkout, órdenes, cancelar orden pendiente, admin con listado global y cambio de estado.
- Técnico: `.env`, `pg`, SQL parametrizado, middleware JWT, middleware admin, CORS, errores centralizados, logs, Jest + Supertest, cobertura objetivo 60%, despliegue local o staging en Render/Railway.

## Decisión guía

- El backend actual se conserva como base funcional.
- El frontend estático no se toma como arquitectura final; solo puede reutilizar contenido visual o texto si aporta valor.
- Docker es opcional y recomendable para reproducibilidad, pero no sustituye el cumplimiento funcional.

## Prioridades de trabajo

1. Cerrar brechas del backend administrativo y asegurar que cada requisito del Word tenga ruta o comportamiento equivalente.
2. Migrar o reconstruir el frontend a React + Vite con navegación y estado global.
3. Validar el esquema PostgreSQL y los datos semilla.
4. Elevar pruebas y cobertura para acercarse al 60% o superarlo.
5. Preparar despliegue local/staging con variables de entorno claras.

## Fase 1: Auditoría funcional y técnica

- Comparar requisito por requisito contra el código existente.
- Confirmar qué endpoints ya existen y cuáles faltan.
- Verificar que las consultas SQL sean parametrizadas y que el manejo de errores sea centralizado.
- Revisar si existe `.env.example` en backend y frontend; si no existe, queda pendiente.

## Fase 2: Backend API REST

- Mantener `POST /api/auth/register` y `POST /api/auth/login` como base del flujo de acceso.
- Mantener `GET /api/auth/me` como perfil autenticado; si el documento del proyecto usa otro nombre, alinear la documentación sin romper compatibilidad.
- Mantener los endpoints de publicaciones, favoritos, carrito y órdenes de usuario.
- Agregar o asegurar los endpoints administrativos obligatorios: `GET /api/admin/ordenes` y `PUT /api/admin/ordenes/:id/estado`.
- Verificar que el cambio de estado solo permita `pendiente`, `procesado`, `completado` y `cancelada`.
- Confirmar que cancelar orden solo funcione para órdenes propias en estado `pendiente`.
- Aplicar middleware de admin únicamente donde corresponda.

## Fase 3: Base de datos

- Confirmar que el script SQL crea las 7 tablas exigidas.
- Verificar relaciones, claves foráneas e índices mínimos para `usuario_id`, `categoria` y `email`.
- Confirmar que las órdenes soportan el ciclo completo de compra y administración.
- Mantener seeders de ejemplo para admin y usuario demo.

## Fase 4: Frontend React + Vite

- Construir la app en React 18 + Vite con rutas públicas y privadas.
- Definir arquitectura de estado con Context API para sesión, carrito y favoritos.
- Agregar Axios con interceptor para JWT.
- Implementar pantallas: Home, Catálogo, Detalle de destino, Carrito, Checkout, Mis Reservas y Admin.
- Alinear el estilo visual con la línea Dark Architectural pedida en el Word.
- Reutilizar, si conviene, imágenes, textos y referencias visuales del frontend estático actual.

## Fase 5: Pruebas y calidad

- Mantener Jest + Supertest para la API.
- Aumentar el set de pruebas para cubrir auth, catálogo, carrito, checkout, cancelación y admin.
- Medir cobertura y empujarla hacia 60% o más.
- Validar manualmente los dos flujos críticos: usuario final y admin.

## Fase 6: Despliegue y evidencia

- Preparar ejecución local consistente primero.
- Si se usa Docker, definir `backend`, `frontend` y `postgres` en una sola composición.
- Luego evaluar Render o Railway para staging gratuito.
- Recolectar evidencia: backend corriendo, frontend corriendo, tablas en PostgreSQL, tests ejecutados y repositorio GitHub.

## Brechas detectadas hoy

- El frontend todavía puede ampliarse con favoritos y refinamientos visuales/UX, pero el flujo principal ya está conectado.
- Falta verificar cobertura real de tests y si alcanza el 60% esperado.

## Criterio de aprobación

- El proyecto aprueba solo si demuestra el flujo completo: registro -> login -> catálogo -> carrito -> checkout -> orden -> mis reservas, y el flujo admin: login admin -> ver todas las órdenes -> cambiar estado.

## Referencia de archivos actuales

- `viaje-backend/package.json`
- `viaje-backend/index.js`
- `viaje-backend/consultas.js`
- `viaje-backend/middlewares.js`
- `viaje-backend/db.js`
- `viaje-backend/script.sql`
- `viaje-backend/tests/api.test.js`
- `ViajeConexionFront/`