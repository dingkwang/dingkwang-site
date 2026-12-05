import { Mail, Linkedin, Github, BookOpen, Link as LinkIcon } from "lucide-react";
import { profile } from "@/lib/profile";
import OpenChatButton from "./OpenChatButton";

const icons: Record<string, typeof Mail> = {
  Email: Mail,
  LinkedIn: Linkedin,
  Medium: BookOpen,
  GitHub: Github,
};

function Highlighted({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return <>{text}</>;
  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const parts = text.split(new RegExp(`(${escaped.join("|")})`, "g"));
  return (
    <>
      {parts.map((part, i) =>
        terms.includes(part) ? (
          <span key={i} className="text-accent">
            {part}
          </span>
        ) : (
          part
        )
      )}
    </>
  );
}

export default function Hero() {
  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center px-4 pt-16"
    >
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-dark-400/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-dark-300/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-3xl mx-auto text-center">
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-4">
          <span className="gradient-text">{profile.name}</span>
        </h1>

        <p className="text-xl sm:text-2xl text-dark-300 font-medium mb-6">
          {profile.title}
        </p>

        <p className="text-dark-400 text-lg leading-relaxed mb-8 max-w-2xl mx-auto">
          <Highlighted text={profile.summary} terms={profile.highlights} />
        </p>

        <p className="text-dark-500 text-base mb-8">{profile.previously}</p>

        <div className="mb-8">
          <OpenChatButton />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          {profile.links.map((link) => {
            const Icon = icons[link.label] ?? LinkIcon;
            return (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2 px-4 py-2.5 rounded-xl bg-dark-900 border border-dark-800 hover:border-accent/40 hover:bg-dark-800 transition-all duration-200"
                aria-label={link.label}
              >
                <Icon className="w-5 h-5 text-dark-400 group-hover:text-accent transition-colors" />
                <span className="text-sm text-dark-300 group-hover:text-dark-100 transition-colors hidden sm:inline">
                  {link.label}
                </span>
              </a>
            );
          })}
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
        <div className="w-6 h-10 rounded-full border-2 border-dark-700 flex items-start justify-center p-1.5">
          <div className="w-1.5 h-3 bg-dark-500 rounded-full animate-bounce" />
        </div>
      </div>
    </section>
  );
}
