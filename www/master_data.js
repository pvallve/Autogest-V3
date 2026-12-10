// ==========================================
// MASTER DATA: VEHÍCULOS
// ==========================================
function openMasterVehiculoModal(id = null) {
  const prof = getProfile();
  if (!prof) return;
  const modal = document.getElementById('modal-master-vehiculo');
  const items = prof.vehiculos || [];
  if (id) {
    const v = items.find(x => x.id === id);
    if (v) {
      document.getElementById('modal-title-vehiculo').textContent = ' Editar Vehículo';
      document.getElementById('vehiculo-id').value = v.id;
      document.getElementById('vehiculo-matricula').value = v.matricula || '';
      document.getElementById('vehiculo-modelo').value = v.modelo || '';
      const is100 = v.afectacion === 100 || v.afectacion === '100' || v.tipo === 'comercial' || v.tipo === 'industrial' || v.tipo === 'agente_comercial' || v.usoExclusivo;
      document.getElementById('vehiculo-afectacion').value = is100 ? '100' : '50';
      if(modal) modal.classList.add('active');
      return;
    }
  }
  document.getElementById('modal-title-vehiculo').textContent = ' Nuevo Vehículo';
  document.getElementById('vehiculo-id').value = '';
  document.getElementById('vehiculo-matricula').value = '';
  document.getElementById('vehiculo-modelo').value = '';
  document.getElementById('vehiculo-afectacion').value = '50';
  if(modal) modal.classList.add('active');
}
function closeMasterVehiculoModal() {
  const modal = document.getElementById('modal-master-vehiculo');
  if(modal) modal.classList.remove('active');
}
async function saveMasterVehiculo() {
  const idEl = document.getElementById('vehiculo-id').value;
  const matricula = document.getElementById('vehiculo-matricula').value.trim();
  if (!matricula) return alert('La matrícula es obligatoria.');
  const prof = getProfile();
  if (!prof) return;
  if (!prof.vehiculos) prof.vehiculos = [];
  const afectVal = parseInt(document.getElementById('vehiculo-afectacion').value) || 50;
  const is100 = afectVal === 100;
  const vData = {
    matricula: matricula,
    modelo: document.getElementById('vehiculo-modelo').value.trim(),
    tipo: is100 ? 'comercial' : 'turismo',
    afectacion: is100 ? 100 : 50,
    usoExclusivo: is100
  };
  if (idEl) {
    vData.id = idEl;
    const idx = prof.vehiculos.findIndex(x => x.id === idEl);
    if (idx >= 0) prof.vehiculos[idx] = vData;
  } else {
    vData.id = 'veh_' + Date.now();
    prof.vehiculos.push(vData);
  }
  const activeId = localStorage.getItem('autogest_active_profile_id') || 'legacy';
  localStorage.setItem('autogest_profile_' + activeId, JSON.stringify(prof));
  closeMasterVehiculoModal();
  renderMasterVehiculos();
  if (typeof populateGastoAssetSelectors === 'function') populateGastoAssetSelectors();
}
function deleteMasterVehiculo(id) {
  if (!confirm('¿Seguro que quieres eliminar este vehículo?')) return;
  const prof = getProfile();
  if (!prof || !prof.vehiculos) return;
  prof.vehiculos = prof.vehiculos.filter(x => x.id !== id);
  const activeId = localStorage.getItem('autogest_active_profile_id') || 'legacy';
  localStorage.setItem('autogest_profile_' + activeId, JSON.stringify(prof));
  renderMasterVehiculos();
  if (typeof populateGastoAssetSelectors === 'function') populateGastoAssetSelectors();
}
function renderMasterVehiculos() {
  const container = document.getElementById('master-vehiculos-list');
  if (!container) return;
  container.innerHTML = '';
  const prof = getProfile();
  if (!prof || !prof.vehiculos || prof.vehiculos.length === 0) {
    container.innerHTML = '<div style="font-size:12px; color:var(--text-dim); text-align:center;">No hay vehículos registrados.</div>';
    return;
  }
  prof.vehiculos.forEach(v => {
    const el = document.createElement('div');
    el.style.background = 'var(--bg-input)'; el.style.padding = '12px'; el.style.borderRadius = '8px'; el.style.border = '1px solid var(--border-color)'; el.style.display = 'flex'; el.style.justifyContent = 'space-between'; el.style.alignItems = 'center';
    const is100 = v.afectacion === 100 || v.afectacion === '100' || v.tipo === 'comercial' || v.tipo === 'industrial' || v.tipo === 'agente_comercial' || v.usoExclusivo;
    const afectDesc = is100 
      ? '<span style="color:var(--success); font-weight:600;">100% Deducible (100% IVA y 100% IRPF - Comercial / Reparto / Taller)</span>' 
      : '<span>50% IVA / 0% IRPF (Presunción de turismo general de uso mixto)</span>';
    el.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:4px;">
        <strong style="color:var(--text-main); font-size:13px;">${is100 ? '' : ''} ${escapeHtml(v.matricula)} ${v.modelo ? '('+escapeHtml(v.modelo)+')' : ''}</strong>
        <span style="color:var(--text-dim); font-size:11px;">Afectación Fiscal: ${afectDesc}</span>
      </div>
      <div style="display:flex; gap:8px;">
        <button class="h-btn secondary" onclick="openMasterVehiculoModal('${v.id}')" style="margin:0; padding:4px 8px; font-size:11px;"> Editar</button>
        <button class="h-btn danger" onclick="deleteMasterVehiculo('${v.id}')" style="margin:0; padding:4px 8px; font-size:11px;"></button>
      </div>`;
    container.appendChild(el);
  });
}

// ==========================================
// MASTER DATA: INMUEBLES
// ==========================================
function toggleInmuebleAfectacion() {
  const tipo = document.getElementById('inmueble-tipo').value;
  const box = document.getElementById('box-inmueble-pct');
  if (box) box.style.display = (tipo === 'vivienda') ? 'block' : 'none';
}
function toggleInmuebleAlquiler() {
  const chk = document.getElementById('inmueble-is-alquiler');
  const box = document.getElementById('box-inmueble-alquiler');
  if (box) box.style.display = (chk && chk.checked) ? 'block' : 'none';
}
function openMasterInmuebleModal(id = null) {
  const prof = getProfile();
  if (!prof) return;
  const modal = document.getElementById('modal-master-inmueble');
  const items = prof.inmuebles || [];
  if (id) {
    const v = items.find(x => x.id === id);
    if (v) {
      document.getElementById('modal-title-inmueble').textContent = ' Editar Inmueble';
      document.getElementById('inmueble-id').value = v.id;
      document.getElementById('inmueble-nombre').value = v.nombre || '';
      document.getElementById('inmueble-tipo').value = v.tipo || 'local';
      document.getElementById('inmueble-pct').value = v.pct || '';
      document.getElementById('inmueble-is-alquiler').checked = v.isAlquiler || false;
      document.getElementById('inmueble-cuota').value = v.cuota || '';
      document.getElementById('inmueble-dia').value = v.dia || '1';
      document.getElementById('inmueble-arrendador').value = v.arrendador || '';
      toggleInmuebleAfectacion();
      toggleInmuebleAlquiler();
      if(modal) modal.classList.add('active');
      return;
    }
  }
  document.getElementById('modal-title-inmueble').textContent = ' Nuevo Inmueble';
  document.getElementById('inmueble-id').value = '';
  document.getElementById('inmueble-nombre').value = '';
  document.getElementById('inmueble-tipo').value = 'local';
  document.getElementById('inmueble-pct').value = '';
  document.getElementById('inmueble-is-alquiler').checked = false;
  document.getElementById('inmueble-cuota').value = '';
  document.getElementById('inmueble-dia').value = '1';
  document.getElementById('inmueble-arrendador').value = '';
  toggleInmuebleAfectacion();
  toggleInmuebleAlquiler();
  if(modal) modal.classList.add('active');
}
function closeMasterInmuebleModal() {
  const modal = document.getElementById('modal-master-inmueble');
  if(modal) modal.classList.remove('active');
}
async function saveMasterInmueble() {
  const idEl = document.getElementById('inmueble-id').value;
  const nombre = document.getElementById('inmueble-nombre').value.trim();
  if (!nombre) return alert('El nombre es obligatorio.');
  const prof = getProfile();
  if (!prof) return;
  if (!prof.inmuebles) prof.inmuebles = [];
  const vData = {
    nombre: nombre,
    tipo: document.getElementById('inmueble-tipo').value,
    pct: parseInt(document.getElementById('inmueble-pct').value) || 100,
    isAlquiler: document.getElementById('inmueble-is-alquiler').checked,
    cuota: parseFloat(document.getElementById('inmueble-cuota').value) || 0,
    dia: parseInt(document.getElementById('inmueble-dia').value) || 1,
    arrendador: document.getElementById('inmueble-arrendador').value.trim()
  };
  if (vData.tipo === 'local') vData.pct = 100;
  if (idEl) {
    vData.id = idEl;
    const idx = prof.inmuebles.findIndex(x => x.id === idEl);
    if (idx >= 0) prof.inmuebles[idx] = vData;
  } else {
    vData.id = 'inm_' + Date.now();
    prof.inmuebles.push(vData);
  }
  const activeId = localStorage.getItem('autogest_active_profile_id') || 'legacy';
  localStorage.setItem('autogest_profile_' + activeId, JSON.stringify(prof));
  closeMasterInmuebleModal();
  renderMasterInmuebles();
  if (typeof populateGastoAssetSelectors === 'function') populateGastoAssetSelectors();
}
function deleteMasterInmueble(id) {
  if (!confirm('¿Seguro que quieres eliminar este inmueble?')) return;
  const prof = getProfile();
  if (!prof || !prof.inmuebles) return;
  prof.inmuebles = prof.inmuebles.filter(x => x.id !== id);
  const activeId = localStorage.getItem('autogest_active_profile_id') || 'legacy';
  localStorage.setItem('autogest_profile_' + activeId, JSON.stringify(prof));
  renderMasterInmuebles();
  if (typeof populateGastoAssetSelectors === 'function') populateGastoAssetSelectors();
}
function renderMasterInmuebles() {
  const container = document.getElementById('master-inmuebles-list');
  if (!container) return;
  container.innerHTML = '';
  const prof = getProfile();
  if (!prof || !prof.inmuebles || prof.inmuebles.length === 0) {
    container.innerHTML = '<div style="font-size:12px; color:var(--text-dim); text-align:center;">No hay inmuebles registrados.</div>';
    return;
  }
  prof.inmuebles.forEach(v => {
    const el = document.createElement('div');
    el.style.background = 'var(--bg-input)'; el.style.padding = '12px'; el.style.borderRadius = '8px'; el.style.border = '1px solid var(--border-color)'; el.style.display = 'flex'; el.style.justifyContent = 'space-between'; el.style.alignItems = 'center';
    let afectText = v.tipo === 'local' 
      ? 'Local (100% IVA / 100% IRPF)' 
      : 'Vivienda (' + v.pct + '% m² -> IVA 0% / IRPF ' + (v.pct * 0.30).toFixed(1) + '%)';
    let recText = v.isAlquiler ? ' | Alquiler ' + v.cuota + '€/mes' : '';
    el.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:4px;">
        <strong style="color:var(--text-main); font-size:13px;">${escapeHtml(v.nombre)}</strong>
        <span style="color:var(--text-dim); font-size:11px;">${afectText}${recText}</span>
      </div>
      <div style="display:flex; gap:8px;">
        <button class="h-btn secondary" onclick="openMasterInmuebleModal('${v.id}')" style="margin:0; padding:4px 8px; font-size:11px;"> Editar</button>
        <button class="h-btn danger" onclick="deleteMasterInmueble('${v.id}')" style="margin:0; padding:4px 8px; font-size:11px;"></button>
      </div>`;
    container.appendChild(el);
  });
}

