# Faber Lab Central — API de desarrollo v1

Solo datos sintéticos. No habilitado para atención clínica. No se modifica ninguna interfaz.

## Operaciones
- faber_lab_import: p_code (null para paciente propio; código para médico autorizado), p_sha256 (64 caracteres hexadecimales en minúscula), p_object_name (ruta privada existente o null para pruebas sin archivo), p_collected_on (fecha de toma), p_age, p_fasting, p_acute, p_rows. Devuelve UUID de panel. Cada fila admite marker_key, original_label, original_value, original_unit, original_reference y source_page. Nunca acepta un estado de verificación aportado por el cliente. Un reintento idéntico devuelve el mismo panel; cambios incompatibles requieren revisión. La huella es declarada por el cliente; comprobar los bytes del archivo antes de producción.
- faber_lab_confirm_context: p_panel, p_confirm=true. Profesional asignado con MFA confirma edad, ayuno y enfermedad aguda del panel tras revisar el contexto.
- faber_lab_verify_observation: p_observation, p_value, p_unit, p_confirm=true. Profesional asignado con MFA confirma un valor normalizado. Se conserva el original y se añade una versión. No convierte unidades automáticamente ni verifica resultados textuales.
- faber_lab_list: p_code y p_before (fecha opcional). Devuelve hasta 100 paneles por fecha; falta un cursor compuesto para cubrir más de 100 en una misma fecha.
- faber_lab_open: p_panel. Devuelve contexto, resultados vigentes, ruta privada y estado preliminar de elegibilidad de PhenoAge. El código de paciente nunca sustituye autenticación ni autorización.

## Seguridad y validación
Las cinco operaciones requieren cuenta autenticada y acceso al paciente; las revisiones requieren MFA profesional y asignación activa. Se registra auditoría. La elegibilidad preliminar requiere contexto confirmado y los nueve marcadores de un único panel en unidades del catálogo, verificados y sin ambigüedad. No calcula PhenoAge. Se probó mediante simulación transaccional importación idempotente, aislamiento, MFA, autorización revocada, conservación de originales y confirmación de contexto. Los registros sintéticos se revirtieron.

Pendiente: verificación de huella de archivo, validación clínica de conversiones y fórmula, corrección de contexto y resolución de duplicados ambiguos con historial, pruebas de concurrencia y sesiones reales, paginación completa, límites de uso, revisión de seguridad y restauración. No usar con pacientes reales.
