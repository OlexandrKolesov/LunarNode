<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\Item;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Throwable;

class ApplicationController extends Controller
{
    public function store(Request $request, Item $item): RedirectResponse
    {
        $user = $request->user();

        try {
            DB::transaction(function () use ($item, $user) {
                /** @var Item $locked */
                $locked = Item::query()->whereKey($item->id)->lockForUpdate()->firstOrFail();

                if ($locked->status !== 'published') {
                    abort(422, 'Сеанс недоступний для бронювання.');
                }

                if ($locked->starts_at->isPast()) {
                    abort(422, 'Сеанс уже розпочався.');
                }

                $existing = Application::query()
                    ->where('user_id', $user->id)
                    ->where('item_id', $locked->id)
                    ->lockForUpdate()
                    ->first();

                if ($existing && $existing->status === 'active') {
                    abort(422, 'Ви вже забронювали цей слот.');
                }

                $activeCount = Application::query()
                    ->where('item_id', $locked->id)
                    ->where('status', 'active')
                    ->lockForUpdate()
                    ->count();

                if ($activeCount >= $locked->capacity) {
                    abort(422, 'НЕДОСТУПНО: ліміт місць вичерпано.');
                }

                if ($existing && $existing->status === 'cancelled') {
                    $existing->update(['status' => 'active']);

                    return;
                }

                Application::query()->create([
                    'user_id' => $user->id,
                    'item_id' => $locked->id,
                    'status' => 'active',
                ]);
            });
        } catch (HttpException $e) {
            return back()->withErrors(['booking' => $e->getMessage()]);
        } catch (Throwable $e) {
            report($e);

            return back()->withErrors(['booking' => 'Не вдалося забронювати слот. Спробуйте знову.']);
        }

        return back()->with('status', 'Слот заброньовано. Інженерний блок розблоковано.');
    }

    public function destroy(Request $request, Item $item): RedirectResponse
    {
        $application = Application::query()
            ->where('user_id', $request->user()->id)
            ->where('item_id', $item->id)
            ->where('status', 'active')
            ->first();

        if ($application === null) {
            return back()->withErrors(['booking' => 'Активне бронювання не знайдено.']);
        }

        $application->update(['status' => 'cancelled']);

        return back()->with('status', 'Бронювання скасовано.');
    }
}
