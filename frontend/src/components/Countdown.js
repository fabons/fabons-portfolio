import { useEffect, useState } from "react";

const left = (end) => Math.max(0, new Date(end).getTime() - Date.now());

const fmt = (ms, compact) => {
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = String(Math.floor((s % 86400) / 3600)).padStart(2, "0");
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const sec = String(s % 60).padStart(2, "0");
  if (compact) return d > 0 ? `${d}d ${h}h left` : `${h}:${m}:${sec} left`;
  return `${d > 0 ? `${d}d ` : ""}${h}:${m}:${sec}`;
};

export const Countdown = ({ end, compact = false, className = "", testId }) => {
  const valid = end && !Number.isNaN(new Date(end).getTime());
  const [ms, setMs] = useState(valid ? left(end) : 0);
  useEffect(() => {
    if (!valid) return undefined;
    setMs(left(end));
    const t = setInterval(() => setMs(left(end)), 1000);
    return () => clearInterval(t);
  }, [end, valid]);
  if (!valid || ms <= 0) return null;
  return (
    <span className={className} data-testid={testId}>
      {compact ? fmt(ms, true) : <>Sale ends in <span className="tabular-nums">{fmt(ms, false)}</span></>}
    </span>
  );
};

export const saleActive = (w) => !!w?.discount && (!w.discount_ends || left(w.discount_ends) > 0);
