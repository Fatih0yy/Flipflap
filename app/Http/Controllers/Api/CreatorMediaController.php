<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Support\Facades\Storage;

class CreatorMediaController extends Controller
{
    public function store(StoreMediaRequest $request)
    {
        $data = $request->safe()->except(['file']);
        $data['created_by'] = $request->user()->id;
        if ($request->hasFile('file')) {
            $data['file_path'] = $request->file('file')->store('covers', 'public');
        }
        $media = Media::create($data);
        return (new MediaResource($media))->response()->setStatusCode(201);
    }

    public function update(UpdateMediaRequest $request, Media $media)
    {
        $data = $request->safe()->except(['file']);
        if ($request->hasFile('file')) {
            if ($media->file_path) Storage::disk('public')->delete($media->file_path);
            $data['file_path'] = $request->file('file')->store('covers', 'public');
        }
        $media->update($data);
        return new MediaResource($media->fresh());
    }

    public function destroy(Media $media)
    {
        if ($media->file_path) Storage::disk('public')->delete($media->file_path);
        $media->delete();
        return response()->json(['message' => 'Media berhasil dihapus dari Creator Studio.']);
    }
}
