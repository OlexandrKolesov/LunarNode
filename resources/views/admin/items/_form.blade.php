@php($item = $item ?? null)

<label class="block text-xs text-[var(--color-dsn-muted)]">
    Назва
    <input type="text" name="title" value="{{ old('title', $item->title ?? '') }}" required class="input-dark mt-1">
</label>
@error('title') <p class="text-sm text-[var(--color-dsn-warn)]">{{ $message }}</p> @enderror

<label class="block text-xs text-[var(--color-dsn-muted)]">
    Опис
    <textarea name="description" rows="5" required class="input-dark mt-1">{{ old('description', $item->description ?? '') }}</textarea>
</label>
@error('description') <p class="text-sm text-[var(--color-dsn-warn)]">{{ $message }}</p> @enderror

<label class="block text-xs text-[var(--color-dsn-muted)]">
    Категорія
    <select name="category_id" required class="input-dark mt-1">
        @foreach ($categories as $category)
            <option value="{{ $category->id }}" @selected(old('category_id', $item->category_id ?? '') == $category->id)>{{ $category->name }}</option>
        @endforeach
    </select>
</label>

<div class="grid gap-4 md:grid-cols-2">
    <label class="block text-xs text-[var(--color-dsn-muted)]">
        Початок
        <input type="datetime-local" name="starts_at" value="{{ old('starts_at', isset($item) ? $item->starts_at->format('Y-m-d\\TH:i') : '') }}" required class="input-dark mt-1">
    </label>
    <label class="block text-xs text-[var(--color-dsn-muted)]">
        Кінець
        <input type="datetime-local" name="ends_at" value="{{ old('ends_at', isset($item) ? $item->ends_at->format('Y-m-d\\TH:i') : '') }}" required class="input-dark mt-1">
    </label>
</div>

<div class="grid gap-4 md:grid-cols-2">
    <label class="block text-xs text-[var(--color-dsn-muted)]">
        Capacity
        <input type="number" name="capacity" min="1" max="10000" value="{{ old('capacity', $item->capacity ?? 8) }}" required class="input-dark mt-1">
    </label>
    <label class="block text-xs text-[var(--color-dsn-muted)]">
        Статус
        <select name="status" class="input-dark mt-1">
            @foreach (['draft', 'published', 'archived'] as $status)
                <option value="{{ $status }}" @selected(old('status', $item->status ?? 'draft') === $status)>{{ $status }}</option>
            @endforeach
        </select>
    </label>
</div>

<label class="block text-xs text-[var(--color-dsn-muted)]">
    Зображення (jpeg/png/webp, до 2 МБ)
    <input type="file" name="image" accept="image/jpeg,image/png,image/webp" class="mt-1 block w-full text-sm">
</label>
@error('image') <p class="text-sm text-[var(--color-dsn-warn)]">{{ $message }}</p> @enderror
