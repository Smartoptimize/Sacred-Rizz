import { useEffect, useRef, useState, useCallback } from "react";
import { useAuth } from "./useAuth";

interface WebRTCState {
  isConnected: boolean;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  isVideoEnabled: boolean;
  isAudioEnabled: boolean;
  connectionState: "disconnected" | "connecting" | "connected" | "failed";
}

export function useWebRTC(roomId: string | null) {
  const { user } = useAuth();
  const [state, setState] = useState<WebRTCState>({
    isConnected: false,
    localStream: null,
    remoteStream: null,
    isVideoEnabled: true,
    isAudioEnabled: true,
    connectionState: "disconnected",
  });

  const wsRef = useRef<WebSocket | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteUserIdRef = useRef<string | null>(null);

  const createPeerConnection = useCallback(() => {
    const config: RTCConfiguration = {
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" },
      ],
    };

    const pc = new RTCPeerConnection(config);

    pc.onicecandidate = (event) => {
      if (event.candidate && wsRef.current && remoteUserIdRef.current) {
        wsRef.current.send(JSON.stringify({
          type: "webrtc_ice_candidate",
          targetUserId: remoteUserIdRef.current,
          candidate: event.candidate,
          roomId,
        }));
      }
    };

    pc.ontrack = (event) => {
      const [remoteStream] = event.streams;
      setState(prev => ({ ...prev, remoteStream }));
    };

    pc.onconnectionstatechange = () => {
      switch (pc.connectionState) {
        case "connected":
          setState(prev => ({ ...prev, isConnected: true, connectionState: "connected" }));
          break;
        case "disconnected":
        case "closed":
          setState(prev => ({ ...prev, isConnected: false, connectionState: "disconnected" }));
          break;
        case "failed":
          setState(prev => ({ ...prev, isConnected: false, connectionState: "failed" }));
          break;
      }
    };

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => {
        pc.addTrack(track, localStreamRef.current!);
      });
    }

    return pc;
  }, [roomId]);

  const startLocalStream = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      localStreamRef.current = stream;
      setState(prev => ({ ...prev, localStream: stream }));
      return stream;
    } catch (error) {
      console.error("Error accessing media devices:", error);
      return null;
    }
  }, []);

  const stopLocalStream = useCallback(() => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
      setState(prev => ({ ...prev, localStream: null }));
    }
  }, []);

  const connectToRoom = useCallback(async () => {
    if (!roomId || !user?.id) return;

    setState(prev => ({ ...prev, connectionState: "connecting" }));

    // Start local stream first
    await startLocalStream();

    // Connect to WebSocket
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
    wsRef.current = ws;

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: "auth", userId: user.id }));
      ws.send(JSON.stringify({ type: "join_speed_date_room", roomId }));
    };

    ws.onmessage = async (event) => {
      const data = JSON.parse(event.data);

      switch (data.type) {
        case "room_joined":
          if (data.participants.length > 0) {
            remoteUserIdRef.current = data.participants[0];
            const pc = createPeerConnection();
            peerConnectionRef.current = pc;
            
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            
            ws.send(JSON.stringify({
              type: "webrtc_offer",
              targetUserId: remoteUserIdRef.current,
              offer,
              roomId,
            }));
          }
          break;

        case "peer_joined":
          remoteUserIdRef.current = data.userId;
          break;

        case "webrtc_offer":
          remoteUserIdRef.current = data.fromUserId;
          const pc = createPeerConnection();
          peerConnectionRef.current = pc;
          
          await pc.setRemoteDescription(new RTCSessionDescription(data.offer));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          
          ws.send(JSON.stringify({
            type: "webrtc_answer",
            targetUserId: data.fromUserId,
            answer,
            roomId,
          }));
          break;

        case "webrtc_answer":
          if (peerConnectionRef.current) {
            await peerConnectionRef.current.setRemoteDescription(
              new RTCSessionDescription(data.answer)
            );
          }
          break;

        case "webrtc_ice_candidate":
          if (peerConnectionRef.current && data.candidate) {
            await peerConnectionRef.current.addIceCandidate(
              new RTCIceCandidate(data.candidate)
            );
          }
          break;

        case "peer_left":
          setState(prev => ({ 
            ...prev, 
            remoteStream: null, 
            isConnected: false,
            connectionState: "disconnected"
          }));
          if (peerConnectionRef.current) {
            peerConnectionRef.current.close();
            peerConnectionRef.current = null;
          }
          break;
      }
    };

    ws.onclose = () => {
      setState(prev => ({ 
        ...prev, 
        isConnected: false, 
        connectionState: "disconnected" 
      }));
    };
  }, [roomId, user?.id, startLocalStream, createPeerConnection]);

  const disconnect = useCallback(() => {
    if (wsRef.current && roomId) {
      wsRef.current.send(JSON.stringify({ type: "leave_speed_date_room" }));
      wsRef.current.close();
      wsRef.current = null;
    }
    
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    
    stopLocalStream();
    
    setState({
      isConnected: false,
      localStream: null,
      remoteStream: null,
      isVideoEnabled: true,
      isAudioEnabled: true,
      connectionState: "disconnected",
    });
  }, [roomId, stopLocalStream]);

  const toggleVideo = useCallback(() => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setState(prev => ({ ...prev, isVideoEnabled: videoTrack.enabled }));
      }
    }
  }, []);

  const toggleAudio = useCallback(() => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setState(prev => ({ ...prev, isAudioEnabled: audioTrack.enabled }));
      }
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    ...state,
    connectToRoom,
    disconnect,
    toggleVideo,
    toggleAudio,
  };
}
