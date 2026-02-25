import { useEffect, useRef } from 'react';
import { authApi, conversationsApi, createWebSocket } from '../services/api';
import type { MessageOut } from '../services/api';
import { useAppStore } from '../store/useAppStore';

export function useBackend() {
  const { setCurrentAgent, loadFromBackend, addIncomingMessage } = useAppStore();
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) return;

    let cancelled = false;

    async function init() {
      try {
        const [me, convs] = await Promise.all([
          authApi.me(),
          conversationsApi.list(),
        ]);
        if (cancelled) return;
        setCurrentAgent(me);
        loadFromBackend(convs);
      } catch {
        // Token invalid or backend down — keep mock data
      }
    }

    init();

    // Delay WebSocket slightly to avoid StrictMode double-invoke issue
    const timer = setTimeout(() => {
      if (cancelled) return;
      const ws = createWebSocket(token);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'new_message') {
            addIncomingMessage(data.message as MessageOut);
          }
        } catch {
          // ignore malformed messages
        }
      };
    }, 100);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, []);
}
