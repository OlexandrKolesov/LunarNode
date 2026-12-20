<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreItemRequest;
use App\Http\Requests\UpdateItemRequest;
use App\Models\Category;
use App\Models\Item;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\View\View;

class ItemController extends Controller
{
    public function create(): View
    {
        return view('admin.items.create', [
            'categories' => Category::query()->orderBy('name')->get(),
        ]);
    }

    public function store(StoreItemRequest $request): RedirectResponse
    {
        $data = $request->safe()->except('image');
        $data['created_by'] = $request->user()->id;

        if ($request->hasFile('image')) {
            $data['image_path'] = $request->file('image')->store('items', 'public');
        }

        $item = Item::query()->create($data);

        return redirect()
            ->route('admin.dashboard')
            ->with('status', 'Сеанс «'.$item->title.'» створено.');
    }

    public function edit(Item $item): View
    {
        return view('admin.items.edit', [
            'item' => $item,
            'categories' => Category::query()->orderBy('name')->get(),
        ]);
    }

    public function update(UpdateItemRequest $request, Item $item): RedirectResponse
    {
        $data = $request->safe()->except('image');

        if ($request->hasFile('image')) {
            if ($item->image_path && str_starts_with($item->image_path, 'items/')) {
                Storage::disk('public')->delete($item->image_path);
            }
            $data['image_path'] = $request->file('image')->store('items', 'public');
        }

        $item->update($data);

        return redirect()
            ->route('admin.dashboard')
            ->with('status', 'Сеанс оновлено.');
    }

    public function destroy(Item $item): RedirectResponse
    {
        if ($item->applications()->exists()) {
            $item->update(['status' => 'archived']);

            return redirect()
                ->route('admin.dashboard')
                ->with('status', 'Сеанс має заявки — переведено в archived.');
        }

        if ($item->image_path && str_starts_with($item->image_path, 'items/')) {
            Storage::disk('public')->delete($item->image_path);
        }

        $item->delete();

        return redirect()
            ->route('admin.dashboard')
            ->with('status', 'Сеанс видалено.');
    }

    public function applications(Item $item): View
    {
        $applications = $item->applications()
            ->with('user')
            ->latest()
            ->get();

        return view('admin.items.applications', compact('item', 'applications'));
    }
}
