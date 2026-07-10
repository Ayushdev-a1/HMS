# MediCare HMS

A cross-platform hospital management system built with Expo SDK 57, Expo Router, React Native, and Zustand. MediCare HMS gives staff a focused operational workspace for patients, billing, inventory, doctors, and appointments while giving patients a compact self-service view for invoices, appointments, and profile details.

## Demo Video

Record the final walkthrough as `docs/demo.mp4` or replace this section with a hosted video link when publishing the project.

Suggested recording flow:

1. Sign in as staff with `staff@medicare.com` / `staff123`.
2. Open the staff dashboard and highlight revenue, patient, active case, and low-stock KPIs.
3. Navigate through Patients, Billing, Inventory, and More using the responsive staff sidebar.
4. Create or inspect an invoice, then preview/share the generated PDF.
5. Add or inspect a patient, doctor, appointment, and medicine record.
6. Sign out and sign in as patient with `patient@example.com` / `patient123`.
7. Show the patient home screen, invoices, appointments, and profile tabs.

Suggested narration:

> "MediCare HMS is a local-first Expo hospital management demo. Staff can manage operations across patients, billing, inventory, doctors, and appointments, while patients get a separate mobile portal for their own invoices, visits, and profile. The app uses Expo Router for role-based route groups, Zustand for persisted domain state, AsyncStorage for sessions and mock data, and Expo Print/Sharing for invoice PDFs."

## What It Does

- Role-based authentication for staff and patient demo users.
- Staff operations dashboard with revenue, patient, appointment, and stock summaries.
- Patient management with search, filters, add, update, and detail views.
- Billing workflows with invoice lists, invoice details, invoice creation, status updates, PDF preview, and PDF sharing.
- Inventory management with stock, prescription, expiry, and low-stock views.
- Doctor and appointment management from the staff More area.
- Patient portal for personal appointments, invoices, and profile data.
- Local-first data persistence using AsyncStorage-backed Zustand stores.
- Responsive web-friendly staff layout and native mobile tab navigation.

## Tech Stack

| Area | Choice |
| --- | --- |
| App runtime | Expo SDK `~57.0.4` |
| UI framework | React Native `0.86.0`, React `19.2.3` |
| Routing | Expo Router `^57.0.4` |
| State | Zustand `^5.0.14` with persistence middleware |
| Persistence | `@react-native-async-storage/async-storage` |
| Typography | Poppins via `@expo-google-fonts/poppins` |
| Icons | `@expo/vector-icons` MaterialCommunityIcons |
| Dates | `date-fns` |
| PDF | `expo-print`, `expo-sharing` |
| Platforms | iOS, Android, and web |

Expo SDK 57 targets React Native `0.86`, React `19.2.3`, and Node.js `22.13.x` according to the versioned Expo SDK reference.

## Quick Start

```bash
npm install
npm run start
```

Then choose a target from the Expo CLI:

```bash
npm run ios
npm run android
npm run web
```

## Demo Accounts

| Role | Email | Password | Redirect |
| --- | --- | --- | --- |
| Staff | `staff@medicare.com` | `staff123` | `/(staff)/dashboard` |
| Patient | `patient@example.com` | `patient123` | `/(patient)/home` |

Sessions are stored locally under `hms_session`. Domain data is stored in separate persisted keys such as `hms-patients`, `hms-billing`, `hms-inventory`, `hms-doctors`, and `hms-appointments`.

## Architecture

```mermaid
flowchart TD
  User[Staff or Patient] --> Root[app/_layout.tsx]
  Root --> Hydration[Fonts + auth session + persisted stores]
  Hydration --> Gate[app/index.tsx role redirect]
  Gate --> Staff[app/(staff) staff shell]
  Gate --> Patient[app/(patient) patient tabs]
  Staff --> StaffScreens[Dashboard, Patients, Billing, Inventory, More]
  Patient --> PatientScreens[Home, Invoices, Appointments, Profile]
  StaffScreens --> Stores[Zustand domain stores]
  PatientScreens --> Stores
  Stores --> AsyncStorage[AsyncStorage persistence]
  Stores --> MockData[data/mockData.ts seeds]
  StaffScreens --> Pdf[Expo Print + Sharing invoice PDFs]
```

```text
app/
  _layout.tsx              Root bootstrapping: fonts, session, store hydration, global stack
  index.tsx                Role-aware redirect gate
  login.tsx                Demo auth screen
  (staff)/                 Staff workspace routes and responsive shell
  (patient)/               Patient portal routes and bottom tabs

store/
  authStore.ts             Session, role, login/logout, AsyncStorage session loading
  patientStore.ts          Patient records, search, filters, mutations
  doctorStore.ts           Doctor records, search, mutations
  appointmentStore.ts      Appointment records, status filters, reminders
  billingStore.ts          Invoice records, revenue totals, status updates
  inventoryStore.ts        Medicine records, stock filters, expiry/prescription logic

data/
  mockData.ts              Seed data for patients, doctors, medicines, appointments, invoices

utils/
  constants.ts             Design tokens, hospital metadata, roles, statuses, demo credentials
  formatters.ts            Currency/date/phone helpers and invoice HTML generation
  pdfGenerator.ts          Expo Print and Sharing wrappers for invoice PDFs
  ui.tsx                   Shared Card and PrimaryButton helpers
```

