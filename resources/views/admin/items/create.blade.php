@extends('layouts.app')

@section('title', 'Створити сеанс')

@section('content')
<section class="mx-auto max-w-2xl px-4 py-8">
    <h1 class="mb-6 text-2xl font-semibold text-white">Створити новий сеанс</h1>
    <form method="POST" action="{{ route('admin.items.store') }}" enctype="multipart/form-data" class="panel space-y-4 p-6">
        @csrf
        @include('admin.items._form')
        <button class="btn-primary" type="submit">Зберегти</button>
    </form>
</section>
@endsection
