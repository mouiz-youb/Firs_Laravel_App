<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;
use Exception;
use GuzzleHttp\Client;

class GoogleAuthController extends Controller
{
    /**
     * Redirect user to Google OAuth consent screen
     */
    public function redirectToGoogle(): RedirectResponse
    {
        return Socialite::driver('google')->with(['prompt' => 'select_account'])->redirect();
    }

    /**
     * Handle Google callback
     */
    public function handleTraditionalCallback(): RedirectResponse
    {
        // Create custom HTTP client with SSL disabled for local dev
           
        // try {
            // FIX: "goolgle" -> "google"
        $googleUser = Socialite::driver('google') ->setHttpClient(new Client(['verify' => false]))->stateless()->user();

            // Find or create user
            $user = User::updateOrCreate(
                ['google_id' => $googleUser->getId()],
                [
                    'name' => $googleUser->getName(),
                    'email' => $googleUser->getEmail(),
                    'avatar' => $googleUser->getAvatar(),
                    'google_token' => $googleUser->token,
                    'google_refresh_token' => $googleUser->refreshToken,
                    'provider' => 'google',
                    'email_verified_at' => now(),
                    'password' => Hash::make(Str::random(32)), // Required for database consistency
                ]
            );

            Auth::login($user);

            return redirect()->intended('/dashboard');

        // } catch (Exception $e) {
        //     return back()->with('error', 'Google authentication failed: ' . $e->getMessage());
        // }
    }
}