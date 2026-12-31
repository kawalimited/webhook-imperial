import type { WebhookStatus } from "@/types/webhook";

export function StatusBadge({ status }: { status: WebhookStatus }) {
  const configured = status === "CONFIGURED";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${
        configured
          ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
          : "border-imperial-red/40 bg-imperial-red/10 text-red-300"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          configured ? "bg-emerald-400" : "bg-imperial-red"
        }`}
      />
      {status}
    </span>
  );
}