// ==========================================
// MASTER DATA: EMPLEADOS
// ==========================================
function openMasterEmpleadoModal(id = null) {
  const prof = getProfile();
  if (!prof) return;
  const modal = document.getElementById('modal-master-empleado');
  const emps = prof.empleados || [];
  if (id) {
    const e = emps.find(x => x.id === id);
    if (e) {
      document.getElementById('modal-title-empleado').textContent = ' Editar Empleado';
      document.getElementById('empleado-id').value = e.id;
      document.getElementById('empleado-nombre').value = e.nombre || '';
      document.getElementById('empleado-nif').value = e.nif || '';
      document.getElementById('empleado-pagas').value = e.pagas || '12';
      document.getElementById('empleado-bruto').value = e.bruto || '';
      document.getElementById('empleado-irpf-pct').value = e.irpfPct || '';
      document.getElementById('empleado-antiguedad').value = e.antiguedad || '';
      document.getElementById('empleado-dia-pago').value = e.diaPago || '28';
      if(modal) modal.classList.add('active');
      return;
    }
  }
  document.getElementById('modal-title-empleado').textContent = ' Nuevo Empleado';
  document.getElementById('empleado-id').value = '';
  document.getElementById('empleado-nombre').value = '';
  document.getElementById('empleado-nif').value = '';
  document.getElementById('empleado-pagas').value = '12';
  document.getElementById('empleado-bruto').value = '';
  document.getElementById('empleado-irpf-pct').value = '';
  document.getElementById('empleado-antiguedad').value = '';
  document.getElementById('empleado-dia-pago').value = '28';
  if(modal) modal.classList.add('active');
}
function closeMasterEmpleadoModal() {
  const modal = document.getElementById('modal-master-empleado');
  if(modal) modal.classList.remove('active');
}
async function saveMasterEmpleado() {
  const idEl = document.getElementById('empleado-id').value;
  const nombre = document.getElementById('empleado-nombre').value.trim();
  if (!nombre) return alert('El nombre es obligatorio.');
  const prof = getProfile();
  if (!prof) return;
  if (!prof.empleados) prof.empleados = [];
  const empData = {
    nombre: nombre,
    nif: document.getElementById('empleado-nif').value.trim(),
    pagas: parseInt(document.getElementById('empleado-pagas').value) || 12,
    bruto: parseFloat(document.getElementById('empleado-bruto').value) || 0,
    irpfPct: parseFloat(document.getElementById('empleado-irpf-pct').value) || 0,
    antiguedad: document.getElementById('empleado-antiguedad').value,
    diaPago: parseInt(document.getElementById('empleado-dia-pago').value) || 28
  };
  if (idEl) {
    empData.id = idEl;
    const idx = prof.empleados.findIndex(e => e.id === idEl);
    if (idx >= 0) prof.empleados[idx] = empData;
  } else {
    empData.id = 'emp_' + Date.now();
    prof.empleados.push(empData);
  }
  const activeId = localStorage.getItem('autogest_active_profile_id') || 'legacy';
  localStorage.setItem('autogest_profile_' + activeId, JSON.stringify(prof));
  closeMasterEmpleadoModal();
  renderMasterEmpleados();
}
function deleteMasterEmpleado(id) {
  if (!confirm('¿Seguro que quieres eliminar este empleado?')) return;
  const prof = getProfile();
  if (!prof || !prof.empleados) return;
  prof.empleados = prof.empleados.filter(e => e.id !== id);
  const activeId = localStorage.getItem('autogest_active_profile_id') || 'legacy';
  localStorage.setItem('autogest_profile_' + activeId, JSON.stringify(prof));
  renderMasterEmpleados();
}
function renderMasterEmpleados() {
  const container = document.getElementById('master-empleados-list');
  if (!container) return;
  container.innerHTML = '';
  const prof = getProfile();
  if (!prof || !prof.empleados || prof.empleados.length === 0) {
    container.innerHTML = '<div style="font-size:12px; color:var(--text-dim); text-align:center;">No hay empleados registrados.</div>';
    return;
  }
  prof.empleados.forEach(e => {
    const el = document.createElement('div');
    el.style.background = 'var(--bg-input)'; el.style.padding = '12px'; el.style.borderRadius = '8px'; el.style.border = '1px solid var(--border-color)'; el.style.display = 'flex'; el.style.justifyContent = 'space-between'; el.style.alignItems = 'center';
    el.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:4px;">
        <strong style="color:var(--text-main); font-size:13px;">${escapeHtml(e.nombre)}</strong>
        <span style="color:var(--text-dim); font-size:11px;">Bruto: ${eur(e.bruto)}€/año | ${e.pagas} Pagas | IRPF: ${e.irpfPct}%</span>
      </div>
      <div style="display:flex; gap:8px;">
        <button class="h-btn secondary" onclick="openMasterEmpleadoModal('${e.id}')" style="margin:0; padding:4px 8px; font-size:11px;"> Editar</button>
        <button class="h-btn danger" onclick="deleteMasterEmpleado('${e.id}')" style="margin:0; padding:4px 8px; font-size:11px;"></button>
      </div>`;
    container.appendChild(el);
  });
}

function calcularDespidoEmpleado() {
  const bruto = parseFloat(document.getElementById('empleado-bruto').value);
  const antDateStr = document.getElementById('empleado-antiguedad').value;
  
  if (isNaN(bruto) || bruto <= 0 || !antDateStr) {
    alert('Introduce el Salario Bruto Anual y la Fecha de Antigüedad para poder simular el despido.');
    return;
  }
  
  const startDate = new Date(antDateStr);
  const endDate = new Date();
  if (startDate > endDate) {
    alert('La fecha de antigüedad no puede ser futura.');
    return;
  }
  
  let yearsDiff = endDate.getFullYear() - startDate.getFullYear();
  let monthsDiff = endDate.getMonth() - startDate.getMonth();
  let daysDiff = endDate.getDate() - startDate.getDate();
  
  let totalMonths = yearsDiff * 12 + monthsDiff;
  if (daysDiff > 0) {
    totalMonths += 1;
  }
  if (totalMonths <= 0) totalMonths = 1;
  
  const yearsWorked = totalMonths / 12;
  const dailySalary = bruto / 365;
  
  let despidoObj = dailySalary * 20 * yearsWorked;
  const maxObj = bruto; // Cap: 12 months salary
  if (despidoObj > maxObj) despidoObj = maxObj;
  
  let despidoImp = dailySalary * 33 * yearsWorked;
  const maxImp = bruto * 2; // Cap: 24 months salary
  if (despidoImp > maxImp) despidoImp = maxImp;
  
  document.getElementById('sim-despido-obj').textContent = eur(despidoObj) + ' €';
  document.getElementById('sim-despido-imp').textContent = eur(despidoImp) + ' €';
  document.getElementById('box-simulador-despido').style.display = 'block';
}

