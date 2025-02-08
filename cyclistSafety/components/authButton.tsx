import React from 'react';
import { View, Button } from 'react-native';
import { supabase } from '../constants/supabase';

export const AuthButton = () => {
  const handleSignIn = async () => {
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google' });
    if (error) console.error(error);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <View>
      <Button title="Sign In with Google" onPress={handleSignIn} />
      <Button title="Sign Out" onPress={handleSignOut} />
    </View>
  );
};
