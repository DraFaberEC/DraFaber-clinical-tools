# Faber Backup v1 — procedimiento de continuidad

Estado: desarrollo. Solo datos ficticios. El procedimiento no certifica seguridad clínica ni implica que exista un respaldo operativo.

## Política propuesta
Mantener tres copias, dos soportes distintos y una copia independiente fuera del entorno principal. Cifrar cada copia; conservar la frase de recuperación por separado, con acceso restringido. No publicar dumps, archivos clínicos, configuraciones privadas ni secretos en GitHub, incluso si el repositorio es privado.

Objetivo inicial sugerido: respaldo diario y antes de cambios relevantes; prueba de restauración mensual y antes de producción. Revisar retención y tiempos de recuperación con la responsable clínica y normativa aplicable.

## Exportación de base de datos
Usar Supabase CLI y Docker en un equipo de confianza, sobre un volumen cifrado. Con el proyecto sin escrituras, exportar roles, esquema y datos mediante supabase db dump (tres archivos separados), siguiendo la guía oficial. Usar una conexión PostgreSQL directa o session pooler con TLS. No compartir contraseñas ni URL de conexión completa en chats, logs o repositorios. Conservar por separado el inventario de las políticas personalizadas de Auth/Storage, configuración de buckets, extensiones y servicios. El dump por partes no es una instantánea atómica.

## Documentos y repositorios
Copiar los binarios de Storage por API o cliente S3 compatible autorizado, verificar recuento e integridad. No manipular directamente filas de storage.objects para migrar archivos. Respaldar el historial de cada repositorio con git clone --mirror y comprobar con git fsck --full. GitHub no es un respaldo de datos clínicos.

## Cifrado
Empaquetar y cifrar localmente con GPG AES-256 o cifrado equivalente autenticado. Usar una frase secreta robusta y conservarla fuera del archivo. Verificar descifrado e integridad antes de declarar exitosa la exportación. Mantener los temporales en volumen cifrado, retirarlos tras el proceso y copiar el archivo cifrado a soportes independientes. No crear credenciales de almacenamiento nuevas sin aprobación.

## Restauración controlada
Restaurar únicamente en un proyecto aislado o instancia local compatible, no sobre el proyecto activo. Validar extensiones, roles, datos, usuarios, políticas RLS y funciones; aplicar los cambios personalizados de esquemas gestionados conforme a documentación. Reconfigurar servicios Auth/SMTP/OAuth, claves, DNS y funciones externas si corresponde. Recuperar archivos mediante Storage API y verificar que rutas y acceso correspondan a los expedientes. Comprobar MFA, permisos de dos pacientes, revocación, carga y descarga, auditoría y recuentos. Registrar fecha, resultado y tiempos reales. No declarar el sistema listo hasta que todo se verifique.

## Estado
Procedimiento diseñado. Falta ejecutar y verificar una exportación real, almacenar una copia independiente y realizar una restauración integral. La prueba de un ejecutable con datos sintéticos no sustituye estas etapas.

## Referencias oficiales
- https://supabase.com/docs/guides/platform/backups
- https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore
- https://supabase.com/docs/guides/self-hosting/restore-from-platform
