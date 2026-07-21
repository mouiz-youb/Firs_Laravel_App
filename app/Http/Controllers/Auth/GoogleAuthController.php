<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;
use GuzzleHttp\Client;
use Exception;

class GoogleAuthController extends Controller
{
    public function handleCallback(Request $request): JsonResponse
    {
         $httpClient = new Client([
                'verify' => false, // ⚠️ LOCAL DEVELOPMENT ONLY
            ]);
        $request->validate([
            'code' => 'required|string',
        ]);

        try {
            // Inject code into $_GET so Socialite can find it
            $originalGet = $_GET;
            $_GET['code'] = $request->code;

            $googleUser = Socialite::driver('google')->stateless()->user();

            $_GET = $originalGet;

            $user = User::updateOrCreate(
                ['email' => $googleUser->getEmail()],
                [
                    'name'              => $googleUser->getName(),
                    'google_id'         => $googleUser->getId(),
                    'avatar'            => $googleUser->getAvatar(),
                    'email_verified_at' => now(),
                    'password'          => Hash::make(Str::random(32)),
                ]
            );

            $token = $user->createToken('auth_token')->plainTextToken;

            return response()->json([
                'status' => 'success',
                'user'   => $user,
                'token'  => $token,
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Failed to authenticate with Google.',
                'error'   => $e->getMessage(),
            ], 422);
        }
    }
}