# Auditoría funcional — fase 1
13 de diciembre de 2026. Datos exclusivamente sintéticos. Pruebas de funciones JavaScript aisladas; no constituyen validación clínica ni prueba E2E.

## Resultados
- Faber Lab v12, PhenoAge v07, BodyTrack v12: los tres scripts principales compilan; sin duplicados en identificadores HTML estáticos.
- PhenoAge: 7 pruebas de función (equivalencia de PCR mg/L y mg/dL, edades fuera de intervalo, PCR cero, linfocitos fuera de rango, unidad desconocida, leucocitos no numéricos).
- Faber Lab: 7 pruebas de bioAge (panel completo, ayuno no confirmado, enfermedad aguda, PCR elevada, marcador ausente, edad fuera de intervalo, marcador con incidencia). Para el mismo caso ficticio, ambas aplicaciones calculan 44.167550784747974 años; esto verifica concordancia, no exactitud clínica del modelo.
- BodyTrack: se corrigió validación inconsistente de cero y de mediciones sin par en comparación. Ahora los modos individual, comparativo, guardado e historial comparten la validación de magnitud. Doce casos aislados superados (ceros no admisibles, porcentaje cero permitido, límites, negativos, NaN y valores válidos). Commit fd5c5bbf3320430330e20bda9a34aa110f0752c5, verificado tras guardar. HTML, CSS y bloque de impresión individual conservados; no se modificó plantilla comparativa.
- Total: 26 casos de funciones aisladas; no se han verificado todas las rutas de interfaz ni el cálculo clínico mediante una referencia externa.

## Pendientes
Prueba real de OCR/PDF e imágenes, interacción de navegador Android, API con usuarios ficticios y revocación, generación/impresión y comparación visual de PDF, discrepancias de contexto entre paneles y validación clínica independiente. No introducir expedientes reales. No se ha completado restauración de respaldos. Antes de iniciar aplicaciones nuevas, acordar diseño con la responsable.