### Runtime Flow

1. `app/_layout.tsx` loads the saved auth session, Poppins fonts, and all persisted Zustand stores.
2. While fonts or stores are hydrating, the root layout shows a centered loading indicator.
3. `app/index.tsx` redirects based on the current role:
   - staff users go to `/(staff)/dashboard`
   - patient users go to `/(patient)/home`
   - unauthenticated users go to `/login`
4. Screens read and mutate domain data through Zustand store hooks.
5. Store updates are persisted to AsyncStorage, so demo data survives app reloads.

### Navigation Model

Staff routes are grouped under `app/(staff)` and share a custom shell in `app/(staff)/_layout.tsx`.

- Desktop and wide web: collapsible left sidebar.
- Compact screens: slide-out drawer with backdrop.
- Primary staff modules: Dashboard, Patients, Billing, Inventory, and More.

Patient routes are grouped under `app/(patient)` and use Expo Router tabs from `app/(patient)/_layout.tsx`.

- Home
- Invoices
- Appointments
- Profile

Route groups keep URLs and layouts clean while preserving separate staff and patient experiences.

### State and Persistence

Each domain store owns one part of the hospital workflow:

- `authStore` manages demo login, logout, role, user metadata, and session hydration.
- `patientStore` manages patient records plus search and active/discharged filters.
- `doctorStore` manages doctor records and specialty/name search.
- `appointmentStore` manages appointment records, patient appointment lookup, status filters, and reminder toggles.
- `billingStore` manages invoice records, patient invoice lookup, invoice status, today revenue, total revenue, and pending counts.
- `inventoryStore` manages medicine records, low-stock detection, prescription filters, overdue expiry filters, and stock search.

The stores are seeded from `data/mockData.ts`, then persisted with `zustand/middleware` and `createJSONStorage(() => AsyncStorage)`. This makes the app work without a backend while still behaving like a real product between reloads.

### PDF Invoice Pipeline

Invoice PDF generation follows a small utility pipeline:

1. Billing screens pass an invoice and patient into `utils/pdfGenerator.ts`.
2. `generateInvoiceHTML` in `utils/formatters.ts` builds a printable invoice document with hospital metadata, tax, discount, totals, status, and line items.
3. `expo-print` renders the HTML to a PDF file or preview.
4. `expo-sharing` opens the native sharing flow when sharing is available.

### Design System

The app keeps styling centralized in `utils/constants.ts`:

- `Colors` defines brand, semantic, neutral, text, and tab colors.
- `Typography` defines Poppins font family names and sizes.
- `Spacing`, `Radius`, and `Shadow` provide reusable layout primitives.
- Hospital identity, GST metadata, invoice status values, appointment status values, low-stock thresholds, and demo credentials live alongside the design tokens.

This gives screens a consistent hospital operations look without introducing a heavier component framework.

## Key Screens

| Area | Files | Purpose |
| --- | --- | --- |
| Auth | `app/login.tsx`, `app/index.tsx` | Demo login and role-based redirects |
| Root shell | `app/_layout.tsx` | Hydration, fonts, status bar, app stack |
| Staff shell | `app/(staff)/_layout.tsx` | Sidebar/drawer navigation and module container |
| Dashboard | `app/(staff)/dashboard.tsx` | Operational KPIs, recent patients, appointments, low-stock alerts |
| Patients | `app/(staff)/patients/*` | Patient list, add form, and detail view |
| Billing | `app/(staff)/billing/*` | Invoice list, invoice creation, invoice detail/PDF actions |
| Inventory | `app/(staff)/inventory/*` | Medicine list, add form, and detail view |
| Staff More | `app/(staff)/more/*` | Doctors, appointments, settings, and extra workflows |
| Patient portal | `app/(patient)/*` | Home, invoices, appointments, and profile tabs |

## Development Notes

- Use `npx expo install <package>` for Expo SDK packages so versions stay aligned with SDK 57.
- Keep new domain data in dedicated Zustand stores when it needs persistence or cross-screen access.
- Keep visual constants in `utils/constants.ts` before adding one-off styling values.
- Add new staff routes under `app/(staff)` so they inherit the staff shell.
- Add new patient routes under `app/(patient)` so they inherit the patient tab layout.
- Avoid storing real protected health information in this demo app. The current data is mock data only.

## Project Scripts

| Command | Description |
| --- | --- |
| `npm run start` | Start the Expo development server |
| `npm run ios` | Start Expo and open the iOS target |
| `npm run android` | Start Expo and open the Android target |
| `npm run web` | Start Expo for web |

## Repository Status

This is a frontend demo application with local persistence. It does not currently include a backend API, production authentication, audit logging, role permission enforcement beyond client routing, automated tests, or real EHR/EMR integrations.

## License

See [LICENSE](LICENSE).
