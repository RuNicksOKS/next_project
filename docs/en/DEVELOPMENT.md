# Development guide

[Back to README](../../README_en.md)

## Adding a new API endpoint
1. Add a view function
   - `auth`: `backend/apps/auth/<feature>/views.py` (e.g. `login/views.py`)
   - Other apps: add a file per feature under `backend/apps/<app>/`
2. Add a URL pattern to `backend/apps/<app>/urls.py`
3. If needed, add a model to `backend/apps/<app>/models.py`
4. Run migrations (inside the backend container): `python manage.py makemigrations && python manage.py migrate`
   - The `auth` app's label is `api`, so when naming the app use it like `makemigrations api`

## Settings per environment
Choose the settings with the `DJANGO_SETTINGS_MODULE` environment variable.
- `config.settings.dev`: development (default for `manage.py`)
- `config.settings.stg`: staging (`SECRET_KEY` required)
- `config.settings.prod`: production (default for `wsgi.py` and `asgi.py`, `SECRET_KEY` required)

## Adding a new page
1. Create a folder under `frontend/src/app/[locale]/(auth)/` or `(main)/`
2. Create a `page.tsx` file
3. If needed, create a `layout.tsx` file
4. Put screen-specific files in the `_components`, `_services` and `_styles` folders (see `frontend/CLAUDE.md` for the folder rules)

## Styling
- SCSS CSS Modules (`<name>.module.scss` with `_mobile`, `_tablet`, `_pc`)
- Global styles are defined in `frontend/src/styles/globals.scss`
