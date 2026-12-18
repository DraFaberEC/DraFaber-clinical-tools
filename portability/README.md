# Faber Clinical — portabilidad y continuidad

La interfaz y los diseños aprobados se conservan como código fuente. El hosting del portal y el backend son independientes. **La versión actual es una prueba controlada con datos ficticios; no constituye una habilitación para expedientes reales.**

## 1. Mudar solo el sitio (por ejemplo, a Hostinger o a un servidor propio)

Obtenga los 4 repositorios en un equipo confiable. El código publicado incluye las interfaces, pero no los expedientes completos, usuarios, respaldos ni credenciales privadas.

```sh
git clone https://github.com/DraFaberEC/DraFaber-clinical-tools.git clinical
git clone https://github.com/DraFaberEC/faber-lab.git faber-lab
git clone https://github.com/DraFaberEC/faber-bioage.git faber-bioage
git clone https://github.com/DraFaberEC/faber-bodytrack.git faber-bodytrack
```

Ejecute el empaquetador con Python 3.10+:

```sh
python clinical/portability/package_site.py \
  --clinical clinical --faber-lab faber-lab \
  --faber-bioage faber-bioage --faber-bodytrack faber-bodytrack \
  --public-base https://clinical.su-dominio.example \
  --api-url https://proyecto.supabase.co \
  --publishable-key sb_publishable_CLAVE_PUBLICA \
  --output faber-site
```

Cambie las tres configuraciones de ejemplo por el dominio y las credenciales públicas reales de la instancia. Una clave anónima pública es admisible cuando corresponde a la instancia autohospedada. Nunca use service_role ni secretos. El script genera una carpeta nueva, copia las páginas de las tres apps aprobadas y Longeva, ajusta las rutas, orígenes de los mensajes entre formularios, enlaces y endpoint del backend, y genera un manifiesto SHA-256. No altera los diseños, ni guarda datos, ni conecta a la base. El sitio conserva dependencias externas de lectura PDF/OCR y el SDK de autenticación: no se certifica funcionamiento sin Internet.

Suba **el contenido** de faber-site al directorio público de su hosting, active HTTPS, configure las URL de redirección/autenticación del backend para el dominio nuevo, y compruebe ambos accesos, las cuatro evaluaciones, informes, impresión y móviles. No configure CORS o CSP permisivos para resolver errores. El script no administra el proveedor ni crea servicios de pago.

## 2. Migrar también el backend o reemplazarlo

No basta con copiar HTML, ni exportar un CSV. El respaldo integral debe incluir:

- PostgreSQL: esquemas, datos, migraciones, funciones, roles, permisos, auditoría, identificadores originales, códigos de paciente, historial de versiones y relaciones.
- Identidad: usuarios, identidades, funciones de autenticación, perfiles, permisos, sesiones y revocaciones según las garantías del proveedor; no asumir que sesiones o MFA se transfieren sin reconfiguración. Validar o reinscribir factores de manera controlada.
- Almacenamiento privado: archivos originales, imágenes, consentimientos y anexos; claves/rutas de objeto, tipo, tamaño, SHA-256 y correspondencia con los registros. Descargar/subir con API o S3 autorizado, no solo copiar metadatos.
- Aplicación: repositorios con historial, secretos de servidor por separado, configuraciones de Auth/SMTP/DNS, políticas y extensiones, dependencias y versiones.
- Registro de conciliación: conteo por tabla y por tipo de archivo, integridad referencial, verificación de adjuntos, fechas y códigos antes y después.

Procedimiento: mantener el sistema origen como respaldo, detener escrituras durante el corte, exportar con el procedimiento independiente de [backup-recovery-v1](../docs/backup-recovery-v1.md), cifrar y conservar las claves fuera del repositorio, restaurar en un destino aislado, validar integridad, verificar autenticación/MFA, permisos de profesionales y dos pacientes, revocación, archivos y auditoría, y solo entonces cambiar el dominio o redirigir. Si falla, mantener la instancia origen; no sobrescribir el único respaldo.

Referencias: Supabase [restaurar un proyecto a self-hosted](https://supabase.com/docs/guides/self-hosting/restore-from-platform) y [descargar objetos de Storage](https://supabase.com/docs/guides/storage/management/download-objects). El alojamiento estático no ejecuta PostgreSQL ni sustituye Auth/Storage. Para migrar a un backend que no sea Supabase, implementar las mismas reglas y un adaptador de API en lugar de reemplazar indiscriminadamente el SDK; comprobar que las políticas y los controles clínicos sean equivalentes.

## 3. Formato abierto de prueba para los nuevos módulos

`lib/clinical-workspace-v1.js` separa los formularios de los datos y usa JSON versionado. Gestiona 13 secciones: consultas, tratamientos, interconsultas, imágenes, ecografía, documentos, agenda, recetas, certificados, consentimientos, protocolos, costos y administración. El paquete `faber-clinical-demo` v1 tiene un paciente ficticio fijo, registros con identificadores UUID, campos, fecha, estado, revisión, referencia a versión previa y adjuntos (nombre, MIME, longitud y datos base64); rechaza paquetes ajenos, fechas imposibles, ID repetidos, campos desconocidos, archivos fuera de límites y versiones incompletas. La exportación/importación es una prueba de interoperabilidad; **no es una exportación de la base clínica existente**. No guarda en localStorage, no envía los archivos a terceros y está limitada a datos en memoria.

Para el sistema definitivo, implementar una API privada y almacenamiento de objetos cifrado con metadatos, registros append-only/versionados, autorización por expediente, auditoría de acceso y operaciones, validación de archivos y respaldos automatizados. La vista de paciente solo publica contenido revisado y autorizado; las recetas, certificados y consentimientos requieren revisión y firma según corresponda. No utilizar el formato de prueba para información identificable.

## 4. Verificación de transferencia a otra base de datos (solo datos ficticios)

La referencia local `demo_store.py` guarda el JSON de demostración en SQLite, separa los registros de los bytes de los adjuntos, verifica SHA-256 e integridad referencial y conserva las versiones. No accede al backend actual, no admite expedientes reales ni sustituye un servidor clínico privado.

```sh
python clinical/portability/demo_store.py import faber-clinical-demo-v1.json origen-demo.sqlite
python clinical/portability/demo_store.py export origen-demo.sqlite transferencia-demo.json
python clinical/portability/demo_store.py import transferencia-demo.json destino-demo.sqlite
python clinical/portability/demo_store.py export destino-demo.sqlite comprobacion-demo.json
```

La prueba automatizada crea dos bases independientes, compara todos los registros y versiones, verifica los adjuntos, rechaza sobrescribir una base y detecta una alteración de los bytes. SQLite es solo un destino de referencia para pruebas; el backend clínico de producción debe mantener autorización, auditoría y cifrado.

## Estado de esta entrega

Empaquetador y pruebas unitarias, esquema abierto de intercambio sintético y módulos de interfaz integrados en el panel médico. Las pantallas son funcionales en modo de prueba; falta persistencia privada y pruebas integrales de restauración en un backend nuevo. No se movieron datos, cuentas ni hosting actual; no se habilitaron permisos adicionales.
