"use client";

import { useEffect, useState } from "react";
import { MessageCircle, X, ChevronLeft } from "lucide-react";
import ChatThread from "./ChatThread";
import { OPEN_CHAT_EVENT } from "@/lib/useChat";

export default function ChatBot() {
  // Starts closed: an open panel covers the hero on desktop and the whole page on mobile.
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const open = () => setIsOpen(true);
    window.addEventListener(OPEN_CHAT_EVENT, open);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, open);
  }, []);

  return (
    <>
      <div
        id="chat"
        role="dialog"
        aria-label="Chat with AI"
        aria-hidden={!isOpen}
        className={`fixed z-50 flex flex-col bg-dark-950/95 backdrop-blur-xl border-dark-700 shadow-[0_0_60px_rgba(0,0,0,0.5)] transition-transform duration-300 ease-in-out inset-0 md:inset-auto md:top-4 md:right-4 md:bottom-4 md:w-[420px] lg:w-[480px] md:border md:rounded-2xl ${
          isOpen ? "translate-x-0" : "translate-x-[calc(100%+2rem)] pointer-events-none"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-dark-800">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <h3 className="text-sm font-semibold text-dark-100">Chat with AI</h3>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1.5 rounded-lg hover:bg-dark-800 transition-colors"
            aria-label="Close chat"
          >
            <X className="w-4 h-4 text-dark-400" />
          </button>
        </div>
        <ChatThread autoFocus={false} />
      </div>

      <button
        onClick={() => setIsOpen(true)}
        className={`fixed z-50 flex items-center gap-1.5 bg-dark-900 border border-dark-700 shadow-lg shadow-black/30 hover:bg-dark-800 transition-all duration-300 bottom-5 right-5 px-4 py-3 rounded-full md:bottom-auto md:right-0 md:top-1/2 md:-translate-y-1/2 md:px-2.5 md:rounded-none md:rounded-l-xl md:border-r-0 ${
          isOpen ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
        aria-label="Open chat"
      >
        <ChevronLeft className="w-4 h-4 text-accent hidden md:block" />
        <MessageCircle className="w-4 h-4 text-accent" />
        <span className="text-sm text-dark-200 md:hidden">Chat</span>
      </button>
    </>
  );
}
