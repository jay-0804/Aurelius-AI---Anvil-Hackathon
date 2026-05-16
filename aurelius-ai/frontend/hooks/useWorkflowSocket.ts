"use client";

import { useEffect, useRef, useState } from "react";
import { wsUrl } from "@/lib/api";

export type LiveEvent = {
  type: string;
  workflow_id?: string;
  payload?: Record<string, unknown>;
};

export function useWorkflowSocket(workflowId: string | null) {
  const [events, setEvents] = useState<LiveEvent[]>([]);
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!workflowId) return;

    const ws = new WebSocket(wsUrl(workflowId));
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data) as LiveEvent;
        if (data.type === "ping") return;
        setEvents((prev) => [...prev.slice(-199), data]);
      } catch {
        /* ignore */
      }
    };

    return () => {
      ws.close();
    };
  }, [workflowId]);

  return { events, connected };
}
