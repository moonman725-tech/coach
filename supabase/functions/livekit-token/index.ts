// Deno (Supabase Edge)
import { serve } from "https://deno.land/std/http/server.ts";
import { AccessToken } from "https://esm.sh/livekit-server-sdk@2";

serve(async (req) => {
  try {
    const { userId, roomId } = await req.json();
    if (!userId || !roomId) return new Response("Missing userId/roomId", { status: 400 });

    const apiKey = Deno.env.get('LIVEKIT_API_KEY')!;
    const apiSecret = Deno.env.get('LIVEKIT_API_SECRET')!;

    const at = new AccessToken(apiKey, apiSecret, { identity: userId, name: userId });
    at.addGrant({ room: roomId, roomJoin: true, canPublish: true, canSubscribe: true });
    const token = await at.toJwt();

    return new Response(JSON.stringify({ token }), { headers: { "content-type": "application/json" } });
  } catch (e) {
    return new Response(String(e), { status: 500 });
  }
});
