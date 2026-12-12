# Project memory

## Product intent & audience

- Home healthcare booking app (Vite + React): patients book nurse visits; doctors/admins manage care, staff, and operations.
- Patients have accounts (email/password, no email confirmation); signed in, they see their own bookings, medications, and diet plans via "My Bookings" — no name typing.
- Patients can have multiple medications (table: name, dose, time, optional instructions).
- Doctors/admins manage bookings, medications, per-patient diet plans, announcements, and nurse staff. Nurses matched by qualification + availability (no zones).
- Admin portal is doctor-only via RBAC; patients cannot access or invoke admin actions.
- Project is being built for a hackathon-style evaluation: problem clarity/innovation (20), functionality/technical implementation incl. meaningful Google-ecosystem use (35), event-day challenge (15), UI/UX (15), demo video & real-world potential (15). Features should stay demonstrable end-to-end.

## Brand personality & voice

- Friendly, plain-language healthcare tone ("My Medications", "Nurse team", "Cancel visit").
- Warm, professional, eye-catching identity; deep-teal shade hierarchy (from user-provided reference images) is the brand palette across light and dark themes.

## Visual design & UX direction

- Deep-teal color hierarchy drives all new UI; both light and dark themes derive from teal shades — avoid introducing unrelated colors.
- Top bar has an active light/dark theme toggle; selected theme persists.
- Admin portal reorganized into a clean responsive workspace switcher with one section per concern: Nurse availability, Booking requests, Daily schedule, Nurse team, Care plans, Recent admin activity — pop-up/modal list patterns used instead of stacked long pages; layout verified on desktop, tablet, and mobile.
- Home page: image slider (4 home-healthcare photos, auto-rotate 5s, arrows/dots/captions), announcements panel, quick-link buttons ("Book a visit", "My Bookings", "Admin", plus a shortcut to About/mission), and an interactive impact-metrics section with animated/selectable numbers: nurses count, partner institutions, patients cured/supported.
- About page: interactive, mission + values + creative motto ("When care is coordinated, confidence comes home.").
- Sign-in: full-screen nurse photo with dark teal overlay; readable card; signed-in email shown at top with sign-out.
- My Bookings: visit cards (service, date, time, address) with medications table and two color-coded diet boxes (green eat / red avoid, optional meal time + reason); friendly empty states.
- Booking detail screen after confirm; upcoming visits have Reschedule and "Cancel visit" with confirmation popup; cancelled bookings leave the list.
- Booking form: free-text address only (no zone selector). Suggested alternative times tap straight into real bookable slots → pick-a-nurse → confirm.
- Emergency: red pulsing home card → popup (situation + location, 911 reminder); emails nurse from most recent booked visit.
- Tailwind, lucide-react icons, `@/` alias (per `.bolt/prompt`).

## Decisions, constraints & rationale

- RBAC enforced at DB level; admin mutations refuse non-doctors even on direct API calls. Clinic access code checked in DB grants doctor role; doctors can rotate it. Never store codes/secrets in memory or code.
- Emergency alert reuses reminder email pipeline; rate-limited to one per minute per patient.
- Nurse duty: per-nurse on_duty flag; off-duty nurses excluded from slot search; audit-logged.
- Zones removed; matching = qualification + availability + duty status.
- Nurse management: name, phone, email (required for new rows), travel time, service qualifications, weekly hours, deactivate/reactivate (never delete); drag-reorder is display-only.
- Reminders: pg_cron hourly job emails patients with confirmed visits within 24h; assigned nurse also notified; tracking table = one row per recipient per appointment.
- Medications/diet plans keyed to booked patients; patients read-only on diet.
- Self-reschedule validates nurse availability server-side; self-cancel verified server-side, frees slot, audit-logged; cross-account mutations refused.
- Testing via real app/API paths or direct SQL; test data cleaned up afterward.

## Open questions & assumptions

- Email delivery not live: needs Resend API key as a project secret (never in code/memory); emails record as "failed" until then.
- Emergency visibility/acknowledgement flow for doctors undefined (nurse-only now?).
- Announcements: seeded welcome notice; edit/delete/expiry rules undefined.
- Clinic access code: one shared code vs. individual doctor accounts?
- Assumption: zone-free matching is final; confirm travel-time/duty-roster upkeep.
- Medication-time reminders not implemented.
- Name-based fallback for patients without accounts unconfirmed.
- Booking detail follow-ups pending: nurse name from saved record, meds/diet preview, deep-link to My Bookings.
- Cancel UX: should cancelled visits stay visible (past/cancelled section)? Doctor cancellation notification/override?
- Legacy nurse rows may lack valid emails — behavior at reminder/emergency time undefined.
- Home slider uses stock photos; clinic-specific imagery undecided.
- Theme toggle persistence mechanism (localStorage vs. server pref) not finalized.
- Impact-metrics numbers are display data — source of truth (seeded vs. computed) not yet defined.