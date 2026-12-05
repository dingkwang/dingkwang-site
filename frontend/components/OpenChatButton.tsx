"use client";

import { MessageCircle } from "lucide-react";
import { OPEN_CHAT_EVENT } from "@/lib/useChat";

export default function OpenChatButton() {
  return (
    <button
      onClick={() => window.dispatchEvent(new Event(OPEN_CHAT_EVENT))}
      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-accent text-white font-medium hover:bg-accent-light transition-colors"
    >
      <MessageCircle className="w-5 h-5" />
      Ask my AI assistant
    </button>
  );
}
