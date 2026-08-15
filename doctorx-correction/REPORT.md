# DoctorX — Registration & Location Correction Workspace Report

**Status:** Source collection and the supported registration UI correction are complete. No database schema, branding, production database, or deployment was changed.

## Source/version selected

- Code backup: `qrxservice/Doctorxcodebackup`, commit `b475599` (`Auto Backup 2026-08-02 17:48`).
- Database backup: `qrxservice/Doctorxdatabasebackup`.
- The previous code-backup commit `47cdbea` has the same content for all relevant files; it only adds `backup-test.txt`.
- The latest usable database snapshot is `doctorx_2026-08-09_03-10.sql`. Snapshots from August 10–15 are zero-byte files, so they were not selected or copied.
- All collected files are staged under `doctorx-correction/` with their original relative paths. No `.env`, secret, credential, or SQL dump was copied.

## 1. Files successfully collected

### Registration pages

- `artifacts/rxmanager/src/pages/RegisterPage.tsx`
- `artifacts/rxmanager/src/pages/DoctorRegisterPage.tsx`
- `artifacts/rxmanager/src/pages/driver/DriverRegisterPage.tsx`

### Location data

- `artifacts/rxmanager/src/lib/bd-locations.ts`

### UI components

The page imports and dropdown-related UI dependencies were collected:

- `artifacts/rxmanager/src/components/ui/button.tsx`
- `artifacts/rxmanager/src/components/ui/input.tsx`
- `artifacts/rxmanager/src/components/ui/label.tsx`
- `artifacts/rxmanager/src/components/ui/card.tsx`
- `artifacts/rxmanager/src/components/ui/textarea.tsx`
- `artifacts/rxmanager/src/components/ui/select.tsx`
- `artifacts/rxmanager/src/components/ui/badge.tsx`
- `artifacts/rxmanager/src/components/ui/separator.tsx`
- `artifacts/rxmanager/src/components/ui/checkbox.tsx`
- `artifacts/rxmanager/src/components/ui/popover.tsx`
- `artifacts/rxmanager/src/components/ui/command.tsx`
- `artifacts/rxmanager/src/components/ui/scroll-area.tsx`
- `artifacts/rxmanager/src/components/ui/dialog.tsx` — indirect dependency of `command.tsx`
- `artifacts/rxmanager/src/lib/utils.ts` — shared `cn()` dependency

### Requested backend routes

- `artifacts/api-server/src/routes/doctors.ts`
- `artifacts/api-server/src/routes/departments.ts`

### Database schema context

- `lib/db/src/schema/doctors.ts`
- `lib/db/src/schema/departments.ts`
- `lib/db/src/schema/countries.ts` — supporting country/city tables used by the doctor page
- `lib/db/src/schema/index.ts` — current schema export map

### Project/build context

- `package.json`
- `pnpm-lock.yaml`
- `tsconfig.json`
- `replit.md`
- `artifacts/rxmanager/package.json`
- `artifacts/rxmanager/tsconfig.json`
- `artifacts/rxmanager/vite.config.ts`
- `lib/api-client-react/src/generated/api.ts`
- `lib/api-client-react/src/generated/api.schemas.ts`

## 2. Files missing from both backups

These exact requested files were not found in either GitHub repository:

- `lib/db/src/schema/bd-locations.ts`
- `lib/db/drizzle/0002_add_doctor_bd_location.sql`

The current code backup also has no root-level `vite.config.ts`. It does have the artifact-specific file that was collected:

- `artifacts/rxmanager/vite.config.ts`

No replacement implementation was created for the missing schema or migration.

## 3. Import/dependency relationships

### Registration pages

- `RegisterPage.tsx`
  - Uses `useRegisterPatient` from `@workspace/api-client-react`.
  - Uses the shared public layout, auth/language contexts, toast hook, and basic form UI.
  - Has no country, division, district, thana/upazila, area, department, or speciality field in this backup version.

- `DoctorRegisterPage.tsx`
  - Uses `useRegisterDoctor`.
  - Reads departments, specialties, locations, countries, cities, and pricing through generated API hooks.
  - Uses `Select` for all current department, speciality, country, city, and location fields.
  - Does not import or use `bd-locations.ts`.

- `DriverRegisterPage.tsx`
  - Uses the local `lib/ambulance-api` registration client and `Select`.
  - Keeps division values in a local hard-coded array.
  - Uses ordinary text inputs for district and upazila/thana.
  - Does not import or use `bd-locations.ts`.

### Dropdown component chain

- `select.tsx`, `popover.tsx`, and `scroll-area.tsx` are the available primitives for the planned searchable/scrollable controls.
- `command.tsx` provides command/search behavior and imports `dialog.tsx`.
- These components share `lib/utils.ts`.

### Server/schema chain

- `doctors.ts` imports the DoctorX DB barrel (`@workspace/db`) plus users, doctors, departments, specialties, locations, countries, cities, subscriptions, and app-settings tables, as well as several server-side auth/notification/payment helpers.
- `departments.ts` imports departments, specialties, locations, and doctors tables.
- The current schema export map exports `countries.ts`, `departments.ts`, and `doctors.ts`; there is no `bd-locations.ts` export.

## 4. Which registration pages use which location data

| Page | Current location source | Current behavior |
| --- | --- | --- |
| Patient `RegisterPage.tsx` | None | No location fields |
| Doctor `DoctorRegisterPage.tsx` | API-backed `countries`, `cities`, and flat `locations` | Country resets city; city is enabled after country; location/area is a flat list |
| Ambulance `DriverRegisterPage.tsx` | Local division array plus free-text inputs | Division is a static select; district and upazila/thana are not filtered |
| `bd-locations.ts` | Static Bangladesh hierarchy | Used by emergency-contact pages, not by the three registration pages |

