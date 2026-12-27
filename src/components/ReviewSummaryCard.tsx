import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { api } from "../api";
import type { ReviewSummary } from "../types";

export default function ReviewSummaryCard({ serviceId }: { serviceId: number }) {
  const [summary, setSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    setSummary(null);

    api<ReviewSummary>(`/services/${serviceId}/reviews/summary`, {
      signal: controller.signal,
    })
      .then((data) => setSummary(data.summary))
      .catch((err) => {
        if ((err as Error).name === "AbortError") return;
        setError((err as Error).message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [serviceId]);

  if (loading) return <p className="mb-5 text-sm text-slate-500">Summarising reviews…</p>;
  if (error) return <p className="mb-5 text-sm text-slate-500">{error}</p>;
  if (!summary) return null; // fewer than 3 written reviews

  return (
    <div className="mb-5 rounded-xl bg-blue-50 p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-navy">
        <Sparkles size={16} className="text-brand" /> What customers say
      </p>
      <p className="mt-1 text-sm text-slate-600">{summary}</p>
      <p className="mt-2 text-xs text-slate-500">AI summary of written reviews</p>
    </div>
  );
}