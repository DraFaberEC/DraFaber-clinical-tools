# Faber Lab Central — infraestructura de desarrollo
No es una nueva interfaz. No habilitado para uso clínico real.

La base privada almacena un catálogo de 169 identificadores y etiquetas/unidades de Faber Lab v1.0, sin copiar metas clínicas ni rangos de referencia del programa como criterios universales. Los documentos se identifican por paciente y huella SHA-256; falta integrar la comprobación de la huella contra los bytes reales. Los resultados mantienen el valor, unidad, etiqueta, referencia y página originales, más valor y unidad normalizados opcionales y verificación profesional. Las revisiones se vinculan al mismo panel y marcador.

La comprobación interna de elegibilidad de PhenoAge exige los nueve marcadores de un mismo panel y fecha, sin valores ambiguos, con unidades del catálogo y verificación clínica, edad 20–84, ayuno confirmado, ausencia de enfermedad aguda registrada y comprobaciones preliminares del protocolo existente. No calcula la edad fenotípica, no reemplaza la valoración clínica y no diagnostica enfermedad. Revisar y validar la fórmula, unidades y restricciones antes de integrar el cálculo.

Se probaron con datos sintéticos: bloqueo del duplicado de huella, panel incompleto, mezcla de fechas, ausencia de verificación, unidad incorrecta, PCR elevada y duplicidad ambigua. Se revirtieron los datos de prueba.

Pendiente: API autorizada de ingestión y lectura, auditoría de cambios, verificación real del documento, integración con Faber Lab y PhenoAge, pruebas con sesiones auténticas, respaldo y restauración. Las interfaces nuevas se diseñarán conjuntamente con la responsable clínica antes de programarlas. No publicar credenciales, datos de pacientes ni respaldos en GitHub.
