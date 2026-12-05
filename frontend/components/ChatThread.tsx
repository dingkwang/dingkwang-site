"use client";

import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";
import { useChat } from "@/lib/useChat";

export const GREETING =
  "Hi! I'm Dingkang's AI assistant. Ask me anything about his work, projects, or experience in AI agents, evals, and autonomous driving.";

export default function ChatThread({ autoFocus = true }: { autoFocus?: boolean }) {
  const { messages, isStreaming, send, endRef } = useChat(GREETING);
  const waiting = isStreaming && messages[messages.length - 1]?.content === "";

  return (
    <>
      <div className="flex-1 overflow-y-auto chat-scrollbar p-5 space-y-4">
        {messages.map((message, index) =>
          message.role === "assistant" && message.content === "" ? null : (
            <ChatMessage key={index} message={message} />
          )
        )}
        {waiting && (
          <div className="flex items-center gap-1 px-3 py-2" aria-label="Assistant is typing">
            <span className="typing-dot w-1.5 h-1.5 bg-accent rounded-full" />
            <span className="typing-dot w-1.5 h-1.5 bg-accent rounded-full" />
            <span className="typing-dot w-1.5 h-1.5 bg-accent rounded-full" />
          </div>
        )}
        <div ref={endRef} />
      </div>
      <div className="border-t border-dark-800 p-4">
        <ChatInput onSend={send} disabled={isStreaming} autoFocus={autoFocus} />
      </div>
    </>
  );
}
