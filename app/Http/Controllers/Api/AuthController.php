<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['role'] = 'user'; // Role tidak boleh ditentukan oleh client.
        $user = User::create($data);
        $token = auth('api')->login($user);

        return response()->json([
            'message' => 'Registrasi berhasil',
            'user' => new UserResource($user),
            'access_token' => $token,
            'token_type' => 'bearer',
        ], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        if (! $token = auth('api')->attempt($request->validated())) {
            return response()->json(['message' => 'Email atau password salah'], 401);
        }

        return response()->json([
            'message' => 'Login berhasil',
            'user' => new UserResource(auth('api')->user()),
            'access_token' => $token,
            'token_type' => 'bearer',
        ]);
    }

    public function me(): JsonResponse
    {
        return response()->json(['user' => new UserResource(auth('api')->user())]);
    }

    public function logout(): JsonResponse
    {
        auth('api')->logout();
        return response()->json(['message' => 'Logout berhasil']);
    }
}
