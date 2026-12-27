# Tour Dispatch Lab

A standalone portfolio demonstration inspired by my real automated reporting workflow for tour guides and drivers. The original private system generates and delivers trip instructions using database, scheduling, report-generation and messaging integrations.

This clean-room prototype uses synthetic bookings and generic recipients. It contains no company systems, customer details, phone numbers, credentials, internal endpoints or original production code.

## Workflow

```mermaid
flowchart LR
    A[Synthetic reservations] --> B[Date and recipient selection]
    B --> C[Validated assignment filter]
    C --> D[Printable role-specific report]
    D --> E[Simulated delivery]
    E --> F[Local dispatch history]
```

- Select a trip date, guide or driver, and recipient.
- Inspect a report scoped to that recipient: pickup schedule, tour labels and guest counts.
- Print the report locally, or record a simulated dispatch.
- Duplicate dispatches for the same date / role / recipient are idempotent.
- The report excludes fields unnecessary for the selected assignment.

## Run locally

No dependencies or keys are required.

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000. Change the date or role to see different assignments.

## Architecture and testing

- `dispatch-engine.mjs`: validates data, filters assignments, builds reports and tracks idempotent dispatch.
- `app.mjs`: safe text rendering, role/date selection, simulated dispatch and print controls.
- `index.html`: responsive, print-ready interface.
- `dispatch-engine.test.mjs`: regression tests.

```bash
node --test dispatch-engine.test.mjs
```

## Privacy and limits

No actual delivery, production authentication, browser extension permissions, external network calls or persistent storage. All demo records are synthetic. Data is reset on reload. The role filter demonstrates recipient scoping, not production authentication or access control; a real deployment requires server-side identity and authorization.

The original operational project remains private.
