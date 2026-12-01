<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;

class UserService
{
    public function getProfileData(User $user): array
    {
        return [
            'user'      => $user,
            'favorites' => $user->favorites()->paginate(4),
        ];
    }

    public function updateProfile(User $user, array $data, ?UploadedFile $avatar = null): void
    {
        $user->name = $data['name'];
        $user->description = $data['description'] ?? null;

        if ($avatar) {
            if ($user->avatar) {
                $oldPath = public_path($user->avatar);
                if (file_exists($oldPath)) {
                    unlink($oldPath);
                }
            }

            $filename = $avatar->hashName(); 

            $destinationPath = public_path('uploads/avatars');

            if (!file_exists($destinationPath)) {
                mkdir($destinationPath, 0755, true);
            }

            $avatar->move($destinationPath, $filename);

            $user->avatar = 'uploads/avatars/' . $filename;
        }

        $user->save();
    }
}