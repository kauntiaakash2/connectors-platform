import React, { useCallback, useEffect, useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { supabase } from "../../supabase";
import { adminBookings, errorText, isNotThereYet } from "../../lib/compat";
import type { AdminBookingRequest } from "./AdminRequests";

interface InactiveMentor {
  mentor_id: string;
  full_name: string;
  last_active_at: string | null;
  open_bookings: number;
  completed_sessions: number;
  is_archived: boolean;
}

const day = (value?: string | null) => (value ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Never");
const WHY: Record<string, string> = {
  pending: "Never answered", accepted: "No time agreed", time_confirmed: "Never confirmed as held",
  expired: "Expired", declined: "Declined", not_held: "Did not take place",
};

export const AdminCleanup: React.FC = () => {
  const [bookings, setBookings] = useState<AdminBookingRequest[]>([]);
  const [mentors, setMentors] = useState<InactiveMentor[]>([]);
  const [days, setDays] = useState(60);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [outdated, setOutdated] = useState(false);
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    const [b, m] = await Promise.all([
      adminBookings(),
      supabase.rpc("admin_list_inactive_mentors", { p_days: days }),
    ]);
    setOutdated(isNotThereYet(m.error));
    if (b.error || m.error) setError(errorText(b.error || m.error));
    setBookings(((b.data as AdminBookingRequest[]) || []).filter((row) => row.removable));
    setMentors((m.data as InactiveMentor[]) || []);
    setLoading(false);
  }, [days]);
  useEffect(() => { load(); }, [load]);

  const toggle = (id: string) => {
    setConfirming(false);
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  };

  const askToRemove = (ids: string[]) => {
    setNotice("");
    setSelected(new Set(ids));
    setConfirming(true);
  };

  const remove = async () => {
    setBusy(true);
    setError("");
    const { data, error } = await supabase.rpc("admin_remove_bookings", { p_ids: [...selected] });
    setBusy(false);
    setConfirming(false);
    if (error) return setError(errorText(error));
    setNotice(`${data} ${data === 1 ? "record" : "records"} removed.`);
    setSelected(new Set());
    load();
  };

  const setArchived = async (mentor: InactiveMentor, archived: boolean) => {
    setBusy(true);
    setError("");
    const { error } = await supabase.rpc("admin_set_mentor_archived", { p_mentor_id: mentor.mentor_id, p_archived: archived });
    setBusy(false);
    if (error) return setError(errorText(error));
    setNotice(archived ? `${mentor.full_name} is hidden from students.` : `${mentor.full_name} is visible to students again.`);
    load();
  };

  if (loading) return <div className="py-16 flex justify-center"><Loader2 className="animate-spin text-fg" /></div>;
  // Without the database update nothing is known about old records, and "nothing to clean up" would be wrong
  if (outdated) return <p role="alert" className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-sm text-fg">{error}</p>;
  const allSelected = bookings.length > 0 && selected.size === bookings.length;

  return (
    <div className="space-y-10">
      {error && <p role="alert" className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">{error}</p>}
      {notice && <p role="status" className="p-3 rounded-xl bg-green-500/10 border border-green-500/20 text-sm text-green-400">{notice}</p>}

      <section className="space-y-4" aria-labelledby="old-sessions">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 id="old-sessions" className="text-lg font-bold text-fg">Old unfinished sessions ({bookings.length})</h2>
            <p className="text-sm text-muted">Anything with a payment, a rating or a report is never listed here.</p>
          </div>
          {bookings.length > 0 && (confirming ? (
            <div className="flex flex-wrap items-center gap-2" role="alert">
              <span className="text-sm text-fg">Remove {selected.size} {selected.size === 1 ? "record" : "records"} with their chats? This can't be undone.</span>
              <button disabled={busy} onClick={remove} className="px-4 py-2 rounded-xl text-xs font-bold bg-red-500 text-white disabled:opacity-50">Yes, remove</button>
              <button onClick={() => setConfirming(false)} className="px-3 py-2 text-xs font-bold text-muted">Cancel</button>
            </div>
          ) : (
            <button onClick={() => askToRemove(selected.size ? [...selected] : bookings.map((b) => b.id))}
              className="flex shrink-0 items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-red-500/10 text-red-400 border border-red-500/30">
              <Trash2 size={14} /> {selected.size ? `Remove selected (${selected.size})` : `Clean up all (${bookings.length})`}
            </button>
          ))}
        </div>
        {bookings.length === 0 ? (
          <p className="bg-card border border-fg/10 rounded-2xl p-8 text-center text-sm text-muted">Nothing to clean up.</p>
        ) : (
          <div className="bg-card border border-fg/10 rounded-2xl overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs text-muted border-b border-fg/10">
                <tr>
                  <th className="p-4 w-10"><input type="checkbox" aria-label="Select all" checked={allSelected}
                    onChange={() => { setConfirming(false); setSelected(allSelected ? new Set() : new Set(bookings.map((b) => b.id))); }} /></th>
                  <th className="p-4">Student</th><th className="p-4">Mentor</th><th className="p-4">Why it's here</th><th className="p-4">Requested</th><th className="p-4"><span className="sr-only">Remove</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-fg/5">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="p-4"><input type="checkbox" aria-label={`Select request from ${b.student_name}`} checked={selected.has(b.id)} onChange={() => toggle(b.id)} /></td>
                    <td className="p-4 text-fg">{b.student_name || "Student"}</td>
                    <td className="p-4 text-fg">{b.mentor_name || "Unknown"}</td>
                    <td className="p-4 text-muted">{WHY[b.status] || b.status}</td>
                    <td className="p-4 text-muted whitespace-nowrap">{day(b.created_at)}</td>
                    <td className="p-4 text-right">
                      <button onClick={() => askToRemove([b.id])} aria-label={`Remove request from ${b.student_name || "Student"}`}
                        className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-bold text-red-400">Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="space-y-4" aria-labelledby="inactive-mentors">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 id="inactive-mentors" className="text-lg font-bold text-fg">Inactive mentors</h2>
            <p className="text-sm text-muted">Hiding a mentor keeps their account and past sessions. You can restore them at any time.</p>
          </div>
          <label className="text-sm text-muted">
            Not active for{" "}
            <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="bg-inset border border-fg/10 rounded-lg px-2 py-1.5 text-fg">
              {[30, 60, 90, 180].map((n) => <option key={n} value={n}>{n} days</option>)}
            </select>
          </label>
        </div>
        {mentors.length === 0 ? (
          <p className="bg-card border border-fg/10 rounded-2xl p-8 text-center text-sm text-muted">Every mentor has been active recently.</p>
        ) : (
          <ul className="bg-card border border-fg/10 rounded-2xl divide-y divide-fg/5">
            {mentors.map((m) => (
              <li key={m.mentor_id} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-semibold text-fg">{m.full_name} {m.is_archived && <span className="text-xs text-muted">(hidden)</span>}</p>
                  <p className="text-xs text-muted">
                    Last active: {day(m.last_active_at)} · {m.completed_sessions} completed · {m.open_bookings} open
                  </p>
                </div>
                <button disabled={busy} onClick={() => setArchived(m, !m.is_archived)}
                  className="shrink-0 px-4 py-2 rounded-xl text-xs font-bold bg-inset text-fg border border-fg/10 disabled:opacity-50">
                  {m.is_archived ? "Restore" : "Hide"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
