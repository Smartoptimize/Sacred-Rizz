import { useEffect, useRef, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./useAuth";

type WebSocketMessage = {
  type: string;
  data: any;
};

export function useWebSocket() {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const connect = useCallback(() => {
    if (!isAuthenticated || !user?.id) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log("[WebSocket] Connected");
        ws.send(JSON.stringify({ type: "auth", userId: user.id }));
      };

      ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          handleMessage(message);
        } catch (error) {
          console.error("[WebSocket] Parse error:", error);
        }
      };

      ws.onclose = () => {
        console.log("[WebSocket] Disconnected, reconnecting...");
        reconnectTimeoutRef.current = setTimeout(connect, 3000);
      };

      ws.onerror = (error) => {
        console.error("[WebSocket] Error:", error);
      };
    } catch (error) {
      console.error("[WebSocket] Connection failed:", error);
    }
  }, [isAuthenticated, user?.id]);

  const handleMessage = useCallback((message: WebSocketMessage) => {
    switch (message.type) {
      case "new_score":
        queryClient.invalidateQueries({ queryKey: ["/api/scores/public"] });
        queryClient.invalidateQueries({ queryKey: ["/api/feed"] });
        queryClient.invalidateQueries({ queryKey: ["/api/feed/global"] });
        queryClient.invalidateQueries({ queryKey: ["/api/feed/enriched"] });
        queryClient.invalidateQueries({ queryKey: ["/api/feed/enriched/global"] });
        queryClient.invalidateQueries({ queryKey: ["/api/leaderboard"] });
        break;
      case "new_follow":
        queryClient.invalidateQueries({ queryKey: ["/api/followers"] });
        queryClient.invalidateQueries({ queryKey: ["/api/following"] });
        queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
        queryClient.invalidateQueries({ queryKey: ["/api/discover/trending"] });
        queryClient.invalidateQueries({ queryKey: ["/api/discover/suggested"] });
        break;
      case "new_challenge":
        queryClient.invalidateQueries({ queryKey: ["/api/challenges"] });
        queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
        break;
      case "new_reaction":
      case "new_comment":
        queryClient.invalidateQueries({ queryKey: ["/api/scores"] });
        queryClient.invalidateQueries({ queryKey: ["/api/feed/enriched"] });
        queryClient.invalidateQueries({ queryKey: ["/api/feed/enriched/global"] });
        queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
        break;
      case "new_notification":
        queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
        break;
      case "new_dm":
        queryClient.invalidateQueries({ queryKey: ["/api/messages/threads"] });
        queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
        queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
        break;
      case "new_club_message":
        const clubId = message.data?.clubId;
        if (clubId) {
          queryClient.invalidateQueries({ queryKey: ["/api/clubs", clubId, "details"] });
        }
        break;
      case "user_online":
      case "user_offline":
        queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
        break;
    }
  }, [queryClient]);

  useEffect(() => {
    connect();
    
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [connect]);

  const send = useCallback((data: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
    }
  }, []);

  return { send };
}
