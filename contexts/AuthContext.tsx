import createContextHook from '@nkzw/create-context-hook';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { User } from '@/types';
import { supabase } from '@/lib/supabase';
import { Session } from '@supabase/supabase-js';
import { router } from 'expo-router';

export const [AuthProvider, useAuth] = createContextHook(() => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('Initial session:', session);
      setSession(session);
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email || '',
          name: session.user.email?.split('@')[0] || '',
        });
      }
      setIsLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      console.log('Auth state changed:', _event, session);
      setSession(session);
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email || '',
          name: session.user.email?.split('@')[0] || '',
        });
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    try {
      console.log('Attempting login with email:', email);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Login error:', error);
        return false;
      }

      console.log('Login successful:', data);
      return true;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string): Promise<{ success: boolean; needsVerification: boolean }> => {
    try {
      console.log('Attempting signup with email:', email);
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: undefined,
        },
      });

      if (error) {
        console.error('Signup error:', error);
        return { success: false, needsVerification: false };
      }

      console.log('Signup successful:', data);
      
      return { 
        success: true, 
        needsVerification: data.user?.identities?.length === 0 
      };
    } catch (error) {
      console.error('Signup error:', error);
      return { success: false, needsVerification: false };
    }
  }, []);

  const sendOTP = useCallback(async (email: string): Promise<boolean> => {
    try {
      console.log('Sending OTP to:', email);
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: true,
          emailRedirectTo: undefined,
        },
      });

      if (error) {
        console.error('OTP send error:', error);
        return false;
      }

      console.log('OTP sent successfully');
      return true;
    } catch (error) {
      console.error('OTP send error:', error);
      return false;
    }
  }, []);

  const verifyOTP = useCallback(async (email: string, token: string): Promise<boolean> => {
    try {
      console.log('Verifying OTP for:', email);
      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token,
        type: 'email',
      });

      if (error) {
        console.error('OTP verification error:', error);
        return false;
      }

      console.log('OTP verified successfully:', data);
      return true;
    } catch (error) {
      console.error('OTP verification error:', error);
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      console.log('Logging out');
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
      router.replace('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  }, []);

  return useMemo(() => ({
    user,
    session,
    isLoading,
    isAuthenticated: !!user && !!session,
    login,
    signUp,
    sendOTP,
    verifyOTP,
    logout,
  }), [user, session, isLoading, login, signUp, sendOTP, verifyOTP, logout]);
});
