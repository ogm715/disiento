Guía de despliegue sin dominio (paso a paso)

1) Backend (API) en Render (gratis)
   - Crea cuenta en https://render.com
   - New → Web Service → Conecta tu repo → Elige carpeta arte-store-backend
   - Build Command: npm install
   - Start Command: npm run start
   - Region: la más cercana a tus clientes
   - Env vars (add):
     - PORT=4000
     - ORIGIN=https://<tu-frontend>.vercel.app (ajústalo cuando tengas el URL final)
     - ADMIN_USER=<elige uno>
     - ADMIN_PASS=<elige una contraseña>
     - DATABASE_URL=<opcional Postgres; si no lo pones, la app usa SQLite local y no es persistente>
   - Deploy. Render te dará un dominio tipo https://cuarto-menguante-api.onrender.com

   Opcional Postgres en Render:
   - Add Resource → PostgreSQL → crea DB
   - Copia la cadena en DATABASE_URL
   - En “Shell” o “Deploy hooks” corre:
     - npm run prisma:generate
     - npm run db:push
     - npm run db:seed (si quieres datos ejemplo)

2) Frontend en Vercel (gratis)
   - Crea cuenta en https://vercel.com
   - New Project → Importa carpeta arte-store-react
   - Build Command: npm run build  (ya en vercel.json)
   - Output dir: dist  (ya en vercel.json)
   - Env vars:
     - VITE_API_BASE=https://<tu-api>.onrender.com
     - VITE_OWNER_PHONE=57xxxxxxxxxx
   - Deploy. Obtendrás https://<app>.vercel.app

   Alternativa Netlify:
   - Importa carpeta arte-store-react
   - netlify.toml ya define build y SPA redirect
   - Env vars: VITE_API_BASE, VITE_OWNER_PHONE

3) Probar en producción (sin dominio propio aún)
   - Abre tu frontend vercel.app
   - Home: revisa tiles, video e imágenes
   - Arte → Retratos personalizados: selección y WhatsApp
   - Menú hamburguesa: navegación, “Mi cuenta” y “Admin”
   - Admin: al entrar pide credenciales (Basic Auth). Crea/edita productos y verifica listados
   - Carrito: añade productos, finalizar compra (flujo WhatsApp)

4) Cuando tengas dominio
   - En Vercel: Settings → Domains → añade tu dominio (cuartomenguante.com)
   - En Render: Custom Domains → añade api.cuartomenguante.com
   - En tu registrador (Namecheap/Google Domains):
     - CNAME para www y raíz → vercel.app (Vercel guía el DNS)
     - CNAME api → onrender.com target (Render guía el DNS)
   - Actualiza env vars:
     - Backend ORIGIN=https://cuartomenguante.com
     - Frontend VITE_API_BASE=https://api.cuartomenguante.com

5) HTTPS automático con Caddy (cuando tengas dominio)
   - Archivos añadidos:
     - Caddyfile (raíz del repo)
     - docker-compose.caddy.yml
   - Pasos:
     1. Edita Caddyfile y reemplaza `cuarto-menguante.example.com`/`www.cuarto-menguante.example.com` por tu dominio real.
        Cambia `email you@example.com` por tu correo.
     2. Asegúrate de que los servicios `web` y `api` estén corriendo (docker compose up -d).
     3. Levanta Caddy: `docker compose -f docker-compose.yml -f docker-compose.caddy.yml up -d caddy`.
     4. Apunta el DNS del dominio a la IP del servidor. Caddy gestionará certificados TLS (Let’s Encrypt) automáticamente.
   - Con esta configuración, Caddy hace reverse proxy a:
     - `/api` y `/uploads` → servicio `api:4000`
     - resto de rutas → servicio `web:80` (SPA)


Qué está listo y qué no
   ✔ Frontend SPA lista para producción (build Vite)
   ✔ UI tienda + WhatsApp + secciones premium
   ✔ Admin protegido con Basic Auth (servidor)
   ✔ Cuenta de usuario (cliente) con localStorage
   ✖ Autenticación real de usuarios (backend)
   ✖ Persistencia robusta si usas SQLite en hosting efímero (usa Postgres)
   ✖ Subida de imagen a backend (desactivada a pedido)

Siguientes pasos recomendados
   - Migrar a Postgres para persistencia real (Railway/Render). Ejecutar db:push y opcional seed
   - Añadir login/registro de usuarios en backend (JWT) y cambiar AuthContext a tokens
   - Optimizar imágenes (WebP) y revisar Lighthouse

CI/CD con GitHub + Docker (recomendado)

1) Push a main/master = build automático
   - Ya está incluido: `.github/workflows/cicd.yml` construye y publica:
     - Backend → `ghcr.io/<owner>/<repo>-api:latest`
     - Frontend → `ghcr.io/<owner>/<repo>-web:latest`
   - Requiere solo el token por defecto de GitHub (ya configurado). Las imágenes se publican en GHCR bajo tu usuario.

2) Servidor de producción con auto‑deploy
   - Copia `.env.example` a `.env` y edita:
     - `OWNER`, `REPO` (tu usuario y repo de GitHub)
     - `ORIGIN`, `ADMIN_USER`, `ADMIN_PASS`, etc.
   - Levanta producción con auto‑actualizaciones vía Watchtower:
     - `docker compose -f docker-compose.prod.yml --env-file .env up -d`
   - Watchtower revisa cada minuto y, si hay nueva imagen `latest`, la baja y reinicia el contenedor sin intervención.

3) Opcional: imágenes privadas en GHCR
   - Haz login en el servidor: `docker login ghcr.io`
   - Monta el config en Watchtower (ya contemplado en compose, descomenta líneas `DOCKER_CONFIG` y el volumen).

4) Dominios y HTTPS (Caddy)
   - Edita `Caddyfile` con tu dominio real y correo.
   - El compose de producción ya incluye el servicio `caddy` con TLS automático.

Flujo de trabajo final
   - Haces cambios → `git push` a `main`
   - GitHub Actions construye y publica imágenes
   - Watchtower en tu servidor las detecta y actualiza `web`/`api` automáticamente
   - Todo sin tener que entrar al servidor ni reconstruir manualmente
