<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Item extends Model
{
    protected $fillable = [
        'category_id',
        'created_by',
        'title',
        'description',
        'starts_at',
        'ends_at',
        'capacity',
        'image_path',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'capacity' => 'integer',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function applications(): HasMany
    {
        return $this->hasMany(Application::class);
    }

    public function activeApplications(): HasMany
    {
        return $this->hasMany(Application::class)->where('status', 'active');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published');
    }

    public function activeApplicationsCount(): int
    {
        if (array_key_exists('active_applications_count', $this->attributes)) {
            return (int) $this->attributes['active_applications_count'];
        }

        return $this->activeApplications()->count();
    }

    public function freeSlots(): int
    {
        return max(0, $this->capacity - $this->activeApplicationsCount());
    }

    public function isFull(): bool
    {
        return $this->activeApplicationsCount() >= $this->capacity;
    }

    public function hasActiveApplicationBy(?User $user): bool
    {
        if ($user === null) {
            return false;
        }

        return $this->activeApplications()->where('user_id', $user->id)->exists();
    }

    public function slotStatus(): string
    {
        if ($this->status !== 'published' || $this->isFull() || $this->starts_at->isPast()) {
            return 'НЕДОСТУПНО';
        }

        return 'ДОСТУПНО';
    }

    public function isBookable(): bool
    {
        return $this->status === 'published'
            && $this->starts_at->isFuture()
            && ! $this->isFull();
    }
}
