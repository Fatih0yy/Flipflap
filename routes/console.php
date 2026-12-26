<?php

use Illuminate\Support\Facades\Artisan;

Artisan::command('flipplay:info', function () {
    $this->info('FlipPlay Demo Modul 5 - Laravel REST API');
})->purpose('Display FlipPlay project information');
