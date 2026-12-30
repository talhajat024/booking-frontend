import React, { useEffect,useRef,useState } from "react";
import { Bot, Paperclip, Send, Sparkles, X } from "lucide-react";
import { api } from "../api";
import { useAuth } from "../auth/AuthContext";
import type { OwnerAssistantReply } from "../types";

type Message = { from: "user" | "ai"; text: string };

const EXAMPLES = [
    "How many bookings did I get in the last 30 days?",
    "Which service is performing best?",
    "What's my total earnings?",
];

const CHIPS = [
  { label: "My earnings", question: "What's my total earnings?" },
  { label: "Top services", question: "What are my top services?" },
  { label: "Customer stats", question: "How many customers did I have?" },
];

export default function OwnerAssistant(){

    const {user} = useAuth();
    const [open,setOpen] = useState(false);
    const [text,setText] = useState("");
    const [messages,setMessages] = useState<Message[]>([]);
    const [loading,setLoading]= useState(false);
    const [error,setError]=useState("");
    const listRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
    }, [messages, loading, open]);

    async function ask(question:string) {
        if(!question || loading) return;
        setMessages((prev) => [...prev, { from: "user", text: question }]);
        setText("");
        setError("");
        setLoading(true);
        try {
          const { reply } = await api<OwnerAssistantReply>("/bookings/owner/assistant", {
            method: "POST",
            body: JSON.stringify({ text: question }),
          });
          setMessages((prev) => [...prev, { from: "ai", text: reply }]);
        } catch (err) {
          setError((err as Error).message);
        } finally {
          setLoading(false);
        }
    }

    function handleSubmit(e:React.FormEvent){
        e.preventDefault();
        ask(text.trim());
    }

    return(
        <>
        <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-navy/90"
      >
        Ask about last 30 days <Sparkles size={16} />
      </button>

      {open && (
         <aside className="fixed bottom-4 right-4 top-20 z-40 flex w-[calc(100%-2rem)] max-w-sm flex-col rounded-2xl border border-blue-100 bg-white shadow-xl">
          <header className="border-b border-blue-100 p-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-navy">
                <Sparkles size={20} className="text-brand" /> AI Business Assistant
              </h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="p-1 text-slate-500 hover:text-navy">
                <X size={20} />
              </button>
            </div>
            <p className="mt-2 text-sm text-slate-500">
              Ask about your business performance, bookings, or services.
            </p>
          </header>

          <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto p-4">
            <div className="flex items-start gap-2">
              <Bot size={24} className="shrink-0 text-brand" />
              <div className="rounded-2xl bg-surface p-3 text-sm text-navy">
                <p>Hi {user?.name.split(" ")[0]}! 👋 You can ask me things like:</p>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {EXAMPLES.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </div>
            </div>

            {messages.map((m, i) =>
              m.from === "user" ? (
                <p key={i} className="ml-auto w-fit max-w-[80%] rounded-2xl bg-brand px-4 py-3 text-sm text-white">
                  {m.text}
                </p>
              ) : (
                <div key={i} className="flex items-start gap-2">
                  <Bot size={24} className="shrink-0 text-brand" />
                  <p className="rounded-2xl bg-surface p-3 text-sm text-navy">{m.text}</p>
                </div>
              ),
            )}

            {loading && <p className="text-sm text-slate-500">Thinking…</p>}
            {error && <p className="text-sm text-red-600">{error}</p>}
          </div>

          <div className="flex flex-wrap gap-2 border-t border-blue-100 p-4">
            {CHIPS.map((c) => (
              <button
                key={c.label}
                type="button"
                disabled={loading}
                onClick={() => ask(c.question)}
                className="rounded-full border border-blue-100 bg-surface px-3 py-1.5 text-xs font-medium text-navy hover:border-brand disabled:opacity-60"
              >
                {c.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="m-4 mt-0 flex items-center gap-2 rounded-xl border border-blue-100 p-2 focus-within:border-brand">
            {/* DEMO: attachments are not supported */}
            <button type="button" disabled title="Coming soon" aria-label="Attach file" className="p-2 text-slate-400">
              <Paperclip size={18} />
            </button>
            <input
              aria-label="Your question"
              value={text}
              maxLength={200}
              onChange={(e) => setText(e.target.value)}
              placeholder="Ask anything..."
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
            <button type="submit" disabled={loading || !text.trim()} aria-label="Send" className="rounded-lg bg-brand p-2.5 text-white disabled:opacity-50">
              <Send size={18} />
            </button>
          </form>
        </aside>
      )}
        </>
    )
}

