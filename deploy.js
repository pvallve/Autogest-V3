const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const AdmZip = require('adm-zip');
const { minify } = require('terser');
const { execSync } = require('child_process');
const packageJson = require('./package.json');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const WWW_DIR = path.join(__dirname, 'www');
const BUILD_DIR = path.join(__dirname, 'www_build');
const ZIP_NAME = 'update.zip';
const JSON_NAME = 'update.json';

async function run() {
    const isNetlifyEnv = process.env.NETLIFY === 'true';

    try {
        console.log(`🛡️ Ejecutando auditoría de compliance y estructura DOM pre-deploy...`);
        execSync(`node tests_e2e/ci_compliance.js`, { stdio: 'inherit' });

        console.log(`🧹 Limpiando directorio temporal de compilación...`);
        if (fs.existsSync(BUILD_DIR)) {
            fs.rmSync(BUILD_DIR, { recursive: true, force: true });
        }
        fs.mkdirSync(BUILD_DIR);

        console.log(`📋 Copiando archivos de desarrollo...`);
        // Copiar recursivamente de www a www_build, excluyendo zips y ejecutables
        fs.cpSync(WWW_DIR, BUILD_DIR, { 
            recursive: true,
            filter: (src) => {
                const basename = path.basename(src);
                return basename !== ZIP_NAME && basename !== JSON_NAME && !basename.endsWith('.exe') && !src.includes('.gradle') && !src.includes('.idea');
            }
        });

        console.log(`📝 Inyectando versión ${packageJson.version} en index.html y v2.html...`);
        ['index.html', 'v2.html'].forEach(htmlFileName => {
            const htmlPath = path.join(BUILD_DIR, htmlFileName);
            if (fs.existsSync(htmlPath)) {
                let html = fs.readFileSync(htmlPath, 'utf8');
                html = html.replace(/<strong id="ui-current-version"[^>]*>.*?<\/strong>/g, `<strong id="ui-current-version" class="app-current-version-label">${packageJson.version}</strong>`);
                html = html.replace(/<strong id="ui-current-version-onboarding"[^>]*>.*?<\/strong>/g, `<strong id="ui-current-version-onboarding" class="app-current-version-label">${packageJson.version}</strong>`);
                fs.writeFileSync(htmlPath, html, 'utf8');
            }
        });

        console.log(`🔒 Ofuscando y minificando código JavaScript...`);
        const files = getAllFiles(BUILD_DIR);
        for (const file of files) {
            // Minificamos los archivos JS excepto librerías ya minificadas
            if (file.endsWith('.js') && !file.endsWith('.min.js') && !file.includes('jspdf.umd') && !file.includes('xlsx.mini')) {
                const code = fs.readFileSync(file, 'utf8');
                try {
                    const minified = await minify(code, {
                        compress: true,
                        mangle: {
                            toplevel: false // CRUCIAL: No renombra funciones globales para no romper llamadas inline en HTML (onclick, etc.)
                        }
                    });
                    if (minified.code) {
                        fs.writeFileSync(file, minified.code, 'utf8');
                        console.log(`   ✓ Minificado: ${path.relative(BUILD_DIR, file)}`);
                    }
                } catch (err) {
                    console.warn(`   ⚠️ Error al minificar ${path.relative(BUILD_DIR, file)}:`, err.message);
                }
            }
        }

        console.log(`📦 Creando paquete de actualización update.zip...`);
        const zip = new AdmZip();
        fs.readdirSync(BUILD_DIR).forEach(file => {
            const fullPath = path.join(BUILD_DIR, file);
            if (file !== ZIP_NAME && file !== JSON_NAME && !file.endsWith('.apk') && !file.endsWith('.exe')) {
                if (fs.statSync(fullPath).isDirectory()) {
                    zip.addLocalFolder(fullPath, file);
                } else {
                    zip.addLocalFile(fullPath);
                }
            }
        });
        const zipPath = path.join(BUILD_DIR, ZIP_NAME);
        zip.writeZip(zipPath);
        console.log(`✅ Archivo update.zip creado.`);

        // Copiar instalador Android APK a la raíz pública de Netlify (fuera del ZIP para no engordar la OTA)
        const rootApk = path.join(__dirname, 'AUTOGEST-v1.0.apk');
        const altApk = path.join(__dirname, 'PWA builder', 'AUTOGEST - Google Play package', 'AUTOGEST.apk');
        const sourceApk = fs.existsSync(rootApk) ? rootApk : (fs.existsSync(altApk) ? altApk : null);
        if (sourceApk) {
            console.log(`📱 Copiando instalador Android AUTOGEST.apk para distribución pública...`);
            fs.copyFileSync(sourceApk, path.join(BUILD_DIR, 'AUTOGEST.apk'));
            console.log(`✅ AUTOGEST.apk publicado.`);
        }

        console.log(`📄 Creando manifiesto update.json...`);
        const zipSha256 = crypto.createHash('sha256').update(fs.readFileSync(zipPath)).digest('hex');
        const updateManifest = {
            version: packageJson.version,
            url: `https://autogest-v3.netlify.app/${ZIP_NAME}`,
            sha256: zipSha256,
            apkUrl: `https://autogest-v3.netlify.app/AUTOGEST.apk`
        };
        fs.writeFileSync(path.join(BUILD_DIR, JSON_NAME), JSON.stringify(updateManifest, null, 2));
        console.log(`✅ Archivo update.json creado.`);

        if (!isNetlifyEnv) {
            console.log(`🚀 Subiendo versión de producción protegida a Netlify...`);
            execSync(`npx netlify deploy --prod --dir="${BUILD_DIR}" --site="9cdb10f6-d144-4093-a027-b49e155b5d6e" --no-build`, { 
                stdio: 'inherit'
            });
            console.log(`🎉 ¡Actualización publicada con éxito en producción!`);
        } else {
            console.log(`☁️ Entorno Netlify detectado. Saltando subida manual (Netlify publicará el directorio automáticamente).`);
            console.log(`🎉 ¡Proceso de build completado con éxito!`);
        }

    } catch (error) {
        console.error('❌ Error en el proceso de compilación/despliegue:', error);
        process.exit(1);
    } finally {
        if (!isNetlifyEnv) {
            console.log(`🧹 Limpiando archivos temporales...`);
            if (fs.existsSync(BUILD_DIR)) {
                fs.rmSync(BUILD_DIR, { recursive: true, force: true });
            }
        } else {
            console.log(`☁️ Entorno Netlify detectado. Manteniendo directorio temporal para publicación...`);
        }
    }
}

// Función auxiliar para obtener todos los archivos de un directorio recursivamente
function getAllFiles(dirPath, arrayOfFiles) {
    const files = fs.readdirSync(dirPath);
    arrayOfFiles = arrayOfFiles || [];

    files.forEach((file) => {
        const fullPath = path.join(dirPath, file);
        if (fs.statSync(fullPath).isDirectory()) {
            arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
        } else {
            arrayOfFiles.push(fullPath);
        }
    });

    return arrayOfFiles;
}

run();
