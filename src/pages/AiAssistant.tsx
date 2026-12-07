import { Sparkles } from "lucide-react";

export default function AiAssistant() {
  return (
    <div className="mx-auto mt-16 max-w-md rounded-2xl bg-white p-10 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-brand">
        <Sparkles size={28} />
      </div>
      <h1 className="text-2xl font-bold text-navy">AI Assistant</h1>
      <p className="mt-2 text-slate-600">
        Describe what you need and we'll find the right service. Coming soon.
      </p>
    </div>
  );
}