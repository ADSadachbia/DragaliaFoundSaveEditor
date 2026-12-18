# Dragalia Save Editor (GitHub Pages / Static)

Versión **estática** (HTML + JS, sin backend) del editor de saves de Dragalia Lost.

Esta versión está hecha para:
- correr directo en el navegador
- poder hostearse gratis en **GitHub Pages**
- funcionar también en Linux/Windows (solo navegador)

## Importante
- **No usa PHP** (GitHub Pages no ejecuta PHP).
- Todo el procesamiento ocurre en tu navegador.
- Tu save no se sube a un servidor por este proyecto (se carga localmente y se descarga al exportar).

## Funciones incluidas
- Cargar `savedata` (`.txt` / `.json`)
- Exportar save modificado
- Max recursos (mana/rupies/eldwater/wyrmite/tickets)
- Max adventurers / dragons / weapons / wyrmprints existentes
- Set materiales a 30,000
- Borrar talismans
- **Agregar talismans (Portrait Wyrmprints) con 3 slots de abilities**
  - `talisman_ability_id_1`
  - `talisman_ability_id_2`
  - `talisman_ability_id_3`

## Cómo usar localmente
Como usa `fetch()` para cargar los JSON en `data/`, conviene abrirlo con un servidor estático (no solo doble clic).

Ejemplos:
```bash
# Python
python3 -m http.server 8000

# o Node
npx serve .
```
Luego abre `http://localhost:8000`.

## Cómo hostear gratis en GitHub Pages (sin instalar nada)
1. Crea un repo en GitHub (puede ser privado).
2. Sube todos los archivos de esta carpeta al repo (botón **Add file → Upload files**).
3. Ve a **Settings → Pages**.
4. En **Build and deployment** selecciona:
   - Source: `Deploy from a branch`
   - Branch: `main` (o `master`) y carpeta `/ (root)`
5. Guarda. GitHub te dará una URL del sitio.

## Estructura
- `index.html` — interfaz y lógica del editor
- `data/` — datos base (abilities, adventurers, portraits, materials, etc.)

## Nota sobre privacidad
Aunque el repo sea privado, la URL de GitHub Pages publicada puede ser accesible para quien la conozca (según configuración/plan). Si necesitas acceso estrictamente privado, usa hosting con autenticación.
