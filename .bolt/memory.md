# Project memory

## Product intent & audience

- Home healthcare booking app: patients book nurse visits, doctors (admins) manage care and staff.
- Patients have accounts (email/password, no email confirmation); signed in, they see their own bookings, medications, and diet plans via a "My Bookings" tab — no name typing.
- Patients can have multiple medications; shown in a table (name, dose, time, optional instructions).
- Doctors/admins: manage bookings, medications, per-patient diet plans, announcements, and nurse staff. Nurses: no zone assignment; matched by qualification and availability.
- Admin portal is doctor-only via RBAC; patients cannot access or invoke admin actions.

## Brand personality & voice

- Friendly, plain-language healthcare tone ("My Medications", "Nurse team", "Cancel visit", "how many to take").
- Warm, caring visual identity; teal-and-slate palette carried consistently across all pages.

## Visual design & UX direction

- App opens on a home page: image slider (4 real home-healthcare photos, nurse helping patients at home, auto-rotates every 5s with arrows/dots and captions), announcements panel below, and big tappable quick-link buttons — "Book a visit", "My Bookings", "Admin" — that jump to tabs via links.
- Teal-and-slate color scheme is the established palette; reuse it for new UI rather than introducing new colors.
- Sign-in screen: full-screen photo of a nurse with an elderly patient behind a dark teal overlay; sign-in card stays readable on top. Signed-in email shown at top with sign-out button.
- Tab-based app shell separating patient and doctor/admin views; Admin tab gated by a server-checked clinic access code.
- My Bookings lists visits (service, date, time, address) with the medications table and diet plan under each visit; empty states handled.
- Diet plan rendered as two color-coded boxes per visit: green "foods to eat", red "foods to avoid", each with optional meal time and reason; friendly message when empty.
- New booking detail screen after confirming; shows service, exact date/time window, assigned nurse, address, notes.
- Each upcoming visit card has Reschedule and a "Cancel visit" link with a confirmation popup naming the visit and warning the slot is released. Cancelled bookings leave the list once confirmed.
- Booking form has a free-text address block only — no zone selector.
- Suggested alternative times: tapping a suggestion immediately loads that day's real bookable slots and flows into pick-a-nurse → confirm (books a real appointment, not just a form refill). Each suggestion shows which nurses are free at that time.
- Emergency: red pulsing "Emergency" card on home page opens a popup (describe situation + location); on send, emails the nurse from the patient's most recent booked visit via the same pipeline as visit reminders; 911 reminder shown in popup.
- Admin "Nurse team": draggable list (native HTML5 drag-and-drop) of compact nurse rows with drag handles for reorder — keeps section tidy at scale; rows still expandable (service toggles, weekly hours, On/Off duty, deactivate/reactivate); Add nurse form includes a required email field.
- Vite + React, Tailwind, lucide-react icons, `@/` alias (per `.bolt/prompt`).

## Decisions, constraints & rationale

- RBAC: doctor role enforced at database level — admin mutations refuse non-doctors even on direct API calls.
- Clinic access code checked in the DB grants the doctor role; doctors can rotate it in-app. Never store codes/secrets in memory or code.
- Emergency alert reuses the reminder email pipeline (same tracked-recipient model); rate-limited to one per minute per patient to prevent spam.
- Nurse duty status: per-nurse on_duty flag; off-duty nurses excluded from patient slot search and labeled on the board; changes audit-logged.
- Zone system removed; matching by qualification + availability + duty status.
- Nurse staff management: name, phone, email, travel time; per-nurse service qualifications; weekly hours; deactivate/reactivate (never delete — preserves history). Drag-reorder is a display-order feature only, no clinical effect.
- Patient accounts: email/password; signed-in bookings auto-linked; patient email captured for reminders.
- Email reminders: pg_cron hourly job emails patients with confirmed visits within 24h; assigned nurse also gets upcoming visit details (patient name, service, time, address). Tracking table allows one tracked row per recipient per appointment so both emails send once.
- Medications keyed to booked patients; diet plan items per booked patient, patients read-only.
- Patient self-rescheduling validates nurse availability (schedule, other visits, travel time, buffers, duty) before moving; self-cancellation verified server-side ownership, frees slot, audit-logged; cross-account mutations refused.
- Feature testing via real app/API paths or direct SQL; test data cleaned up afterward (emergency flow verified end-to-end this way).

## Open questions & assumptions

- Email delivery not live: requires a Resend API key as a project secret (never in code/memory); until then emails (reminders and emergency alerts) record as "failed" attempts. No key added yet.
- Emergency flow: should there be doctor/admin visibility of triggered emergencies, or nurse-only? Confirmation/acknowledgement flow not designed.
- Announcements: currently seeded with a welcome notice; doctors can add more — editing/deleting/expiry rules undefined.
- Clinic access code flow: one shared code vs. individual doctor accounts?
- Assumption: zone-free matching (first available qualified, on-duty nurse) is final; confirm travel-time/duty-roster accuracy upkeep.
- Medication-time reminders not implemented (only appointment + nurse visit reminders + emergency alert).
- Confirm no name-based fallback for patients without accounts.
- Booking detail screen follow-ups not yet done: nurse name from saved record, meds/diet preview, deep-link "View my bookings".
- Cancel UX open: should cancelled visits stay visible (past/cancelled section)? Do doctors need cancellation notification/override?
- Nurse email data quality: what happens if a nurse's email is missing/invalid at reminder/emergency time (email is required for new rows, but legacy nurse rows may lack it)?
- Home slider images: stock photos currently; whether to source clinic-specific imagery later is undecided.