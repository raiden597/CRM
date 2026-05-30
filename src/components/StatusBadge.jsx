const STATUS_STYLES = {
  Hot: "bg-rose-100 text-rose-700 border border-rose-200",
  Warm: "bg-amber-100 text-amber-700 border border-amber-200",
  Cold: "bg-sky-100 text-sky-700 border border-sky-200",
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`text-xs font-semibold px-2.5 py-1 rounded-full mono tracking-wide ${
        STATUS_STYLES[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}
