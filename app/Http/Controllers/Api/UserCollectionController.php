<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\Media;
use App\Models\User;
use Illuminate\Http\Request;

class UserCollectionController extends Controller
{
    private function ensureOwnCollection(Request $request, User $user): ?\Illuminate\Http\JsonResponse
    {
        if ($request->user()->id !== $user->id) {
            return response()->json(['message' => 'Forbidden: hanya boleh mengakses koleksi sendiri.'], 403);
        }
        return null;
    }

    public function show(Request $request, User $user)
    {
        if ($response = $this->ensureOwnCollection($request, $user)) return $response;
        return new UserResource($user->load('media'));
    }

    public function attach(Request $request, User $user, Media $media)
    {
        if ($response = $this->ensureOwnCollection($request, $user)) return $response;
        if ($user->media()->whereKey($media->id)->exists()) {
            return response()->json(['message' => 'Media sudah ada di koleksi pengguna.'], 409);
        }
        $user->media()->attach($media->id);
        return response()->json(['message' => 'Media berhasil ditambahkan ke koleksi.', 'data' => new UserResource($user->load('media'))]);
    }

    public function detach(Request $request, User $user, Media $media)
    {
        if ($response = $this->ensureOwnCollection($request, $user)) return $response;
        $deleted = $user->media()->detach($media->id);
        if ($deleted === 0) return response()->json(['message' => 'Media tidak ditemukan di koleksi pengguna.'], 404);
        return response()->json(['message' => 'Media berhasil dihapus dari koleksi.', 'data' => new UserResource($user->load('media'))]);
    }
}
