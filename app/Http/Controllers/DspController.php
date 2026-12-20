<?php

namespace App\Http\Controllers;

use Illuminate\View\View;

class DspController extends Controller
{
    public function index(): View
    {
        return view('dsp.index');
    }
}
