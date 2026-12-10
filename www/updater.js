window.addEventListener('DOMContentLoaded', async () => {
    // Si no estamos en el entorno Capacitor nativo, no hacemos nada
    if (!window.Capacitor || !window.Capacitor.Plugins || !window.Capacitor.Plugins.CapacitorUpdater) {
        console.log("No estamos en entorno nativo, OTA deshabilitado.");
        return;
    }

    // Salvaguarda para cumplimiento de App Store y Google Play (Apple Guideline 2.5.2):
    // La descarga de bundles OTA en segundo plano está deshabilitada por defecto para revisiones de tienda.
    const isOtaEnabled = typeof localStorage !== 'undefined' && localStorage.getItem('autogest_ota_enabled') === 'true';
    if (!isOtaEnabled) {
        console.log("OTA updates deshabilitadas por defecto para cumplimiento de Store Review.");
        return;
    }

    const CapacitorUpdater = window.Capacitor.Plugins.CapacitorUpdater;

    try {
        // 1. Notificar que la app ha arrancado correctamente para evitar rollbacks
        await CapacitorUpdater.notifyAppReady();
        console.log("OTA: App Ready Notified");

        // 2. Consultar el archivo update.json alojado en Netlify
        // Añadimos un timestamp para evitar la caché del navegador
        const response = await fetch(`https://autogest-v2.netlify.app/update.json?t=${Date.now()}`);
        
        if (!response.ok) {
            console.log("OTA: No update.json found or error fetching.");
            return;
        }

        const updateData = await response.json();
        
        if (!updateData.version || !updateData.url) {
            console.error("OTA: update.json is missing 'version' or 'url'");
            return;
        }

        const currentVersion = localStorage.getItem('autogest_ota_version') || '1.0.0';
        if (updateData.version === currentVersion) {
            console.log("OTA: Ya estamos en la última versión (" + currentVersion + ").");
            return;
        }

        console.log(`OTA: Found update config. Version: ${updateData.version}`);

        // 3. Descargar la actualización en segundo plano
        const downloadResult = await CapacitorUpdater.download({
            version: updateData.version,
            url: updateData.url
        });

        if (downloadResult && downloadResult.id) {
            console.log(`OTA: Downloaded version ${downloadResult.version} successfully. Applying...`);
            // Guardamos la versión para que cuando recargue no vuelva a hacer loop infinito
            localStorage.setItem('autogest_ota_version', updateData.version);
            // 4. Aplicar la actualización. Esto recargará el WebView con el nuevo código
            await CapacitorUpdater.set({ id: downloadResult.id });
        } else {
            console.log("OTA: App is already up to date or download failed.");
        }

    } catch (error) {
        console.error("OTA: Fallo en el proceso de actualización", error);
    }
});
