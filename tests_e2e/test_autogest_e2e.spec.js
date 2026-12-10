const { test, expect } = require('@playwright/test');
const path = require('path');

test.describe('AUTOGEST E2E Testing', () => {
  test('Flujo completo: Importar Backup, Verificar Dashboard, Crear Cliente y Factura', async ({ page }) => {
    // 1. Abrir la aplicación
    await page.goto('http://localhost:8080');

    // Escuchar dialogos (prompts y alerts)
    page.on('dialog', async dialog => {
      console.log(`[Dialogo capturado] tipo: ${dialog.type()}, mensaje: ${dialog.message()}`);
      if (dialog.type() === 'prompt') {
        await dialog.accept('1234');
      } else {
        await dialog.accept();
      }
    });

    // 2. Importar el Backup de prueba
    console.log('Importando TEST_BACKUP_AUTOGEST.zip...');
    const backupPath = path.resolve(__dirname, '../BACKUPS/TEST_BACKUP_AUTOGEST.zip');
    
    // Forzar el cambio del input oculto e iniciar la espera de recarga
    console.log(`Cargando archivo: ${backupPath}`);
    const navPromise = page.waitForNavigation({ waitUntil: 'networkidle' });
    await page.setInputFiles('#import-backup', backupPath);
    console.log('Archivo cargado en input.');
    
    // Esperar a que la página se recargue tras importar
    await navPromise;
    
    console.log('Esperando a que la pantalla de carga (splash) desaparezca...');
    await page.waitForSelector('#app-splash', { state: 'hidden', timeout: 15000 });

    console.log('Comprobando si aparece el modal de Activar Copias de Seguridad...');
    try {
      const btnAhoraNo = page.locator('button:has-text("Ahora no")');
      await btnAhoraNo.waitFor({ state: 'visible', timeout: 5000 });
      await btnAhoraNo.click();
      console.log('Modal de copias de seguridad cerrado.');
    } catch (e) {
      console.log('No apareció el modal de copias de seguridad (o desapareció solo).');
    }

    console.log('Comprobando si aparece la selección de empresa...');
    try {
      const btnEmpresa = page.locator('text="TECH INNOVATION LABS, S.L."');
      await btnEmpresa.waitFor({ state: 'visible', timeout: 5000 });
      await btnEmpresa.click();
      console.log('Empresa seleccionada.');
      // El splash screen puede volver a aparecer al inicializar
      await page.waitForSelector('#app-splash', { state: 'hidden', timeout: 15000 });
    } catch (e) {
      console.log('No apareció la selección de empresa (o ya estaba seleccionada).');
    }

    console.log('Forzando vista de Dashboard por si acaso...');
    await page.evaluate(() => { if (typeof showView === 'function') showView('dashboard'); });

    console.log('Backup importado. Navegando al Dashboard...');

    // 3. Verificar el Dashboard (Gastos y Beneficios no deben ser 0 si la importación fue bien)
    // Forzamos cargar el resumen de un año completo para asegurar que hay datos
    console.log('Periodo seleccionado.');
    await page.evaluate(() => { if (typeof switchDashPeriod === 'function') switchDashPeriod('anio', '2025'); });
    console.log('Año seleccionado mediante JS interno.');

    const facturadoEl = page.locator('#dash-facturado');
    const gastosEl = page.locator('#dash-gastos');
    const beneficioEl = page.locator('#dash-beneficio');

    console.log('Esperando visibilidad del Dashboard...');
    
    // DEBUG: Tomar un screenshot para ver qué está pasando
    await page.screenshot({ path: 'debug-pre-timeout.png' });
    
    await expect(facturadoEl).toBeVisible({ timeout: 20000 });
    console.log('Dashboard visible.');
    
    const facturadoText = await facturadoEl.textContent();
    const gastosText = await gastosEl.textContent();
    const beneficioText = await beneficioEl.textContent();

    console.log(`Valores Dashboard 2025:`);
    console.log(` - Facturado raw: "${facturadoText}"`);
    console.log(` - Gastos raw: "${gastosText}"`);
    console.log(` - Beneficio raw: "${beneficioText}"`);

    // Si los gastos siguen siendo 0,00€, el bug persiste
    expect(gastosText).not.toBe('0,00 €');
    expect(beneficioText).not.toBe('0,00 €');

    // 4. Crear un Cliente en el CRM
    console.log('Navegando al CRM...');
    await page.evaluate(() => showView('crm'));
    await page.click('button:has-text("Clientes")');
    await page.click('#btn-nuevo-cliente');

    console.log('Rellenando nuevo cliente...');
    await page.fill('#cliente-nombre', 'Cliente de Prueba E2E');
    await page.fill('#cliente-nif', 'B99999999');
    await page.fill('#cliente-email', 'tester@e2e.com');
    await page.click('button:has-text("Guardar Cliente")');

    // 5. Crear una Factura
    console.log('Creando Factura...');
    await page.evaluate(() => openDocumentEditor('factura'));
    
    // Seleccionar el cliente creado
    await page.click('.btn-add-client');
    await page.click('text="Cliente de Prueba E2E"');

    // Añadir un concepto
    await page.click('.btn-add-row');
    await page.fill('.item-desc', 'Servicio de Testing Automatizado');
    await page.fill('.item-precio', '1500');

    // Verificar cálculo de IVA
    const subtotalText = await page.locator('#doc-subtotal').textContent();
    expect(subtotalText).toContain('1.500,00');

    // Guardar factura
    await page.click('#btn-save-doc');
    
    console.log('Test E2E superado con éxito.');
  });
});
