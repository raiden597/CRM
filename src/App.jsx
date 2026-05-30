import { useState, useEffect, useCallback, useMemo } from "react";
import { CheckCircle2, Flame, ListFilter, Download, Search, SortAsc } from "lucide-react";
import LeadCard from "./components/LeadCard";
import LeadForm from "./components/LeadForm";

const API = "";

export default function App() {
  const [leads, setLeads] = useState([]);
  const [todayLeads, setTodayLeads] = useState([]);
  const [editingLead, setEditingLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null); // { msg, type: "success" | "error" }
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(null); // null | "Hot" | "Warm" | "Cold" | "Today"
  const [sort, setSort] = useState("newest"); // newest | oldest | name | followup
  const [countryCode, setCountryCode] = useState(() => localStorage.getItem("crm_cc") || "91");
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const showToast = useCallback((msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  }, []);

  const fetchAll = useCallback(async () => {
    try {
      const [allRes, todayRes] = await Promise.all([
        fetch(`${API}/leads`),
        fetch(`${API}/followups/today`),
      ]);
      if (!allRes.ok || !todayRes.ok) throw new Error("Server error");
      setLeads(await allRes.json());
      setTodayLeads(await todayRes.json());
    } catch {
      showToast("Failed to load leads. Check your connection.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const addLead = async (form) => {
    const tempId = `temp-${Date.now()}`;
    setLeads((prev) => [{ ...form, id: tempId }, ...prev]);
    try {
      const res = await fetch(`${API}/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      await fetchAll();
      showToast("Lead added!");
    } catch {
      setLeads((prev) => prev.filter((l) => l.id !== tempId));
      showToast("Failed to add lead.", "error");
    }
  };

  const updateLead = async (form) => {
    const id = editingLead.id;
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...form } : l)));
    setTodayLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...form } : l)));
    setEditingLead(null);
    try {
      const res = await fetch(`${API}/leads/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      await fetchAll();
      showToast("Lead updated!");
    } catch {
      await fetchAll();
      showToast("Failed to update lead.", "error");
    }
  };

  const deleteLead = async (id) => {
    setDeleteConfirmId(null);
    setLeads((prev) => prev.filter((l) => l.id !== id));
    setTodayLeads((prev) => prev.filter((l) => l.id !== id));
    try {
      const res = await fetch(`${API}/leads/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      showToast("Lead deleted.");
    } catch {
      await fetchAll();
      showToast("Failed to delete lead.", "error");
    }
  };

  const exportCSV = () => {
    const headers = ["Name", "Phone", "Status", "Note", "Follow-up Date"];
    const rows = leads.map((l) => [l.name, l.phone, l.status, l.note, l.followUpDate]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "leads.csv";
    a.click();
  };

  const saveCountryCode = (val) => {
    const cleaned = val.replace(/\D/g, "").slice(0, 4);
    setCountryCode(cleaned);
    localStorage.setItem("crm_cc", cleaned);
  };

  const todayIds = useMemo(() => new Set(todayLeads.map((l) => l.id)), [todayLeads]);

  const filtered = useMemo(() => {
    let result = [...leads];

    if (statusFilter === "Today") {
      result = result.filter((l) => todayIds.has(l.id));
    } else if (statusFilter) {
      result = result.filter((l) => l.status === statusFilter);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (l) => l.name.toLowerCase().includes(q) || l.phone.includes(q)
      );
    }

    switch (sort) {
      case "oldest":  result.sort((a, b) => Number(a.id) - Number(b.id)); break;
      case "name":    result.sort((a, b) => a.name.localeCompare(b.name)); break;
      case "followup":result.sort((a, b) => (a.followUpDate || "9999") < (b.followUpDate || "9999") ? -1 : 1); break;
      default:        result.sort((a, b) => Number(b.id) - Number(a.id));
    }

    return result;
  }, [leads, statusFilter, search, sort, todayIds]);

  const hotCount  = leads.filter((l) => l.status === "Hot").length;
  const warmCount = leads.filter((l) => l.status === "Warm").length;
  const coldCount = leads.filter((l) => l.status === "Cold").length;

  const STAT_CARDS = [
    { label: "Hot",   count: hotCount,          color: "text-rose-600",   active: "ring-rose-300 bg-rose-50" },
    { label: "Warm",  count: warmCount,          color: "text-amber-600",  active: "ring-amber-300 bg-amber-50" },
    { label: "Cold",  count: coldCount,          color: "text-sky-600",    active: "ring-sky-300 bg-sky-50" },
    { label: "Today", count: todayLeads.length,  color: "text-violet-600", active: "ring-violet-300 bg-violet-50" },
  ];

  return (
    <div className="min-h-screen py-8 px-4 app-shell">
      <div className="max-w-4xl mx-auto flex flex-col gap-6">

        {/* ── Header ── */}
        <div className="bg-white/80 border border-slate-200 rounded-2xl px-5 py-4 shadow-[0_10px_26px_rgba(15,23,42,0.08)] backdrop-blur-sm flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900 mono tracking-tight flex items-center gap-2">
              <CheckCircle2 size={22} className="text-violet-600" />
              Lead CRM
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">WhatsApp follow-up tracker</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-1.5" title="WhatsApp country code">
              <span className="text-xs text-slate-400 mono">+</span>
              <input
                value={countryCode}
                onChange={(e) => saveCountryCode(e.target.value)}
                className="w-14 border border-slate-200 rounded-lg px-2 py-1 text-xs mono text-center focus:outline-none focus:ring-2 focus:ring-violet-400"
                placeholder="91"
                maxLength={4}
                inputMode="numeric"
              />
            </div>
            <button
              onClick={exportCSV}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors inline-flex items-center gap-1.5 font-medium"
            >
              <Download size={13} />
              Export CSV
            </button>
            <span className="mono text-xs bg-slate-900 text-white px-3 py-1.5 rounded-full">
              {leads.length} leads
            </span>
          </div>
        </div>

        {/* ── Stats — clickable filters ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {STAT_CARDS.map(({ label, count, color, active }) => (
            <button
              key={label}
              onClick={() => setStatusFilter((f) => (f === label ? null : label))}
              className={`rounded-xl border px-3 py-2.5 shadow-sm text-left transition-all ${
                statusFilter === label
                  ? `${active} ring-2`
                  : "bg-white/85 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <p className="text-xs text-slate-500 mono">{label}</p>
              <p className={`text-lg font-semibold ${color}`}>{count}</p>
            </button>
          ))}
        </div>

        {/* ── Add / Edit Form ── */}
        {editingLead ? (
          <LeadForm
            key={editingLead.id}
            initial={editingLead}
            onSave={updateLead}
            onCancel={() => setEditingLead(null)}
          />
        ) : (
          <LeadForm onSave={addLead} />
        )}

        {/* ── Today's Follow-ups (hidden when a filter/search is active) ── */}
        {!statusFilter && !search && todayLeads.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-base font-semibold text-amber-700 mono inline-flex items-center gap-2">
                <Flame size={16} />
                Today's Follow-ups
              </span>
              <span className="bg-amber-500 text-white text-xs font-bold px-2 py-0.5 rounded-full mono">
                {todayLeads.length}
              </span>
            </div>
            <div className="flex flex-col gap-3">
              {todayLeads.map((lead) => (
                <LeadCard
                  key={lead.id}
                  lead={lead}
                  highlight
                  countryCode={countryCode}
                  onEdit={setEditingLead}
                  onDelete={setDeleteConfirmId}
                  deleteConfirmId={deleteConfirmId}
                  onDeleteConfirm={deleteLead}
                  onDeleteCancel={() => setDeleteConfirmId(null)}
                />
              ))}
            </div>
          </section>
        )}

        {/* ── All Leads ── */}
        <section>
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <p className="text-sm font-semibold text-slate-500 mono uppercase tracking-wider inline-flex items-center gap-2">
              <ListFilter size={14} />
              {statusFilter ? `${statusFilter} Leads` : "All Leads"}
              {(search || statusFilter) && (
                <span className="text-xs normal-case font-normal text-slate-400">
                  ({filtered.length} shown)
                </span>
              )}
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative">
                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name or phone…"
                  className="pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-violet-400 w-44"
                />
              </div>
              <div className="relative">
                <SortAsc size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-violet-400 appearance-none cursor-pointer"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="name">Name A–Z</option>
                  <option value="followup">Follow-up date</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <p className="text-slate-400 text-sm text-center py-10">Loading…</p>
          ) : filtered.length === 0 ? (
            <div className="bg-white/90 rounded-2xl border border-slate-200 p-10 text-center shadow-[0_8px_24px_rgba(15,23,42,0.06)]">
              <p className="text-4xl mb-2">{leads.length === 0 ? "📭" : "🔍"}</p>
              <p className="text-slate-500 text-sm">
                {leads.length === 0
                  ? "No leads yet. Add your first one above."
                  : "No leads match your search."}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filtered.map((lead) => (
                <LeadCard
                  key={lead.id}
                  lead={lead}
                  highlight={false}
                  countryCode={countryCode}
                  onEdit={setEditingLead}
                  onDelete={setDeleteConfirmId}
                  deleteConfirmId={deleteConfirmId}
                  onDeleteConfirm={deleteLead}
                  onDeleteCancel={() => setDeleteConfirmId(null)}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* ── Toast ── */}
      {toast && (
        <div
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 text-white text-sm px-5 py-2.5 rounded-full shadow-lg mono ${
            toast.type === "error" ? "bg-rose-600" : "bg-slate-900"
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
