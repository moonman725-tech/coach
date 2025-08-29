# CoachComms (Expo + Supabase + LiveKit)

Two-way low-latency voice for coaches & athletes. Sign-in, nickname search, DM rooms, and LiveKit audio with a Local-only mode.

## Prereqs
- Node 20+
- Expo CLI (`npm i -g expo`)
- Supabase project
- LiveKit Cloud project (or self-host)

## 1) Configure env
Copy `.env.sample` → `.env` and fill `EXPO_PUBLIC_*` values.

## 2) Supabase
- Run `supabase/schema.sql` in the SQL editor.
- Create Edge Function **livekit-token**: paste `supabase/functions/livekit-token/index.ts`.
- Set function secrets: `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`.
- Deploy function (Run → Deploy).

## 3) Install & run
```bash
npm i
# Native modules require a dev client or EAS build
npx expo prebuild -p ios -p android    # generates native projects
npm run ios     # or: npm run android
```

## 4) Use
- Sign in with email magic link.
- Search by nickname, tap a result to create/join a DM room.
- Toggle **Local-only** for same-Wi-Fi/hotspot (no TURN/data).  
- Connect your Bluetooth headset normally; audio routes automatically.
