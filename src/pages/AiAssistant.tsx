import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { api } from "../api";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";
import type { SearchFilters } from "../types";

export default function AiAssistant() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    setError("");
    try {
      const filters = await api<SearchFilters>("/services/search-filters", {
        method: "POST",
        body: JSON.stringify({ text: text.trim() }),
      });
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => params.set(key, String(value)));
      if (params.size === 0) {
        setError("I couldn't work that out. Try naming a service, city or price.");
        return;
      }
      navigate(`/services?${params.toString()}`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto mt-16 max-w-md rounded-2xl bg-white p-10 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-brand">
        <Sparkles size={28} />
      </div>
      <h1 className="text-2xl font-bold text-navy">AI Assistant</h1>
      <p className="mt-2 text-slate-600">
        Describe what you need and we'll find the right service.
      </p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-left">
        <Input label="What do you need?" name="text" maxLength={200}
          placeholder="cheap cleaning in Lahore"
          value={text} onChange={(e) => setText(e.target.value)} required />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button type="submit" loading={loading}>Find services</Button>
      </form>
    </div>
  );
}