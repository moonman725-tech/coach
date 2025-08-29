import { useEffect, useState } from 'react';
import { View, Text, Button, Switch, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { connectToRoom } from '../../lib/livekit';
import { createToken } from '../../lib/token';

export default function RoomScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [room, setRoom] = useState<any>(null);
  const [connected, setConnected] = useState(false);
  const [localOnly, setLocalOnly] = useState(false);
  const router = useRouter();

  useEffect(() => {
    return () => { room?.disconnect(); };
  }, [room]);

  async function join() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return Alert.alert('Not signed in', 'Please sign in first.');
      const token = await createToken(user.id, id!);
      const r = await connectToRoom(token, localOnly);
      setRoom(r);
      setConnected(true);
    } catch (e: any) {
      Alert.alert('Join failed', e.message ?? String(e));
    }
  }

  return (
    <View style={{ padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 18, fontWeight: '600' }}>Room: {id}</Text>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text>Local-only (LAN / hotspot)</Text>
        <Switch value={localOnly} onValueChange={setLocalOnly} />
      </View>

      {!connected ? (
        <Button title="Join voice" onPress={join} />
      ) : (
        <>
          <Button
            title="Mute / Unmute"
            onPress={() => room.localParticipant.setMicrophoneEnabled(!room.localParticipant.isMicrophoneEnabled)}
          />
          <Button title="Leave" onPress={() => { room.disconnect(); setConnected(false); }} />
        </>
      )}

      <Button title="Back" onPress={() => router.back()} />
    </View>
  );
}
