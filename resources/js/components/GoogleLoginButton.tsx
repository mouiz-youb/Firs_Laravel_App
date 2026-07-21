import React, { useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { router } from '@inertiajs/react'
import api from '../services/api';

interface UserProfile {
  id: number;
  name: string;
  email: string;
  avatar?: string;
}

// 1. Define the props interface
interface GoogleLoginButtonProps {
  onSuccessRedirect?: () => void;
}

// 2. Pass GoogleLoginButtonProps to React.FC
export const GoogleLoginButton: React.FC<GoogleLoginButtonProps> = ({ onSuccessRedirect }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

 const googleLogin = useGoogleLogin({
    flow: 'auth-code',
    onSuccess: async (codeResponse) => {
      setLoading(true);
      try {
        // Use Inertia router to POST to Laravel route
        router.post('api/auth/google/callback', {
          code: codeResponse.code,
        }, {
          preserveState: true,
          onSuccess: (page) => {
            // Laravel returns JSON or redirects
            const { token, user: userData } = page.props as any;
            localStorage.setItem('auth_token', token);
            setUser(userData);
            if (onSuccessRedirect) onSuccessRedirect();
          },
          onError: (errors) => {
            console.error('Authentication Error:', errors);
          },
        });
      } catch (error) {
        console.error('Authentication Error:', error);
      } finally {
        setLoading(false);
      }
    },
    onError: (errorResponse) => console.error('Google Sign In Error:', errorResponse),
  });

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    setUser(null);
  };

  return (
    <div>
      {user ? (
        <div style={{ textAlign: 'center', padding: '10px' }}>
          <h3>Welcome, {user.name}</h3>
          {user.avatar && (
            <img 
              src={user.avatar} 
              alt="Profile" 
              style={{ width: 50, borderRadius: '50%', marginBottom: '10px' }} 
            />
          )}
          <p>{user.email}</p>
          <button type="button" onClick={handleLogout}>Log Out</button>
        </div>
      ) : (
        <button
          type="button" // Prevents submitting the outer form
          onClick={() => googleLogin()}
          disabled={loading}
          style={{
            width: '100%',
            padding: '10px 20px',
            fontSize: '15px',
            fontWeight: '600',
            backgroundColor: '#4285F4',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
          }}
        >
          {loading ? (
            'Authenticating...'
          ) : (
            <>
              <svg className="w-5 h-5" viewBox="0 0 24 24" style={{ width: '20px', height: '20px' }}>
                <path
                  fill="#ffffff"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#ffffff"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#ffffff"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#ffffff"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Sign in with Google</span>
            </>
          )}
        </button>
      )}
    </div>
  );
};