# Auditoría de integración clínica — fase 1 (2026-12-13)
Estado: revisión estática de código y versiones publicadas; solo desarrollo con datos sintéticos. No es una certificación de seguridad ni una validación clínica.

## Versiones revisadas
| Módulo | Base | Integración revisada | Commit |
|---|---|---|---|
| Faber Lab | faber-lab-v10.html | faber-lab-v12-integration.html | 7e54fab1cd51e53b3a7207a1d16a366ed9d0c670 |
| PhenoAge | faber-phenoage-v05.html | faber-phenoage-v07-integration.html | 7e512b2f91a8211ab9589459d7fd8111b31ae7f2 |
| BodyTrack | faber-bodytrack-v11.html | faber-bodytrack-v12-integration.html | db9db8ac875a61bb0ba98a8c6f5d68f9febc8a3f |

Se comparó el contenido exacto de cada bloque CSS inline de las bases con el de la integración: idéntico en los tres módulos. Las bases siguen disponibles; esto no demuestra por sí solo equivalencia visual ni del PDF. Falta prueba de impresión y comparación de resultados con datos sintéticos en navegador y Android.

## Hallazgos de código
- Lab: integración del guardado estructurado explícito, revisión documental y consentimiento. La sesión exige rol; verificar autorización y atomicidad en servidor con cuentas de prueba.
- PhenoAge: lectura profesional con comprobación de rol y sesión; importación de dos paneles del mismo código y fechas diferentes; concordancia del cálculo local/central. Hallazgo clínico: la importación fija acute y cmpAcute en no sin evidencia del contexto agudo. No debe inferirse ausencia de enfermedad aguda. Corregir a unknown y exigir confirmación humana; adaptar la invalidación del estado central al cambiar acute para conservar la procedencia sin permitir mezcla de pacientes. Probar ambos flujos y comparación.
- BodyTrack: modos individual/comparación, historial, guardado explícito y revisión; controles de paciente, fecha y mediciones. Verificar en servidor que permisos, estado de revisión y revocaciones impidan acceso indebido, y que reintentos no dupliquen controles.
- Las tres integraciones crean sesiones de cliente en memoria, no una sesión compartida entre orígenes; no confundir autenticación central con SSO. No trasladar tokens por URL o almacenamiento persistente. Revisar limpieza de datos de formularios, comparaciones y PDF en cierre explícito, expiración, cambio de cuenta, navegación y cierre remoto.
- Los repositorios son públicos: solo código y documentación, nunca expedientes, imágenes originales, documentos de identidad, secretos ni respaldos de datos clínicos.

## Pruebas pendientes antes de producción
1. Cuentas sintéticas: alta pendiente/aprobada, profesional sin MFA, profesional sin autorización, paciente A frente a paciente B, expiración y revocación.
2. Lab: guardar dos paneles del mismo paciente; reintentar mismo envío, simular fallo y cotejar unidades, fechas, procedencia y verificación.
3. PhenoAge: recuperar panel completo verificado, rechazar incompleto/incorrecto/no autorizado, no mezclar fechas/pacientes, confirmar contexto agudo sin inferencia; contrastar cálculo local con central.
4. BodyTrack: probar análisis individual, comparación, carga y guardado por fecha; revisión profesional y aislamiento; no sobrescribir control recuperado.
5. PDF: comparación visual de los tres informes base/integración con datos ficticios idénticos; verificar impresión en Android.
6. Sesión: limpiar ambos controles e informes al salir; verificar revocación y aislamiento mediante API; auditar accesos sin datos identificatorios en logs.
7. Respaldo cifrado y restauración aislada, con comprobación de integridad y políticas de acceso. No guardar respaldo en repositorios públicos.

## Decisión de alcance
Esta fase añade exclusivamente este documento; no modifica HTML, estilos, PDF, base de datos ni desplegados. Prioridad siguiente: corrección del contexto agudo de PhenoAge y pruebas auténticas de integración con cuentas ficticias. Luego auditoría de permisos y restauración. No iniciar aplicaciones nuevas sin acordar previamente su diseño.
