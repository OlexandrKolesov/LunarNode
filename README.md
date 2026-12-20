# LunarNode

Курсова веб-платформа Earth-Moon-Earth (EME) радіозв'язку.

**Автор:** Колесов Олександр Юрійович (Колесов О.Ю.)

## Стек

PHP 8 / Laravel / MySQL / Blade / Tailwind CSS / Vite / Alpine.js / Three.js + OrbitControls / astronomy-engine / Canvas

## Швидкий старт

```bash
composer install
cp .env.example .env
php artisan key:generate

# MySQL: створіть БД lunarnode, налаштуйте DB_* у .env
php artisan migrate:fresh --seed
php artisan storage:link

npm install
npm run build

php artisan serve
```

Відкрийте http://127.0.0.1:8000 (або http://lunarnode.test у Laravel Herd).

## Демо-акаунти

| Роль | Email | Пароль |
|------|-------|--------|
| Admin | admin@lunarnode.test | password |
| Operator | operator1@lunarnode.test | password |
| Operator | operator2@lunarnode.test | password |

## Маршрути

- `/` Live (splash, 3D антена + небо, Moon Echo)
- `/items` Session Log DataBase
- `/items/{id}` сеанс + бронювання + інженерний блок
- `/dsp` Digital Signal Processing (2D waterfall / 3D spectrum)
- `/info` NASA-style INFO magazine
- `/login`, `/register`, `/dashboard`
- `/admin/*` CRUD, статистика, CSV

## Тести

```bash
php artisan test
```
