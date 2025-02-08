import { useState, useEffect } from 'react';
import { supabase } from '../constants/supabase';
import { User } from '@supabase/supabase-js'; // Import User type

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null); // ✅ Fix: Explicitly define type

  useEffect(() => {
    const getUser = async () => {
      const { data: { user }, error } = await supabase.auth.getUser();

      if (error) {
        console.error('Error fetching user:', error);
      } else {
        setUser(user); // ✅ Now this matches the type `User | null`
      }
    };

    getUser();

    // Listen for auth state changes
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  return user;
};
