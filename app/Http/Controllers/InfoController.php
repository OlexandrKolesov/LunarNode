<?php

namespace App\Http\Controllers;

use Illuminate\View\View;

class InfoController extends Controller
{
    public function index(): View
    {
        return view('info.index', [
            'author' => 'Колесов Олександр Юрійович',
            'authorShort' => 'Колесов О.Ю.',
        ]);
    }
}
