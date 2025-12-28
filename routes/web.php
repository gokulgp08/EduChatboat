<?php

use Illuminate\Support\Facades\Route;

// Serve the React chat application
Route::get('/', function () {
    return view('chat');
});
