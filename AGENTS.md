# Agent Instructions for toko-buah

## Project overview
- Laravel 13 application with a React/Vite frontend.
- Backend API is defined in `routes/api.php` and uses `App\Http\Controllers\Api`.
- Frontend assets live in `resources/js`; the SPA is served by `resources/views/welcome.blade.php` and a catch-all `routes/web.php` route.
- Authentication uses Laravel Sanctum with `/login`, `/logout`, and `/me` endpoints.

## Key folders
- `app/Http/Controllers/Api` - API controllers and business logic entry points.
- `app/Models` - Eloquent models for domain entities.
- `routes/api.php` - REST API route definitions.
- `routes/web.php` - SPA catch-all route.
- `resources/js` - React application and UI code.
- `resources/views` - Blade view(s) for the frontend shell.
- `database/migrations` - schema definitions for users, categories, customers, products, transactions, transaction details.
- `tests` - Pest/PHPUnit tests for backend behavior.

## Common commands
- `composer install` - install PHP dependencies.
- `npm install` - install frontend dependencies.
- `npm run dev` - start Vite development server.
- `npm run build` - build frontend assets.
- `composer test` or `php artisan test` - run test suite.
- `php artisan migrate` - apply database migrations.

## Coding guidance
- Preserve Laravel conventions and follow the existing style.
- Use API resources and route model binding consistently with `Route::apiResource` routes.
- Keep backend logic in controllers and models; avoid moving existing patterns into non-Laravel abstractions.
- For frontend changes, update `resources/js` and ensure the SPA still loads from `resources/views/welcome.blade.php`.
- Do not modify vendor files.

## Notes for agents
- This repo does not currently include `.github/copilot-instructions.md` or other agent customization files.
- Prefer concise changes and keep feature work aligned with the existing Laravel + React architecture.
- If adding tests, use Pest/PHPUnit conventions found in `tests`.
- When in doubt about Laravel behavior, consult the official docs: https://laravel.com/docs.
