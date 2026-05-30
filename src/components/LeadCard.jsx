import { PencilLine, Trash2, MessageCircle, UserRound, Phone, NotebookPen, AlertTriangle } from "lucide-react";
import StatusBadge from "./StatusBadge";

const TODAY = new Date().toISOString().split("T")[0];

const fmt = (dateStr) => {
  if (!dateStr) return "—";
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}/${y}`;
};

export default function LeadCard({
  lead,
  onEdit,
  onDelete,
  onDeleteConfirm,
  onDeleteCancel,
  deleteConfirmId,
  highlight,
  countryCode,
}) {
  const isOverdue = lead.followUpDate && lead.followUpDate < TODAY;
  const isConfirming = deleteConfirmId === lead.id;
  const waLink = `https://wa.me/${countryCode}${lead.phone}?text=Hey ${encodeURIComponent(lead.name)}, just checking in`;

  return (
    <div
      className={`rounded-2xl p-5 flex flex-col gap-3 transition-all duration-200 border backdrop-blur-sm ${
        highlight
          ? "bg-gradient-to-br from-amber-50 to-orange-50 border-amber-300 shadow-[0_10px_24px_rgba(251,191,36,0.24)]"
          : "bg-white/90 border-slate-200 shadow-[0_8px_24px_rgba(15,23,42,0.06)] hover:shadow-[0_14px_32px_rgba(15,23,42,0.1)]"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-slate-900 text-base leading-tight flex items-center gap-2">
            <UserRound size={16} className="text-slate-400" />
            {lead.name}
          </p>
          <p className="mono text-sm text-slate-500 mt-1 flex items-center gap-2">
            <Phone size={14} className="text-slate-400" />
            {lead.phone}
          </p>
        </div>
        <StatusBadge status={lead.status} />
      </div>

      {lead.note && (
        <p className="text-sm text-slate-600 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-200 flex items-start gap-2 whitespace-pre-wrap">
          <NotebookPen size={14} className="text-slate-400 mt-0.5 shrink-0" />
          {lead.note}
        </p>
      )}

      <div className="flex items-center justify-between mt-1 gap-3 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-slate-500 mono">📅 {fmt(lead.followUpDate)}</span>
          {isOverdue && (
            <span className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
              <AlertTriangle size={11} />
              Overdue
            </span>
          )}
        </div>

        {isConfirming ? (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-600 font-medium">Delete this lead?</span>
            <button
              onClick={() => onDeleteConfirm(lead.id)}
              className="text-xs px-3 py-1.5 rounded-lg bg-rose-500 text-white hover:bg-rose-600 transition-colors font-medium"
            >
              Yes, delete
            </button>
            <button
              onClick={onDeleteCancel}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="flex gap-2 flex-wrap justify-end">
            <button
              onClick={() => onEdit(lead)}
              className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-700 transition-colors font-medium inline-flex items-center gap-1.5"
            >
              <PencilLine size={13} />
              Edit
            </button>
            <button
              onClick={() => onDelete(lead.id)}
              className="text-xs px-3 py-1.5 rounded-lg bg-rose-500 text-white hover:bg-rose-600 transition-colors font-medium inline-flex items-center gap-1.5"
            >
              <Trash2 size={13} />
              Delete
            </button>
            <a
              href={waLink}
              target="_blank"
              rel="noreferrer"
              className="text-xs px-3 py-1.5 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 transition-colors font-medium inline-flex items-center gap-1.5"
            >
              <MessageCircle size={13} />
              WhatsApp
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
