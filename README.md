# EarSight

## Run locally

Run both the web app and API with one command:

```powershell
npm run dev
```

Open the client URL printed by Vite. You can view the home page without an account; links to app features take you to sign-in. On a fresh local install, the first account created becomes the admin. If accounts already exist but no admin does, the earliest account is promoted to admin in development.

## Accounts and admin access

Use the email and password of the admin account to sign in. The **Users** page appears in the header for admins. Local development bootstraps the first account as admin; do not use that mode for a public deployment.

For production, set `NODE_ENV=production`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` before starting the API. The admin email/password are provisioned from those environment variables, and a production API without an admin account will not start. For example, in PowerShell:

```powershell
$env:NODE_ENV = "production"
$env:ADMIN_EMAIL = "admin@example.com"
$env:ADMIN_PASSWORD = "use-a-long-unique-password"
npm run server
```

SQLite is used for account storage: it is durable, needs no separate database service, and fits this single-instance app. Admins can view every account and whether it currently has an active session. Existing accounts in `server/data/users.json` are imported into `server/data/earsight.sqlite` on startup; the original JSON file is left untouched. Both files are excluded from source control.

Passwords are stored as salted scrypt hashes. Browser sessions use HttpOnly cookies and are held by the API process; an API restart ends active sessions. Sessions expire after seven days. If the app grows to multiple API instances, move the database to PostgreSQL and use a shared session store.

The client uses `http://localhost:3001` for the API by default. Set `VITE_API_URL` if the API runs elsewhere. In production, set `APP_ORIGINS` to the exact comma-separated client origins, serve over HTTPS, and use a unique admin password.
