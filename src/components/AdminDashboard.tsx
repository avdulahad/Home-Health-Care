import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Loader2, RefreshCw, Users, CalendarClock, ShieldCheck, ClipboardList,
  AlertTriangle, CheckCircle2, XCircle, UserCheck, Ban, Repeat, MapPin, Settings2,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatDate, formatTime, todayStr } from '@/lib/format';
import MedicationManager from '@/components/MedicationManager';
import NurseManager from '@/components/NurseManager';
import type {
  ActionResult, Appointment, BookingRequest, Nurse, NurseStatusRow, Service,
} from '@/lib/types';

interface AuditEntry {
  id: string;
  actor: string;
  action: string;
  entity_id: string | null;
  created_at: string;
  details: Record<string, unknown> | null;
}

const STATUS_STYLES: Record<string, string> = {
  available: 'bg-teal-50 text-teal-700 border-teal-200',
  busy: 'bg-amber-50 text-amber-700 border-amber-200',
  off_duty: 'bg-slate-100 text-slate-500 border-slate-200',
  pending: 'bg-sky-50 text-sky-700 border-sky-200',
  booked: 'bg-teal-50 text-teal-700 border-teal-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
  cancelled: 'bg-slate-100 text-slate-500 border-slate-200',
  no_availability: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-teal-50 text-teal-700 border-teal-200',
  completed: 'bg-slate-100 text-slate-600 border-slate-200',
};

