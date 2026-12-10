const { test, expect } = require('@playwright/test');
const path = require('path');
const fs = require('fs');

// Helper to fill out a form using evaluate (faster and more robust for custom UI)
async function evaluateAndClick(page, selector) {
  await page.evaluate((sel) => document.querySelector(sel).click(), selector);
}

test.describe('Generador Orgánico AUTOGEST', () => {
  // Aumentamos el timeout global porque esto puede tardar un poco
  test.setTimeout(120000); 

  test('Poblar Base de Datos de Reformas Integrales S.L.', async ({ page }) => {
    // 1. Abrir la aplicación
    await page.goto('http://localhost:8080');

    // Manejar diálogos para no bloquearnos
    page.on('dialog', async dialog => {
      const type = dialog.type();
      const msg = dialog.message();
      console.log(`[Dialog] ${type}: ${msg}`);
      if (type === 'prompt' && msg.includes('PIN')) {
        await dialog.accept('1234');
      } else {
        await dialog.accept();
      }
    });

    console.log('--- FASE 1: ONBOARDING ---');
    await page.waitForSelector('#app-splash', { state: 'hidden', timeout: 15000 });
    
    // Si aparece selección de perfil, hacer click en nuevo, si aparece onboarding, hacer click
    try {
      await page.waitForSelector('text="Registrar Nueva Empresa"', { timeout: 10000 });
      await page.click('text="Registrar Nueva Empresa"');
    } catch (e) {
      console.log('No en Onboarding, yendo a Ajustes para crear perfil...');
      await page.evaluate(() => goToConfig());
      // Lógica para crear perfil si ya hay uno cargado (menos común en un entorno limpio)
    }

    // Esperar a que se abra Ajustes y rellenar
    console.log('Rellenando Perfil Fiscal...');
    await page.waitForSelector('#cfg-emi-name');
    await page.fill('#cfg-emi-name', 'Reformas Integrales S.L.');
    await page.fill('#cfg-emi-nif', 'B12345678');
    await page.fill('#cfg-emi-email', 'contacto@reformasintegrales.es');
    await page.selectOption('#cfg-entity-type', 'sociedad');
    // Save
    await Promise.all([
      page.waitForNavigation(),
      page.evaluate(() => saveProfileFromUI())
    ]);
    
    console.log('Página recargada tras guardar perfil.');
    await page.waitForSelector('#app-splash', { state: 'hidden', timeout: 15000 });

    console.log('--- FASE 2: CRM (Clientes y Proveedores) ---');
    await page.evaluate(() => goToCrm());
    await page.waitForTimeout(1000);
    
    // Ocultar modal de bienvenida que bloquea los clicks (aparece al recargar)
    await page.evaluate(() => {
      const modal = document.getElementById('tutorial-modal');
      if (modal) modal.style.display = 'none';
      const overlay = document.querySelector('.tutorial-modal-overlay');
      if (overlay) overlay.style.display = 'none';
    });

    console.log('--- FASE 1b: EMPLEADOS (Contratación y Despido) ---');
    await page.evaluate(() => {
      // Add Ana Martínez
      openMasterEmpleadoModal();
      document.getElementById('empleado-nombre').value = 'Ana Martínez';
      document.getElementById('empleado-nif').value = '22222222M';
      document.getElementById('empleado-bruto').value = '28000';
      document.getElementById('empleado-irpf-pct').value = '12';
      document.getElementById('empleado-antiguedad').value = '2024-02-01';
      saveMasterEmpleado();

      // Add Carlos Gómez
      openMasterEmpleadoModal();
      document.getElementById('empleado-nombre').value = 'Carlos Gómez';
      document.getElementById('empleado-nif').value = '33333333C';
      document.getElementById('empleado-bruto').value = '24000';
      document.getElementById('empleado-irpf-pct').value = '10';
      document.getElementById('empleado-antiguedad').value = '2024-05-10';
      saveMasterEmpleado();
      
      // Fire Carlos Gómez (delete him from profile active list)
      const prof = getProfile();
      const carlos = prof.empleados.find(e => e.nombre === 'Carlos Gómez');
      if (carlos) {
        prof.empleados = prof.empleados.filter(e => e.id !== carlos.id);
        const activeId = localStorage.getItem('autogest_active_profile_id') || 'legacy';
        localStorage.setItem('autogest_profile_' + activeId, JSON.stringify(prof));
        renderMasterEmpleados();
      }
    });
    await page.waitForTimeout(1000);

    console.log('--- FASE 1c: ACTIVOS E INVERSIONES (Amortización) ---');
    await page.evaluate(() => {
      openActivoModal();
      document.getElementById('activo-nombre').value = 'Furgoneta Ford Transit';
      document.getElementById('activo-categoria').value = 'vehiculo';
      document.getElementById('activo-valor').value = '28000';
      document.getElementById('activo-fecha').value = '2024-01-10';
      document.getElementById('activo-amortizable-check').checked = true;
      document.getElementById('activo-amort-pct').value = '20';
      document.getElementById('activo-crear-gasto-check').checked = true;
      saveActivoFromUI();
    });
    await page.waitForTimeout(1000);

    const clientes = [
      { nif: '11111111A', nom: 'Juan Pérez (Particular)', mail: 'juan@mail.com' },
      { nif: '22222222B', nom: 'María Gómez (Particular)', mail: 'maria@mail.com' },
      { nif: 'B99999999', nom: 'Promociones Edifica S.L.', mail: 'pagos@edifica.com' }
    ];

    for (const c of clientes) {
      await page.evaluate(() => openClienteForm());
      await page.waitForSelector('#crm-cliente-nombre', { state: 'visible' });
      await page.fill('#crm-cliente-nombre', c.nom);
      await page.fill('#crm-cliente-nif', c.nif);
      await page.fill('#crm-cliente-email', c.mail);
      await page.evaluate(() => saveCliente());
      await page.waitForTimeout(1000);
    }

    // Switch to Providers
    await page.click('#crm-tab-proveedores');
    await page.waitForSelector('#crm-tab-proveedores.active', { state: 'visible', timeout: 5000 });
    await page.waitForTimeout(1000);
    const proveedores = [
      { nif: 'B88888888', nom: 'Materiales Construcción Brico', mail: 'ventas@brico.com' },
      { nif: 'A77777777', nom: 'Alquiler Maquinaria Heavy', mail: 'renting@heavy.com' }
    ];
    for (const p of proveedores) {
      await page.evaluate(() => openProveedorForm());
      await page.waitForSelector('#crm-proveedor-nombre', { state: 'visible', timeout: 5000 });
      await page.fill('#crm-proveedor-nombre', p.nom);
      await page.fill('#crm-proveedor-nif', p.nif);
      await page.fill('#crm-proveedor-email', p.mail);
      await page.evaluate(() => saveProveedor());
      await page.waitForTimeout(1000);
    }


    console.log('--- FASE 3: FACTURACIÓN 2024 - 2026 ---');
    // Factura 1 (2024)
    await page.evaluate(() => goToEditor('factura'));
    await page.waitForTimeout(1000);
    console.log('Tomando screenshot Editor...');
    await page.screenshot({ path: 'debug-editor.png' });
    await page.evaluate(() => {
      document.getElementById('f-cliente').value = 'Juan Pérez (Particular)';
      document.getElementById('f-dni').value = '11111111A';
      document.getElementById('f-fecha-fact').value = '15 / 03 / 2024';
      document.getElementById('f-num-fact').value = 'F-2024-001';
    });
    
    await page.evaluate(() => addPartida());
    await page.waitForTimeout(500);
    
    await page.evaluate(() => {
      const descEl = document.querySelector('.desc');
      descEl.value = 'Reforma Baño Completo';
      descEl.dispatchEvent(new Event('input', { bubbles: true }));
      
      const precioEl = document.querySelector('.precio');
      precioEl.value = '4500';
      precioEl.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(500);
    
    await page.evaluate(() => generateAndSave('factura'));
    await page.waitForTimeout(1000);

    // Factura 2 (2025)
    await page.evaluate(() => goToEditor('factura'));
    await page.waitForTimeout(1000);
    await page.evaluate(() => {
      document.getElementById('f-cliente').value = 'Promociones Edifica S.L.';
      document.getElementById('f-dni').value = 'B99999999';
      document.getElementById('f-fecha-fact').value = '20 / 06 / 2025';
      document.getElementById('f-num-fact').value = 'F-2025-001';
    });
    
    await page.evaluate(() => addPartida());
    await page.waitForTimeout(500);
    
    await page.evaluate(() => {
      const descEl = document.querySelector('.desc');
      descEl.value = 'Instalación Suelo Radiante Edificio A';
      descEl.dispatchEvent(new Event('input', { bubbles: true }));
      
      const precioEl = document.querySelector('.precio');
      precioEl.value = '12500';
      precioEl.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(500);
    
    await page.evaluate(() => generateAndSave('factura'));
    await page.waitForTimeout(1000);

    // Factura 3 (2026 - Agosto, Mes actual para el Dashboard)
    await page.evaluate(() => goToEditor('factura'));
    await page.waitForTimeout(1000);
    await page.evaluate(() => {
      document.getElementById('f-cliente').value = 'Promociones Edifica S.L.';
      document.getElementById('f-dni').value = 'B99999999';
      document.getElementById('f-fecha-fact').value = '10 / 08 / 2026';
      document.getElementById('f-num-fact').value = 'F-2026-001';
    });
    
    await page.evaluate(() => addPartida());
    await page.waitForTimeout(500);
    
    await page.evaluate(() => {
      const descEl = document.querySelector('.desc');
      descEl.value = 'Pintura y acabados finales Edificio B';
      descEl.dispatchEvent(new Event('input', { bubbles: true }));
      
      const precioEl = document.querySelector('.precio');
      precioEl.value = '8200';
      precioEl.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(500);
    
    await page.evaluate(() => generateAndSave('factura'));
    await page.waitForTimeout(1000);


    console.log('--- FASE 4: GASTOS E INVERSIONES ---');
    await page.evaluate(() => goToGastosDirect());
    await page.waitForTimeout(1000);
    
    // Gasto 1 (Furgoneta - Inversión) ya fue creado automáticamente en la FASE 1c!

    // Gasto 2 (Materiales 2024)
    await page.evaluate(() => {
      document.getElementById('g-concept').value = 'Ladrillos y Cemento';
      document.getElementById('g-fecha').value = '2024-03-10';
      document.getElementById('autogest-gasto-cat').value = 'compra_mercaderias';
      document.getElementById('g-base').value = '1200';
      document.getElementById('g-prov').value = 'Materiales Construcción Brico';
      document.getElementById('autogest-gasto-cat').dispatchEvent(new Event('change', { bubbles: true }));
    });
    await page.evaluate(() => addGasto());
    await page.waitForTimeout(1000);

    // Gasto 3 (Máquina Mezcladora - Préstamo Financiado 2024)
    await page.evaluate(() => {
      document.getElementById('g-concept').value = 'Máquina Mezcladora Hormigón Industrial';
      document.getElementById('g-fecha').value = '2024-05-15';
      document.getElementById('autogest-gasto-cat').value = 'compra_mercaderias';
      document.getElementById('g-base').value = '4500';
      document.getElementById('g-prov').value = 'Alquiler Maquinaria Heavy';
      
      // Activar financiación (Préstamo)
      document.getElementById('g-is-plazo').checked = true;
      togglePlazosCheck(true);
      document.getElementById('g-plazos-tipo').value = 'prestamo';
      document.getElementById('g-plazos-num').value = '12';
      
      document.getElementById('autogest-gasto-cat').dispatchEvent(new Event('change', { bubbles: true }));
    });
    await page.evaluate(() => addGasto());
    await page.waitForTimeout(1000);

    // Gasto 4 (Herramientas Manuales 2026 - Mes actual para el Dashboard)
    await page.evaluate(() => {
      document.getElementById('g-concept').value = 'Compra de herramientas manuales';
      document.getElementById('g-fecha').value = '2026-08-05';
      document.getElementById('autogest-gasto-cat').value = 'compra_mercaderias';
      document.getElementById('g-base').value = '350';
      document.getElementById('g-prov').value = 'Materiales Construcción Brico';
      document.getElementById('autogest-gasto-cat').dispatchEvent(new Event('change', { bubbles: true }));
    });
    await page.evaluate(() => addGasto());
    await page.waitForTimeout(1000);

    
    console.log('--- FASE 5: EXPORTAR BACKUP ---');
    await page.evaluate(() => goToExportaciones());
    await page.waitForTimeout(1000);
    
    // Listen for download
    const downloadPromise = page.waitForEvent('download', { timeout: 15000 });
    await page.click('button:has-text("Exportar Backup (.vallve)")');
    
    const download = await downloadPromise;
    const exportPath = path.resolve(__dirname, '../BACKUPS/TEST_BACKUP_AUTOGEST_ORGANICO.zip');
    await download.saveAs(exportPath);
    console.log(`Backup guardado en: ${exportPath}`);

    console.log('Script finalizado. ¡Datos orgánicos generados!');
  });
});
