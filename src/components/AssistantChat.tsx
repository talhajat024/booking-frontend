import { useEffect,useState,useRef } from "react";
import { Bot, CircleDollarSign, Paperclip, Scissors, Search, Send, Star } from "lucide-react";
import { api } from "../api";
import { useAuth } from "../auth/AuthContext";
import AssistantServiceCard from "./AssistantServiceCard";
import BookingProposalCard from "./BookingProposalCard";
import type { AssistantReply, BookingProposal, ServiceListItem, ChatTurn } from "../types";


type Message = { from: "user" | "ai"; text: string; services?: ServiceListItem[]; proposal?: BookingProposal | null };

const SUGGESTIONS = [
  { text: "Find a haircut in Lahore", icon: Scissors },
  { text: "Find a cleaning service", icon: Search },
  { text: "What are your cheapest services?", icon: CircleDollarSign },
  { text: "Top-rated services", icon: Star },
];

export default function AssistantChat(){
    const {user}= useAuth();
     const [text, setText] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  // keep the newest message in view
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, loading]);

  async function ask(question: string) {
    if (!question || loading) return;
    const history: ChatTurn[] = messages
      .slice(-6)
      .map((m) => ({ from: m.from, text: m.text.slice(0, 1000) }));
    setMessages((prev) => [...prev, { from: "user", text: question }]);
    setText("");
    setError("");
    setLoading(true);
    try {
        const { reply, services, proposal } = await api<AssistantReply>("/services/assistant", {
        method: "POST",
        body: JSON.stringify({ text: question, history }),
      });
      setMessages((prev) => [...prev, { from: "ai", text: reply, services, proposal }]);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    ask(text.trim());
  }

   return (
    <div className="grid overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-sm lg:grid-cols-[280px_1fr]">
      <aside className="hidden flex-col border-r border-blue-100 bg-surface p-6 lg:flex">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-blue-100 text-brand">
          <Bot size={52} />
        </div>
        <h1 className="mt-4 text-center text-xl font-bold text-navy">Servora AI Assistant</h1>
        <p className="mt-2 text-center text-sm text-slate-500">
          Your smart assistant to find services and get answers.
        </p>

        <div className="my-5 h-px bg-blue-100" />

        <p className="text-sm font-semibold text-navy">Try asking about:</p>
        <div className="mt-3 space-y-2">
          {SUGGESTIONS.map(({ text: suggestion, icon: Icon }) => (
            <button
              key={suggestion}
              type="button"
              disabled={loading}
              onClick={() => ask(suggestion)}
              className="flex w-full items-center gap-3 rounded-full border border-blue-100 bg-white px-4 py-2 text-left text-sm text-navy hover:border-brand disabled:opacity-60"
            >
              <Icon size={16} className="shrink-0 text-brand" /> {suggestion}
            </button>
          ))}
        </div>

        {/* DEMO: there is no support page yet */}
        <div className="mt-6 rounded-xl bg-blue-100/70 p-4 text-center">
          <p className="font-semibold text-navy">Need help?</p>
          <button type="button" title="Coming soon" className="mt-1 text-sm font-medium text-brand">
            Contact Support →
          </button>
        </div>
      </aside>

      <section className="flex h-[640px] min-w-0 flex-col p-6">
        <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto">
          <div>
            <h2 className="text-3xl font-bold text-navy">
              Hello {user?.name.split(" ")[0]}! <span aria-hidden="true">👋</span>
            </h2>
            <p className="mt-1 text-lg text-slate-500">How can I help you today?</p>
          </div>

          {messages.map((m, i) =>
            m.from === "user" ? (
              <p key={i} className="ml-auto w-fit max-w-[80%] rounded-2xl bg-brand px-4 py-3 text-sm text-white">
                {m.text}
              </p>
            ) : (
              <div key={i} className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-brand">
                  <Bot size={20} />
                </span>
                <div className="max-w-[80%] space-y-2 rounded-2xl bg-surface p-3">
                  <p className="px-1 text-sm text-navy">{m.text}</p>
                  {m.services?.map((s) => <AssistantServiceCard key={s.id} service={s} />)}
                  {m.proposal && user?.role === "customer" && (
                    <BookingProposalCard
                      proposal={m.proposal}
                      service={m.services?.find((s) => s.id === m.proposal?.serviceId)}
                    />
                  )}
                </div>
              </div>
            ),
          )}

          {loading && <p className="text-sm text-slate-500">Thinking…</p>}
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex items-center gap-3 rounded-2xl border border-blue-100 p-2 focus-within:border-brand">
          {/* DEMO: attachments are not supported */}
          <button type="button" disabled title="Coming soon" aria-label="Attach file" className="p-2 text-slate-400">
            <Paperclip size={20} />
          </button>
          <input
            aria-label="Your message"
            value={text}
            maxLength={200}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type your message..."
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
          <button
            type="submit"
            disabled={loading || !text.trim()}
            aria-label="Send"
            className="rounded-full bg-brand p-3 text-white disabled:opacity-50"
          >
            <Send size={18} />
          </button>
        </form>
      </section>
    </div>
  );

}