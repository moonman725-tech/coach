import { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, FlatList, TouchableOpacity, Alert } from 'react-native';
import { supabase } from '../lib/supabase';
import { Link, useRouter } from 'expo-router';

export default function Home() {
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<any[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null));
  }, []);

  async function search() {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, nickname, display_name')
      .ilike('nickname', `%${q}%`)
      .limit(25);
    if (error) Alert.alert('Error', error.message);
    else setRows(data ?? []);
  }

  async function createOrGetRoom(otherId: string) {
    const { data, error } = await supabase.rpc('create_or_get_dm_room', { a: userId, b: otherId });
    if (error) return Alert.alert('Error', error.message);
    router.push(`/room/${data.id}`);
  }

  return (
    <View style={{ padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 22, fontWeight: '700' }}>CoachComms</Text>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput
          placeholder="Search nickname"
          value={q}
          onChangeText={setQ}
          style={{ flex: 1, borderWidth: 1, padding: 12, borderRadius: 8 }}
        />
        <Button title="Search" onPress={search} />
      </View>

      <FlatList
        data={rows}
        keyExtractor={(r) => r.id}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => createOrGetRoom(item.id)} style={{ paddingVertical: 10 }}>
            <Text>@{item.nickname} {item.display_name ? `· ${item.display_name}` : ''}</Text>
          </TouchableOpacity>
        )}
      />

      <Link href="/(auth)/signin" asChild>
        <Button title="Sign in" />
      </Link>
    </View>
  );
}
