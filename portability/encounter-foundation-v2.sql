-- Faber Clinical: additive portable PostgreSQL schema for the encounter pilot.
-- No browser grants, policies, public RPCs or patients are created.
-- Run after the existing Faber Identity schema and auth.users are restored.
begin;
create table faber_private.encounter_pilot_patients (
 patient_id uuid primary key references faber_private.portal_pilot_patients(patient_id),
 approved_at timestamptz not null default now(),
 approved_by uuid not null references faber_private.clinicians(uid)
);
create table faber_private.encounter_staff (
 uid uuid primary key references auth.users(id),
 clinician_uid uuid not null references faber_private.clinicians(uid),
 role text not null check (role in ('assistant','nurse')),
 enabled_at timestamptz not null default now(), revoked_at timestamptz,
 unique(uid,clinician_uid)
);
create table faber_private.encounter_staff_assignments (
 patient_id uuid not null references faber_private.encounter_pilot_patients(patient_id),
 staff_uid uuid not null, clinician_uid uuid not null,
 assigned_at timestamptz not null default now(), revoked_at timestamptz,
 primary key(patient_id,staff_uid),
 foreign key(staff_uid,clinician_uid) references faber_private.encounter_staff(uid,clinician_uid),
 foreign key(patient_id,clinician_uid) references faber_private.care_assignments(patient_id,clinician_uid)
);
create table faber_private.encounters_v2 (
 id uuid primary key default gen_random_uuid(),
 patient_id uuid not null references faber_private.encounter_pilot_patients(patient_id),
 clinician_uid uuid not null references faber_private.clinicians(uid),
 visit_date date not null, created_at timestamptz not null default now(),
 status text not null default 'draft' check(status in ('draft','reviewed','closed','cancelled')),
 foreign key(patient_id,clinician_uid) references faber_private.care_assignments(patient_id,clinician_uid),
 unique(id,patient_id)
);
create table faber_private.encounter_revisions_v2 (
 encounter_id uuid not null references faber_private.encounters_v2(id),
 revision integer not null check(revision>0),
 entered_by uuid not null references auth.users(id),
 entered_at timestamptz not null default now(),
 profile_revision uuid references faber_private.patient_profile_versions(id),
 reason text not null check(length(reason)<=12000),
 evolution text not null default '' check(length(evolution)<=30000),
 additional_antecedents text not null default '',
 general_exam text not null default '',
 system_exam jsonb not null default '{}' check(jsonb_typeof(system_exam)='object'),
 diagnoses jsonb not null default '[]' check(jsonb_typeof(diagnoses)='array'),
 plan text not null default '', next_control date,
 primary key(encounter_id,revision)
);
create table faber_private.encounter_vitals_v2 (
 id uuid primary key default gen_random_uuid(),
 encounter_id uuid not null references faber_private.encounters_v2(id),
 recorded_by uuid not null references auth.users(id), measured_at timestamptz not null default now(),
 readings jsonb not null check(jsonb_typeof(readings)='object' and readings<>'{}'::jsonb),
 recorded_at timestamptz not null default now()
);
create table faber_private.encounter_orders_v2 (
 id uuid primary key default gen_random_uuid(),
 encounter_id uuid not null references faber_private.encounters_v2(id),
 created_by uuid not null references auth.users(id),
 ordered_on date not null, created_at timestamptz not null default now(),
 category text not null check(category in ('imaging','ultrasound','other','lab')),
 patient_snapshot jsonb not null check(jsonb_typeof(patient_snapshot)='object'),
 clinician_snapshot jsonb not null check(jsonb_typeof(clinician_snapshot)='object'),
 diagnoses jsonb not null check(jsonb_typeof(diagnoses)='array'),
 reason text not null, studies jsonb not null check(jsonb_typeof(studies)='array'),
 notes text not null default '', status text not null default 'draft' check(status in ('draft','reviewed','cancelled')), unique(id,encounter_id)
);
create table faber_private.encounter_results_v2 (
 id uuid primary key default gen_random_uuid(),
 patient_id uuid not null references faber_private.encounter_pilot_patients(patient_id),
 encounter_id uuid, order_id uuid,
 uploaded_by uuid not null references auth.users(id),
 study_date date not null, uploaded_at timestamptz not null default now(),
 category text not null check(category in ('imaging','ultrasound','other','lab')),
 study_name text not null, report_text text,
 descriptive_extract text, extraction_method text check(extraction_method in ('literal','ocr','reviewed')),
 reviewed_by uuid references faber_private.clinicians(uid), reviewed_at timestamptz,
 check(order_id is null or encounter_id is not null),
 foreign key(order_id,encounter_id) references faber_private.encounter_orders_v2(id,encounter_id),
 foreign key(encounter_id,patient_id) references faber_private.encounters_v2(id,patient_id)
);
create table faber_private.encounter_result_files_v2 (
 id uuid primary key default gen_random_uuid(), result_id uuid not null references faber_private.encounter_results_v2(id),
 storage_key text not null unique, original_name text not null,
 content_type text not null check(content_type in ('application/pdf','image/jpeg','image/png','image/webp')),
 byte_size bigint not null check(byte_size between 1 and 10485760),
 sha256 text not null check(sha256 ~ '^[0-9a-f]{64}$'), created_at timestamptz not null default now()
);
create table faber_private.encounter_cost_items_v2 (
 id uuid primary key default gen_random_uuid(), clinician_uid uuid not null references faber_private.clinicians(uid),
 label text not null, presentation text not null, purchase_usd numeric(14,6) not null check(purchase_usd>=0),
 pack_quantity numeric(14,6) not null check(pack_quantity>0), created_at timestamptz not null default now()
);
create table faber_private.encounter_price_rules_v2 (
 id uuid primary key default gen_random_uuid(), clinician_uid uuid not null references faber_private.clinicians(uid),
 service text not null, zone text not null default '', revision integer not null check(revision>0),
 components jsonb not null check(jsonb_typeof(components)='array'),
 multiplier numeric(10,4) check(multiplier>0), fixed_usd numeric(12,2) check(fixed_usd>=0),
 effective_at timestamptz not null default now(),
 check(multiplier is not null or fixed_usd is not null), unique(clinician_uid,service,zone,revision)
);
create table faber_private.encounter_procedures_v2 (
 id uuid primary key default gen_random_uuid(), encounter_id uuid not null references faber_private.encounters_v2(id),
 selected_by uuid not null references auth.users(id), selected_at timestamptz not null default now(),
 service text not null, zone text not null default '', quantity integer not null check(quantity>0),
 details jsonb not null default '{}' check(jsonb_typeof(details)='object')
);
create table faber_private.encounter_account_revisions_v2 (
 encounter_id uuid not null references faber_private.encounters_v2(id), revision integer not null check(revision>0),
 created_by uuid not null references auth.users(id), created_at timestamptz not null default now(),
 lines jsonb not null check(jsonb_typeof(lines)='array'),
 discount_pct numeric(5,2) not null default 0 check(discount_pct between 0 and 100),
 show_discount boolean not null default false, currency char(3) not null default 'USD' check(currency='USD'),
 primary key(encounter_id,revision)
);
create table faber_private.encounter_templates_v2 (
 id uuid primary key default gen_random_uuid(), clinician_uid uuid not null references faber_private.clinicians(uid),
 kind text not null check(kind in ('protocol','consent')), service text not null, version integer not null check(version>0),
 title text not null, body jsonb not null, approved_at timestamptz,
 unique(clinician_uid,kind,service,version)
);
create table faber_private.encounter_documents_v2 (
 id uuid primary key default gen_random_uuid(), encounter_id uuid not null references faber_private.encounters_v2(id),
 kind text not null check(kind in ('certificate','prescription','referral','consent','document')),
 document_date date not null, created_by uuid not null references auth.users(id), created_at timestamptz not null default now(),
 template_id uuid references faber_private.encounter_templates_v2(id), content jsonb not null,
 status text not null default 'draft' check(status in ('draft','reviewed','cancelled'))
);
create index on faber_private.encounters_v2(patient_id,visit_date desc);
create index on faber_private.encounter_vitals_v2(encounter_id,measured_at desc);
create index on faber_private.encounter_orders_v2(encounter_id,ordered_on desc);
create index on faber_private.encounter_results_v2(patient_id,study_date desc);
create index on faber_private.encounter_result_files_v2(result_id);
create index on faber_private.encounter_procedures_v2(encounter_id);
create index on faber_private.encounter_documents_v2(encounter_id,document_date desc);
-- Locked until dedicated authorization RPCs, private storage and cross-role tests exist.
do $$ declare t text; begin
 foreach t in array array['encounter_pilot_patients','encounter_staff','encounter_staff_assignments','encounters_v2','encounter_revisions_v2','encounter_vitals_v2','encounter_orders_v2','encounter_results_v2','encounter_result_files_v2','encounter_cost_items_v2','encounter_price_rules_v2','encounter_procedures_v2','encounter_account_revisions_v2','encounter_templates_v2','encounter_documents_v2'] loop
  execute format('alter table faber_private.%I enable row level security',t);
  execute format('revoke all on faber_private.%I from public, anon, authenticated',t);
 end loop;
end $$;
commit;
