"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface Message {
  role: "user" | "assistant";
  content: string;
}

export const OPEN_CHAT_EVENT = "open-chat";
export const MAX_MESSAGE_LENGTH = 2000;

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const CONNECT_ERROR =
  "Sorry, I'm having trouble connecting right now. Please try again later.";

function appendToLast(prev: Message[], text: string): Message[] {
  const last = prev[prev.length - 1];
  if (last?.role !== "assistant") return prev;
  return [...prev.slice(0, -1), { ...last, content: last.content + text }];
}

export function useChat(greeting: string) {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: greeting },
  ]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [sessionId] = useState(
    () => `session_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`
  );
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = useCallback(
    async (content: string) => {
      setMessages((prev) => [
        ...prev,
        { role: "user", content },
        { role: "assistant", content: "" },
      ]);
      setIsStreaming(true);

      try {
        const response = await fetch(`${API_URL}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: content, session_id: sessionId }),
        });
        if (response.status === 429) {
          setMessages((prev) =>
            appendToLast(prev, "You're sending messages too quickly. Please wait a minute and try again.")
          );
          return;
        }
        if (!response.ok || !response.body) {
          throw new Error(`HTTP ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split("\n\n");
          buffer = events.pop() || "";
          for (const event of events) {
            for (const line of event.split("\n")) {
              if (!line.startsWith("data: ")) continue;
              try {
                const data = JSON.parse(line.slice(6));
                if ((data.type === "text" || data.type === "error") && data.content) {
                  setMessages((prev) => appendToLast(prev, data.content));
                }
              } catch {
                // Ignore malformed SSE frames.
              }
            }
          }
        }
      } catch (error) {
        console.error("Chat error:", error);
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          return last?.role === "assistant" && last.content === ""
            ? appendToLast(prev, CONNECT_ERROR)
            : prev;
        });
      } finally {
        setIsStreaming(false);
      }
    },
    [sessionId]
  );

  return { messages, isStreaming, send, endRef };
}
