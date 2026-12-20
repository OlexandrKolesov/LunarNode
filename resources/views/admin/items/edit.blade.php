@extends('layouts.app')

@section('title', 'Редагувати сеанс')

@section('content')
<section class="mx-auto max-w-2xl px-4 py-8">
    <h1 class="mb-6 text-2xl font-semibold text-white">Редагувати сеанс</h1>
    <form method="POST" action="{{ route('admin.items.update', $item) }}" enctype="multipart/form-data" class="panel space-y-4 p-6">
        @csrf
        @method('PUT')
        @include('admin.items._form', ['item' => $item])
        <button class="btn-primary" type="submit">Оновити</button>
    </form>
</section>
@endsection
