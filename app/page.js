"use client";
import { useState, useEffect, useCallback } from "react";

// ── Constants ──────────────────────────────────────────────────────────────
const STATUS = {
  pending:      { label: "Pending",     text: "text-amber-600",  bg: "bg-amber-50",  border: "border-amber-300" },
  "in-progress":{ label: "In Progress", text: "text-blue-600",   bg: "bg-blue-50",   border: "border-blue-300"  },
  completed:    { label: "Completed",   text: "text-emerald-600",bg: "bg-emerald-50",border: "border-emerald-300"},
  cancelled:    { label: "Cancelled",   text: "text-slate-400",  bg: "bg-slate-100", border: "border-slate-300" },
};
const PRIORITY = {
  high:   { label: "High",   dot: "bg-red-400"    },
  medium: { label: "Medium", dot: "bg-amber-400"  },
  low:    { label: "Low",    dot: "bg-slate-300"  },
};
const EMPTY = { title:"", subject:"", description:"", dueDate:"", status:"pending", priority:"medium" };

// ── Helpers ────────────────────────────────────────────────────────────────
const fmt = (iso) => iso ? new Date(iso).toLocaleDateString("en-GB", { day:"2-digit", month:"short", year:"numeric" }) : "—";
const daysUntil = (d) => d ? Math.ceil((new Date(d) - new Date()) / 86400000) : null;
const isOverdue = (a) => a.dueDate && daysUntil(a.dueDate) < 0 && a.status !== "completed";

async function apiFetch(url, opts = {}) {
  const r = await fetch(url, { headers: { "Content-Type": "application/json" }, ...opts, body: opts.body ? JSON.stringify(opts.body) : undefined });
  return r.json();
}

