# Faber BodyTrack — infraestructura central v1

Entorno de desarrollo; exclusivamente datos sintéticos. La interfaz existente no se modificó.

## Datos
Catálogo de 28 métricas con sus unidades y límites técnicos tomados de BodyTrack v1.0. Estos límites no son rangos clínicos ni valores de referencia. Se conserva cada control como registro separado, con fecha, método, modelo de dispositivo, protocolo declarado y ruta opcional a documento privado. La verificación profesional queda separada de la medición original.

## API
- faber_body_save: p_code (null para paciente propio), p_submission (UUID de idempotencia), p_date, p_method (bia/manual/other/unknown), p_device, p_protocol, p_object (ruta privada o null), p_metrics (objeto de métricas numéricas en unidades del catálogo). El mismo envío idéntico recupera su ID; un envío diferente con el mismo UUID no sobrescribe.
- faber_body_verify: p_control, p_confirm=true. Requiere profesional asignado con MFA. Revisa coherencia de masas.
- faber_body_history: p_code, p_before_date, p_before_id. Cursor compuesto opcional para páginas de 50 controles.
- faber_body_compare: p_old, p_new, p_same_protocol_confirmed. Requiere profesional asignado con MFA, mismo paciente, fechas ascendentes, dos controles verificados y confirmación expresa de comparabilidad. Las diferencias de porcentajes se expresan en puntos porcentuales. Sin confirmación del mismo equipo, modo/protocolo y altura concordante, restringe las diferencias a peso, altura y edad registradas. No interpreta causalidad ni confirma cambios reales en tejido. El resultado es un borrador, no una aprobación clínica.

## Verificación
Pruebas SQL transaccionales: reintento, bloqueo de sobrescritura, aislamiento, MFA, confirmación profesional, rechazo de masas incompatibles, comparación numérica, restricción de comparabilidad, bloqueo entre pacientes y revocación. Se revirtieron los registros ficticios. Tablas privadas con RLS y sin acceso directo a roles anónimo/autenticado; las cuatro operaciones excluyen al rol anónimo.

## Pendiente
Integrar las aplicaciones, registrar contexto longitudinal (hidratación, ejercicio, alimentación, creatina y demás preguntas de BodyTrack), formalizar correcciones y anulaciones sin sobrescritura, deduplicación basada en documentos verificados (no solo UUID), validación clínica y pruebas auténticas de API, revisión de seguridad, respaldo y recuperación. Las estimaciones de bioimpedancia dependen del equipo y las condiciones de medición. No confundir edad metabólica del equipo con PhenoAge. No guardar datos clínicos ni credenciales en GitHub.
