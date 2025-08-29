import { Room, RoomConnectOptions, RoomOptions, setLogLevel, LogLevel } from 'livekit-client';
setLogLevel(LogLevel.warn);

export async function connectToRoom(token: string, localOnly = false) {
  const room = new Room<RoomOptions>({
    adaptiveStream: true,
    dynacast: true,
    stopLocalTrackOnMute: true
  });

  const opts: RoomConnectOptions = localOnly
    ? ({ rtcConfiguration: { iceServers: [], iceTransportPolicy: 'all' } } as any)
    : {};

  await room.connect(process.env.EXPO_PUBLIC_LIVEKIT_URL!, token, opts);
  await room.localParticipant.setMicrophoneEnabled(true);
  return room;
}
