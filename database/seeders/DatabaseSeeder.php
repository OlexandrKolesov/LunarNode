<?php

namespace Database\Seeders;

use App\Models\Application;
use App\Models\Category;
use App\Models\Item;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::query()->create([
            'name' => 'Колесов О.Ю.',
            'email' => 'admin@lunarnode.test',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'email_verified_at' => now(),
        ]);

        $operator1 = User::query()->create([
            'name' => 'Оператор Один',
            'email' => 'operator1@lunarnode.test',
            'password' => Hash::make('password'),
            'role' => 'user',
            'email_verified_at' => now(),
        ]);

        $operator2 = User::query()->create([
            'name' => 'Оператор Два',
            'email' => 'operator2@lunarnode.test',
            'password' => Hash::make('password'),
            'role' => 'user',
            'email_verified_at' => now(),
        ]);

        $operators = collect([
            $operator1,
            $operator2,
        ]);

        for ($i = 3; $i <= 6; $i++) {
            $operators->push(User::query()->create([
                'name' => "Оператор {$i}",
                'email' => "operator{$i}@lunarnode.test",
                'password' => Hash::make('password'),
                'role' => 'user',
                'email_verified_at' => now(),
            ]));
        }

        $categories = [
            ['name' => 'Місячний радіозв\'язок (EME)', 'slug' => 'eme'],
            ['name' => 'Цифрова обробка сигналів (DSP)', 'slug' => 'dsp'],
            ['name' => 'Радіоастрономія та тестування антени', 'slug' => 'radioastro'],
        ];

        $categoryModels = collect($categories)->map(
            fn (array $data) => Category::query()->create($data)
        );

        $sessionBlueprints = [
            ['title' => 'Калібрування параболи 3.2 м', 'capacity' => 2, 'status' => 'published', 'category' => 0, 'days' => 2, 'hours' => 2, 'image' => 'images/antenna-hero.jpg'],
            ['title' => 'Технічний слот налаштування опромінювача', 'capacity' => 1, 'status' => 'published', 'category' => 2, 'days' => 3, 'hours' => 1, 'image' => 'images/dish-1.jpg'],
            ['title' => 'JT65 EME нічний ефір', 'capacity' => 8, 'status' => 'published', 'category' => 0, 'days' => 4, 'hours' => 4, 'image' => 'images/antenna-splash.jpg'],
            ['title' => 'Q65 практика доплерівської корекції', 'capacity' => 6, 'status' => 'published', 'category' => 1, 'days' => 5, 'hours' => 3, 'image' => 'images/dish-2.jpg'],
            ['title' => 'CW beacon тест Earth-Moon-Earth', 'capacity' => 10, 'status' => 'published', 'category' => 0, 'days' => 6, 'hours' => 2, 'image' => 'images/antenna-pexels.jpg'],
            ['title' => 'Відкритий навчальний сеанс EME-101', 'capacity' => 120, 'status' => 'published', 'category' => 0, 'days' => 7, 'hours' => 5, 'image' => 'images/antenna-info.jpg'],
            ['title' => 'Спектральний аналіз відлуння Місяця', 'capacity' => 8, 'status' => 'published', 'category' => 1, 'days' => 8, 'hours' => 3, 'image' => 'images/antenna-featured-1.jpg'],
            ['title' => 'Вимірювання SNR на 1296 МГц', 'capacity' => 5, 'status' => 'published', 'category' => 1, 'days' => 9, 'hours' => 2, 'image' => 'images/antenna-featured-2.jpg'],
            ['title' => 'Картографування бокових пелюсток антени', 'capacity' => 4, 'status' => 'published', 'category' => 2, 'days' => 10, 'hours' => 3, 'image' => 'images/antenna-featured-3.jpg'],
            ['title' => 'Синхронізація SDR-потоку з UTC', 'capacity' => 6, 'status' => 'published', 'category' => 1, 'days' => 11, 'hours' => 2, 'image' => 'images/dish-1.jpg'],
            ['title' => 'Повний сеанс бронювання (демо ліміту)', 'capacity' => 2, 'status' => 'published', 'category' => 0, 'days' => 12, 'hours' => 2, 'image' => 'images/antenna-hero.jpg', 'fill' => true],
            ['title' => 'Радіоастрономічний огляд місячного диска', 'capacity' => 9, 'status' => 'published', 'category' => 2, 'days' => 13, 'hours' => 4, 'image' => 'images/moon-texture.jpg'],
            ['title' => 'Чернетка: новий протокол телеметрії', 'capacity' => 4, 'status' => 'draft', 'category' => 1, 'days' => 14, 'hours' => 2, 'image' => null],
            ['title' => 'Чернетка: тест резервного передавача', 'capacity' => 2, 'status' => 'draft', 'category' => 2, 'days' => 15, 'hours' => 1, 'image' => null],
            ['title' => 'Архів: зимовий EME-марафон', 'capacity' => 10, 'status' => 'archived', 'category' => 0, 'days' => -20, 'hours' => 6, 'image' => 'images/antenna-splash.jpg'],
        ];

        $items = collect();

        foreach ($sessionBlueprints as $index => $blueprint) {
            $starts = now()->addDays($blueprint['days'])->setTime(18, 0);
            if ($blueprint['days'] < 0) {
                $starts = now()->addDays($blueprint['days'])->setTime(18, 0);
            }

            $item = Item::query()->create([
                'category_id' => $categoryModels[$blueprint['category']]->id,
                'created_by' => $admin->id,
                'title' => $blueprint['title'],
                'description' => $this->sessionDescription($blueprint['title']),
                'starts_at' => $starts,
                'ends_at' => (clone $starts)->addHours($blueprint['hours']),
                'capacity' => $blueprint['capacity'],
                'image_path' => $blueprint['image'],
                'status' => $blueprint['status'],
            ]);

            $items->push($item);
        }

        $activeCount = 0;
        $cancelledCount = 0;

        // Fill the capacity-demo session completely.
        $fullItem = $items[10];
        foreach ($operators->take($fullItem->capacity) as $user) {
            Application::query()->create([
                'user_id' => $user->id,
                'item_id' => $fullItem->id,
                'status' => 'active',
            ]);
            $activeCount++;
        }

        // Active applications across other published sessions.
        $publishedForBooking = $items->filter(
            fn (Item $item) => $item->status === 'published' && $item->id !== $fullItem->id
        )->values();

        foreach ($publishedForBooking->take(8) as $offset => $item) {
            $user = $operators[$offset % $operators->count()];
            Application::query()->firstOrCreate(
                ['user_id' => $user->id, 'item_id' => $item->id],
                ['status' => 'active']
            );
            $activeCount++;
        }

        // Extra actives so we exceed 10.
        Application::query()->firstOrCreate(
            ['user_id' => $operators[2]->id, 'item_id' => $publishedForBooking[0]->id],
            ['status' => 'active']
        );
        $activeCount++;
        Application::query()->firstOrCreate(
            ['user_id' => $operators[3]->id, 'item_id' => $publishedForBooking[1]->id],
            ['status' => 'active']
        );
        $activeCount++;
        Application::query()->firstOrCreate(
            ['user_id' => $operators[4]->id, 'item_id' => $publishedForBooking[2]->id],
            ['status' => 'active']
        );
        $activeCount++;

        // Cancelled applications (unique user+item pairs).
        Application::query()->create([
            'user_id' => $operators[5]->id,
            'item_id' => $publishedForBooking[3]->id,
            'status' => 'cancelled',
        ]);
        $cancelledCount++;

        Application::query()->create([
            'user_id' => $operators[5]->id,
            'item_id' => $publishedForBooking[4]->id,
            'status' => 'cancelled',
        ]);
        $cancelledCount++;

        // Ensure archived item has at least one application history.
        Application::query()->create([
            'user_id' => $operator1->id,
            'item_id' => $items[14]->id,
            'status' => 'cancelled',
        ]);
        $cancelledCount++;
    }

    private function sessionDescription(string $title): string
    {
        return "Сеанс «{$title}» станції LunarNode (автор: Колесов Олександр Юрійович). "
            .'Оператори працюють з параболічною антеною, SDR-потоком та доплерівською корекцією '
            .'для траси Earth-Moon-Earth. Перед початком перевірте UTC-час, елевацію Місяця '
            .'та параметри модуляції. Після бронювання слоту відкривається інженерний блок '
            .'з конфігурацією приймача, таблицею доплера та сирим логом телеметрії.';
    }
}
