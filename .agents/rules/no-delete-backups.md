# Regla Permanente: Prohibición Absoluta de Borrar Backups

Esta regla es **absoluta, innegociable y vinculante** para todos los agentes, scripts y automatizaciones que operen sobre **AUTOGEST V2** o cualquiera de sus carpetas de copias de seguridad.

## Norma Suprema: Nunca Borrar Backups

1. **Cero borrados, nunca:** Está terminantemente prohibido eliminar, truncar, purgar o enviar a la papelera cualquier archivo o carpeta de copias de seguridad (`.zip`, `.autogest`, `.json` o archivos complementarios asociados).
2. **Comandos y APIs prohibidos sobre rutas de backup:**
   - Shell / SO: `rm`, `rmdir`, `del`, `erase`, `Remove-Item`, `Clear-Content`.
   - Node.js / scripts: `fs.unlink`, `fs.unlinkSync`, `fs.rm`, `fs.rmSync`, `fs.rmdir`, `fs.rmdirSync`.
   - Google Drive (`gdrive`): `gdrive mutate delete`, `gdrive mutate trash`, `gdrive mutate empty-trash`.
3. **Alcance protegido (incluye todas las ubicaciones actuales y futuras):**
   - `C:\Users\pvallve\Desktop\AUTOGEST backups` (carpeta principal de copias manuales del usuario)
   - `d:\Users\pvallve\IA\apps\AUTOGEST V2\BACKUPS`
   - `d:\Users\pvallve\IA\apps\BACKUPS apps`
   - Cualquier carpeta física vinculada en `backup-dir.json` (Electron / Tauri)
   - Carpetas y archivos de respaldo en Google Drive (`Backup Autogest`, `AUTOGEST - *`)
4. **Aplica incluso a duplicados, copias antiguas, archivos corruptos o tests:**
   - Un duplicado exacto por `SHA-256`, una copia de `0 B`, un archivo antiguo o un fixture de prueba **NO se borra**.
   - Se cataloga en el inventario (`INFO INTERNA/backup_catalog.json`), se señala en el informe y, únicamente si el usuario aprueba explícitamente una reorganización, se **archiva sin pérdida** en una subcarpeta clasificatoria (ej. `_ARCHIVO_HISTORICO/` o `_DUPLICADOS_CONSERVADOS/`), manteniendo intacto el contenido original.
5. **Validación previa a cualquier movimiento:** Toda operación de organización (mover o copiar) requiere aprobación explícita previa sobre un plan *Dry-Run* (`Origen → Destino`) y verificación posterior de `SHA-256`.
