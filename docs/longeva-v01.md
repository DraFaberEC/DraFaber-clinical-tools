# Faber Longeva v0.1 — prototipo local
13 diciembre 2026. Solo información ficticia. Archivo longeva.html, commit inicial f5da6913b612d01c03ebeb5a46add98a1d3f5620.
## Funciones
- 30 preguntas comunes de frecuencia, cinco pilares; complemento por perfil fisiológico, etapa hormonal y edad. Las preguntas complementarias no puntúan.
- Bienestar referido 0–100: 100 × (1 − promedio de frecuencia/4). Umbral técnico exploratorio de 60% de preguntas válidas por pilar; no validado. Comparación usa preguntas comunes y fecha posterior, mismo perfil/etapa y ausencia de contexto agudo o alarma en ambas evaluaciones.
- Resumen por reglas, respuestas textuales, prioridades descriptivas, borrador editable de motivo/evolución/análisis. No inferir diagnósticos, examen físico ni tratamientos.
- Chat interno guiado de seguimiento y orientación para agendar, no generativo. No manipulación, sin prescripción, y advertencias de urgencia; detección de términos no exhaustiva.
- Informe paciente y borrador médico mediante impresión del navegador, con logotipo y rúbrica gráfica reutilizados desde Lab, registros SENESCYT; documento automático no firmado y nota aclaratoria. No renuncia de responsabilidad.
- Archivo ICS de recordatorio para importar al calendario. No envío automático, no WhatsApp, ni API OpenAI ni costo contratado. Correo futuro requiere backend y proveedor autorizado.
## Contrato futuro con Clinical
Exportación explícita JSON de demostración: schema=faber-longeva-draft-v1; synthetic=true; patient_id=null; encounter_id=null; date, profile, stage, acute, alarm, answers, notes, follow, scores, summary, priorities, comparison; clinical_draft={reason,evolution,analysis}; status=draft_reviewed_demo.
El futuro servicio autenticado resolverá paciente y consulta en servidor, comprobará sesión profesional MFA, asignación, consentimiento y rol. Guardará respuestas originales, fuente, fecha, versión y auditoría. Propondrá campos como borrador lateral de evolución, no sobrescribirá texto clínico ni firmará. Las visitas intercurrentes no se mezclarán automáticamente con controles de longevidad. La aplicación actual no escribe en Supabase ni en una historia clínica aún inexistente. No permitir importaciones de producción de este JSON sintético.
## Validación
Ocho comprobaciones aisladas de cálculo, datos ausentes, comparación, fechas y detector de alerta, sintaxis JS y referencias de IDs estáticos. Pendiente navegador, PDF visual, seguridad, accesibilidad, validación clínica y conexión con historia. No publicar datos reales. GitHub Pages del repositorio central estaba desactivado en revisión previa; activar manualmente main /(root) para publicar, y comprobar despliegue.
