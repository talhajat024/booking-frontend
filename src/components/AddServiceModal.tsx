import { useEffect, useState } from "react";
import { Sparkles, X } from "lucide-react";
import { Input } from "./ui/Input";
import { Button } from "./ui/Button";
import { CURRENCY_SYMBOL, PRICE_UNIT_LABELS } from "../price-units";
import { api } from "../api";
import type { DescriptionDraft, OwnerService, PriceUnit } from "../types";

type Props = {
  businessId: number;
  service?:OwnerService; // present = edit mode
  onClose: () => void;
  onSaved: (service: OwnerService) => void;
};

export default function AddServiceModal({ businessId,service, onClose, onSaved  }: Props) {

  const [name, setName] = useState(service?.name ?? "");
  const [duration, setDuration] = useState(String(service?.durationMinutes ?? 60));
  const [price, setPrice] = useState(String(service?.price ?? ""));
  const [priceUnit, setPriceUnit] = useState<PriceUnit>(service?.priceUnit ?? "session");
  const [description, setDescription] = useState(service?.description ?? "");


  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [drafting, setDrafting] = useState(false);
  const [draftError, setDraftError] = useState("");

 useEffect(() => {
  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape" && !submitting) onClose();
  }
  document.addEventListener("keydown", onKeyDown);
  return () => document.removeEventListener("keydown", onKeyDown);
}, [submitting, onClose]);

async function handleSubmit(e: { preventDefault: () => void }) {
  e.preventDefault();
  setSubmitting(true);
  setError("");
  try {
  const text = description.trim();
  const saved = await api<OwnerService>(
    service ? `/services/${service.id}` : `/businesses/${businessId}/services`,
    {
      method: service ? "PATCH" : "POST",
      body: JSON.stringify({
        name: name.trim(),
        durationMinutes: Number(duration),
        price: Number(price),
        priceUnit,
        // on edit, send "" so a cleared description gets saved
        description: service ? text : text || undefined,
      }),
    },
  );
  onSaved(saved);
  } catch (err) {
    setError((err as Error).message);
    setSubmitting(false);
  }
}

async function handleDraft() {
  if (description.trim() && !window.confirm("Replace your current description?")) return;
  setDrafting(true);
  setDraftError("");
  try {
    const draft = await api<DescriptionDraft>(
      `/businesses/${businessId}/services/description-draft`,
      { method: "POST", body: JSON.stringify({ name: name.trim() }) },
    );
    setDescription(draft.description);
  } catch (err) {
    setDraftError((err as Error).message);
  } finally {
    setDrafting(false);
  }
}

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-navy/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-service-title"
        className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-lg"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="add-service-title" className="text-xl font-bold text-navy">
           {service ? "Edit Service" : "Add New Service"}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close"
            className="rounded-full p-1 text-slate-500 hover:bg-slate-100" disabled={submitting}>
            <X size={18} />
          </button>
        </div>

        <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
          <Input label="Service name" name="name" required maxLength={150}
            value={name} onChange={(e) => setName(e.target.value)} />

          <Input label="Duration (minutes)" name="duration" type="number" required
            min={5} step={1} value={duration} onChange={(e) => setDuration(e.target.value)} />

          <div className="grid grid-cols-2 gap-3">
            <Input label={`Price (${CURRENCY_SYMBOL})`} name="price" type="number" required
              min={0} step={0.01} value={price} onChange={(e) => setPrice(e.target.value)} />
            <div>
              <label htmlFor="priceUnit" className="mb-1 block text-sm font-medium text-navy">
                Price unit
              </label>
              <select id="priceUnit" value={priceUnit}
                onChange={(e) => setPriceUnit(e.target.value as PriceUnit)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20">
                {Object.entries(PRICE_UNIT_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="description" className="block text-sm font-medium text-navy">
              Description (optional)
            </label>
            <button type="button" onClick={handleDraft}
              disabled={!name.trim() || drafting || submitting}
              className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline disabled:cursor-not-allowed disabled:opacity-50 disabled:no-underline">
              <Sparkles size={14} /> {drafting ? "Drafting…" : "Draft with AI"}
            </button>
          </div>
          <textarea id="description" rows={4} maxLength={1000} readOnly={drafting}
            value={description} onChange={(e) => setDescription(e.target.value)}
            className="w-full resize-none rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
          {draftError && <p className="mt-1 text-sm text-red-600">{draftError}</p>}
        </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
        <Button type="submit" loading={submitting} disabled={drafting}>
          {service ? "Save Changes" : "Save Service"}
        </Button>
        </form>
      </div>
    </div>
  );
}