// ══════════════════════════════════════════════════════════════════════════
export default function Dashboard() {
  const [data, setData]           = useState([]);
  const [loading, setLoading]     = useState(true);
  const [filterStatus, setFS]     = useState("all");
  const [filterPriority, setFP]   = useState("all");
  const [search, setSearch]       = useState("");
  const [modal, setModal]         = useState(null);   // null | "create" | assignment
  const [detail, setDetail]       = useState(null);
  const [delTarget, setDelTarget] = useState(null);
  const [form, setForm]           = useState(EMPTY);
  const [formErr, setFormErr]     = useState([]);
  const [saving, setSaving]       = useState(false);
  const [toast, setToast]         = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const p = new URLSearchParams();
    if (filterStatus !== "all")   p.set("status", filterStatus);
    if (filterPriority !== "all") p.set("priority", filterPriority);
    if (search) p.set("search", search);
    const res = await apiFetch(`/api/assignments?${p}`);
    if (res.success) setData(res.data);
    setLoading(false);
  }, [filterStatus, filterPriority, search]);

  useEffect(() => { load(); }, [load]);

  function showToast(msg, type = "ok") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  function openCreate() { setForm(EMPTY); setFormErr([]); setModal("create"); }
  function openEdit(a)  { setForm({ title:a.title, subject:a.subject, description:a.description, dueDate:a.dueDate, status:a.status, priority:a.priority }); setFormErr([]); setModal(a); }

  async function handleSave() {
    if (!form.title.trim()) { setFormErr(["Title is required."]); return; }
    setSaving(true);
    const isEdit = modal !== "create";
    const res = await apiFetch(isEdit ? `/api/assignments/${modal.id}` : "/api/assignments", { method: isEdit ? "PUT" : "POST", body: form });
    setSaving(false);
    if (res.success) { setModal(null); showToast(isEdit ? "Assignment updated!" : "Assignment created!"); load(); }
    else setFormErr(res.errors || [res.message]);
  }

  async function handleDelete(id) {
    const res = await apiFetch(`/api/assignments/${id}`, { method: "DELETE" });
    if (res.success) { setDelTarget(null); setDetail(null); showToast("Assignment deleted.", "err"); load(); }
  }

  const all   = data;
  const stats = [
    { label: "Total",       val: all.length,                                              color: "text-ink" },
    { label: "Pending",     val: all.filter(a=>a.status==="pending").length,              color: "text-amber-500" },
    { label: "In Progress", val: all.filter(a=>a.status==="in-progress").length,          color: "text-blue-500" },
    { label: "Completed",   val: all.filter(a=>a.status==="completed").length,            color: "text-emerald-500" },
    { label: "Overdue",     val: all.filter(isOverdue).length,                            color: "text-red-500" },
  ];

  return (
    <div className="flex min-h-screen bg-cream font-sans">

      {/* ── Sidebar ── */}
      <aside className="w-56 shrink-0 bg-ink flex flex-col py-7 px-4 sticky top-0 h-screen overflow-y-auto">
        <div className="flex items-center gap-3 px-2 pb-6 border-b border-ink-light">
          <span className="text-2xl">📖</span>
          <div>
            <p className="font-display text-cream text-base font-semibold leading-tight">LogBook</p>
            <p className="text-ink-muted text-[11px] mt-0.5">Assignment Tracker</p>
          </div>
        </div>

        <nav className="mt-5 flex flex-col gap-0.5">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-ink-muted px-2 pb-2">Status</p>
          {[["all","All","🗂"],["pending","Pending","⏳"],["in-progress","In Progress","🔄"],["completed","Completed","✅"],["cancelled","Cancelled","🚫"]].map(([v,l,i])=>(
            <button key={v} onClick={()=>setFS(v)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] text-left transition-colors w-full
                ${filterStatus===v ? "bg-ink-light text-blue-300 font-medium" : "text-slate-400 hover:bg-ink-light hover:text-slate-200"}`}>
              <span>{i}</span>
              <span className="flex-1">{l}</span>
              {v!=="all" && <span className="text-[11px] bg-ink-light text-ink-muted rounded-full px-2 py-0.5">{all.filter(a=>a.status===v).length}</span>}
            </button>
          ))}
        </nav>

        <nav className="mt-5 flex flex-col gap-0.5">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-ink-muted px-2 pb-2">Priority</p>
          {[["all","All","🎯"],["high","High",null],["medium","Medium",null],["low","Low",null]].map(([v,l,i])=>(
            <button key={v} onClick={()=>setFP(v)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] text-left transition-colors w-full
                ${filterPriority===v ? "bg-ink-light text-blue-300 font-medium" : "text-slate-400 hover:bg-ink-light hover:text-slate-200"}`}>
              {i ? <span>{i}</span> : <span className={`w-2 h-2 rounded-full ${PRIORITY[v].dot}`}/>}
              {l}
            </button>
          ))}
        </nav>

        <div className="flex-1"/>
        <a href="/api-docs" className="text-[11px] text-ink-muted hover:text-slate-300 px-2 py-2 block transition-colors">
          📄 Swagger API Docs
        </a>
        <a href="/api/assignments" target="_blank" className="text-[11px] text-ink-muted hover:text-slate-300 px-2 py-2 block transition-colors">
          🔌 /api/assignments
        </a>
      </aside>

      {/* ── Main ── */}
      <main className="flex-1 px-8 py-8 max-w-5xl">

        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-7 flex-wrap">
          <div>
            <h1 className="font-display text-3xl font-semibold text-ink">My Assignments</h1>
            <p className="text-slate-400 text-sm mt-1">{loading ? "Loading…" : `${data.length} result${data.length!==1?"s":""}`}</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <input
              value={search} onChange={e=>setSearch(e.target.value)}
              placeholder="🔍  Search…"
              className="px-4 py-2 border border-cream-muted rounded-xl bg-white text-sm text-ink placeholder-slate-300 outline-none focus:border-ink transition w-48"
            />
            <button onClick={openCreate}
              className="px-4 py-2 bg-ink text-cream rounded-xl text-sm font-medium hover:bg-ink-light transition whitespace-nowrap">
              + New Assignment
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-5 gap-3 mb-7">
          {stats.map(s=>(
            <div key={s.label} className="bg-white rounded-2xl p-4 shadow-sm border border-cream-dark">
              <p className={`text-2xl font-bold ${s.color}`}>{s.val}</p>
              <p className="text-[11px] text-slate-400 mt-1 uppercase tracking-wider font-semibold">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Cards */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-300">
            <div className="w-8 h-8 border-2 border-cream-muted border-t-ink rounded-full animate-spin mb-4"/>
            Loading…
          </div>
        ) : data.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-2">
            <span className="text-5xl">📭</span>
            <p className="font-semibold text-ink mt-2">No assignments found</p>
            <p className="text-slate-400 text-sm">Adjust filters or create a new one</p>
            <button onClick={openCreate} className="mt-4 px-4 py-2 bg-ink text-cream rounded-xl text-sm font-medium hover:bg-ink-light transition">+ New Assignment</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.map((a, i) => (
              <AssignmentCard key={a.id} a={a} index={i}
                onClick={()=>setDetail(a)}
                onEdit={e=>{e.stopPropagation();openEdit(a);}}
                onDelete={e=>{e.stopPropagation();setDelTarget(a);}}
              />
            ))}
          </div>
        )}
      </main>

      {/* ── Detail Panel ── */}
      {detail && (
        <div className="fixed inset-0 bg-ink/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in" onClick={()=>setDetail(null)}>
          <div className="bg-white rounded-3xl w-full max-w-md p-7 shadow-2xl animate-fade-up relative" onClick={e=>e.stopPropagation()}>
            <button onClick={()=>setDetail(null)} className="absolute top-5 right-5 w-8 h-8 rounded-full bg-cream hover:bg-cream-dark text-slate-400 text-sm transition">✕</button>
            <div className="flex gap-2 flex-wrap mb-4">
              <StatusBadge s={detail.status}/>
              <PriorityBadge p={detail.priority}/>
            </div>
            <h2 className="font-display text-2xl font-semibold text-ink mb-1 leading-snug">{detail.title}</h2>
            {detail.subject && <p className="text-sm text-slate-400 mb-3">📚 {detail.subject}</p>}
            {detail.description && <p className="text-sm text-slate-600 leading-relaxed bg-cream rounded-xl p-4 mb-5">{detail.description}</p>}
            <div className="space-y-2.5 mb-6">
              {[["📅","Due Date",fmt(detail.dueDate), isOverdue(detail)],["🕐","Created",fmt(detail.createdAt),false],["✏️","Updated",fmt(detail.updatedAt),false]].map(([icon,label,val,red])=>(
                <div key={label} className="flex items-center gap-3 text-sm">
                  <span className="w-5 text-center">{icon}</span>
                  <span className="text-slate-400 w-16 shrink-0">{label}</span>
                  <span className={`font-medium ${red?"text-red-500":"text-ink"}`}>{val}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={()=>{setDetail(null);openEdit(detail);}} className="flex-1 py-2.5 bg-blue-50 text-blue-600 rounded-xl text-sm font-medium hover:bg-blue-100 transition">✏️ Edit</button>
              <button onClick={()=>{setDetail(null);setDelTarget(detail);}} className="flex-1 py-2.5 bg-red-50 text-red-500 rounded-xl text-sm font-medium hover:bg-red-100 transition">🗑 Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Create / Edit Modal ── */}
      {modal && (
        <div className="fixed inset-0 bg-ink/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in" onClick={()=>setModal(null)}>
          <div className="bg-white rounded-3xl w-full max-w-lg p-7 shadow-2xl animate-fade-up relative max-h-[90vh] overflow-y-auto" onClick={e=>e.stopPropagation()}>
            <button onClick={()=>setModal(null)} className="absolute top-5 right-5 w-8 h-8 rounded-full bg-cream hover:bg-cream-dark text-slate-400 text-sm transition">✕</button>
            <h2 className="font-display text-2xl font-semibold text-ink mb-6">{modal==="create"?"New Assignment":"Edit Assignment"}</h2>

            {formErr.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 text-sm text-red-600 space-y-1">
                {formErr.map((e,i)=><p key={i}>⚠️ {e}</p>)}
              </div>
            )}

            <div className="space-y-4">
              <Field label="Title" required>
                <input className={Input} value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Assignment title"/>
              </Field>
              <Field label="Subject">
                <input className={Input} value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})} placeholder="e.g. Mathematics"/>
              </Field>
              <Field label="Description">
                <textarea className={`${Input} resize-none`} rows={3} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Details…"/>
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Due Date">
                  <input className={Input} type="date" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})}/>
                </Field>
                <Field label="Priority">
                  <select className={Input} value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </Field>
              </div>
              <Field label="Status">
                <div className="flex gap-2 flex-wrap">
                  {Object.entries(STATUS).map(([v,m])=>(
                    <button key={v} onClick={()=>setForm({...form,status:v})}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition
                        ${form.status===v ? `${m.text} ${m.bg} ${m.border}` : "text-slate-400 bg-slate-50 border-slate-200 hover:border-slate-300"}`}>
                      {m.label}
                    </button>
                  ))}
                </div>
              </Field>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button onClick={()=>setModal(null)} className="px-4 py-2 border border-cream-muted rounded-xl text-sm text-slate-500 hover:bg-cream transition">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="px-5 py-2 bg-ink text-cream rounded-xl text-sm font-medium hover:bg-ink-light transition disabled:opacity-50">
                {saving ? "Saving…" : modal==="create" ? "Create" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirm ── */}
      {delTarget && (
        <div className="fixed inset-0 bg-ink/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in" onClick={()=>setDelTarget(null)}>
          <div className="bg-white rounded-3xl w-full max-w-sm p-8 shadow-2xl animate-fade-up text-center" onClick={e=>e.stopPropagation()}>
            <div className="text-4xl mb-4">🗑</div>
            <h3 className="font-display text-xl font-semibold text-ink mb-2">Delete Assignment?</h3>
            <p className="text-sm text-slate-400 mb-6">"{delTarget.title}" will be permanently removed.</p>
            <div className="flex gap-3">
              <button onClick={()=>setDelTarget(null)} className="flex-1 py-2.5 border border-cream-muted rounded-xl text-sm text-slate-500 hover:bg-cream transition">Cancel</button>
              <button onClick={()=>handleDelete(delTarget.id)} className="flex-1 py-2.5 bg-red-500 text-white rounded-xl text-sm font-semibold hover:bg-red-600 transition">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Toast ── */}
      {toast && (
        <div className={`fixed bottom-6 right-6 px-5 py-3 rounded-2xl text-sm font-medium shadow-xl z-[60] animate-fade-up
          ${toast.type==="err" ? "bg-red-500 text-white" : "bg-ink text-cream"}`}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}

// ── Sub-components ───────────────────────────────────────────────────────────

function AssignmentCard({ a, index, onClick, onEdit, onDelete }) {
  const over = isOverdue(a);
  const days = daysUntil(a.dueDate);
  return (
    <div
      onClick={onClick}
      className="group bg-white border border-cream-dark rounded-2xl p-5 cursor-pointer hover:-translate-y-1 hover:shadow-md transition-all duration-200 animate-fade-up flex flex-col gap-3"
      style={{ animationDelay: `${index * 40}ms`, animationFillMode: "both" }}
    >
      <div className="flex items-center gap-2 flex-wrap">
        <StatusBadge s={a.status}/>
        <PriorityBadge p={a.priority}/>
      </div>
      <div>
        <h3 className="font-display font-semibold text-ink text-[15px] leading-snug">{a.title}</h3>
        {a.subject && <p className="text-xs text-slate-400 mt-0.5">📚 {a.subject}</p>}
      </div>
      {a.description && <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{a.description}</p>}
      <div className="flex items-center justify-between mt-auto pt-1">
        <span className={`text-xs ${over ? "text-red-500 font-medium" : "text-slate-400"}`}>
          {a.dueDate ? (over ? `⚠️ Overdue · ${fmt(a.dueDate)}` : days===0 ? "📅 Due today" : `📅 ${fmt(a.dueDate)}`) : "📅 No due date"}
        </span>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={onEdit}   className="p-1.5 rounded-lg hover:bg-cream text-slate-400 text-xs transition">✏️</button>
          <button onClick={onDelete} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 text-xs transition">🗑</button>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ s }) {
  const m = STATUS[s] || STATUS.pending;
  return <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${m.text} ${m.bg} ${m.border}`}>{m.label}</span>;
}

function PriorityBadge({ p }) {
  const m = PRIORITY[p] || PRIORITY.medium;
  return (
    <span className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
      <span className={`w-1.5 h-1.5 rounded-full ${m.dot}`}/>
      {m.label}
    </span>
  );
}

function Field({ label, required, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-500 mb-1.5 tracking-wide uppercase">
        {label}{required && <span className="text-red-400 ml-1">*</span>}
      </label>
      {children}
    </div>
  );
}

const Input = "w-full px-3 py-2.5 border border-cream-muted rounded-xl text-sm text-ink bg-cream/50 outline-none focus:border-ink focus:bg-white transition";
