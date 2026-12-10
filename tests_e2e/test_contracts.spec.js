const { test, expect } = require('@playwright/test');
const path = require('path');

test.describe('AUTOGEST - Módulo de Contratos y Gobernanza Corporativa', () => {
  test.beforeEach(async ({ page }) => {
    page.on('dialog', async dialog => {
      console.log(`[Dialogo] ${dialog.type()}: ${dialog.message()}`);
      await dialog.accept();
    });

    await page.addInitScript(() => {
      const profile = {
        id: 'legacy',
        name: 'INVERSIONES Y SERVICIOS S.L.',
        emisorName: 'INVERSIONES Y SERVICIOS S.L.',
        emisorTitular: 'Alejandro Morales',
        emisorNif: 'B98765432',
        emisorDir: 'Paseo de la Castellana 50, Madrid',
        emisorTel: '912345678',
        emisorEmail: 'info@inversiones.com',
        iban: 'ES6000491500051234567892',
        themePreset: 'copper'
      };
      localStorage.setItem('autogest_profiles', JSON.stringify([{ id: 'legacy', name: 'INVERSIONES Y SERVICIOS S.L.' }]));
      localStorage.setItem('autogest_profile_legacy', JSON.stringify(profile));
      localStorage.setItem('autogest_active_profile_id', 'legacy');
      localStorage.setItem('autogest_auto_backup_enabled', 'false');
      localStorage.setItem('autogest_tutorial_done', 'true');
    });

    const fileUrl = 'file://' + path.resolve(__dirname, '../www/index.html').replace(/\\/g, '/');
    await page.goto(fileUrl);
    await page.waitForSelector('#app-splash', { state: 'hidden', timeout: 15000 });
  });

  test('1. Flujo completo: Préstamo Socio-Sociedad, Amortización e IndexedDB', async ({ page }) => {
    // 1. Navegar a Contratos
    const btnContratosMenu = page.locator('.btn-contratos');
    await expect(btnContratosMenu).toBeVisible();
    await btnContratosMenu.click();

    const viewContratos = page.locator('#view-contratos');
    await expect(viewContratos).toBeVisible();

    // 2. Abrir Wizard de Nuevo Contrato
    const btnNuevo = page.locator('#view-contratos button:has-text("Nuevo Contrato")').first();
    await btnNuevo.click();
    const modalWizard = page.locator('#modal-contrato-editor');
    await expect(modalWizard).toBeVisible();

    // 3. Seleccionar modelo Préstamo Socio-Sociedad
    const cardPrestamo = page.locator('.template-select-card:has-text("Préstamo Socio - Sociedad")');
    await cardPrestamo.click();

    // Partes
    const tabPartiesBtn = page.locator('.contract-wizard-tab-btn[data-tab="parties"]');
    await tabPartiesBtn.click();
    await page.fill('#wizard-party-nombre', 'Carlos Martínez Socio');
    await page.fill('#wizard-party-nif', '45678901Z');
    await page.fill('#wizard-party-dir', 'Calle Mallorca 20, Barcelona');

    // Económicas
    const tabFinancialBtn = page.locator('.contract-wizard-tab-btn[data-tab="financial"]');
    await tabFinancialBtn.click();
    await expect(page.locator('#amortization-summary-box')).toBeVisible();

    // Vista Previa & Guardar
    const tabPreviewBtn = page.locator('.contract-wizard-tab-btn[data-tab="preview"]');
    await tabPreviewBtn.click();

    const previewA4 = page.locator('#contract-a4-preview');
    await expect(previewA4).toBeVisible();
    await expect(previewA4).toContainText('Carlos Martínez Socio');

    const btnGuardar = page.locator('button:has-text("Guardar Contrato")');
    await btnGuardar.click();

    await page.waitForTimeout(500);
    const contractsList = page.locator('#contracts-list-container');
    await expect(contractsList).toContainText('Préstamo Socio - Sociedad');
  });

  test('2. Real Estate: Arrendamiento de Vivienda y Fianza Autonómica', async ({ page }) => {
    await page.evaluate(() => goToContratos());
    await page.locator('#view-contratos button:has-text("Nuevo Contrato")').first().click();

    // Seleccionar plantilla Alquiler Vivienda
    const cardVivienda = page.locator('.template-select-card:has-text("Arrendamiento de Vivienda")');
    await cardVivienda.click();

    // Partes
    await page.locator('.contract-wizard-tab-btn[data-tab="parties"]').click();
    await page.fill('#wizard-party-nombre', 'Lucía Gómez Inquilina');
    await page.fill('#wizard-party-nif', '12345678A');
    await page.fill('#wizard-party-dir', 'Av. Diagonal 450, 3º 2ª, Barcelona');

    // Económicas e Inmueble
    await page.locator('.contract-wizard-tab-btn[data-tab="financial"]').click();

    // Preview
    await page.locator('.contract-wizard-tab-btn[data-tab="preview"]').click();
    const previewA4 = page.locator('#contract-a4-preview');
    await expect(previewA4).toContainText('Lucía Gómez Inquilina');
    await expect(previewA4).toContainText('INMUEBLE');

    await page.locator('button:has-text("Guardar Contrato")').click();
    await page.waitForTimeout(500);

    const contractsList = page.locator('#contracts-list-container');
    await expect(contractsList).toContainText('Lucía Gómez Inquilina');
  });

  test('3. Plantilla Libre: Redacción 100% personalizable y CRM integration', async ({ page }) => {
    await page.evaluate(() => goToContratos());
    await page.locator('#view-contratos button:has-text("Nuevo Contrato")').first().click();

    // Seleccionar Plantilla Libre
    const cardLibre = page.locator('.template-select-card:has-text("Plantilla Libre")');
    await cardLibre.click();

    // Partes
    await page.locator('.contract-wizard-tab-btn[data-tab="parties"]').click();
    await page.fill('#wizard-party-nombre', 'Acuerdo Marco Partner S.A.');
    await page.fill('#wizard-party-nif', 'A11223344');

    // Cláusulas: Añadir una cláusula a medida
    await page.locator('.contract-wizard-tab-btn[data-tab="clauses"]').click();
    await page.locator('button:has-text("Añadir Cláusula")').click();

    // Preview & Guardar
    await page.locator('.contract-wizard-tab-btn[data-tab="preview"]').click();
    await expect(page.locator('#contract-a4-preview')).toContainText('Acuerdo Marco Partner S.A.');

    await page.locator('button:has-text("Guardar Contrato")').click();
    await page.waitForTimeout(500);

    const contractsList = page.locator('#contracts-list-container');
    await expect(contractsList).toContainText('Acuerdo Marco Partner S.A.');
  });
});
