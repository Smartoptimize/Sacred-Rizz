import { useEffect, useRef, useState, useCallback } from "react";
import AgoraRTC, {
  IAgoraRTCClient,
  IAgoraRTCRemoteUser,
  ICameraVideoTrack,
  IMicrophoneAudioTrack,
} from "agora-rtc-sdk-ng";

interface AgoraState {
  isConnected: boolean;
  localVideoTrack: ICameraVideoTrack | null;
  localAudioTrack: IMicrophoneAudioTrack | null;
  remoteUsers: IAgoraRTCRemoteUser[];
  isVideoEnabled: boolean;
  isAudioEnabled: boolean;
  connectionState: "disconnected" | "connecting" | "connected" | "failed";
}

export function useAgora(channelName: string | null) {
  const [state, setState] = useState<AgoraState>({
    isConnected: false,
    localVideoTrack: null,
    localAudioTrack: null,
    remoteUsers: [],
    isVideoEnabled: true,
    isAudioEnabled: true,
    connectionState: "disconnected",
  });

  const clientRef = useRef<IAgoraRTCClient | null>(null);
  const localVideoTrackRef = useRef<ICameraVideoTrack | null>(null);
  const localAudioTrackRef = useRef<IMicrophoneAudioTrack | null>(null);
  const isJoiningRef = useRef(false);
  const currentChannelRef = useRef<string | null>(null);

  const getClient = useCallback(() => {
    if (!clientRef.current) {
      clientRef.current = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });

      clientRef.current.on("user-published", async (user, mediaType) => {
        if (!clientRef.current) return;
        await clientRef.current.subscribe(user, mediaType);

        if (mediaType === "audio") {
          user.audioTrack?.play();
        }

        setState((prev) => ({
          ...prev,
          remoteUsers: [...(clientRef.current?.remoteUsers || [])],
        }));
      });

      clientRef.current.on("user-unpublished", (user, mediaType) => {
        if (mediaType === "audio") {
          user.audioTrack?.stop();
        }
        if (mediaType === "video") {
          user.videoTrack?.stop();
        }
        setState((prev) => ({
          ...prev,
          remoteUsers: [...(clientRef.current?.remoteUsers || [])],
        }));
      });

      clientRef.current.on("user-left", () => {
        setState((prev) => ({
          ...prev,
          remoteUsers: [...(clientRef.current?.remoteUsers || [])],
        }));
      });

      clientRef.current.on("connection-state-change", (curState) => {
        const mapped =
          curState === "CONNECTED"
            ? "connected"
            : curState === "CONNECTING" || curState === "RECONNECTING"
              ? "connecting"
              : curState === "DISCONNECTED"
                ? "disconnected"
                : "failed";
        setState((prev) => ({
          ...prev,
          isConnected: curState === "CONNECTED",
          connectionState: mapped,
        }));
      });
    }
    return clientRef.current;
  }, []);

  const cleanupTracks = useCallback(() => {
    if (localAudioTrackRef.current) {
      localAudioTrackRef.current.stop();
      localAudioTrackRef.current.close();
      localAudioTrackRef.current = null;
    }
    if (localVideoTrackRef.current) {
      localVideoTrackRef.current.stop();
      localVideoTrackRef.current.close();
      localVideoTrackRef.current = null;
    }
  }, []);

  const disconnect = useCallback(async () => {
    cleanupTracks();

    if (clientRef.current) {
      try {
        await clientRef.current.leave();
      } catch (e) {
        // ignore leave errors
      }
    }

    currentChannelRef.current = null;
    isJoiningRef.current = false;

    setState({
      isConnected: false,
      localVideoTrack: null,
      localAudioTrack: null,
      remoteUsers: [],
      isVideoEnabled: true,
      isAudioEnabled: true,
      connectionState: "disconnected",
    });
  }, [cleanupTracks]);

  const connectToRoom = useCallback(async () => {
    if (!channelName) return;
    if (isJoiningRef.current) return;
    if (currentChannelRef.current === channelName && state.isConnected) return;

    if (currentChannelRef.current && currentChannelRef.current !== channelName) {
      await disconnect();
    }

    isJoiningRef.current = true;
    setState((prev) => ({ ...prev, connectionState: "connecting" }));

    try {
      const res = await fetch("/api/agora/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ channelName }),
      });

      if (!res.ok) {
        throw new Error("Failed to get Agora token");
      }

      const { token, appId, uid } = await res.json();
      const client = getClient();

      await client.join(appId, channelName, token, uid);
      currentChannelRef.current = channelName;

      const [audioTrack, videoTrack] = await Promise.all([
        AgoraRTC.createMicrophoneAudioTrack(),
        AgoraRTC.createCameraVideoTrack(),
      ]);

      localAudioTrackRef.current = audioTrack;
      localVideoTrackRef.current = videoTrack;

      await client.publish([audioTrack, videoTrack]);

      setState((prev) => ({
        ...prev,
        isConnected: true,
        localVideoTrack: videoTrack,
        localAudioTrack: audioTrack,
        connectionState: "connected",
        remoteUsers: [...client.remoteUsers],
      }));
    } catch (error) {
      console.error("[Agora] Connection error:", error);
      setState((prev) => ({ ...prev, connectionState: "failed" }));
    } finally {
      isJoiningRef.current = false;
    }
  }, [channelName, getClient, disconnect, state.isConnected]);

  const toggleVideo = useCallback(async () => {
    if (localVideoTrackRef.current) {
      const enabled = localVideoTrackRef.current.enabled;
      await localVideoTrackRef.current.setEnabled(!enabled);
      setState((prev) => ({ ...prev, isVideoEnabled: !enabled }));
    }
  }, []);

  const toggleAudio = useCallback(async () => {
    if (localAudioTrackRef.current) {
      const enabled = localAudioTrackRef.current.enabled;
      await localAudioTrackRef.current.setEnabled(!enabled);
      setState((prev) => ({ ...prev, isAudioEnabled: !enabled }));
    }
  }, []);

  useEffect(() => {
    return () => {
      localAudioTrackRef.current?.stop();
      localAudioTrackRef.current?.close();
      localVideoTrackRef.current?.stop();
      localVideoTrackRef.current?.close();
      clientRef.current?.leave();
    };
  }, []);

  return {
    ...state,
    connectToRoom,
    disconnect,
    toggleVideo,
    toggleAudio,
  };
}
