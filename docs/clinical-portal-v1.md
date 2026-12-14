# Clinical Portal v1 — 13 diciembre 2026

## Implementado
- index.html, clinical-portal-v1.css y clinical-portal-v1.js: entrada, vistas de paciente y profesional (demostración), ficha, búsqueda, Anamnesis, registro y control de accesos simulado. Logo dorado original y tarjetas sin prefijo repetido. CSS 2/3/5 columnas para móvil/tablet/escritorio (panel de escritorio con lateral y cuatro columnas).
- tools.html conserva lanzador anterior. Identity real de prueba permanece enlazado desde la entrada; no se usa selección de vista como autorización de servidor.
- Registro ficticio en memoria, identificador FAB-DEMO generado, documento DEMO, rechazo de duplicados en sesión, edad calculada por fecha, antecedentes personales/familiares/quirúrgicos, alergias, medicación, reproductivos cuando corresponda, hábitos, observaciones y confirmación de datos ficticios. No se infiere diagnóstico. Actualización conserva código y agrega versión. Datos se eliminan al salir de la página; no se usa localStorage, cookies, API ni parámetros de identificación en URL.
- Ficha común de prellenado visible antes de abrir Lab, PhenoAge, BodyTrack y Longeva; las aplicaciones se abren por separado sin transferir información. No se modificó su código ni sus PDFs. El control de accesos muestra solamente actividad simulada local, no registros auténticos del servidor.
- Tarjetas de módulos futuros deshabilitadas, sin aparentar funcionalidad de agenda, tratamientos, recetas, certificados, consentimientos, ecografía, interconsultas, protocolos, administración o costos. Historia clínica es ficha inicial referida, no módulo de evolución clínica completo.
- 14 comprobaciones simuladas: entrada, cálculo edad y fecha inválida, vista paciente, condición de secciones, código, duplicados, prellenado, versión y código estable, vista médica, búsqueda, eventos, restricción de vista, cierre. No sustituye prueba en navegador ni prueba real de seguridad. La selección de rol demo no constituye autenticación.

## Requisitos antes de usar datos reales
1. Identity: verificación documental y cuenta, MFA profesional, roles determinados por servidor, asignación y revocación. Aprobar flujo de altas. No usar nombre/código como credencial.
2. Registro privado de datos demográficos/documentales con acceso limitado y protección de datos, historial de cambios, políticas de retención y consentimiento clínico/legal. La huella documental actual no permite reconstruir una cédula.
3. Persistencia central de antecedentes con procedencia, revisión clínica y distinción no informado vs no referido; validación del esquema y pruebas de aislamiento. No alterar retrospectivamente informes emitidos.
4. Sesión autenticada entre aplicaciones sin token en URL, sin persistencia insegura; recuperación por paciente verificado/asignado, fecha del estudio, unidad y fuente de cada biomarcador. Autocompletar sin sobrescribir resultados confirmados; faltantes manuales.
5. Auditoría verdadera de sesiones y acceso, consulta protegida según rol; no exponer cuentas o registros de otro paciente.
6. Prueba con cuentas exclusivamente ficticias, seguridad, restauración y revisión visual de móvil/tablet/PC. Longeva API sigue cerrada pendiente de validación. Ninguna contratación adicional.
