<?php

namespace Database\Seeders;

use App\Models\Media;
use App\Models\User;
use Illuminate\Database\Seeder;

class FlipPlaySeeder extends Seeder
{
    public function run(): void
    {
        $fatih = User::firstOrCreate(
            ['email' => 'fatih@flipplay.test'],
            ['name' => 'Fatih', 'password' => 'password', 'role' => 'creator']
        );
        $fatih->forceFill(['role' => 'creator'])->save();

        $ega = User::firstOrCreate(
            ['email' => 'ega@flipplay.test'],
            ['name' => 'Ega', 'password' => 'password', 'role' => 'user']
        );

        $interstellar = Media::firstOrCreate(
            ['title' => 'Interstellar'],
            ['type' => 'Movie', 'genre' => 'Sci-Fi', 'duration' => 169, 'created_by' => $fatih->id]
        );
        $martian = Media::firstOrCreate(
            ['title' => 'The Martian'],
            ['type' => 'Movie', 'genre' => 'Adventure', 'duration' => 144, 'created_by' => $fatih->id]
        );
        $fatih->media()->syncWithoutDetaching([$interstellar->id]);
        $ega->media()->syncWithoutDetaching([$martian->id]);
    }
}
