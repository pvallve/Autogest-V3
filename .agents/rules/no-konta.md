# Regla de Nomenclatura: AUTOGEST (Antiguo KONTA)

El nombre anterior de esta aplicación era **KONTA**. Sin embargo, la marca y el proyecto se han renombrado completa y definitivamente a **AUTOGEST**.

**REGLAS ESTRICTAS PARA AGENTES:**
1. **Nunca** uses la palabra "KONTA" o "Konta" en nuevos archivos, documentación, sugerencias, variables, logs, o respuestas al usuario.
2. Si te refieres al proyecto, la aplicación o la marca, utiliza exclusivamente **AUTOGEST**.
3. Las únicas excepciones permitidas donde la palabra puede aparecer o mantenerse sin modificar en el código existente son:
   - Código de migración heredado (ej. bases de datos antiguas `KontaDB` o claves de localStorage `konta_...` que se leen para migrar datos de usuarios antiguos).
   - Traducciones en Euskera (ej. *kontabilitate* = contabilidad), que son palabras legítimas del idioma y no la marca.
   - Constantes de cifrado criptográfico preexistentes (ej. `KontaAutoGestV1Salt`) que romperían la retrocompatibilidad de las copias de seguridad si se modifican.
