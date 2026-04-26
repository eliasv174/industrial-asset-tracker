# Industrial Asset Tracker
Eddy Elias Villatoro Gómez 
#7691-23-4765
--------------------------------
# INFORME TECNICO: 
# https://docs.google.com/document/d/1OID_xx7kb-9756u0FqzXQj8mvFc-f5f1/edit?usp=sharing&ouid=113057488008425934906&rtpof=true&sd=true
# VIDEO DEMOSTRACIÓN:
# https://youtu.be/stUmnLYz848?si=PbjfqbKwQSx4utwa

Este repositorio contiene el código fuente completo del sistema **Industrial Asset Tracker**, diseñado para la gestión en tiempo real, registro de checklists y seguimiento geolocalizado de activos industriales.

## Estructura del Proyecto

El proyecto está estructurado como una arquitectura de microservicios orientada a contenedores usando Docker, separando claramente las responsabilidades del sistema.

### 1. Código Fuente del Servidor de Aplicaciones (`/api`)
El directorio `/api` contiene el backend de la aplicación, implementado en Node.js (usando `server.js`). Este servicio expone los endpoints necesarios para la gestión de activos, el flujo de autenticación, y se encarga de la comunicación directa con la base de datos PostgreSQL/PostGIS. La API centraliza la lógica de negocio y responde a las peticiones del frontend.

### 2. Archivo `docker-compose.yml`
El archivo `docker-compose.yml` ubicado en la raíz es el orquestador del entorno. Une todas las piezas para que se ejecuten sincronizadamente. Define y configura 4 servicios principales:
- **db**: Contenedor basado en la imagen `postgis/postgis:15-3.3-alpine`. Aloja la base de datos relacional y añade funcionalidad espacial (PostGIS) esencial para la geolocalización de activos. Expone un volumen persistente para no perder los datos al apagar el contenedor.
- **api**: Contenedor para el backend construído desde `./api`. Recibe las variables necesarias de base de datos y depende explícitamente del contenedor de `db`.
- **frontend**: Contenedor para la Single Page Application (SPA), construído desde `./frontend`.
- **proxy**: Servidor Nginx que actúa como proxy inverso. Recibe las peticiones externas al puerto `80` y las enruta internamente hacia el `frontend` o hacia la `api` dependiendo de las reglas (resolviendo también problemas de CORS).

### 3. Dockerfiles Personalizados
Para los servicios creados a medida, se proveen sus archivos `Dockerfile`:
- **`api/Dockerfile`**: Configura un entorno con Node.js, instala dependencias usando el `package.json` y expone el servicio backend.
- **`frontend/Dockerfile`**: Usualmente empaqueta el contenido estático de la aplicación frontend para su correcto despliegue o provee su propio entorno Node para desarrollo/servido.

### 4. Archivos de Configuración (`.env.example` y `proxy/default.conf`)
- **Variables de Entorno (`.env.example`)**: En la raíz se incluye el archivo de plantilla `.env.example`. Este lista todas las variables críticas requeridas para el entorno (como `DB_NAME`, `DB_USER` y `DB_PASSWORD`). **Importante**: Nunca debes subir el archivo `.env` al repositorio por seguridad. Usa la plantilla `.env.example` como guía.
- **Proxy Nginx (`proxy/default.conf`)**: Este archivo le dicta al contenedor `proxy` cómo distribuir el tráfico en la red interna (`industrial_net`) para interconectar el cliente y la API.

### 5. Script de Inicialización de Base de Datos / Seeding (`/db-init`)
El directorio `/db-init` incluye el script `seed.sql`. Durante el primer arranque de la base de datos vacía, Docker mapea este script en la ruta `/docker-entrypoint-initdb.d/seed.sql` del contenedor de base de datos.
Al estar en esta ruta, PostgreSQL lo ejecutará automáticamente al inicializarse, encargándose de:
- Crear la estructura de tablas y relaciones.
- Habilitar extensiones necesarias (como PostGIS).
- Poblar ("seed") la base de datos con información por defecto requerida para usar el sistema inmediatamente (usuarios base, tipos de activos, etc.).

---

## Cómo Ejecutar el Proyecto 🚀

1. **Clonar este repositorio**.
2. **Configurar el Entorno:** 
   Copia el archivo `.env.example` proporcionado a un nuevo archivo llamado `.env` e ingresa tu información secreta y contraseñas.
   ```bash
   cp .env.example .env
   ```
3. **Iniciar los Servicios:**
   Desde la raíz del proyecto, ejecuta Docker Compose indicando que construya las imágenes e inicie en segundo plano (`-d`):
   ```bash
   docker-compose up -d --build
   ```
4. **Acceder:** Una vez levantados los 4 contenedores, ingresa a `http://localhost` en el navegador para comenzar a utilizar Industrial Asset Tracker.
