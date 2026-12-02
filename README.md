# MFStyle Boutique

The client registration, login, catalog, rental requests, appointments, and COD orders run in the Django app. Local development uses SQLite at `db.sqlite3`; production deployments need a persistent PostgreSQL database.

## Deploy to Vercel

Deploy the **project root** (the folder containing `manage.py`), not `src/`, `dist/`, or `python-implementation/`. `vercel.json` selects Django so Vercel serves the Django pages and client registration instead of building the separate Vite prototype. Django's `STATIC_ROOT` lets Vercel collect and serve the current CSS and images.

Before deploying:

1. Connect this repository to Vercel with the project root as its Root Directory.
2. Add a PostgreSQL database integration/provider and make its `DATABASE_URL` available to the Production and Preview environments. Vercel's function filesystem is temporary, so the local `db.sqlite3` cannot store client accounts or orders in production.
3. Add `DJANGO_SECRET_KEY` as a Vercel environment variable. Generate a fresh value locally with `py -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"`; do not commit it.
4. For a custom domain, set `ALLOWED_HOSTS` to its comma-separated hostnames and `CSRF_TRUSTED_ORIGINS` to the matching full `https://` origins. Vercel deployment URLs are added automatically.
5. Redeploy after setting the environment variables. Once the project is linked locally and the database variables are configured, apply migrations with:

   ```powershell
   vercel env run -- .venv\Scripts\python.exe manage.py migrate
   ```

The client account form is available at `/register/`. Vercel's filesystem is also temporary for uploaded media; use persistent object storage before relying on admin-uploaded product images in production.

## Start the Django app on Windows

Install Python 3.12 or later if it is not installed. Open PowerShell in this project folder, then run:

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 127.0.0.1:8000
```

Keep the terminal open while using the site. Open `http://127.0.0.1:8000/` in the browser. Register a client at `/register/`. The server must be running for the browser to connect.

To create a staff login for the boutique, open a second PowerShell window in this folder, activate `.venv`, and run:

```powershell
python manage.py createsuperuser
```

Staff can manage products, appointments, rental schedules, and COD orders at `/admin/`. Product settings determine whether an item can be rented, sold, or both. Set a separate rental price when it differs from the sale price.

For local development, keep a backup of `db.sqlite3` to preserve client and order records. Production data lives in the configured PostgreSQL database and should be backed up by that provider.
