<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_home_endpoint_returns_flipplay_status(): void
    {
        $response = $this->get('/');
        $response->assertOk()->assertJsonPath('app', 'FlipPlay Demo Modul 5');
    }
}
