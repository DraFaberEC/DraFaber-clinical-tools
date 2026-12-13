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
