import { useState } from "react";
import { PencilLine, PlusCircle } from "lucide-react";

const EMPTY_FORM = { name: "", phone: "", note: "", status: "Warm", followUpDate: "" };
const NOTE_MAX = 300;

export default function LeadForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial || EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!form.phone.trim()) errs.phone = "Phone is required";
    else if (!/^\d{7,15}$/.test(form.phone.trim())) errs.phone = "Digits only, 7–15 characters";
    if (form.note.length > NOTE_MAX) errs.note = `Max ${NOTE_MAX} characters`;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({ ...form, name: form.name.trim(), phone: form.phone.trim() });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white/90 rounded-2xl shadow-[0_12px_28px_rgba(15,23,42,0.08)] border border-slate-200 p-6 flex flex-col gap-4 backdrop-blur-sm"
    >
      <h2 className="font-semibold text-slate-800 text-base mono">
        <span className="inline-flex items-center gap-2">
          {initial ? <PencilLine size={16} /> : <PlusCircle size={16} />}
          {initial ? "Edit Lead" : "Add New Lead"}
        </span>
      </h2>

      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2 sm:col-span-1">
          <label className="block text-xs font-medium text-slate-500 mb-1">Name *</label>
          <input
            value={form.name}
            onChange={set("name")}
            placeholder="Ravi Kumar"
            className={`w-full border rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent ${
              errors.name ? "border-rose-400" : "border-slate-200"
            }`}
          />
          {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name}</p>}
        </div>

        <div className="col-span-2 sm:col-span-1">
          <label className="block text-xs font-medium text-slate-500 mb-1">Phone *</label>
          <input
            value={form.phone}
            onChange={set("phone")}
            placeholder="9876543210"
            inputMode="numeric"
            className={`w-full border rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent ${
              errors.phone ? "border-rose-400" : "border-slate-200"
            }`}
          />
          {errors.phone && <p className="text-xs text-rose-500 mt-1">{errors.phone}</p>}
        </div>

        <div className="col-span-2">
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-medium text-slate-500">Note</label>
            <span
              className={`text-xs mono ${
                form.note.length > NOTE_MAX ? "text-rose-500" : "text-slate-400"
              }`}
            >
              {form.note.length}/{NOTE_MAX}
            </span>
          </div>
          <textarea
            value={form.note}
            onChange={set("note")}
            placeholder="Interested in plan B, call before noon…"
            rows={3}
            className={`w-full border rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent resize-none ${
              errors.note ? "border-rose-400" : "border-slate-200"
            }`}
          />
          {errors.note && <p className="text-xs text-rose-500 mt-1">{errors.note}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Status</label>
          <select
            value={form.status}
            onChange={set("status")}
            className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
          >
            <option>Hot</option>
            <option>Warm</option>
            <option>Cold</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Follow-up Date</label>
          <input
            type="date"
            value={form.followUpDate}
            onChange={set("followUpDate")}
            className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
          />
        </div>
      </div>

      <div className="flex gap-2 mt-1 flex-wrap">
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-semibold hover:opacity-95 transition-opacity"
        >
          {initial ? "Save Changes" : "Add Lead"}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
