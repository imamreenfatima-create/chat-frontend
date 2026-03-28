// hooks/useChat.ts
import { useEffect, useRef, useCallback, useState } from "react";
import type { Message, Reaction } from "@/lib/api";

const WS_BASE = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8000";

type WSEvent =
  | { type: "new_message"; message: Message }
  | { type: "typing"; user_id: string; username: string; is_typing: boolean }
  | { type: "reaction_update"; message_id: string; reactions: Reaction[] }
  | { type: "user_online"; user_id: string; online: boolean };

interface UseChatOptions {
  projectId: string | null;
  token: string | null;
  onMessage: (msg: Message) => void;
  onTyping: (userId: string, username: string, isTyping: boolean) => void;
  onReactionUpdate: (messageId: string, reactions: Reaction[]) => void;
  onUserOnline: (userId: string, online: boolean) => void;
}

export function useChat({
  projectId,
  token,
  onMessage,
  onTyping,
  onReactionUpdate,
  onUserOnline,
}: UseChatOptions) {
  const wsRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout>>();

  const connect = useCallback(() => {
    if (!projectId || !token) return;
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket(`${WS_BASE}/ws/${projectId}?token=${token}`);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);

    ws.onmessage = (e) => {
      const data: WSEvent = JSON.parse(e.data);
      switch (data.type) {
        case "new_message":       return onMessage(data.message);
        case "typing":            return onTyping(data.user_id, data.username, data.is_typing);
        case "reaction_update":   return onReactionUpdate(data.message_id, data.reactions);
        case "user_online":       return onUserOnline(data.user_id, data.online);
      }
    };

    ws.onclose = () => {
      setConnected(false);
      // Reconnect after 2 s
      reconnectTimer.current = setTimeout(connect, 2000);
    };

    ws.onerror = () => ws.close();
  }, [projectId, token, onMessage, onTyping, onReactionUpdate, onUserOnline]);

  useEffect(() => {
    connect();
    return () => {
      clearTimeout(reconnectTimer.current);
      wsRef.current?.close();
    };
  }, [connect]);

  const send = useCallback((payload: object) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    }
  }, []);

  const sendMessage = useCallback((content: string) => {
    send({ type: "message", content });
  }, [send]);

  const sendTyping = useCallback((isTyping: boolean) => {
    send({ type: "typing", is_typing: isTyping });
  }, [send]);

  const sendReaction = useCallback((messageId: string, emoji: string) => {
    send({ type: "reaction", message_id: messageId, emoji });
  }, [send]);

  return { connected, sendMessage, sendTyping, sendReaction };
}
