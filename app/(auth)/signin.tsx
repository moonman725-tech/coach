import { useState } from 'react';
import { View, TextInput, Button, Alert, Text } from 'react-native';
import { supabase } from '../../lib/supabase';

export default function SignIn() {
  const [email, setEmail] = useState('');

  return (
    <View style={{ padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 18, fontWeight: '600' }}>Sign in</Text>
      <TextInput
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        style={{ borderWidth: 1, padding: 12, borderRadius: 8 }}
      />
      <Button
        title="Send magic link"
        onPress={async () => {
          const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
          if (error) Alert.alert('Error', error.message);
          else Alert.alert('Check your email for the sign-in link');
        }}
      />
    </View>
  );
}
