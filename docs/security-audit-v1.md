# Auditoría de seguridad central — fase 1
Fecha: 13 de diciembre de 2026. Entorno de desarrollo, exclusivamente datos sintéticos.

## Resultado
Se verificaron 19 tablas privadas con RLS habilitado y sin permisos directos de lectura o escritura para roles de aplicación. Las funciones públicas clínicas no permiten ejecución anónima. Se reforzó la comprobación de sesión profesional vigente en el servidor, manteniendo el requisito de MFA y asignación asistencial. Se restringió la ejecución externa de una función administrativa interna. No se cambiaron interfaces, fórmulas, plantillas PDF ni versiones de las aplicaciones.

## Pruebas transaccionales
Diez comprobaciones superadas: sesión inexistente, sesión válida, paciente asignado, paciente no asignado, aislamiento de documentos, revocación, segundo factor insuficiente en servidor, sesión vencida, usuario bloqueado y sesión eliminada. Se usaron registros ficticios, revertidos en una subtransacción; la base quedó con cero pacientes y la cuenta original intacta. Se verificó la restricción de permisos de la función administrativa. Son pruebas de funciones SQL con contexto simulado, no pruebas de autenticación HTTP real ni de descarga efectiva de archivos.

## Pendientes
El asesor de seguridad conserva avisos por 19 tablas privadas sin políticas (denegación directa intencional), 30 funciones de ejecución privilegiada autorizadas a cuentas autenticadas (revisión individual de controles necesaria) y protección contra contraseñas filtradas no habilitada. Revisar configuración y disponibilidad de esta protección antes de producción. No otorgar permisos adicionales para eliminar avisos. Revisar pruebas reales de autenticación, API y almacenamiento, caducidad de enlaces firmados, configuración de sesiones, limpieza de interfaces, restauración de respaldos y requisitos legales. No usar pacientes reales ni publicar datos o secretos en GitHub.

Documentación de referencia: https://supabase.com/docs/guides/auth/sessions y https://supabase.com/docs/guides/auth/password-security.
