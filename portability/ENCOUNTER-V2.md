# Faber Clinical — escritorio de consulta v2

## Qué se conserva
Los repositorios y diseños de FaberLab, BodyTrack, PhenoAge y Longeva no se rehacen. El portal agrega un escritorio adaptable, un visor de informes y órdenes, y borradores imprimibles. El código, CSS, activos de marca y esquema PostgreSQL versionado pueden trasladarse.

## Prueba
Desde Panel médico, abrir Evolución médica o Diagnósticos. Se abre un expediente ficticio. Solo los registros centrales verificados con nombre/documento DEMO pueden entrar vinculados al escritorio. Nunca se guardan datos reales en el modo de prueba. Todas las órdenes y cuentas impresas llevan marca de borrador no válido para uso clínico. No son firma electrónica ni factura fiscal.

## Datos y migración
- `package_site.py`: construye la interfaz en una nueva URL HTTPS. Incluye estilos, recursos originales, módulo clínico y los tres analizadores con las rutas de integración actualizadas. Usar exclusivamente una clave pública.
- `encounter-foundation-v2.sql`: esquema PostgreSQL aditivo, ya aplicado al esquema privado existente. Incluye 15 tablas, RLS habilitada y sin concesiones a anon/authenticated. No crea registros ni abre endpoints. Es portable como parte del esquema completo de identidad y autorización, no como base independiente.
- El borrador de demostración permite exportar JSON con expedientes, visitas, adjuntos y costos. No es un respaldo de producción; la restauración de esta versión requiere un importador validado.
- Para trasladar a otro proveedor: crear entorno HTTPS y backend PostgreSQL con autenticación equivalente; respaldar cifrado de esquema, roles, base y objetos privados por separado; restaurar en entorno de prueba; validar usuarios, identificadores, relaciones, archivos y conteos; configurar las nuevas URL y clave pública, validar permisos, generar el frontend y probar el corte. Las credenciales, datos clínicos y copias de seguridad no deben estar en GitHub ni en el directorio público de Hostinger.
- Un hosting solo estático puede alojar el diseño pero necesita un backend privado para los expedientes. No cambiar DNS ni cancelar el proveedor anterior hasta verificar restauración y reversión.

## Antes de usar datos reales
Las cuentas enfermería/asistencia, la autorización por paciente, la sincronización de ambos roles y la persistencia de la consulta aún requieren RPCs/API de mínimo privilegio, almacenamiento privado y pruebas de autorización (un paciente nunca puede acceder a otro; asistencia solo registra signos vitales y tareas autorizadas). Debe verificarse el registro/auditoría de accesos, retención, cifrado y restauración.
Para informes, el resumen es un extracto local literal de texto pegado o texto embebido en PDF cuando está disponible el lector PDF.js local fijado a 5.4.149 (la descarga del lector se automatiza por CI). No incluye recomendaciones ni interpretación diagnóstica. OCR de imágenes o escaneos, procesamiento privado y revisión clínica requieren validación antes del uso. La interpretación diagnóstica de imágenes/CD/DICOM queda fuera.
No se han definido tratamientos internos, protocolos/consentimientos individuales ni precios clínicos; esos contenidos requieren aprobación de la Dra. Faber.

## CIE-10
Buscador por código y descripción, incorporación de códigos a la consulta y a las órdenes, y carga de catálogo JSON verificado. El descargador y flujo CI usan un catálogo de referencia del Hospital Juárez de México, CC BY 4.0, y rechazan catálogos incompletos. Si falla la transferencia, el sistema muestra una lista inicial explícitamente no exhaustiva. Para Ecuador hay que validar la versión y denominaciones con la fuente oficial aplicable. No sustituir la clasificación internacional por ICD-10-CM ni CIE-10-ES sin revisión.