The static data currently provides:

`COUNTRIES` → `BD_DIVISIONS` → `BD_DISTRICTS_BY_DIVISION` → `BD_UPAZILAS_BY_DISTRICT`

It does not provide an area-level mapping.

## 5. Backend APIs involved

Collected requested routes:

- `POST /api/doctors` — doctor registration; accepts department, specialty, location, country, and city IDs.
- `GET /api/departments` — department list.
- `GET /api/specialties?departmentId=...` — speciality list/filter.
- `GET /api/locations` — flat location/area list.

Additional API routes referenced by the collected pages but intentionally not staged as part of the two requested route files:

- `GET /api/countries`
- `GET /api/cities?countryId=...`
- `GET /api/pricing`
- `POST /api/ambulance/drivers/register`
- Patient registration/auth endpoints used by `RegisterPage.tsx`

The corresponding source files exist in the code backup (`countries.ts`, `pricing.ts`, and `ambulance.ts`), but their broader transitive dependencies are outside this first correction-only collection.

## 6. Database tables/schemas involved

Current code and the latest usable SQL snapshot show:

- `doctors`
  - References `department_id`, `specialty_id`, `location_id`, `country_id`, and `city_id`.
  - The current backup also includes `currency` and `is_senior` fields.
- `departments`
- `specialties`
  - Connected to departments through `department_id`.
- `locations`
  - Flat table with `id`, `name`, and nullable `district`.
  - This is the current area/location source; it is not a Bangladesh division/district/upazila hierarchy.
- `countries`
- `cities`
  - Connected to countries through `country_id`.

The database backup contains full snapshots, not a standalone targeted migration. The snapshots were inspected only for schema/version verification and were not copied into the correction workspace.

## 7. Existing location implementation to preserve

1. Preserve the logical hierarchy helpers in `artifacts/rxmanager/src/lib/bd-locations.ts`; they are already used by emergency-contact flows.
2. Preserve the existing country → city relationship and the doctor registration field reset behavior.
3. Preserve department → speciality filtering behavior in the doctor page.
4. Treat the current `locations` table as a separate flat area/location source unless a later, explicitly approved schema decision introduces a normalized Bangladesh hierarchy.
5. Do not silently replace the current driver registration behavior or infer missing area data.

## 8. Backup-version conflicts and selection

There is no conflict between the two commits on the current code-backup `main` branch for the collected files.

The embedded older Git history inside the code backup is a July 3 project history and differs from the selected August 2 backup:

- `DoctorRegisterPage.tsx` in the selected backup adds country/city and pricing hooks compared with the older version.
- `doctors.ts` in the selected backup includes newer registration/auth/notification and doctor-field behavior.
- `RegisterPage.tsx` is unchanged between the compared versions.
- The older embedded history does not contain the selected `bd-locations.ts` file or the selected driver registration page.

The August 2 code backup was therefore selected as the latest consistent implementation, while the differences are recorded here rather than merged or rewritten.

For the database backup, August 9 is the latest non-empty usable snapshot. Later files are empty and cannot be treated as newer working versions. No location migration was present to compare.

## 9. Exact files likely requiring modification in the next step

No files were modified in this step. Subject to confirmation of the desired correction behavior, the next implementation step will likely touch:

- `artifacts/rxmanager/src/pages/DoctorRegisterPage.tsx`
- `artifacts/rxmanager/src/pages/driver/DriverRegisterPage.tsx`
- `artifacts/rxmanager/src/pages/RegisterPage.tsx` if patient registration is included in the same correction
- `artifacts/rxmanager/src/lib/bd-locations.ts` if the existing static hierarchy is extended or normalized
- `artifacts/rxmanager/src/components/ui/command.tsx`
- `artifacts/rxmanager/src/components/ui/popover.tsx`
- `artifacts/rxmanager/src/components/ui/scroll-area.tsx`
- `artifacts/rxmanager/src/components/ui/select.tsx`

Backend/schema files should be modified only if the next step explicitly changes the API or persistence model:

- `artifacts/api-server/src/routes/doctors.ts`
- `artifacts/api-server/src/routes/departments.ts`
- `artifacts/api-server/src/routes/countries.ts`
- `artifacts/api-server/src/routes/ambulance.ts`
- `lib/db/src/schema/doctors.ts`
- `lib/db/src/schema/departments.ts`
- `lib/db/src/schema/countries.ts`
- A new migration file only after an explicit schema decision; the requested historical migration is missing and was not recreated.

## Implementation completed in this workspace

- Added `artifacts/rxmanager/src/components/ui/searchable-select.tsx`.
- Converted doctor Department, Specialty, Country, City, and Area controls to searchable, scrollable popover controls.
- Added Bangladesh Division → District → Thana/Upazila cascading controls to doctor registration.
- Bangladesh Area/Location options are filtered by the existing API `locations.district` field where that data exists.
- Converted driver Division, District, and Upazila/Thana controls to searchable, scrollable cascading controls.
- Selecting a parent location clears dependent selections to prevent stale hierarchy values.
- Preserved the existing API payload contract. Division, district, and upazila remain client-side guidance because the current doctor API/database contract has no fields for them; the selected supported `locationId` is still submitted.
- Patient registration was not given non-persisted location inputs because the current `RegisterInput` contract only supports name, email, password, and phone. Adding visible fields without backend persistence would be misleading.

## Verification

- Prettier check passed for all edited TypeScript/TSX files.
- The edited files were syntax-checked with the available TypeScript/TSX toolchain.
- Full application typecheck/preview remains unavailable in this isolated correction workspace because the intentionally minimal import does not include the full RXManager route/layout/context tree or all workspace package links.

## Boundary

No refactor, rename, database change, feature rewrite outside the targeted registration controls, deployment, production update, or secret copy was performed.