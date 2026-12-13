# Auditoría de lectura documental — fase 1
13 de diciembre de 2026. Desarrollo, datos sintéticos.

## Cambios
- BodyTrack v12: se verifican unidades explícitas en el reconocimiento de formatos conocidos, se descartan propuestas discordantes o incompatibles y se aplica el validador compartido de magnitudes. Los PDF se procesan completos hasta 20 páginas; los más largos se rechazan con aviso, sin truncamiento silencioso. Commit 1f82fe016a92077037723e409873fa2d034d0f52.
- Faber Lab v12: se limita la dimensión máxima del lienzo OCR de páginas PDF a aproximadamente 2300 píxeles y se libera tras reconocimiento, para reducir consumo de memoria. Commit 6ecb0dd307c0c6a85640a4ca3207ae3906d09bbe.
- PhenoAge v07: no se modificó; se verificó el reconocimiento de biomarcadores con unidades y rechazo de resultados ambiguos.

## Pruebas ejecutadas
BodyTrack: 10 casos sintéticos de reconocimiento textual (decimal, unidad incompatible, duplicados discordantes, cero, IMC, porcentaje y formato genérico).
PhenoAge: 10 casos sintéticos de reconocimiento textual (conversiones, PCR censurada, equivalencia de unidades, discordancia, linfocitos absolutos/relativos, unidad ausente, RDW-CV).
Lab: 9 casos de funciones aisladas (8 conversiones/rechazos y orden de fragmentos PDF simulados).
Total: 29 comprobaciones aisladas. Los scripts modificados compilan. No se alteraron plantillas de impresión, estilos ni disposición HTML.

## Límites y próximos pasos
No se ejecutó OCR real de imágenes ni lectura de un PDF real en navegador; las pruebas se ejecutaron con texto y fragmentos sintéticos. El límite nuevo de 20 páginas es una decisión técnica para evitar lectura parcial y acotar recursos; confirmar rendimiento en Android. Persisten dependencias externas de PDF.js y Tesseract.js; su disponibilidad, seguridad y comportamiento requieren pruebas reales. Revisar documentos multipágina, escaneados, tablas de varias columnas, distintas orientaciones, unidades, fechas discordantes y formato de dispositivos. Generar e imprimir informes con datos ficticios en navegador y cotejar con versiones originales. No introducir datos reales. No se ha completado respaldo/restauración ni validación clínica de extremo a extremo.
