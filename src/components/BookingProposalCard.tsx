import { useState } from "react";
import { api } from "../api";
import { Button } from "./ui/Button";
import type { Booking, BookingProposal, ServiceListItem } from "../types";

type Props = { proposal: BookingProposal; service?: ServiceListItem };

export default function BookingProposalCard({ proposal, service }: Props) {
  const [loading, setLoading] = useState(false);
  const [booked, setBooked] = useState(false);
  const [error, setError] = useState("");

  async function confirm() {
    setLoading(true);
    setError("");
    try {
      await api<Booking>("/bookings", {
        method: "POST",
        body: JSON.stringify({ serviceId: proposal.serviceId, startTime: proposal.start }),
      });
      setBooked(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2 rounded-xl border border-blue-100 bg-white p-4">
      <p className="text-sm font-semibold text-navy">
        {service ? `${service.name} at ${service.businessName}` : "Your booking"}
      </p>
      <p className="text-sm text-slate-500">{proposal.start}</p>
      {booked ? (
        <p className="text-sm font-medium text-teal">Booked. You can see it in My Bookings.</p>
      ) : (
        <Button type="button" loading={loading} onClick={confirm}>
          Confirm booking
        </Button>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}