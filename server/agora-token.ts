import { RtcTokenBuilder, RtcRole } from "agora-token";

const APP_ID = process.env.SACREDRIZZ_AGORA_APP_ID || "";
const APP_CERTIFICATE = process.env.SACREDRIZZ_AGORA_APP_CERTIFICATE || "";

export function generateAgoraToken(
  channelName: string,
  uid: number,
  role: "publisher" | "subscriber" = "publisher"
): { token: string; appId: string; uid: number } {
  if (!APP_ID || !APP_CERTIFICATE) {
    throw new Error("Agora credentials not configured");
  }

  const rtcRole = role === "publisher" ? RtcRole.PUBLISHER : RtcRole.SUBSCRIBER;
  const expirationTimeInSeconds = 3600;
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

  const token = RtcTokenBuilder.buildTokenWithUid(
    APP_ID,
    APP_CERTIFICATE,
    channelName,
    uid,
    rtcRole,
    expirationTimeInSeconds,
    privilegeExpiredTs
  );

  return { token, appId: APP_ID, uid };
}

export function generateUidFromUserId(userId: string): number {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    const char = userId.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
  }
  return (hash >>> 0) % 2147483647 || 1;
}
