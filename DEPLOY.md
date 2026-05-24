# Deployment Guide

This document explains how to configure deployment for this Laravel + React app from GitHub.

## Render (recommended)

1. Create a new Web Service on Render and connect it to this repository.
2. Set the branch to `main` and the build command to:

   ```bash
   composer install --no-interaction --prefer-dist --optimize-autoloader
   npm ci
   npm run build
   php artisan migrate --force
   ```

3. In Render dashboard, create an API key:
   - Go to Account -> API Keys -> New Key -> give it a name and copy the key.
4. In the repository, add two Secrets (Settings → Secrets and variables → Actions):
   - `RENDER_SERVICE_ID` — the service ID for your Render service (e.g. `srv-xxxxx`).
   - `RENDER_API_KEY` — the API key you created.

5. Set Render environment variables for the app:
   - `APP_ENV=production`
   - `APP_DEBUG=false`
   - `APP_URL=https://your-domain.com`
   - `SESSION_DRIVER=database`
   - `CACHE_STORE=database`
   - `QUEUE_CONNECTION=database`
   - `FILESYSTEM_DISK=local`
   - `MAIL_MAILER=log`
   - `VITE_APP_NAME="App Toko Buah"`

6. Choose a database provider in Render and set database env vars:

   ### MySQL example
   - `DB_CONNECTION=mysql`
   - `DB_HOST=localhost`
   - `DB_PORT=3306`
   - `DB_DATABASE=your_database`
   - `DB_USERNAME=your_username`
   - `DB_PASSWORD=your_password`

   ### PostgreSQL example
   - `DB_CONNECTION=pgsql`
   - `DB_HOST=localhost`
   - `DB_PORT=5432`
   - `DB_DATABASE=your_database`
   - `DB_USERNAME=your_username`
   - `DB_PASSWORD=your_password`

7. Generate `APP_KEY` locally and save it to Render env:
   ```bash
   php artisan key:generate --show
   ```
   Copy the generated value and set it as `APP_KEY` in Render.

When these secrets and env vars are set, pushes to `main` will trigger the `deploy-render.yml` workflow which triggers a deploy via the Render API.

## VPS / SSH (rsync)

This workflow copies the built app to a server via SSH and runs the deployment commands.

1. On your server, create a deployment user and a directory for the app. Add the public key of the deploy key to `~/.ssh/authorized_keys` for that user.

2. In the GitHub repository settings, add the following secrets:
   - `SSH_PRIVATE_KEY` — the private key for the deploy user (PEM format).
   - `SSH_HOST` — server host or IP (e.g. `example.com`).
   - `SSH_USERNAME` — the deploy user (e.g. `deploy`).
   - `SSH_DESTINATION` — destination path on the server (e.g. `/var/www/toko-buah`).

3. The `deploy-vps.yml` workflow will build the project and copy files to the server. It will also run remote commands to install composer dependencies and migrate the database.

## Manual deploy via Render API (example)

```bash
curl -X POST \
  -H "Authorization: Bearer $RENDER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"gitBranch":"main"}' \
  "https://api.render.com/v1/services/$RENDER_SERVICE_ID/deploys"
```

## Notes
- Always keep `.env` values out of the repo; use Render/Server env settings.
- For production migrations, use `php artisan migrate --force` in non-interactive workflows.
- If you want a managed deploy target (with SSL & easy env management) choose Render or DigitalOcean App Platform.
