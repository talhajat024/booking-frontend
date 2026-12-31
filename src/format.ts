// "13:00" -> "01:00 PM"
export function to12h(hm: string): string {
  const [h, m] = hm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${suffix}`;
}

// "2026-11-27 09:00:00" -> "Fri, Nov 27, 2026"
export function formatDate(dateTime: string): string {
  const [y, m, d] = dateTime.slice(0, 10).split("-").map(Number);
  // built from local parts, so no timezone shift
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// "2026-11-27 09:00:00" -> "09:00 AM"
export function formatTime(dateTime: string): string {
  return to12h(dateTime.slice(11, 16));
}

// 7260 -> "2h ago"
export function timeAgo(seconds: number): string {
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

// today as "YYYY-MM-DD" in the browser's local time
export function todayLocal(): string {
  const n = new Date();
  const p = (v: number) => String(v).padStart(2, "0");
  return `${n.getFullYear()}-${p(n.getMonth() + 1)}-${p(n.getDate())}`;
}