export const STATUS_COLORS = {
  "EM TRANSITO": "bg-sky-500/20 text-sky-200 border-sky-500/50",
  "ENTREGUE": "bg-emerald-500/20 text-emerald-200 border-emerald-500/50",
  "ATRASADO": "bg-yellow-500/20 text-yellow-200 border-yellow-500/50",
  "EXTRAVIADO": "bg-red-500/20 text-red-200 border-red-500/50"
};

export function getStatusClasses(status) {
  const base = "inline-flex items-center px-2 py-0.5 rounded-full border text-[11px] font-medium";
  const custom = STATUS_COLORS[status] || "bg-slate-700/40 text-slate-200 border-slate-600";
  return base + " " + custom;
}
