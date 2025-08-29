export async function createToken(userId: string, roomId: string) {
  const base = process.env.EXPO_PUBLIC_SUPABASE_URL!;
  const url = `${base.replace('.co', '.co/functions/v1')}/livekit-token`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, roomId })
  });
  if (!res.ok) throw new Error(await res.text());
  const { token } = await res.json();
  return token as string;
}
