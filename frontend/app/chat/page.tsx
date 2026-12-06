import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import ChatThread from "@/components/ChatThread";

export default function ChatPage() {
  return (
    <div className="flex flex-col h-screen bg-dark-950">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-dark-800 bg-dark-900/80 backdrop-blur-sm">
        <Link
          href="/"
          className="p-2 rounded-lg hover:bg-dark-800 transition-colors"
          aria-label="Back to home"
        >
          <ArrowLeft className="w-5 h-5 text-dark-300" />
        </Link>
        <div>
          <h1 className="text-lg font-semibold text-dark-100">Chat with AI</h1>
          <p className="text-sm text-dark-400">
            Ask about Dingkang&apos;s work and projects
          </p>
        </div>
      </div>
      <div className="flex-1 flex flex-col min-h-0 max-w-3xl w-full mx-auto">
        <ChatThread />
      </div>
    </div>
  );
}
