# Cierre de consolidación — disponibilidad de despliegues
13 de diciembre de 2026. Entorno de desarrollo, exclusivamente datos ficticios.

## Despliegue verificado mediante GitHub Actions
- Faber Lab v12: commit 6ecb0dd307c0c6a85640a4ca3207ae3906d09bbe, [despliegue exitoso](https://github.com/DraFaberEC/faber-lab/actions/runs/49169635762).
- Faber PhenoAge v07: commit d1dcd82e686bb2cac0eb11bc553fa01ac7142552, [despliegue exitoso](https://github.com/DraFaberEC/faber-bioage/actions/runs/49168414865).
- Faber BodyTrack v12: commit 1f82fe016a92077037723e409873fa2d034d0f52, [despliegue exitoso](https://github.com/DraFaberEC/faber-bodytrack/actions/runs/49169572762).
- Clinical Hub v0.2 e Identity v0.1: archivos en main; metadatos del repositorio indican has_pages=false y no hay ejecuciones de Actions. La publicación del portal está pendiente de activar GitHub Pages.

## Activación del portal
En https://github.com/DraFaberEC/DraFaber-clinical-tools/settings/pages seleccionar Deploy from a branch, rama main, carpeta /(root), guardar. Verificar que Pages quede habilitado y que el despliegue finalice correctamente. No subir datos clínicos, secretos ni respaldos a este repositorio público.

## Pruebas de aceptación pendientes
1. Abrir el portal y los cuatro enlaces en navegador móvil y de escritorio.
2. Comprobar formularios, PDF e imágenes ficticios, generación individual y comparativa, impresión y cotejo visual con diseños aprobados.
3. Verificar identidad, MFA, asignación, revocación, aislamiento de dos pacientes y limpieza al salir mediante cuentas ficticias reales.
4. Realizar respaldo independiente y restauración aislada; revisar seguridad, privacidad y validación clínica antes de producción.

Los despliegues exitosos no demuestran funcionamiento clínico ni apertura HTTP de los enlaces; la herramienta web no logró acceder a ellos. La conexión GitHub disponible no ofrece activación de Pages. No se cambiaron aplicaciones, plantillas ni estilos. No se inició el diseño de módulos nuevos. La próxima fase de diseño requiere acuerdo con la responsable clínica antes de programar.
