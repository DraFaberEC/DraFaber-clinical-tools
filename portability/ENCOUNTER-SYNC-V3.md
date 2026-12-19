# Faber Clinical — pilot synchronization V3

## What is now persistent
For centrally approved, care-assigned **synthetic** profiles with name containing DEMO and a DEMO document, the physician explicitly enables the pilot in the encounter desk. Saving the consultation creates an immutable revision of the note and account plus structured records for orders, treatment selections and draft documents. The account stores integer cents, quantities and discount display flag; it is not a fiscal invoice. A concurrent revision or closed visit is rejected. A failed artifact validation rolls back the note and artifacts together.

Vitals are separately appended with server-derived authenticated actor and timestamp. The physician's visible desktop refreshes vital readings every 20 seconds without overwriting the note being typed. An open consultation is required. Closing an encounter stops staff from adding measurements. The existing FaberLab, BodyTrack, PhenoAge and Longeva applications remain unchanged.

## Staff access
1. Staff create a separate account using their own email and confirm the email. They must not create a patient profile for this staff account.
2. Physician opens Personal asistencial, authorizes the exact confirmed email and role, then assigns it to an explicitly enabled synthetic encounter pilot patient.
3. Staff sign in and enroll a TOTP authenticator if required. Staff see only patient name, code and open encounter date needed to record measurements. They cannot read medical notes, orders, results or financial data through this endpoint.
4. Revoking staff or an assignment immediately blocks access. Staff cannot self-assign.

All new tables remain in the private schema with RLS and no browser table privileges. The exposed RPC is SECURITY INVOKER; the only privileged implementation is in a separate non-exposed schema, with an empty search path, live-session and MFA checks, role and assignment checks, synthetic profile checks, and audit records. No anonymous execution. The database tests create only synthetic fixtures inside a transaction and roll them back.

## Migration order
After restoring the existing identity/authorization schema and database: 
- `encounter-foundation-v2.sql`
- `encounter-sync-v3.sql`
- `encounter-artifacts-v3.sql`
The last two SQL migrations are already applied to the current backend. Tests: `test-encounter-sync-v3.sql`, `test-encounter-artifacts-v3.sql`. Run tests only with permission in a disposable staging database or with a confirmed rollback. `package_site.py` still packages the existing design for another HTTPS hosting. Do not move private data, keys, or database backups into the static public site.

## Still deliberately pending
No real patients or staff are enrolled by these changes. The pilot is not authorization for clinical use. Study attachments and reports, global internal costs and price rules, formal consent templates, treatment-specific fields, protocols, complete locally validated CIE-10 and end-to-end production authorization/backup/restore remain to be completed. Patient-facing records remain separate from the staff endpoint. Draft prints are not signed clinical orders. Before real use, validate private file storage, retention and deletion, tested encrypted backup/restore, cross-role authorization and local clinical/privacy requirements.