function StatusPill({ status }: { status: string }) {
  return (
    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[status] ?? 'bg-slate-100 text-slate-600 border-slate-200'}`}>
      {status.replace('_', ' ')}
    </span>
  );
}

export default function AdminDashboard({ nurses }: { nurses: Nurse[] }) {
  const [services, setServices] = useState<Service[]>([]);
  const [serviceId, setServiceId] = useState('');
  const [date, setDate] = useState(todayStr());
  const [loading, setLoading] = useState(false);

  const [nurseStatuses, setNurseStatuses] = useState<NurseStatusRow[]>([]);
  const [requests, setRequests] = useState<BookingRequest[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [actionMsg, setActionMsg] = useState<ActionResult | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [activePanel, setActivePanel] = useState<'availability' | 'requests' | 'schedule' | 'nurses' | 'care' | 'activity'>('availability');

  // reschedule modal state
  const [reschedule, setReschedule] = useState<{ req: BookingRequest } | null>(null);
  const [rsNurse, setRsNurse] = useState('');
  const [rsDate, setRsDate] = useState(todayStr());
  const [rsTime, setRsTime] = useState('10:00');

  useEffect(() => {
    supabase.from('services').select('*').eq('active', true).order('name')
      .then(({ data }) => {
        setServices(data ?? []);
        if (data && data.length && !serviceId) setServiceId(data[0].id);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nurseById = useMemo(
    () => Object.fromEntries(nurses.map((n) => [n.id, n])),
    [nurses],
  );
  const serviceById = useMemo(
    () => Object.fromEntries(services.map((s) => [s.id, s])),
    [services],
  );

  const refresh = useCallback(async () => {
    if (!serviceId) return;
    setLoading(true);
    const at = `${date}T${new Date().toTimeString().slice(0, 5)}:00`;
    const [statusRes, reqRes, apptRes, auditRes] = await Promise.all([
      supabase.rpc('admin_get_nurse_status', {
        p_service_id: serviceId, p_location: '', p_at: at,
      }),
      supabase.from('booking_requests').select('*').order('created_at', { ascending: false }).limit(30),
      supabase.from('appointments').select('*')
        .gte('scheduled_start', `${date}T00:00:00`)
        .lt('scheduled_start', `${date}T23:59:59`)
        .order('scheduled_start'),
      supabase.from('audit_log').select('*').order('created_at', { ascending: false }).limit(15),
    ]);

    setNurseStatuses(((statusRes.data as NurseStatusRow[]) ?? []).filter((r) => r));
    setRequests((reqRes.data ?? []) as BookingRequest[]);
    setAppointments((apptRes.data ?? []) as Appointment[]);
    setAudit((auditRes.data ?? []) as AuditEntry[]);
    setLoading(false);
  }, [serviceId, date]);

  useEffect(() => { refresh(); }, [refresh]);

  async function runAction(fn: () => PromiseLike<unknown>, id: string) {
    setBusyId(id);
    setActionMsg(null);
    const { data, error } = (await fn()) as { data: unknown; error: { message: string } | null };
    setBusyId(null);
    if (error) {
      setActionMsg({ status: 'error', message: error.message });
      return;
    }
    const row = Array.isArray(data) && data.length ? (data[0] as ActionResult) : null;
    if (row) setActionMsg(row);
    await refresh();
  }

  const pending = requests.filter((r) => r.status === 'pending');
  const booked = requests.filter((r) => r.status === 'booked');
  const closed = requests.filter((r) => !['pending', 'booked'].includes(r.status));

  return (
    <div className="space-y-6">
      {/* filters */}
      <div className="card">
        <div className="flex flex-wrap items-end gap-4">
          <label className="block flex-1 min-w-44">
            <span className="label">Service</span>
            <select value={serviceId} onChange={(e) => setServiceId(e.target.value)} className="input">
              {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          <label className="block flex-1 min-w-44">
            <span className="label">Date</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input" />
          </label>
          <button onClick={refresh} disabled={loading} className="btn-ghost h-10">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            Refresh
          </button>
        </div>
      </div>

      {actionMsg && (
        <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
          actionMsg.status === 'ok'
            ? 'bg-teal-50 border-teal-200 text-teal-800'
            : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          {actionMsg.status === 'ok'
            ? <CheckCircle2 className="w-5 h-5 shrink-0" />
            : <AlertTriangle className="w-5 h-5 shrink-0" />}
          {actionMsg.message}
          <button onClick={() => setActionMsg(null)} className="ml-auto text-xs underline">Dismiss</button>
        </div>
      )}

      <section className="card border-teal-100 bg-gradient-to-br from-white to-teal-50/50">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <p className="eyebrow">Doctor workspace</p>
            <h1 className="mt-1 text-2xl font-semibold text-slate-900">Care operations</h1>
            <p className="mt-1 text-sm text-slate-500">Choose a workspace below to keep today’s decisions focused.</p>
          </div>
          <Settings2 className="h-6 w-6 text-teal-600" />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {[
            ['availability', 'Availability', Users],
            ['requests', 'Requests', ClipboardList],
            ['schedule', 'Schedule', CalendarClock],
            ['nurses', 'Nurse team', Users],
            ['care', 'Care plans', ShieldCheck],
            ['activity', 'Activity', ShieldCheck],
          ].map(([key, label, Icon]) => (
            <button key={key as string} type="button" onClick={() => setActivePanel(key as typeof activePanel)}
              className={`rounded-xl border px-3 py-3 text-left transition-all ${activePanel === key ? 'border-teal-500 bg-teal-600 text-white shadow-sm' : 'border-slate-200 bg-white text-slate-700 hover:border-teal-300 hover:bg-teal-50'}`}>
              <Icon className="mb-2 h-4 w-4" />
              <span className="block text-xs font-semibold sm:text-sm">{label as string}</span>
              {key === 'requests' && <span className="mt-1 block text-[11px] opacity-75">{pending.length} pending</span>}
            </button>
          ))}
        </div>
      </section>

      {/* nurse availability board */}
      {activePanel === 'availability' && <section className="card">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 mb-4">
          <Users className="w-5 h-5 text-teal-600" /> Nurse availability
          <span className="text-sm font-normal text-slate-500">
            {serviceById[serviceId]?.name} · {date}
          </span>
        </h2>
        {nurseStatuses.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">
            Select a service to see nurse status.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {nurseStatuses.map((n) => (
              <div key={n.nurse_id} className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3">
                <div>
                  <p className="font-medium text-slate-900">{n.nurse_name}</p>
                  <p className="text-xs text-slate-500">{nurseById[n.nurse_id]?.default_travel_minutes ?? 15} min travel</p>
                </div>
                <StatusPill status={n.status} />
              </div>
            ))}
          </div>
        )}
      </section>}

      {/* booking requests */}
      {activePanel === 'requests' && <section className="card">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 mb-4">
          <ClipboardList className="w-5 h-5 text-teal-600" /> Booking requests
        </h2>

        {requests.length === 0 && <p className="text-sm text-slate-500 py-4">No booking requests yet.</p>}

        <div className="space-y-4">
          {[...pending, ...booked, ...closed].map((r) => {
            const appt = appointments.find((a) => a.booking_request_id === r.id);
            const eligible = nurses.filter(
              (n) => n.active && appt?.nurse_id !== n.id,
            );
            return (
              <div key={r.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div>
                    <p className="font-medium text-slate-900">
                      {r.patient_name} · {serviceById[r.service_id]?.name ?? 'Service'}
                    </p>
                    <p className="text-sm text-slate-500">
                      prefers {formatDate(r.preferred_date)}, {r.preferred_start.slice(0, 5)}–{r.preferred_end.slice(0, 5)}
                      {r.scheduled_start && (
                        <> · scheduled {formatDate(r.scheduled_start)} {formatTime(r.scheduled_start)}</>
                      )}
                    </p>
                    {r.address && (
                      <p className="text-sm text-slate-600 flex items-center gap-1.5 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" /> {r.address}
                      </p>
                    )}
                    {r.notes && <p className="text-sm text-slate-500 mt-1">“{r.notes}”</p>}
                  </div>
                  <StatusPill status={r.status} />
                </div>

                {r.status === 'booked' && r.assigned_nurse_id && (
                  <p className="text-sm text-teal-700 mb-3 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4" /> {nurseById[r.assigned_nurse_id]?.full_name ?? 'Nurse'} assigned
                  </p>
                )}

                {r.status === 'pending' && (
                  <div className="flex flex-wrap gap-2">
                    <select
                      onChange={(e) => {
                        if (!e.target.value) return;
                        runAction(
                          () => supabase.rpc('admin_assign_nurse', {
                            p_request_id: r.id, p_nurse_id: e.target.value, p_override: false,
                          }),
                          r.id,
                        );
                      }}
                      value=""
                      disabled={busyId === r.id}
                      className="input !w-auto text-sm">
                      <option value="">Assign nurse…</option>
                      {eligible.map((n) => (
                        <option key={n.id} value={n.id}>{n.full_name}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => runAction(() => supabase.rpc('admin_confirm_booking', { p_request_id: r.id }), r.id)}
                      disabled={busyId === r.id || !r.assigned_nurse_id}
                      className="btn-primary text-sm disabled:opacity-50">
                      <CheckCircle2 className="w-4 h-4" /> Confirm
                    </button>
                    <button
                      onClick={() => { setReschedule({ req: r }); setRsNurse(r.assigned_nurse_id ?? eligible[0]?.id ?? ''); setRsDate(r.preferred_date); setRsTime(r.preferred_start.slice(0, 5)); }}
                      className="btn-secondary text-sm">
                      <Repeat className="w-4 h-4" /> Reschedule
                    </button>
                    <button
                      onClick={() => runAction(() => supabase.rpc('admin_reject_booking', { p_request_id: r.id, p_reason: 'Rejected by admin' }), r.id)}
                      disabled={busyId === r.id}
                      className="btn-danger text-sm">
                      <Ban className="w-4 h-4" /> Reject
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>}

      {/* day schedule */}
      {activePanel === 'schedule' && <section className="card">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 mb-4">
          <CalendarClock className="w-5 h-5 text-teal-600" /> Schedule for {formatDate(date)}
        </h2>
        {appointments.length === 0 ? (
          <p className="text-sm text-slate-500 py-2">No visits scheduled this day.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {appointments.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="font-medium text-slate-900">
                    {formatTime(a.scheduled_start)} – {formatTime(a.scheduled_end)} · {nurseById[a.nurse_id]?.full_name ?? 'Nurse'}
                  </p>
                  <p className="text-sm text-slate-500">{serviceById[a.service_id]?.name}{a.address ? ` · ${a.address}` : ''}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusPill status={a.status} />
                  {a.status === 'confirmed' && (
                    <button
                      onClick={() => runAction(
                        () => supabase.from('appointments').update({ status: 'cancelled', updated_at: new Date().toISOString() }).eq('id', a.id),
                        a.id,
                      )}
                      disabled={busyId === a.id}
                      className="btn-ghost text-xs">
                      <XCircle className="w-3.5 h-3.5" /> Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>}

      {/* nurse team management */}
      {activePanel === 'nurses' && <NurseManager />}

      {/* medications */}
      {activePanel === 'care' && <MedicationManager />}

      {/* audit log */}
      {activePanel === 'activity' && <section className="card">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 mb-4">
          <ShieldCheck className="w-5 h-5 text-teal-600" /> Recent admin activity
        </h2>
        {audit.length === 0 ? (
          <p className="text-sm text-slate-500 py-2">No activity recorded yet.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {audit.map((a) => (
              <li key={a.id} className="flex items-center gap-2 text-slate-600">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0" />
                <span className="capitalize font-medium text-slate-800">{a.action.replace(/_/g, ' ')}</span>
                <span>by {a.actor}</span>
                <span className="ml-auto text-xs text-slate-400">
                  {new Date(a.created_at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>}

      {/* reschedule modal */}
      {reschedule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          onClick={() => setReschedule(null)}>
          <div className="w-full max-w-md card" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Reschedule booking</h3>
            <div className="space-y-4 mb-6">
              <label className="block">
                <span className="label">Nurse</span>
                <select value={rsNurse} onChange={(e) => setRsNurse(e.target.value)} className="input">
                  <option value="" disabled>Choose nurse</option>
                  {nurses.filter((n) => n.active).map((n) => (
                    <option key={n.id} value={n.id}>{n.full_name}</option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-4">
                <label className="block">
                  <span className="label">New date</span>
                  <input type="date" value={rsDate} onChange={(e) => setRsDate(e.target.value)} className="input" />
                </label>
                <label className="block">
                  <span className="label">New time</span>
                  <input type="time" value={rsTime} onChange={(e) => setRsTime(e.target.value)} className="input" />
                </label>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setReschedule(null)} className="btn-ghost">Cancel</button>
              <button
                onClick={() => {
                  if (!rsNurse) return;
                  runAction(
                    () => supabase.rpc('admin_reschedule_booking', {
                      p_request_id: reschedule.req.id, p_nurse_id: rsNurse,
                      p_new_date: rsDate, p_new_start: rsTime,
                    }),
                    reschedule.req.id,
                  );
                  setReschedule(null);
                }}
                className="btn-primary flex-1 justify-center">
                Save new time
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
