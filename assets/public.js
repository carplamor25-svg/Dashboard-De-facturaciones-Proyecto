// 1. Datos iniciales reales del kit (Estudio Creativo Vega SL, CIF B-12345678)
    let currentRole = 'company'; // 'employee', 'company', 'admin'

    let invoices = [
      { id: 1, type: 'INGRESO', number: 'F-2025-018', date: '2025-10-12', entity: 'Restaurante La Mesa SL', concept: 'Diseño de identidad visual completa (logo, manual de marca)', base: 1800.00, vatRate: 21, irpfRate: 15 },
      { id: 2, type: 'INGRESO', number: 'F-2025-019', date: '2025-10-28', entity: 'Tech Startup Innova SL', concept: 'Diseño y desarrollo web responsive', base: 3500.00, vatRate: 21, irpfRate: 15 },
      { id: 3, type: 'INGRESO', number: 'F-2025-020', date: '2025-11-15', entity: 'Boutique Mariposa SL', concept: 'Catálogo producto otoño-invierno + sesión', base: 1200.00, vatRate: 21, irpfRate: 15 },
      { id: 4, type: 'INGRESO', number: 'F-2025-021', date: '2025-11-30', entity: 'Hotel Costa Blanca SA', concept: 'Web de reservas con motor + auditoría SEO', base: 4200.00, vatRate: 21, irpfRate: 15 },
      { id: 5, type: 'INGRESO', number: 'F-2025-022', date: '2025-12-18', entity: 'Tech Startup Innova SL', concept: 'Mantenimiento web Q4 2025', base: 950.00, vatRate: 21, irpfRate: 15 },
      { id: 6, type: 'INGRESO', number: 'F-2026-001', date: '2026-01-14', entity: 'Centro Médico Salud+ SL', concept: 'Identidad corporativa nuevo centro', base: 2400.00, vatRate: 21, irpfRate: 15 },
      { id: 7, type: 'INGRESO', number: 'F-2026-002', date: '2026-01-29', entity: 'Restaurante La Mesa SL', concept: 'Gestión redes sociales enero 2026', base: 600.00, vatRate: 21, irpfRate: 15 },
      { id: 8, type: 'INGRESO', number: 'F-2026-003', date: '2026-02-12', entity: 'Hotel Costa Blanca SA', concept: 'Campaña SEO contenidos + setup Google Ads', base: 2800.00, vatRate: 21, irpfRate: 15 },
      { id: 9, type: 'INGRESO', number: 'F-2026-004', date: '2026-02-27', entity: 'Tech Startup Innova SL', concept: 'Rediseño dashboard administrador', base: 3800.00, vatRate: 21, irpfRate: 15 },
      { id: 10, type: 'INGRESO', number: 'F-2026-005', date: '2026-03-20', entity: 'Boutique Mariposa SL', concept: 'Tienda online Shopify', base: 5500.00, vatRate: 21, irpfRate: 15 },
      // GASTOS
      { id: 11, type: 'GASTO', number: 'ADBE-25-10', date: '2025-10-01', entity: 'Adobe Systems Ireland Ltd', concept: 'Adobe Creative Cloud All Apps', base: 59.99, vatRate: 21, irpfRate: 0 },
      { id: 12, type: 'GASTO', number: 'TEF-25-11', date: '2025-11-05', entity: 'Telefónica de España SAU', concept: 'Fibra 600Mb + telefonía fija', base: 49.95, vatRate: 21, irpfRate: 0 },
      { id: 13, type: 'GASTO', number: 'IBE-25-12', date: '2025-12-10', entity: 'Iberdrola Clientes SAU', concept: 'Suministro eléctrico oficina', base: 145.30, vatRate: 21, irpfRate: 0 },
      { id: 14, type: 'GASTO', number: 'HUB-26-01', date: '2026-01-15', entity: 'Impact Hub Madrid SL', concept: 'Cuota mensual coworking', base: 250.00, vatRate: 21, irpfRate: 0 },
      { id: 15, type: 'GASTO', number: 'GOO-26-02', date: '2026-02-08', entity: 'Google Cloud EMEA Ltd', concept: 'Google Workspace Business Standard', base: 23.40, vatRate: 21, irpfRate: 0 },
      { id: 16, type: 'GASTO', number: 'ADBE-26-03', date: '2026-03-01', entity: 'Adobe Systems Ireland Ltd', concept: 'Adobe Creative Cloud All Apps', base: 59.99, vatRate: 21, irpfRate: 0 }
    ];

    let auditLogs = [
      { time: '2026-11-08 10:45:12', event: 'LOGIN_SUCCESS', user: 'carlos@estudiovega.es', ip: '88.12.45.190', ua: 'Chrome 128 / Windows 11', status: 'OK' },
      { time: '2026-11-08 10:44:03', event: '2FA_CHALLENGE', user: 'carlos@estudiovega.es', ip: '88.12.45.190', ua: 'Chrome 128 / Windows 11', status: 'TOTP_OK' },
      { time: '2026-11-08 09:30:19', event: 'FILE_SHREDDED', user: 'SYSTEM_CRON', ip: '127.0.0.1', ua: 'DoD 5220.22-M Daemon', status: 'DESTRUIDO_SHA256' },
      { time: '2026-11-08 08:15:40', event: 'LOGIN_SUCCESS', user: 'empleado@estudiovega.es', ip: '83.50.210.14', ua: 'Firefox 130 / macOS', status: 'OK_READONLY' },
      { time: '2026-11-08 07:11:05', event: 'LOGIN_FAILED', user: 'unknown@botnet.ru', ip: '194.26.29.11', ua: 'Python-requests/2.31', status: 'BLOCKED_TURNSTILE' }
    ];

    // Formateador de moneda en euros
    function formatCurrency(val) {
      return val.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
    }

    // Recalcular métricas contables
    function calculateDashboard() {
      let totalIncome = 0;
      let totalExpense = 0;
      let vatRepercutido = 0;
      let vatSoportado = 0;
      let irpfRetenido = 0;
      let incomeCount = 0;
      let expenseCount = 0;

      invoices.forEach(inv => {
        const vat = inv.base * (inv.vatRate / 100);
        const irpf = inv.base * (inv.irpfRate / 100);

        if (inv.type === 'INGRESO') {
          totalIncome += inv.base;
          vatRepercutido += vat;
          irpfRetenido += irpf;
          incomeCount++;
        } else {
          totalExpense += inv.base;
          vatSoportado += vat;
          expenseCount++;
        }
      });

      const profit = totalIncome - totalExpense;
      const margin = totalIncome > 0 ? ((profit / totalIncome) * 100).toFixed(1) : '0';
      const vatPay = vatRepercutido - vatSoportado;

      document.getElementById('kpiIncome').innerText = formatCurrency(totalIncome);
      document.getElementById('kpiIncomeCount').innerText = `${incomeCount} facturas emitidas`;

      document.getElementById('kpiExpense').innerText = formatCurrency(totalExpense);
      document.getElementById('kpiExpenseCount').innerText = `${expenseCount} facturas recibidas`;

      document.getElementById('kpiProfit').innerText = formatCurrency(profit);
      document.getElementById('kpiMargin').innerText = `Margen Comercial: ${margin}%`;

      document.getElementById('kpiVatPay').innerText = formatCurrency(vatPay);
    }

    // Renderizar la tabla de facturas
    function renderInvoicesTable(dataToRender = invoices) {
      const tbody = document.getElementById('invoicesTableBody');
      const cards = document.getElementById('invoicesCards');
      tbody.innerHTML = '';
      cards.innerHTML = '';

      dataToRender.forEach((inv, index) => {
        const sourceIndex = invoices.indexOf(inv);
        const vat = inv.base * (inv.vatRate / 100);
        const irpf = inv.base * (inv.irpfRate / 100);
        const total = inv.type === 'INGRESO' ? (inv.base + vat - irpf) : (inv.base + vat);

        const isIncome = inv.type === 'INGRESO';
        const typeBadge = isIncome
          ? `<span class="px-2 py-0.5 rounded-full font-bold text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">INGRESO</span>`
          : `<span class="px-2 py-0.5 rounded-full font-bold text-[10px] bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">GASTO</span>`;

        let actionBtn = '';
        if (currentRole === 'company') {
          actionBtn = `<button type="button" data-public-invoice-edit="${sourceIndex}" class="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-colors font-bold text-[11px] flex items-center space-x-1 mx-auto">
            <i data-lucide="edit-2" class="w-3 h-3"></i><span>Editar</span>
          </button>`;
        } else if (currentRole === 'employee') {
          actionBtn = `<span class="text-slate-400 text-[10px] italic">Solo lectura</span>`;
        } else {
          actionBtn = `<span class="text-purple-600 text-[10px] font-bold">Admin Audit</span>`;
        }

        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors';
        tr.innerHTML = `
          <td class="py-3 px-4">${typeBadge}</td>
          <td class="py-3 px-4 font-bold text-slate-900 dark:text-white">${inv.number}</td>
          <td class="py-3 px-4 text-slate-500">${inv.date}</td>
          <td class="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200 font-sans">${inv.entity}</td>
          <td class="py-3 px-4 text-slate-600 dark:text-slate-400 font-sans truncate max-w-xs" title="${inv.concept}">${inv.concept}</td>
          <td class="py-3 px-4 text-right font-medium">${formatCurrency(inv.base)}</td>
          <td class="py-3 px-4 text-right text-slate-500">${formatCurrency(vat)} (${inv.vatRate}%)</td>
          <td class="py-3 px-4 text-right text-slate-500">${inv.irpfRate > 0 ? '-' + formatCurrency(irpf) + ' (15%)' : '-'}</td>
          <td class="py-3 px-4 text-right font-bold ${isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}">${formatCurrency(total)}</td>
          <td class="py-3 px-4 text-center">${actionBtn}</td>
        `;
        tbody.appendChild(tr);

        const card = document.createElement('article');
        card.className = 'invoice-card';
        card.innerHTML = `
          <div class="invoice-card-head">
            <div>
              <span class="invoice-card-number">${inv.number}</span>
              <span class="invoice-card-date">${inv.date}</span>
            </div>
            ${typeBadge}
          </div>
          <div class="invoice-card-entity">${inv.entity}</div>
          <p class="invoice-card-concept">${inv.concept}</p>
          <dl class="invoice-card-totals">
            <div><dt>Base</dt><dd>${formatCurrency(inv.base)}</dd></div>
            <div><dt>IVA</dt><dd>${formatCurrency(vat)} (${inv.vatRate}%)</dd></div>
            <div><dt>IRPF</dt><dd>${inv.irpfRate > 0 ? '-' + formatCurrency(irpf) : '-'}</dd></div>
            <div class="invoice-card-total"><dt>Total</dt><dd>${formatCurrency(total)}</dd></div>
          </dl>
          ${currentRole === 'company'
            ? `<button type="button" data-public-invoice-edit="${sourceIndex}" class="invoice-card-action">Editar factura</button>`
            : ''}
        `;
        cards.appendChild(card);
      });

      lucide.createIcons();
    }

    document.addEventListener('click', event => {
      const button = event.target instanceof Element
        ? event.target.closest('[data-public-invoice-edit]')
        : null;
      if (button) openEditInvoiceModal(Number(button.dataset.publicInvoiceEdit));
    });

    // Renderizar Logs en Vista Admin
    function renderAuditLogs() {
      const tbody = document.getElementById('auditLogsBody');
      tbody.innerHTML = '';
      auditLogs.forEach(log => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-50/50 dark:hover:bg-slate-800/40';
        tr.innerHTML = `
          <td class="py-2.5 px-4 text-slate-500">${log.time}</td>
          <td class="py-2.5 px-4 font-bold text-blue-600">${log.event}</td>
          <td class="py-2.5 px-4">${log.user}</td>
          <td class="py-2.5 px-4 text-slate-500">${log.ip}</td>
          <td class="py-2.5 px-4 text-slate-500">${log.ua}</td>
          <td class="py-2.5 px-4"><span class="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 dark:bg-slate-800">${log.status}</span></td>
        `;
        tbody.appendChild(tr);
      });
    }

    // Filtrar facturas
    function filterInvoices() {
      const search = document.getElementById('tableSearch').value.toLowerCase();
      const type = document.getElementById('typeFilter').value;

      const filtered = invoices.filter(inv => {
        const matchesSearch = inv.entity.toLowerCase().includes(search) || inv.concept.toLowerCase().includes(search) || inv.number.toLowerCase().includes(search);
        const matchesType = type === 'ALL' || inv.type === type;
        return matchesSearch && matchesType;
      });

      renderInvoicesTable(filtered);
    }

    // Cambiar de Rol (Simulación interactiva)
    function loginAs(role) {
      currentRole = role;

      const btnEmp = document.getElementById('btnRoleEmp');
      const btnCom = document.getElementById('btnRoleCom');
      const roleBadge = document.getElementById('roleBadge');
      const uploadSec = document.getElementById('companyUploadSection');
      const empNotice = document.getElementById('employeeNotice');
      const userAndCompanyView = document.getElementById('viewUserAndCompany');
      const adminView = document.getElementById('viewAdminSection');

      [btnEmp, btnCom].forEach(b => {
        if (b) b.className = 'px-3 py-1.5 rounded-lg transition-colors';
      });

      if (role === 'employee') {
        btnEmp.className = 'px-3 py-1.5 rounded-lg bg-amber-600 text-white shadow-sm';
        roleBadge.className = 'text-xs px-2.5 py-0.5 rounded-full font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200';
        roleBadge.innerText = 'Vista Empleado (Consulta)';
        uploadSec.classList.add('hidden');
        empNotice.classList.remove('hidden');
        userAndCompanyView.classList.remove('hidden');
        adminView.classList.add('hidden');
      } else {
        currentRole = 'company';
        btnCom.className = 'px-3 py-1.5 rounded-lg bg-blue-600 text-white shadow-sm';
        roleBadge.className = 'text-xs px-2.5 py-0.5 rounded-full font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300';
        roleBadge.innerText = 'Vista Empresa (Gestor y Edición)';
        uploadSec.classList.remove('hidden');
        empNotice.classList.add('hidden');
        userAndCompanyView.classList.remove('hidden');
        adminView.classList.add('hidden');
      }

      calculateDashboard();
      renderInvoicesTable();

      // Scroll suave hasta el espacio de trabajo
      document.getElementById('app-workspace').scrollIntoView({ behavior: 'smooth' });
    }

    // Modales
    let activeModal = null;
    let modalPreviousFocus = null;

    function getFocusableElements(container) {
      return Array.from(container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )).filter(element => element.getClientRects().length > 0);
    }

    function openModal(modalId) {
      const modal = document.getElementById(modalId);
      if (!modal) return;
      modalPreviousFocus = document.activeElement;
      activeModal = modal;
      modal.classList.remove('hidden');
      document.body.classList.add('modal-open');
      const focusable = getFocusableElements(modal);
      if (focusable.length) focusable[0].focus();
    }

    function closeModal(modalId) {
      const modal = document.getElementById(modalId);
      if (!modal) return;
      modal.classList.add('hidden');
      if (activeModal === modal) activeModal = null;
      if (!document.querySelector('.modal-overlay:not(.hidden)')) {
        document.body.classList.remove('modal-open');
      }
      if (modalPreviousFocus && document.contains(modalPreviousFocus)) {
        modalPreviousFocus.focus();
      }
      modalPreviousFocus = null;
    }

    function handleModalKeydown(event) {
      if (!activeModal) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal(activeModal.id);
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusableElements(activeModal);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.querySelectorAll('.modal-overlay').forEach(modal => {
      modal.addEventListener('click', event => {
        if (event.target === modal) closeModal(modal.id);
      });
    });
    document.addEventListener('keydown', handleModalKeydown);

    function openLoginModal() { openModal('loginModal'); }
    function closeLoginModal() { closeModal('loginModal'); }

    function handleFormLogin(e) {
      e.preventDefault();
      closeLoginModal();
      window.location.href = 'app/';
    }

    // Modal de Edición de Factura
    let currentEditIdx = -1;
    function openEditInvoiceModal(idx) {
      currentEditIdx = idx;
      const inv = invoices[idx];
      document.getElementById('editIndex').value = idx;
      document.getElementById('editNumber').value = inv.number;
      document.getElementById('editDate').value = inv.date;
      document.getElementById('editEntity').value = inv.entity;
      document.getElementById('editConcept').value = inv.concept;
      document.getElementById('editBase').value = inv.base;
      document.getElementById('editVatRate').value = inv.vatRate;
      document.getElementById('editIrpfRate').value = inv.irpfRate;
      recalcModalTotals();
      openModal('editInvoiceModal');
    }

    function closeEditInvoiceModal() {
      closeModal('editInvoiceModal');
    }

    function recalcModalTotals() {
      const base = parseFloat(document.getElementById('editBase').value) || 0;
      const vatRate = parseFloat(document.getElementById('editVatRate').value) || 0;
      const irpfRate = parseFloat(document.getElementById('editIrpfRate').value) || 0;

      const vat = base * (vatRate / 100);
      const irpf = base * (irpfRate / 100);
      const total = base + vat - irpf;

      document.getElementById('previewVat').innerText = formatCurrency(vat);
      document.getElementById('previewIrpf').innerText = irpf > 0 ? '-' + formatCurrency(irpf) : '0.00 €';
      document.getElementById('previewTotal').innerText = formatCurrency(total);
    }

    function saveInvoiceEdit(e) {
      e.preventDefault();
      if (currentEditIdx >= 0) {
        invoices[currentEditIdx].number = document.getElementById('editNumber').value;
        invoices[currentEditIdx].date = document.getElementById('editDate').value;
        invoices[currentEditIdx].entity = document.getElementById('editEntity').value;
        invoices[currentEditIdx].concept = document.getElementById('editConcept').value;
        invoices[currentEditIdx].base = parseFloat(document.getElementById('editBase').value);
        invoices[currentEditIdx].vatRate = parseFloat(document.getElementById('editVatRate').value);
        invoices[currentEditIdx].irpfRate = parseFloat(document.getElementById('editIrpfRate').value);

        // Añadir registro de auditoría
        auditLogs.unshift({
          time: new Date().toISOString().replace('T', ' ').substring(0, 19),
          event: 'INVOICE_MODIFIED',
          user: 'empresa@estudiovega.es',
          ip: '88.12.45.190',
          ua: 'Web Workspace UI',
          status: `FACT_${invoices[currentEditIdx].number}`
        });

        calculateDashboard();
        renderInvoicesTable();
        closeEditInvoiceModal();
      }
    }

    // Simulación de subida Drag & Drop con IA
    function simulateUpload(event) {
      const files = event.target.files;
      if (!files.length) return;

      const bar = document.getElementById('uploadProgressBar');
      const text = document.getElementById('uploadStatusText');
      const fill = document.getElementById('uploadProgressFill');
      const percent = document.getElementById('uploadPercentText');
      bar.classList.remove('hidden');

      let p = 0;
      const interval = setInterval(() => {
        p += 20;
        fill.style.width = p + '%';
        percent.innerText = p + '%';

        if (p === 40) text.innerText = 'Validando magic bytes binarios...';
        if (p === 60) text.innerText = 'Extrayendo con modelo IA local (Ollama)...';
        if (p === 80) text.innerText = 'Cuadrando Modelo 303 y borrando archivo original...';

        if (p >= 100) {
          clearInterval(interval);
          text.innerText = '¡Factura procesada con éxito y original destruido!';
          setTimeout(() => {
            bar.classList.add('hidden');
            // Añadir factura demostrativa procesada
            invoices.unshift({
              id: Date.now(),
              type: 'INGRESO',
              number: 'F-2026-NUEVA',
              date: new Date().toISOString().split('T')[0],
              entity: 'Cliente Demo Recién Extraído SL',
              concept: 'Servicios de consultoría tecnológica e IA',
              base: 1500.00,
              vatRate: 21,
              irpfRate: 15
            });
            calculateDashboard();
            renderInvoicesTable();
          }, 1500);
        }
      }, 300);
    }

    // Simulador de Bot de Telegram
    function sendBotCommand(cmd) {
      const chat = document.getElementById('telegramChatBox');

      // Mensaje de usuario
      const userMsg = document.createElement('div');
      userMsg.className = 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 p-2.5 rounded-2xl max-w-[80%] ml-auto text-right font-medium';
      userMsg.innerText = cmd;
      chat.appendChild(userMsg);

      // Respuesta simulada del bot
      setTimeout(() => {
        const botMsg = document.createElement('div');
        botMsg.className = 'bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-200 p-3 rounded-2xl max-w-[85%] rounded-tl-none';

        if (cmd === '/resumen') {
          botMsg.innerHTML = `📊 <strong>RESUMEN FINANCIERO ACTUAL:</strong><br>• Facturación Neta: <strong>${document.getElementById('kpiIncome').innerText}</strong><br>• Gastos: <strong>${document.getElementById('kpiExpense').innerText}</strong><br>• Beneficio: <strong>${document.getElementById('kpiProfit').innerText}</strong><br>• Margen: <strong>97.8%</strong>`;
        } else if (cmd === '/iva') {
          botMsg.innerHTML = `📑 <strong>PREVISIÓN MODELO 303 (IVA):</strong><br>• IVA Repercutido: 5.617,50 €<br>• IVA Soportado: 123,61 €<br>• <strong>Resultado a Ingresar: 5.493,89 €</strong>`;
        } else if (cmd === '/facturas') {
          botMsg.innerHTML = `🧾 <strong>ÚLTIMAS FACTURAS:</strong><br>🟢 F-2026-005 · Boutique Mariposa (5.830 €)<br>🟢 F-2026-004 · Tech Startup Innova (4.028 €)<br>🔴 ADBE-26-03 · Adobe Systems (72,59 €)`;
        } else if (cmd === '/gastos') {
          botMsg.innerHTML = `🔴 <strong>AUDITORÍA DE GASTOS:</strong><br>Mayor gasto: Impact Hub Madrid (250 € base). Suministros (Iberdrola: 145,30 €). Tus gastos representan solo el 2,2% de la facturación.`;
        } else if (cmd === '/consejo') {
          botMsg.innerHTML = `💡 <strong>CONSEJO FISCAL IA:</strong><br>Tienes 4.012,50 € de retenciones de IRPF soportadas del 15%. Asegúrate de deducirlas en el pago fraccionado o Modelo 200 de Sociedades.`;
        } else if (cmd === '/contacto') {
          botMsg.innerHTML = `📞 <strong>CONTACTO:</strong><br>• Móvil/WhatsApp: +34 633 97 15 27<br>• Telegram: @carlos_plata`;
        }

        chat.appendChild(botMsg);
        chat.scrollTop = chat.scrollHeight;
      }, 400);
    }

    // Función interactiva del chat de selección de planes
    function selectPlanFromChat(planId) {
      const respBox = document.getElementById('planBotResponse');
      const planSelect = document.getElementById('contactPlan');
      respBox.classList.remove('hidden');

      if (planId === 'gratuito') {
        respBox.innerHTML = `✅ <strong>Plan Gratuito (0 €)</strong><br>• Perfecto para probar el sistema.<br>• Hasta 5 facturas con borrado automático.<br>• Se ha preseleccionado en el formulario de la derecha.`;
        if (planSelect) planSelect.value = 'gratuito';
      } else if (planId === 'basico') {
        respBox.innerHTML = `✅ <strong>Plan Básico (50 €/mes)</strong><br>• Hasta 20 facturas al mes con entrega en menos de 24 horas.<br>• Modelo 303 de IVA y 111 de IRPF incluidos.<br>• Se ha preseleccionado en el formulario de la derecha.`;
        if (planSelect) planSelect.value = 'basico';
      } else if (planId === 'profesional') {
        respBox.innerHTML = `⭐ <strong>Plan Profesional (80 €/mes) - Recomendado</strong><br>• Hasta 60 facturas/mes con entrega prioritaria en &lt; 12 horas.<br>• Asistente de Telegram 24/7 y revisión exhaustiva de nóminas.<br>• Se ha preseleccionado en el formulario de la derecha.`;
        if (planSelect) planSelect.value = 'profesional';
      } else if (planId === 'empresa') {
        respBox.innerHTML = `🏢 <strong>Instalación Única On-Premise (200 €)</strong><br>• Instalación en tu propio servidor doméstico o VPS con IA local.<br>• Incluye 1h de formación personalizada y 1 mes de soporte dedicado.<br>• Se ha preseleccionado en el formulario de la derecha.`;
        if (planSelect) planSelect.value = 'empresa';
      }

      lucide.createIcons();
    }

    // Manejo del formulario de contacto por correo
    function handleEmailContactSubmit(e) {
      e.preventDefault();
      const name = document.getElementById('contactName').value.trim();
      const email = document.getElementById('contactEmail').value.trim();
      const plan = document.getElementById('contactPlan').value;
      const phone = document.getElementById('contactPhone').value.trim();
      const msg = document.getElementById('contactMessage').value.trim();

      const successNotice = document.getElementById('contactSuccessMsg');
      const errorNotice = document.getElementById('contactErrorMsg');
      const validPlans = ['gratuito', 'basico', 'profesional', 'empresa'];
      if (name.length < 2 || name.length > 80
          || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
          || !validPlans.includes(plan)
          || (phone && !/^[+0-9 ()-]{5,25}$/.test(phone))
          || msg.length < 10 || msg.length > 1000) {
        errorNotice.innerText = 'Revisa los campos: usa un correo válido, un teléfono válido y un mensaje entre 10 y 1000 caracteres.';
        errorNotice.classList.remove('hidden');
        successNotice.classList.add('hidden');
        return;
      }
      errorNotice.classList.add('hidden');
      if (successNotice) {
        successNotice.classList.remove('hidden');
      }

      // Preparar enlace mailto para cliente de correo nativo
      const subject = encodeURIComponent(`Consulta Dashboard Facturas - Plan: ${plan.toUpperCase()} - ${name}`);
      const body = encodeURIComponent(`Hola Carlos,\n\nMi nombre es ${name}.\nCorreo de contacto: ${email}\nTeléfono: ${phone || 'No indicado'}\nPlan de interés: ${plan}\n\nMensaje:\n${msg}\n\nQuedo a la espera de tu respuesta.`);

      // Abre cliente de correo sin exponer credenciales personales en el login
      window.location.href = `mailto:contacto@dashboardfacturas.es?subject=${subject}&body=${body}`;
    }

    // Toggle Modo Oscuro
    document.getElementById('themeToggle').addEventListener('click', () => {
      document.documentElement.classList.toggle('dark');
      localStorage.setItem('theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    });

    if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    }

    const mobileMenuButton = document.getElementById('mobileMenuButton');
    const mobileMenu = document.getElementById('mobileMenu');

    let menuPreviousFocus = null;

    function setMobileMenu(open) {
      mobileMenuButton.setAttribute('aria-expanded', String(open));
      mobileMenuButton.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      mobileMenu.classList.toggle('is-open', open);
      document.body.classList.toggle('mobile-menu-open', open);
      if (open) {
        menuPreviousFocus = document.activeElement;
        const firstLink = mobileMenu.querySelector('a, button');
        if (firstLink) firstLink.focus();
      } else if (menuPreviousFocus && document.contains(menuPreviousFocus)) {
        menuPreviousFocus.focus();
        menuPreviousFocus = null;
      }
    }

    mobileMenuButton.addEventListener('click', () => {
      setMobileMenu(mobileMenuButton.getAttribute('aria-expanded') !== 'true');
    });

    mobileMenu.querySelectorAll('a, button').forEach(link => {
      link.addEventListener('click', () => setMobileMenu(false));
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1536) setMobileMenu(false);
    });

    document.addEventListener('pointerdown', event => {
      if (mobileMenuButton.getAttribute('aria-expanded') === 'true'
          && !document.getElementById('mainHeader').contains(event.target)) {
        setMobileMenu(false);
      }
    });

    document.addEventListener('keydown', event => {
      if (mobileMenuButton.getAttribute('aria-expanded') !== 'true') return;
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileMenu(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusableElements(mobileMenu);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    function updateOfflineIndicator() {
      document.getElementById('offlineIndicator').classList.toggle('is-visible', !navigator.onLine);
    }
    window.addEventListener('online', updateOfflineIndicator);
    window.addEventListener('offline', updateOfflineIndicator);
    updateOfflineIndicator();

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').catch(error => {
          console.warn('No se pudo activar la caché offline.', error);
        });
      });
    }

    // Inicialización
    window.addEventListener('DOMContentLoaded', () => {
      calculateDashboard();
      renderInvoicesTable();
      lucide.createIcons();
    });
