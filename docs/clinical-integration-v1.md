# Dra. Faber Health Tech — integración clínica (desarrollo)

Estado: prototipo, únicamente datos sintéticos. No habilitado para producción clínica.

## Principios
- Una identidad permanente por paciente; los módulos comparten el registro central.
- Los códigos clínicos no son credenciales de acceso.
- La cuenta profesional necesita segundo factor y asignación activa.
- Las sugerencias de IA no se incorporan a la historia sin aprobación clínica.
- El repositorio contiene exclusivamente código y documentación pública, nunca expedientes, credenciales ni respaldos de datos.

## Flujo de autorización (API de desarrollo)
1. Paciente autenticado y con registro central: recuperar su código propio con `faber_my_code`.
2. Profesional autenticado con segundo factor: generar invitación con `faber_create_care_invite`.
3. Paciente autenticado: revisar la identidad del profesional y caducidad mediante `faber_preview_care_invite` (p_token).
4. Aceptar expresamente mediante `faber_accept_care_invite` (p_token, p_consent_version = care-access-v1, p_accept = true). No llamar sin acción afirmativa. La versión del texto es técnica y no sustituye un aviso de privacidad revisado jurídicamente.
5. Consultar asignaciones propias con `faber_my_care`; revocar con `faber_revoke_care` (p_clinician).
6. Las operaciones de lectura y revisión clínica requieren autorización vigente.

No registrar invitaciones en logs, URLs, analítica o almacenamiento persistente del navegador. No guardar el código clínico como sustituto de la sesión. Los resultados y errores deben presentarse sin exponer detalles internos.

## Validación
Se completó una simulación transaccional de aceptación, rechazo, uso único, aislamiento, revocación y recuperación del código. Los registros sintéticos se revirtieron. Falta probar sesiones auténticas mediante la API y el flujo completo de la interfaz, revisar los avisos de seguridad, aplicar políticas de acceso a documentos clínicos, realizar respaldo cifrado independiente y verificar restauración.

## Módulos futuros
Faber Lab, PhenoAge, BodyTrack, Longeva, Inflammation Score, History, Rx, Certificates, Protocols, Treatment y Agenda usarán el registro común. Mantener datos de laboratorio estructurados, unidades, fechas, procedencia y estado de verificación. PhenoAge solo calcula con el conjunto requerido y no mezcla fechas automáticamente.

La publicación de una interfaz de demostración no implica habilitación para manejar información de pacientes reales. Revisar seguridad, privacidad y normativa antes de producción.

## Identificación documental común — requisito transversal
Todo informe clínico imprimible (individual, comparativo, seguimiento, anexo, receta, certificado, consentimiento, tratamiento o expediente) debe identificar al paciente mediante nombre, código clínico único permanente de Faber Identity y número de cédula/historia clínica cuando corresponda. No generar un nuevo código en cada módulo, consulta o impresión. Para pacientes sin cédula, consignar el documento autorizado según su tipo y país; no inventar números.
El código no autoriza acceso. La identidad debe resolverse mediante sesión autenticada y autorización vigente; el servidor debe verificar la asociación antes de emitir o comparar documentos. La identidad original se conserva en los documentos emitidos, con rectificaciones auditadas. La cédula es un dato personal: no exponerla en URLs, registros públicos ni notificaciones. El registro actual utiliza una huella de identidad para vinculación, no permite recuperar automáticamente la cédula en texto claro desde esa huella; su recuperación documental requerirá una fuente privada autorizada y controles específicos. No implementar una colección pública de cédulas.
Longeva: el prototipo usa exclusivamente FAB-DEMO-001 y 0000000000 marcados como ficticios. Los informes individuales, comparativos y anexos médicos muestran ambos identificadores, y el borrador JSON incluye identidad sintética sin patient_id real. La comparación exige identidad coincidente. La autenticación real y la impresión de identidad verificada siguen pendientes. Las aplicaciones existentes no se modifican hasta revisión expresa de sus formatos.
