# Faber Backup — verificación de integridad y continuidad
Fecha: 13 de diciembre de 2026. Estado: desarrollo, no autorizado para expedientes reales.

## Inventario comprobado
Proyecto activo, PostgreSQL 17.12, organización Free. 17 migraciones registradas. Cero pacientes, informes, paneles de laboratorio, controles BodyTrack y objetos clínicos; una cuenta Auth. Bucket clínico privado. No se exportaron datos, claves ni cuentas.
La documentación de Supabase recomienda exportación independiente en Free; los respaldos de base de datos no incluyen los binarios de Storage. Referencia: https://supabase.com/docs/guides/platform/backups

## Herramienta
tools/faber_backup_verify.py verifica un tar descifrado en streaming, sin extraer archivos a disco. El primer miembro debe ser manifest.json, objeto JSON que asigna rutas relativas a hashes SHA-256 de todos los demás archivos. Deben existir roles.sql, schema.sql, data.sql e inventory.json; incluir además archivos de Storage y configuraciones/exportaciones necesarias, según inventario. No incluir claves de descifrado en el paquete. Crear el manifiesto y tar en un equipo de confianza, sobre volumen cifrado, sin escrituras clínicas durante la exportación. Cifrar con GPG antes de trasladarlo. En Bash ejecutar:
```bash
set -o pipefail
gpg --decrypt backup.tar.gpg | python3 tools/faber_backup_verify.py
```
Solo considerar válida la comprobación si ambos procesos terminan correctamente. La herramienta comprueba integridad respecto al manifiesto, no garantiza que todos los datos del sistema de origen estén incluidos, ni valida SQL o permisos.

## Ensayo local sintético
Siete comprobaciones superadas: manifiesto válido; archivo faltante; archivo extra; miembro duplicado; contenido alterado; cifrado AES-256 y descifrado; detección de corrupción del cifrado. Se usaron exclusivamente archivos de prueba. No se restauró PostgreSQL ni se modificó Supabase durante esta fase.

## Objetivos propuestos, no configurados
Respaldo diario y previo a cambios; copia independiente cifrada; simulacro mensual y antes de producción. RPO inicial 24 h y RTO por medir. Mantener control de acceso, clave separada, inventario, registro de restauración y política de retención acordada.

## Bloqueo de producción
Falta exportación real con cliente autorizado Supabase CLI/PostgreSQL y copia de Storage; almacenamiento independiente; restauración de prueba aislada y comprobación de MFA, permisos, revocación, integridad y continuidad. No hay herramienta conectada para listar/exportar respaldos del proyecto ni entorno PostgreSQL local en esta sesión. No se ha contratado un plan, creado un proyecto nuevo ni programado un respaldo. No publicar dumps ni archivos clínicos en GitHub. No confundir verificación de archivo cifrado con recuperación integral.
