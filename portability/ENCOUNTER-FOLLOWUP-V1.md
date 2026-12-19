# Seguimiento clínico v1 — piloto ficticio
Esta revisión no es apta para datos reales ni para toma de decisiones clínicas ni para uso asistencial.
 
## Cambios
- Historia clínica: FaberLab, BodyTrack, PhenoAge y Longeva recuperan perfiles ficticios autorizados. El acceso médico devuelve al expediente. El formulario conserva el diseño original. Los antecedentes se transfieren solo cuando la declaración positiva coincide exactamente con una opción conocida; el resto queda no informado. No se deducen las circunstancias de la medición.
- Prescripción y seguimiento: cada plan tiene un identificador, cantidad de sesiones, zona; cada registro de sesión es un evento nuevo (correcciones también son nuevos eventos, no borrado). Las fotos de prueba se capturan por archivo/cámara en memoria, nunca se envían a GitHub o a la base. No hay OCR de etiquetas. 
- Persistencia piloto: los eventos de sesión, alerta y cambio de estado son documentos versionados con título prefijado `Faber seguimiento v1 · ` y contenido JSON. Se conservan junto a otros borradores al guardar una consulta ficticia central autorizada. No se agregan nuevos permisos de enfermería ni bases productivas; para migrar, extraer los documentos y normalizar a tablas de sesión, evento y alerta con identificadores y auditoría. No usar archivos reales. 
- Alertas: revisión manual, agrupación en sala y ambulatorios, prioridad asignada por médica, resolución con justificación, aplazamiento al día siguiente excepto inmediata/urgente. No hay cancelación por nueva medición ni triaje automático; el panel solo presenta expedientes cargados en la sesión. No es monitorización ni notificación clínica en tiempo real.
- Gestión: costos separados del expediente; datos en memoria con exportación JSON separada. Tarifas de consulta 40/100 presencial y 40/80 teleconsulta. Precio estimado = costo directo × 4.5 o 5, se resta costo directo y prorrateo de gastos de operación. Reserva = 10% de ganancia neta positiva.
- Consentimientos: borrador estructural por tratamiento, datos automáticos, no es válido ni firma verificada. El archivo de prueba no persiste.
- Indicaciones extra: borradores editables y seleccionables para impresión; revisión individualizada requerida.
 
## Pasos antes de producción/migración
1. Configurar base privada con claves por paciente/consulta y por sesión; permisos a nivel de servidor para la propietaria y personal asignado, incluyendo auditoría y revocación. Separar permisos administrativos y médicos, no emplear exclusión solo visual.
2. Almacenamiento de evidencia y consentimientos: cifrado, URL de lectura temporal, tipos y límites, hash de archivo y auditoría; validar firmas electrónicas de modo independiente. No guardar datos personales en GitHub Pages ni en repositorios públicos.
3. Vincular resultados de cada herramienta original al expediente mediante API autenticada y específica; conservar archivo y valores revisados. OCR local o procesador aprobado, mostrar evidencia y permitir corrección. Validar seguridad, calidad, trazabilidad y cumplimiento de privacidad antes de utilizar datos reales.
4. Triaje: revisión de protocolos y umbrales por edad/embarazo/contexto, pruebas clínicas, flujo de escalamiento y seguimiento de alertas; no automatizar decisiones sin validación. 
5. Vademécum ecuatoriano: fuente verificable, fecha y versión, nombre comercial, genérico, concentración, presentación, estado de registro y advertencias. Prescripción individualizada y revisada; no cargar dosificaciones globales.
6. Migración: conservar fuente estática, catálogo y migraciones SQL; exportar datos estructurados y evidencia privada junto con un manifiesto de versión, probar la restauración en otro host antes de cortar servicio. Este piloto no es una migración completa de producción.
 
## Referencias para revisión profesional
- MSP Ecuador, modelo de consentimiento informado en práctica asistencial, AM 5316: https://www.salud.gob.ec/wp-content/uploads/2014/11/MSP_Consentimiento-Informado_-AM-5316.pdf
- OMS / CICR / MSF IITT: https://www.who.int/tools/triage
- ARCSA: https://www.controlsanitario.gob.ec/el-cambio-esta-en-tus-manos-compra-medicamentos-solo-en-establecimientos-autorizados/
- MedlinePlus: https://medlineplus.gov/spanish/dehydration.html y https://medlineplus.gov/spanish/ency/patientinstructions/000006.htm
