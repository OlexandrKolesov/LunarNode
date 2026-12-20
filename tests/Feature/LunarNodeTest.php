<?php

namespace Tests\Feature;

use App\Models\Application;
use App\Models\Category;
use App\Models\Item;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class LunarNodeTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_assigns_user_role(): void
    {
        $response = $this->post('/register', [
            'name' => 'Новий Оператор',
            'email' => 'new@lunarnode.test',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $response->assertRedirect(route('dashboard'));
        $this->assertAuthenticated();
        $this->assertDatabaseHas('users', [
            'email' => 'new@lunarnode.test',
            'role' => 'user',
        ]);
    }

    public function test_guest_can_view_published_catalog(): void
    {
        $admin = User::factory()->admin()->create();
        $category = Category::query()->create(['name' => 'EME', 'slug' => 'eme']);
        Item::query()->create([
            'category_id' => $category->id,
            'created_by' => $admin->id,
            'title' => 'Публічний сеанс EME',
            'description' => 'Опис публічного сеансу для каталогу з достатньою довжиною.',
            'starts_at' => now()->addDays(2),
            'ends_at' => now()->addDays(2)->addHours(2),
            'capacity' => 8,
            'status' => 'published',
        ]);

        $this->get('/items')->assertOk()->assertSee('Публічний сеанс EME');
        $this->get('/')->assertOk();
        $this->get('/dsp')->assertOk();
        $this->get('/info')->assertOk();
    }

    public function test_user_cannot_access_admin(): void
    {
        $user = User::factory()->create(['role' => 'user']);

        $this->actingAs($user)->get('/admin')->assertForbidden();
    }

    public function test_admin_can_create_session(): void
    {
        Storage::fake('public');
        $admin = User::factory()->admin()->create();
        $category = Category::query()->create(['name' => 'DSP', 'slug' => 'dsp']);

        $response = $this->actingAs($admin)->post('/admin/items', [
            'title' => 'Новий операторський сеанс',
            'description' => 'Детальний опис нового сеансу для перевірки створення адміном.',
            'category_id' => $category->id,
            'starts_at' => now()->addDays(3)->format('Y-m-d\\TH:i'),
            'ends_at' => now()->addDays(3)->addHours(2)->format('Y-m-d\\TH:i'),
            'capacity' => 6,
            'status' => 'published',
            'image' => UploadedFile::fake()->image('antenna.jpg'),
        ]);

        $response->assertRedirect(route('admin.dashboard'));
        $this->assertDatabaseHas('items', [
            'title' => 'Новий операторський сеанс',
            'created_by' => $admin->id,
            'status' => 'published',
        ]);
    }

    public function test_booking_unlocks_operator_block(): void
    {
        $admin = User::factory()->admin()->create();
        $user = User::factory()->create();
        $category = Category::query()->create(['name' => 'EME', 'slug' => 'eme']);
        $item = Item::query()->create([
            'category_id' => $category->id,
            'created_by' => $admin->id,
            'title' => 'Сеанс з інженерним доступом',
            'description' => 'Сеанс для перевірки розблокування прихованого інженерного блоку.',
            'starts_at' => now()->addDays(2),
            'ends_at' => now()->addDays(2)->addHours(2),
            'capacity' => 4,
            'status' => 'published',
        ]);

        $this->actingAs($user)->post(route('applications.store', $item))->assertRedirect();
        $this->actingAs($user)
            ->get(route('items.show', $item))
            ->assertOk()
            ->assertSee('SDR stream')
            ->assertSee('sdr.lunarnode.local');
    }

    public function test_booking_blocked_when_capacity_full(): void
    {
        $admin = User::factory()->admin()->create();
        $userA = User::factory()->create();
        $userB = User::factory()->create();
        $category = Category::query()->create(['name' => 'EME', 'slug' => 'eme']);
        $item = Item::query()->create([
            'category_id' => $category->id,
            'created_by' => $admin->id,
            'title' => 'Повний технічний слот',
            'description' => 'Сеанс із capacity 1 для демонстрації серверного блокування.',
            'starts_at' => now()->addDays(2),
            'ends_at' => now()->addDays(2)->addHour(),
            'capacity' => 1,
            'status' => 'published',
        ]);

        $this->actingAs($userA)->post(route('applications.store', $item))->assertRedirect();
        $this->actingAs($userB)
            ->from(route('items.show', $item))
            ->post(route('applications.store', $item))
            ->assertRedirect(route('items.show', $item))
            ->assertSessionHasErrors('booking');

        $this->assertEquals(1, Application::query()->where('item_id', $item->id)->where('status', 'active')->count());
    }

    public function test_cancelled_application_can_be_reactivated(): void
    {
        $admin = User::factory()->admin()->create();
        $user = User::factory()->create();
        $category = Category::query()->create(['name' => 'EME', 'slug' => 'eme']);
        $item = Item::query()->create([
            'category_id' => $category->id,
            'created_by' => $admin->id,
            'title' => 'Сеанс реактивації',
            'description' => 'Перевірка повторної активації скасованої заявки користувача.',
            'starts_at' => now()->addDays(2),
            'ends_at' => now()->addDays(2)->addHours(2),
            'capacity' => 3,
            'status' => 'published',
        ]);

        Application::query()->create([
            'user_id' => $user->id,
            'item_id' => $item->id,
            'status' => 'cancelled',
        ]);

        $this->actingAs($user)->post(route('applications.store', $item))->assertRedirect();

        $this->assertDatabaseHas('applications', [
            'user_id' => $user->id,
            'item_id' => $item->id,
            'status' => 'active',
        ]);
        $this->assertEquals(1, Application::query()->where('item_id', $item->id)->count());
    }

    public function test_delete_with_applications_archives_item(): void
    {
        $admin = User::factory()->admin()->create();
        $user = User::factory()->create();
        $category = Category::query()->create(['name' => 'EME', 'slug' => 'eme']);
        $item = Item::query()->create([
            'category_id' => $category->id,
            'created_by' => $admin->id,
            'title' => 'Сеанс для архівування',
            'description' => 'Сеанс із заявкою не видаляється фізично, а архівується.',
            'starts_at' => now()->addDays(2),
            'ends_at' => now()->addDays(2)->addHours(2),
            'capacity' => 5,
            'status' => 'published',
        ]);

        Application::query()->create([
            'user_id' => $user->id,
            'item_id' => $item->id,
            'status' => 'active',
        ]);

        $this->actingAs($admin)
            ->delete(route('admin.items.destroy', $item))
            ->assertRedirect(route('admin.dashboard'));

        $this->assertDatabaseHas('items', [
            'id' => $item->id,
            'status' => 'archived',
        ]);
    }

    public function test_login_page_offers_guest_free_viewing_option(): void
    {
        $this->get(route('login'))
            ->assertOk()
            ->assertSee('Продовжити як гість (вільний перегляд)')
            ->assertSee('lunarnode_guest_entered', false);
    }

    public function test_info_page_separates_public_and_restricted_sections_by_auth(): void
    {
        $this->get(route('info'))
            ->assertOk()
            ->assertSee('PUBLIC / ВІДКРИТИЙ ДОСТУП')
            ->assertSee('RESTRICTED / РЕЖИМНИЙ ДОСТУП')
            ->assertSee('Earth-Moon-Earth (EME) — це радіозв\'язок', false)
            ->assertSee('Режимний матеріал. Увійдіть в акаунт оператора для перегляду технічних параметрів та регламенту.')
            ->assertDontSee('параметри rtl_tcp');

        $operator = User::factory()->create();

        $this->actingAs($operator)
            ->get(route('info'))
            ->assertOk()
            ->assertSee('параметри rtl_tcp')
            ->assertSee('Бронюйте лише опубліковані майбутні сеанси')
            ->assertDontSee('Режимний матеріал. Увійдіть в акаунт оператора для перегляду технічних параметрів та регламенту.');
    }

    public function test_live_and_info_include_kpi_logos_and_dual_wave_modes(): void
    {
        $this->assertFileExists(public_path('images/logo-antenna.png'));
        $this->assertFileExists(public_path('images/earth-texture.jpg'));
        $this->assertFileExists(public_path('images/logos/iszzi-kpi.jpg'));
        $this->assertFileExists(public_path('images/logos/rtf-kpi.jpg'));
        $this->assertFileDoesNotExist(public_path('images/logos/kpi-iszzi.png'));
        $this->assertFileDoesNotExist(public_path('images/logos/rtf-kpi.png'));
        $this->assertFileExists(public_path('images/antenna-hero.jpg'));

        $this->get(route('live'))
            ->assertOk()
            ->assertSee('images/logo-antenna.png', false)
            ->assertSee('images/antenna-hero.jpg', false)
            ->assertSee('images/logos/iszzi-kpi.jpg', false)
            ->assertSee('images/logos/rtf-kpi.jpg', false)
            ->assertSee('https://iscip.kpi.ua/', false)
            ->assertSee('https://rtf.kpi.ua/', false)
            ->assertSee('Статус місячного радіозв’язку Earth–Moon–Earth у реальному часі', false)
            ->assertSee('Запрошуємо до EME-станції LunarNode', false)
            ->assertSee('Детальніше', false)
            ->assertDontSee('STATION BRIEFING // EME NETWORK', false)
            ->assertDontSee('Сигнал 1296.1 МГц (λ = 0.231 м) відбивається від Місяця', false)
            ->assertSee('НАДІСЛАТИ СИГНАЛ', false)
            ->assertSee('Плоскополяризована ЕМ-хвиля', false)
            ->assertSee('Осцилограма сигналу (TX / RX)', false)
            ->assertSee('EARTH–MOON', false)
            ->assertSee('SOLAR SYSTEM', false)
            ->assertSee('data-scene-mode="earth-moon"', false)
            ->assertSee('data-scene-mode="solar-system"', false)
            ->assertSee('data-fullscreen-btn', false)
            ->assertSee('data-live-reset', false)
            ->assertSee('REAL RATE (1x)', false)
            ->assertSee('1 год/с', false)
            ->assertSee('1 день/с', false)
            ->assertSee('1 міс/с', false)
            ->assertSee('data-sim-clock', false)
            ->assertSee('data-planet-card', false)
            ->assertDontSee('EYES ON THE SOLAR SYSTEM', false)
            ->assertSee('data-wave-mode="em"', false)
            ->assertSee('data-wave-mode="ligo"', false)
            ->assertSee('data-antenna-canvas', false)
            ->assertSee('data-sky-canvas', false)
            ->assertDontSee('Курсова робота. Автор: Колесов Олександр Юрійович', false);

        $this->get(route('info'))
            ->assertOk()
            ->assertDontSee('NASA-STYLE BRIEFING', false)
            ->assertSee('Основні параметри антени та вимірювання', false)
            ->assertSee('VSWR', false)
            ->assertSee('50 Ω', false)
            ->assertSee('VNA', false)
            ->assertSee('AM', false)
            ->assertSee('FM', false)
            ->assertSee('https://iscip.kpi.ua/', false)
            ->assertSee('https://rtf.kpi.ua/', false)
            ->assertSee('Інститут є військовим навчальним підрозділом технічного університету Європейського зразка', false)
            ->assertSee('РТФ готує інженерів для сфери радіотехніки, електроніки, телекомунікацій та приладобудування.', false);
    }

    public function test_dsp_page_renders_new_digital_and_dual_channel_analyzers(): void
    {
        $this->get(route('dsp'))
            ->assertOk()
            ->assertSee('Digital Signal', false)
            ->assertSee('W0', false)
            ->assertSee('W1', false)
            ->assertSee('data-dsp-digital', false)
            ->assertSee('data-dsp-w0', false)
            ->assertSee('data-dsp-w1', false)
            ->assertSee('Параметри антени та ВЧ-тракту', false)
            ->assertSee('data-dsp-polar', false)
            ->assertSee('data-dsp-vna', false)
            ->assertSee('data-dsp-spectrum', false)
            ->assertSee('data-dsp-polarization', false)
            ->assertSee('VSWR', false)
            ->assertSee('50 Ω', false)
            ->assertSee('AM', false)
            ->assertSee('FM', false)
            ->assertSee('Лінійна (Linear)', false)
            ->assertSee('Кругова (Circular — RHCP/LHCP)', false)
            ->assertSee('Еліптична (Elliptical)', false)
            ->assertSee('Аналітичний висновок', false)
            ->assertSee('digitalConclusion', false)
            ->assertSee('analyzerConclusion', false)
            ->assertSee('rfConclusion', false)
            ->assertSee('budgetConclusion', false);
    }

    public function test_session_log_database_table_and_filters(): void
    {
        $admin = User::factory()->admin()->create();
        $operator = User::factory()->create(['name' => 'Оператор Тест']);
        $catEme = Category::query()->create(['name' => 'EME Канал', 'slug' => 'eme-test']);
        $catDsp = Category::query()->create(['name' => 'DSP Аналіз', 'slug' => 'dsp-test']);

        $matchItem = Item::query()->create([
            'category_id' => $catEme->id,
            'created_by' => $admin->id,
            'title' => 'Тестовий EME-сеанс Київ',
            'description' => 'Опис тестового EME-сеансу для перевірки таблиці та фільтрів.',
            'starts_at' => now()->addDays(5)->setTime(18, 0),
            'ends_at' => now()->addDays(5)->setTime(20, 0),
            'capacity' => 4,
            'status' => 'published',
        ]);

        Application::query()->create([
            'user_id' => $operator->id,
            'item_id' => $matchItem->id,
            'status' => 'active',
        ]);

        $otherItem = Item::query()->create([
            'category_id' => $catDsp->id,
            'created_by' => $admin->id,
            'title' => 'Інший DSP-експеримент',
            'description' => 'Опис другого сеансу іншої категорії та дати.',
            'starts_at' => now()->addDays(20)->setTime(18, 0),
            'ends_at' => now()->addDays(20)->setTime(20, 0),
            'capacity' => 4,
            'status' => 'published',
        ]);

        // Table structure and operator names without card thumbnails
        $this->get(route('items.index'))
            ->assertOk()
            ->assertSee('Науковий сеанс', false)
            ->assertSee('Часове вікно (UTC)', false)
            ->assertSee('Учасники / Оператори', false)
            ->assertSee('Відкрити сеанс', false)
            ->assertSee('Скинути фільтри', false)
            ->assertSee('Оператор Тест', false)
            ->assertSee('Очікує операторів', false)
            ->assertDontSee('antenna-featured-1.jpg', false);

        // Filter by q + category + date range
        $this->get(route('items.index', [
            'q' => 'Київ',
            'category_id' => $catEme->id,
            'from' => now()->addDays(4)->format('Y-m-d'),
            'to' => now()->addDays(6)->format('Y-m-d'),
        ]))
            ->assertOk()
            ->assertSee($matchItem->title)
            ->assertDontSee($otherItem->title);
    }
}
