# Faber Identity — verificación documental v1
Desarrollo, solo datos sintéticos. No se ha modificado ninguna pantalla existente.

El número de documento y el correo confirmado no demuestran titularidad. La nueva alta exige una revisión presencial de la identidad y comprobación del control de la cuenta por un profesional específicamente designado, con MFA y sesión vigente. El único clínico existente fue designado verificador. No se conceden esos permisos automáticamente a futuros clínicos.

API:
- faber_identity_request(p_doc,p_kind,p_country): devuelve UUID de solicitud, válido durante 24 horas. La misma solicitud vigente de la misma cuenta/documento se reutiliza. Las solicitudes pendientes no reservan el documento.
- faber_identity_review_preview(p_request): acceso exclusivo del verificador; devuelve correo de cuenta y caducidad. Confirmar que la persona presente controla esa cuenta.
- faber_identity_approve(p_request,p_doc,p_kind,p_country,p_account_email,p_confirm): comprobar presencialmente el documento original y titularidad de la cuenta antes de confirmar expresamente. El sistema compara huella HMAC y correo actual, crea paciente con código permanente y registra auditoría. No concede acceso asistencial automáticamente.
- faber_claim conserva su firma anterior pero solo recupera el código previamente aprobado; no crea pacientes. faber_my_code recupera el código propio sin repetir documento tras la aprobación.
- faber_session_status informa el estado de revisión de identidad.

Las tablas privadas almacenan huella HMAC, identificadores, caducidad y evidencia de aprobación; no número de documento en texto legible ni fotografías. Revisar registros HTTP/SQL y política de retención antes de producción; no enviar documentos a GitHub.

Prueba transaccional exitosa: solicitudes competidoras, bloqueo de autoalta, autoaprobación, profesional no designado, falta de MFA, documento/correo incorrectos, caducidad, unicidad y recuperación del código. Se revirtieron las pruebas.

IMPORTANTE: el registro anterior de Faber Lab queda bloqueado para nuevas altas hasta que se incorpore el flujo de solicitud y revisión a las interfaces. No se han modificado los archivos HTML ni las plantillas PDF. Falta prueba auténtica, recuperación segura de identidad, gestión de errores de verificación, retención/borrado y revisión legal y de seguridad. No se verifica automáticamente contra una entidad gubernamental.
