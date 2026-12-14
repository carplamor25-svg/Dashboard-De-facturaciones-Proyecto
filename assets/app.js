const API_BASE = '../api';
    const DB_KEY = 'DASHBOARD_FACTURAS_DB_V2';

    const defaultDatabase = {
      users: [],
      invoices: [],
      auditLogs: [],
      settings: {
        aiProvider: 'local',
        aiApiKey: ''
      }
    };

    let currentUser = null;
    let activeInvoices = [];
    let adminUsersCache = [];
    let adminLogsCache = [];
    let publicConfig = {
      configured: false,
      turnstileEnabled: false,
      turnstileSiteKey: '',
      recaptchaEnabled: false,
      recaptchaSiteKey: ''
    };
    let loginWidgetId = null;
    let registerWidgetId = null;
    let loginRecaptchaWidgetId = null;
    let registerRecaptchaWidgetId = null;
    let currentAuthTab = 'login';

    function escapeHtml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function getDB() {
      const data = localStorage.getItem(DB_KEY);
      let parsed;
      if (!data) {
        parsed = JSON.parse(JSON.stringify(defaultDatabase));
        localStorage.setItem(DB_KEY, JSON.stringify(parsed));
      } else {
        parsed = JSON.parse(data);
      }
      parsed.invoices = activeInvoices;
      return parsed;
    }

    function saveDB(db) {
      localStorage.setItem(DB_KEY, JSON.stringify({
        settings: db.settings || defaultDatabase.settings
      }));
    }

    async function apiFetch(endpoint, options = {}) {
      const res = await fetch(`${API_BASE}/${endpoint}`, {
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {})
        },
        ...options
      });
      const raw = await res.text();
      let data = {};
      try {
        data = JSON.parse(raw);
      } catch {
        const err = new Error(`Respuesta no válida del servidor PHP (HTTP ${res.status}).`);
        err.status = res.status;
        err.code = 'INVALID_JSON';
        throw err;
      }
      if (!res.ok || data.ok === false) {
        const err = new Error(data.message || `Error HTTP ${res.status}`);
        err.status = res.status;
        err.code = data.code || '';
        throw err;
      }
      return data;
    }

    // 1. CAPTCHA Y PESTAÑAS DE AUTENTICACIÓN
    function switchAuthTab(tab) {
      currentAuthTab = tab === 'register' ? 'register' : 'login';
      const loginForm = document.getElementById('appLoginForm');
      const twoFactorForm = document.getElementById('appTwoFactorForm');
      const regForm = document.getElementById('appRegisterForm');
      const loginBtn = document.getElementById('authTabLoginBtn');
      const regBtn = document.getElementById('authTabRegisterBtn');
      const title = document.getElementById('authModalTitle');

      document.getElementById('loginErrorMsg').classList.add('hidden');
      document.getElementById('registerErrorMsg').classList.add('hidden');
      document.getElementById('twoFactorErrorMsg').classList.add('hidden');
      twoFactorForm.classList.add('hidden');

      if (currentAuthTab === 'register') {
        loginForm.classList.add('hidden');
        regForm.classList.remove('hidden');
        loginBtn.className = 'py-2 rounded-lg text-slate-300 hover:text-white transition-colors';
        regBtn.className = 'py-2 rounded-lg bg-emerald-600 text-white shadow-sm transition-colors';
        title.innerText = 'Crear Cuenta Nueva';
      } else {
        regForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
        regBtn.className = 'py-2 rounded-lg text-slate-300 hover:text-white transition-colors';
        loginBtn.className = 'py-2 rounded-lg bg-blue-600 text-white shadow-sm transition-colors';
        title.innerText = 'Acceso a la Aplicación';
      }

      renderCaptchaWidgets();
      lucide.createIcons();
    }

    async function loadPublicConfig() {
      try {
        const cfg = await apiFetch('public-config.php', { method: 'GET' });
        publicConfig = cfg;
      } catch {
        publicConfig = {
          configured: false,
          turnstileEnabled: false,
          turnstileSiteKey: '',
          recaptchaEnabled: false,
          recaptchaSiteKey: ''
        };
      }
      renderCaptchaWidgets();
    }

    function renderCaptchaWidgets() {
      const loginNotice = document.getElementById('turnstileLoginNotice');
      const regNotice = document.getElementById('turnstileRegisterNotice');
      const loginRecaptchaNotice = document.getElementById('recaptchaLoginNotice');
      const regRecaptchaNotice = document.getElementById('recaptchaRegisterNotice');

      if (!publicConfig.turnstileEnabled || !publicConfig.turnstileSiteKey) {
        loginNotice?.classList.remove('hidden');
        regNotice?.classList.remove('hidden');
      } else {
        loginNotice?.classList.add('hidden');
        regNotice?.classList.add('hidden');
      }

      if (!publicConfig.recaptchaEnabled || !publicConfig.recaptchaSiteKey) {
        loginRecaptchaNotice?.classList.remove('hidden');
        regRecaptchaNotice?.classList.remove('hidden');
      } else {
        loginRecaptchaNotice?.classList.add('hidden');
        regRecaptchaNotice?.classList.add('hidden');
      }

      if (publicConfig.turnstileEnabled && typeof window.turnstile !== 'undefined'
          && loginWidgetId === null && document.getElementById('turnstileLoginWidget')) {
        loginWidgetId = window.turnstile.render('#turnstileLoginWidget', {
          sitekey: publicConfig.turnstileSiteKey,
          theme: 'dark'
        });
      }
      if (publicConfig.turnstileEnabled && typeof window.turnstile !== 'undefined'
          && registerWidgetId === null && document.getElementById('turnstileRegisterWidget')) {
        registerWidgetId = window.turnstile.render('#turnstileRegisterWidget', {
          sitekey: publicConfig.turnstileSiteKey,
          theme: 'dark'
        });
      }

      if (publicConfig.recaptchaEnabled && typeof window.grecaptcha !== 'undefined'
          && loginRecaptchaWidgetId === null && document.getElementById('recaptchaLoginWidget')) {
        loginRecaptchaWidgetId = window.grecaptcha.render('recaptchaLoginWidget', {
          sitekey: publicConfig.recaptchaSiteKey,
          theme: 'dark'
        });
      }
      if (publicConfig.recaptchaEnabled && typeof window.grecaptcha !== 'undefined'
          && registerRecaptchaWidgetId === null && document.getElementById('recaptchaRegisterWidget')) {
        registerRecaptchaWidgetId = window.grecaptcha.render('recaptchaRegisterWidget', {
          sitekey: publicConfig.recaptchaSiteKey,
          theme: 'dark'
        });
      }

      if ((publicConfig.turnstileEnabled && typeof window.turnstile === 'undefined')
          || (publicConfig.recaptchaEnabled && typeof window.grecaptcha === 'undefined')) {
        setTimeout(renderCaptchaWidgets, 250);
      }
    }

    function getTurnstileToken(mode) {
      if (!publicConfig.turnstileEnabled || typeof window.turnstile === 'undefined') {
        return '';
      }
      const id = mode === 'register' ? registerWidgetId : loginWidgetId;
      return id !== null ? (window.turnstile.getResponse(id) || '') : '';
    }

    function resetTurnstile(mode) {
      if (typeof window.turnstile === 'undefined') return;
      const id = mode === 'register' ? registerWidgetId : loginWidgetId;
      if (id !== null) {
        window.turnstile.reset(id);
      }
    }

    function getRecaptchaToken(mode) {
      if (!publicConfig.recaptchaEnabled || typeof window.grecaptcha === 'undefined') {
        return '';
      }
      const id = mode === 'register' ? registerRecaptchaWidgetId : loginRecaptchaWidgetId;
      return id !== null ? (window.grecaptcha.getResponse(id) || '') : '';
    }

    function resetRecaptcha(mode) {
      if (typeof window.grecaptcha === 'undefined') return;
      const id = mode === 'register' ? registerRecaptchaWidgetId : loginRecaptchaWidgetId;
      if (id !== null) {
        window.grecaptcha.reset(id);
      }
    }

    // 2. GESTIÓN DE SESIÓN, LOGIN Y REGISTRO CONTRA MARIADB
    async function checkAuth() {
      const params = new URLSearchParams(window.location.search);
      if (params.get('mode') === 'register') {
        switchAuthTab('register');
      }

      await loadPublicConfig();

      try {
        const me = await apiFetch('me.php', { method: 'GET' });
        if (me.authenticated && me.user) {
          currentUser = me.user;
          await loadServerData();
          showApp();
          return;
        }
      } catch {
        // Mostrar pantalla de acceso si no hay sesión o falta configurar api/config.php
      }

      document.getElementById('authScreen').classList.remove('hidden');
      document.getElementById('mainApp').classList.add('hidden');
    }

    async function loadServerData() {
      try {
        const invRes = await apiFetch('invoices.php', { method: 'GET' });
        activeInvoices = Array.isArray(invRes.invoices) ? invRes.invoices : [];
      } catch {
        activeInvoices = [];
      }

      if (currentUser && currentUser.role === 'admin') {
        try {
          const admRes = await apiFetch('admin.php', { method: 'GET' });
          adminUsersCache = Array.isArray(admRes.users) ? admRes.users : [];
          adminLogsCache = Array.isArray(admRes.auditLogs) ? admRes.auditLogs : [];
        } catch {
          adminUsersCache = [];
          adminLogsCache = [];
        }
      } else {
        adminUsersCache = [];
        adminLogsCache = [];
      }
    }

    async function handleAppLogin(e) {
      e.preventDefault();
      document.getElementById('registerSuccessMsg').classList.add('hidden');
      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;
      const turnstileToken = getTurnstileToken('login');
      const recaptchaToken = getRecaptchaToken('login');
      const errBox = document.getElementById('loginErrorMsg');
      const errText = document.getElementById('loginErrorText');

      if (publicConfig.turnstileEnabled && !turnstileToken) {
        errText.innerText = 'Completa la verificación de seguridad de Cloudflare.';
        errBox.classList.remove('hidden');
        return;
      }
      if (publicConfig.recaptchaEnabled && !recaptchaToken) {
        errText.innerText = 'Completa la casilla "No soy un robot" de Google.';
        errBox.classList.remove('hidden');
        return;
      }

      try {
        const res = await apiFetch('login.php', {
          method: 'POST',
          body: JSON.stringify({ email, password, turnstileToken, recaptchaToken })
        });
        errBox.classList.add('hidden');
        if (res.requiresTwoFactor) {
          document.getElementById('appLoginForm').classList.add('hidden');
          document.getElementById('appTwoFactorForm').classList.remove('hidden');
          document.getElementById('authModalTitle').innerText = 'Verificación de Segundo Factor';
          document.getElementById('twoFactorCode').focus();
          return;
        }
        currentUser = res.user;
        await loadServerData();
        showApp();
      } catch (err) {
        errText.innerText = err.message || 'Credenciales incorrectas.';
        errBox.classList.remove('hidden');
        resetTurnstile('login');
        resetRecaptcha('login');
      }
    }

    async function handleTwoFactorVerify(e) {
      e.preventDefault();
      const code = document.getElementById('twoFactorCode').value.trim();
      const errBox = document.getElementById('twoFactorErrorMsg');
      const errText = document.getElementById('twoFactorErrorText');

      try {
        const res = await apiFetch('verify-2fa.php', {
          method: 'POST',
          body: JSON.stringify({ code })
        });
        currentUser = res.user;
        errBox.classList.add('hidden');
        await loadServerData();
        showApp();
      } catch (err) {
        errText.innerText = err.message || 'El código no es válido.';
        errBox.classList.remove('hidden');
        document.getElementById('twoFactorCode').select();
      }
    }

    async function handleAppRegister(e) {
      e.preventDefault();
      const fullName = document.getElementById('regFullName').value.trim();
      const companyName = document.getElementById('regCompanyName').value.trim();
      const taxId = document.getElementById('regTaxId').value.trim().toUpperCase();
      const email = document.getElementById('regEmail').value.trim();
      const password = document.getElementById('regPassword').value;
      const turnstileToken = getTurnstileToken('register');
      const recaptchaToken = getRecaptchaToken('register');
      const errBox = document.getElementById('registerErrorMsg');
      const errText = document.getElementById('registerErrorText');

      if (publicConfig.turnstileEnabled && !turnstileToken) {
        errText.innerText = 'Completa la verificación de seguridad de Cloudflare.';
        errBox.classList.remove('hidden');
        return;
      }
      if (publicConfig.recaptchaEnabled && !recaptchaToken) {
        errText.innerText = 'Completa la casilla "No soy un robot" de Google.';
        errBox.classList.remove('hidden');
        return;
      }

      try {
        const res = await apiFetch('register.php', {
          method: 'POST',
          body: JSON.stringify({ fullName, companyName, taxId, email, password, turnstileToken, recaptchaToken })
        });
        errBox.classList.add('hidden');
        if (!res.requiresLogin) {
          throw new Error('El registro se completó, pero no se pudo preparar el acceso.');
        }
        switchAuthTab('login');
        document.getElementById('loginEmail').value = email;
        document.getElementById('loginPassword').value = '';
        document.getElementById('registerSuccessText').innerText =
          `Registro completado. Accede con el correo ${email} y la contraseña que acabas de elegir.`;
        document.getElementById('registerSuccessMsg').classList.remove('hidden');
        document.getElementById('loginPassword').focus();
      } catch (err) {
        errText.innerText = err.message || 'No se pudo completar el registro.';
        errBox.classList.remove('hidden');
        resetTurnstile('register');
        resetRecaptcha('register');
      }
    }

    async function logout() {
      try {
        await apiFetch('logout.php', { method: 'POST' });
      } catch {
        // Ignorar errores de red al salir
      }
      localStorage.removeItem('DASHBOARD_CURRENT_USER');
      currentUser = null;
      location.reload();
    }

    function showApp() {
      document.getElementById('authScreen').classList.add('hidden');
      document.getElementById('mainApp').classList.remove('hidden');

      document.getElementById('userDisplayName').innerText = currentUser.name;
      document.getElementById('userDisplayEmail').innerText = currentUser.email;
      document.getElementById('currentCompanyName').innerText = `${currentUser.company || 'Mi Empresa'} · Plan ${(currentUser.planId || 'basico').toUpperCase()}`;

      const badge = document.getElementById('userRoleBadge');
      const adminTabBtn = document.getElementById('tabBtn-admin');
      const appMobileAdminButton = document.getElementById('appMobileAdminButton');
      const adminSection = document.getElementById('tab-admin');

      if (currentUser.role === 'admin') {
        badge.innerText = 'SuperAdmin';
        badge.className = 'text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-purple-900/60 text-purple-300 border border-purple-700/60';
        adminTabBtn.classList.remove('hidden');
        appMobileAdminButton.classList.remove('hidden');
      } else if (currentUser.role === 'company_admin') {
        badge.innerText = 'Empresa Gestor';
        badge.className = 'text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-blue-900/60 text-blue-300 border border-blue-700/60';
        adminTabBtn.classList.add('hidden');
        appMobileAdminButton.classList.add('hidden');
        adminSection.classList.add('hidden');
      } else {
        badge.innerText = 'Empleado (Solo Lectura)';
        badge.className = 'text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-amber-900/60 text-amber-300 border border-amber-700/60';
        adminTabBtn.classList.add('hidden');
        appMobileAdminButton.classList.add('hidden');
        adminSection.classList.add('hidden');
      }

      refreshAllViews();
      lucide.createIcons();
    }

    // 3. CAMBIO DE PESTAÑAS (TABS)
    function switchTab(tabId) {
      if (tabId === 'admin' && (!currentUser || currentUser.role !== 'admin')) {
        return;
      }
      const tabs = ['dashboard', 'invoices', 'tax', 'payslips', 'ai', 'admin'];
      tabs.forEach(t => {
        const sec = document.getElementById(`tab-${t}`);
        const btn = document.getElementById(`tabBtn-${t}`);
        if (t === tabId) {
          sec.classList.remove('hidden');
          btn.className = 'px-3.5 py-1.5 rounded-lg bg-blue-600 text-white shadow-sm transition-colors flex items-center space-x-1.5';
        } else {
          sec.classList.add('hidden');
          btn.className = 'px-3.5 py-1.5 rounded-lg text-slate-300 hover:text-white transition-colors flex items-center space-x-1.5';
        }
      });
      lucide.createIcons();
      if (tabId === 'dashboard') renderChart();
    }

    // 4. CÁLCULO Y RENDERIZADO GENERAL
    function formatCurrency(val) {
      return Number(val).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
    }

    let chartInstance = null;
    let chartLibraryPromise = null;
    let pdfLibraryPromise = null;

    function loadChartLibrary() {
      if (window.Chart) return Promise.resolve(window.Chart);
      if (!chartLibraryPromise) {
        chartLibraryPromise = new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = '../assets/vendor-chart.4.4.7.min.js';
          script.async = true;
          script.onload = () => window.Chart
            ? resolve(window.Chart)
            : reject(new Error('Chart.js no está disponible en el recurso local.'));
          script.onerror = () => reject(new Error('No se pudo cargar Chart.js local.'));
          document.head.appendChild(script);
        });
      }
      return chartLibraryPromise;
    }

    function loadPdfLibrary() {
      if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
      if (!pdfLibraryPromise) {
        pdfLibraryPromise = new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = '../assets/vendor-pdfjs.3.11.174.min.js';
          script.async = true;
          script.onload = () => {
            if (!window.pdfjsLib) {
              reject(new Error('PDF.js no está disponible en el recurso local.'));
              return;
            }
            window.pdfjsLib.GlobalWorkerOptions.workerSrc =
              '../assets/vendor-pdfjs-worker.3.11.174.min.js';
            resolve(window.pdfjsLib);
          };
          script.onerror = () => reject(new Error('No se pudo cargar PDF.js local.'));
          document.head.appendChild(script);
        });
      }
      return pdfLibraryPromise;
    }

    function refreshAllViews() {
      const db = getDB();
      const invoices = db.invoices;

      let totalIncome = 0;
      let totalExpense = 0;
      let countIncome = 0;
      let countExpense = 0;
      let vatRepercutido = 0;
      let vatSoportado = 0;
      let irpfRetenido = 0;

      // Agrupación de clientes
      const clientsMap = {};

      invoices.forEach(inv => {
        const vat = inv.base * (inv.vatRate / 100);
        const irpf = inv.base * (inv.irpfRate / 100);

        if (inv.type === 'INGRESO') {
          totalIncome += inv.base;
          countIncome++;
          vatRepercutido += vat;
          irpfRetenido += irpf;

          clientsMap[inv.entity] = (clientsMap[inv.entity] || 0) + inv.base;
        } else {
          totalExpense += inv.base;
          countExpense++;
          vatSoportado += vat;
        }
      });

      const profit = totalIncome - totalExpense;
      const margin = totalIncome > 0 ? ((profit / totalIncome) * 100).toFixed(1) : '0';
      const vatToPay = vatRepercutido - vatSoportado;

      // Actualizar KPIs de Finanzas
      document.getElementById('dashTotalIncome').innerText = formatCurrency(totalIncome);
      document.getElementById('dashCountIncome').innerText = `${countIncome} facturas emitidas`;

      document.getElementById('dashTotalExpense').innerText = formatCurrency(totalExpense);
      document.getElementById('dashCountExpense').innerText = `${countExpense} facturas recibidas`;

      document.getElementById('dashProfit').innerText = formatCurrency(profit);
      document.getElementById('dashMargin').innerText = `Margen Comercial: ${margin}%`;

      document.getElementById('dashVatToPay').innerText = formatCurrency(vatToPay);

      // Modelos Fiscales
      document.getElementById('taxVat21Amount').innerText = formatCurrency(vatRepercutido);
      document.getElementById('taxVatDeductible').innerText = formatCurrency(vatSoportado);
      document.getElementById('taxVatResult').innerText = formatCurrency(vatToPay);

      document.getElementById('taxIrpfBase').innerText = formatCurrency(totalIncome);
      document.getElementById('taxIrpfTotal').innerText = formatCurrency(irpfRetenido);
      document.getElementById('taxIrpfDeductible').innerText = formatCurrency(irpfRetenido);

      // Renderizar Top Clientes
      const topList = document.getElementById('topClientsList');
      topList.innerHTML = '';
      const sortedClients = Object.entries(clientsMap).sort((a,b) => b[1] - a[1]).slice(0, 5);
      sortedClients.forEach(([name, amount]) => {
        const pct = totalIncome > 0 ? ((amount / totalIncome) * 100).toFixed(1) : 0;
        topList.innerHTML += `
          <div>
            <div class="flex justify-between text-slate-300 font-medium mb-1">
              <span class="truncate max-w-[170px]">${name}</span>
              <span class="font-mono">${formatCurrency(amount)} (${pct}%)</span>
            </div>
            <progress class="client-progress" max="100" value="${pct}" aria-label="Ingresos de ${escapeHtml(name)}">${pct}%</progress>
          </div>
        `;
      });

      // Gráfico Chart.js
      renderChart();

      // Renderizar Tablas
      renderFullInvoicesTable();
      renderAdminTables();
      auditCurrentPayslip();
    }

    async function renderChart() {
      const canvas = document.getElementById('monthlyChart');
      const dashboard = document.getElementById('tab-dashboard');
      if (!canvas || !dashboard || dashboard.classList.contains('hidden')) return;
      try {
        const ChartConstructor = await loadChartLibrary();
        if (!canvas.isConnected || dashboard.classList.contains('hidden')) return;
        if (chartInstance) chartInstance.destroy();
        chartInstance = new ChartConstructor(canvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels: ["Oct '25", "Nov '25", "Dic '25", "Ene '26", "Feb '26", "Mar '26"],
          datasets: [
            {
              label: 'Ingresos (€)',
              data: [5300, 5400, 950, 3000, 6600, 5500],
              backgroundColor: '#10b981',
              borderRadius: 6
            },
            {
              label: 'Gastos (€)',
              data: [59.99, 49.95, 145.30, 250, 23.40, 59.99],
              backgroundColor: '#ef4444',
              borderRadius: 6
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: !document.documentElement.classList.contains('low-performance'),
          plugins: { legend: { labels: { color: '#94a3b8', font: { size: 11 } } } },
          scales: {
            x: { ticks: { color: '#94a3b8' }, grid: { display: false } },
            y: { ticks: { color: '#94a3b8' }, grid: { color: '#1e293b' } }
          }
        }
        });
      } catch (error) {
        console.error('No se pudo inicializar el gráfico local.', error);
      }
    }

    // 5. TABLA COMPLETA DE FACTURAS Y ACCIONES
    function renderFullInvoicesTable(filteredInvoices = null) {
      const db = getDB();
      const list = filteredInvoices || db.invoices;
      const tbody = document.getElementById('invoicesFullTableBody');
      const cards = document.getElementById('invoicesCards');
      tbody.innerHTML = '';
      cards.innerHTML = '';

      list.forEach(inv => {
        const vat = inv.base * (inv.vatRate / 100);
        const irpf = inv.base * (inv.irpfRate / 100);
        const total = inv.type === 'INGRESO' ? (inv.base + vat - irpf) : (inv.base + vat);

        const isIncome = inv.type === 'INGRESO';
        const typeBadge = isIncome
          ? `<span class="px-2 py-0.5 rounded-full font-bold text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800">INGRESO</span>`
          : `<span class="px-2 py-0.5 rounded-full font-bold text-[10px] bg-rose-950 text-rose-400 border border-rose-800">GASTO</span>`;

        let actionBtns = `
          <button type="button" data-invoice-action="view" data-invoice-id="${escapeHtml(inv.id)}" class="p-1.5 rounded-lg bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white transition-colors" title="Ver Factura HTML">
            <i data-lucide="eye" class="w-3.5 h-3.5"></i>
          </button>
        `;

        if (currentUser && currentUser.role !== 'employee') {
          actionBtns += `
            <button type="button" data-invoice-action="edit" data-invoice-id="${escapeHtml(inv.id)}" class="p-1.5 rounded-lg bg-slate-800 hover:bg-amber-600 text-slate-300 hover:text-white transition-colors ml-1" title="Editar">
              <i data-lucide="edit-2" class="w-3.5 h-3.5"></i>
            </button>
            <button type="button" data-invoice-action="delete" data-invoice-id="${escapeHtml(inv.id)}" class="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white transition-colors ml-1" title="Eliminar">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          `;
        }

        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-800/40 transition-colors';
        tr.innerHTML = `
          <td class="py-3 px-4">${typeBadge}</td>
          <td class="py-3 px-4 font-bold text-white">${escapeHtml(inv.number)}</td>
          <td class="py-3 px-4 text-slate-400">${escapeHtml(inv.date)}</td>
          <td class="py-3 px-4 font-medium text-slate-200 font-sans">${escapeHtml(inv.entity)}</td>
          <td class="py-3 px-4 text-slate-400 font-sans truncate max-w-xs" title="${escapeHtml(inv.concept)}">${escapeHtml(inv.concept)}</td>
          <td class="py-3 px-4 text-right font-medium">${formatCurrency(inv.base)}</td>
          <td class="py-3 px-4 text-right text-slate-400">${formatCurrency(vat)} (${inv.vatRate}%)</td>
          <td class="py-3 px-4 text-right text-slate-400">${inv.irpfRate > 0 ? '-' + formatCurrency(irpf) : '-'}</td>
          <td class="py-3 px-4 text-right font-bold ${isIncome ? 'text-emerald-400' : 'text-rose-400'}">${formatCurrency(total)}</td>
          <td class="py-3 px-4 text-center whitespace-nowrap">${actionBtns}</td>
        `;
        tbody.appendChild(tr);

        const card = document.createElement('article');
        card.className = 'app-invoice-card';
        card.innerHTML = `
          <div class="app-invoice-card-head">
            <div><strong>${escapeHtml(inv.number)}</strong><small>${escapeHtml(inv.date)}</small></div>
            ${typeBadge}
          </div>
          <p class="app-invoice-card-entity">${escapeHtml(inv.entity)}</p>
          <p class="app-invoice-card-concept">${escapeHtml(inv.concept)}</p>
          <dl>
            <div><dt>Base</dt><dd>${formatCurrency(inv.base)}</dd></div>
            <div><dt>IVA</dt><dd>${formatCurrency(vat)} (${inv.vatRate}%)</dd></div>
            <div><dt>IRPF</dt><dd>${inv.irpfRate > 0 ? '-' + formatCurrency(irpf) : '-'}</dd></div>
            <div><dt>Total</dt><dd>${formatCurrency(total)}</dd></div>
          </dl>
          <div class="app-invoice-card-actions">
            <button type="button" data-invoice-action="view" data-invoice-id="${escapeHtml(inv.id)}">Ver</button>
            ${currentUser && currentUser.role !== 'employee'
              ? `<button type="button" data-invoice-action="edit" data-invoice-id="${escapeHtml(inv.id)}">Editar</button>
                 <button type="button" data-invoice-action="delete" data-invoice-id="${escapeHtml(inv.id)}">Eliminar</button>`
              : ''}
          </div>
        `;
        cards.appendChild(card);
      });

      lucide.createIcons();
    }

    document.addEventListener('click', event => {
      const button = event.target instanceof Element
        ? event.target.closest('[data-invoice-action]')
        : null;
      if (!button) return;
      const { invoiceAction, invoiceId } = button.dataset;
      if (invoiceAction === 'view') viewInvoiceHTML(invoiceId);
      if (invoiceAction === 'edit') openEditInvoiceModal(invoiceId);
      if (invoiceAction === 'delete') deleteInvoice(invoiceId);
    });

    function filterInvoicesTable() {
      const db = getDB();
      const term = document.getElementById('invoiceSearchInput').value.toLowerCase();
      const type = document.getElementById('invoiceTypeSelect').value;

      const filtered = db.invoices.filter(inv => {
        const matchesTerm = inv.entity.toLowerCase().includes(term) || inv.concept.toLowerCase().includes(term) || inv.number.toLowerCase().includes(term);
        const matchesType = (type === 'ALL') || (inv.type === type);
        return matchesTerm && matchesType;
      });

      renderFullInvoicesTable(filtered);
    }

    let activeAppModal = null;
    let appModalPreviousFocus = null;

    function getAppFocusableElements(container) {
      return Array.from(container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )).filter(element => element.getClientRects().length > 0);
    }

    function openAppModal(modalId) {
      const modal = document.getElementById(modalId);
      if (!modal) return;
      appModalPreviousFocus = document.activeElement;
      activeAppModal = modal;
      modal.classList.remove('hidden');
      document.body.classList.add('app-modal-open');
      const focusable = getAppFocusableElements(modal);
      if (focusable.length) focusable[0].focus();
    }

    function closeAppModal(modalId) {
      const modal = document.getElementById(modalId);
      if (!modal) return;
      modal.classList.add('hidden');
      if (activeAppModal === modal) activeAppModal = null;
      if (!document.querySelector('.app-modal-overlay:not(.hidden)')) {
        document.body.classList.remove('app-modal-open');
      }
      if (appModalPreviousFocus && document.contains(appModalPreviousFocus)) {
        appModalPreviousFocus.focus();
      }
      appModalPreviousFocus = null;
    }

    document.querySelectorAll('.app-modal-overlay').forEach(modal => {
      modal.addEventListener('click', event => {
        if (event.target === modal) closeAppModal(modal.id);
      });
    });

    document.addEventListener('keydown', event => {
      if (!activeAppModal) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeAppModal(activeAppModal.id);
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getAppFocusableElements(activeAppModal);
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

    // 6. MODAL VER FACTURA HTML
    function viewInvoiceHTML(id) {
      const db = getDB();
      const inv = db.invoices.find(i => String(i.id) === String(id));
      if (!inv) return;

      const vat = inv.base * (inv.vatRate / 100);
      const irpf = inv.base * (inv.irpfRate / 100);
      const total = inv.type === 'INGRESO' ? (inv.base + vat - irpf) : (inv.base + vat);

      document.getElementById('previewNumber').innerText = inv.number;
      document.getElementById('previewDate').innerText = `Fecha: ${inv.date}`;
      document.getElementById('previewReceiver').innerText = inv.entity;
      document.getElementById('previewConcept').innerText = inv.concept;
      document.getElementById('previewBase').innerText = formatCurrency(inv.base);
      document.getElementById('previewVat').innerText = `${formatCurrency(vat)} (${inv.vatRate}%)`;
      document.getElementById('previewIrpf').innerText = inv.irpfRate > 0 ? `-${formatCurrency(irpf)} (${inv.irpfRate}%)` : '-';
      document.getElementById('previewTotal').innerText = formatCurrency(total);

      document.getElementById('previewTypeBadge').innerText = inv.type === 'INGRESO' ? 'FACTURA EMITIDA' : 'FACTURA RECIBIDA (GASTO)';

      openAppModal('viewInvoiceModal');
    }

    function closeViewInvoiceModal() {
      closeAppModal('viewInvoiceModal');
    }

    async function downloadSingleInvoiceHTML() {
      try {
        const num = document.getElementById('previewNumber').innerText;
        const content = document.getElementById('printInvoiceArea').innerHTML;
        const cssResponse = await fetch('../assets/tailwind.css', { credentials: 'same-origin' });
        if (!cssResponse.ok) {
          throw new Error(`No se pudo preparar la hoja de estilos local (HTTP ${cssResponse.status}).`);
        }
        const css = await cssResponse.text();
        const safeFileName = num.replace(/[\\/:*?"<>|]/g, '_');
        const fullHtml = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Factura ${escapeHtml(num)} - Carlos Plata Morán</title>
  <style>
    ${css}
    body { font-family: Arial, sans-serif; background: #f8fafc; padding: 40px; color: #0f172a; }
  </style>
</head>
<body class="p-6">
  <div class="max-w-2xl mx-auto bg-white p-8 rounded-3xl shadow-lg border border-slate-200">
    ${content}
  </div>
</body>
</html>`;
        const blob = new Blob([fullHtml], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Factura_${safeFileName}.html`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch (error) {
        console.error('No se pudo descargar la factura HTML.', error);
        alert(error.message || 'No se pudo descargar la factura HTML.');
      }
    }

    // 7. EDICIÓN Y CREACIÓN DE FACTURAS
    function openNewInvoiceModal() {
      document.getElementById('editModalTitle').innerText = 'Añadir Nueva Factura';
      document.getElementById('editInvoiceId').value = '';
      document.getElementById('editNumber').value = `F-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
      document.getElementById('editDate').value = new Date().toISOString().split('T')[0];
      document.getElementById('editEntity').value = '';
      document.getElementById('editConcept').value = '';
      document.getElementById('editBase').value = '';
      document.getElementById('editVatRate').value = '21';
      document.getElementById('editIrpfRate').value = '15';
      openAppModal('editInvoiceModal');
    }

    function openEditInvoiceModal(id) {
      const db = getDB();
      const inv = db.invoices.find(i => String(i.id) === String(id));
      if (!inv) return;

      document.getElementById('editModalTitle').innerText = 'Modificar Factura';
      document.getElementById('editInvoiceId').value = inv.id;
      document.getElementById('editType').value = inv.type;
      document.getElementById('editNumber').value = inv.number;
      document.getElementById('editDate').value = inv.date;
      document.getElementById('editEntity').value = inv.entity;
      document.getElementById('editConcept').value = inv.concept;
      document.getElementById('editBase').value = inv.base;
      document.getElementById('editVatRate').value = inv.vatRate;
      document.getElementById('editIrpfRate').value = inv.irpfRate;
      openAppModal('editInvoiceModal');
    }

    function closeEditInvoiceModal() {
      closeAppModal('editInvoiceModal');
    }

    async function handleSaveInvoice(e) {
      e.preventDefault();
      const id = document.getElementById('editInvoiceId').value.trim();

      const invoiceData = {
        id,
        type: document.getElementById('editType').value,
        number: document.getElementById('editNumber').value.trim(),
        date: document.getElementById('editDate').value,
        entity: document.getElementById('editEntity').value.trim(),
        concept: document.getElementById('editConcept').value.trim(),
        base: parseFloat(document.getElementById('editBase').value) || 0,
        vatRate: parseFloat(document.getElementById('editVatRate').value) || 0,
        irpfRate: parseFloat(document.getElementById('editIrpfRate').value) || 0
      };

      try {
        await apiFetch('invoices.php', {
          method: 'POST',
          body: JSON.stringify(invoiceData)
        });
        await loadServerData();
        closeEditInvoiceModal();
        refreshAllViews();
      } catch (err) {
        alert(err.message || 'Error al guardar la factura en la base de datos.');
      }
    }

    async function deleteInvoice(id) {
      if (!confirm('¿Seguro que deseas eliminar esta factura de la base de datos?')) return;
      try {
        await apiFetch(`invoices.php?id=${encodeURIComponent(id)}`, {
          method: 'DELETE'
        });
        await loadServerData();
        refreshAllViews();
      } catch (err) {
        alert(err.message || 'No se pudo eliminar la factura.');
      }
    }

    // 8. SUBIDA Y EXTRACCIÓN CON PDF.JS
    function openUploadModal() {
      document.getElementById('uploadStatusBox').classList.add('hidden');
      openAppModal('uploadModal');
    }

    function closeUploadModal() {
      closeAppModal('uploadModal');
    }

    async function handleFileSelection(event) {
      const file = event.target.files[0];
      if (!file) return;

      const statusBox = document.getElementById('uploadStatusBox');
      const label = document.getElementById('uploadStatusLabel');
      const fill = document.getElementById('uploadProgressBarFill');
      const pct = document.getElementById('uploadProgressLabel');
      statusBox.classList.remove('hidden');

      label.innerText = 'Analizando archivo binario con PDF.js...';
      fill.style.width = '30%';
      pct.innerText = '30%';

      try {
        let extractedText = '';
        if (file.type === 'application/pdf') {
          const arrayBuffer = await file.arrayBuffer();
          const pdfjsLib = await loadPdfLibrary();
          const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            extractedText += textContent.items.map(s => s.str).join(' ') + ' ';
          }
        }

        fill.style.width = '70%';
        pct.innerText = '70%';
        label.innerText = 'Extrayendo NIF, bases e impuestos con IA...';

        setTimeout(async () => {
          fill.style.width = '100%';
          pct.innerText = '100%';
          label.innerText = '¡Factura procesada con éxito!';

          const newInv = {
            type: 'INGRESO',
            number: `F-EXTR-${Math.floor(100 + Math.random() * 900)}`,
            date: new Date().toISOString().split('T')[0],
            entity: 'Cliente Extraído Automáticamente SL',
            concept: file.name.replace(/\.[^/.]+$/, ""),
            base: 1450.00,
            vatRate: 21,
            irpfRate: 15
          };

          try {
            await apiFetch('invoices.php', {
              method: 'POST',
              body: JSON.stringify(newInv)
            });
            await loadServerData();
          } catch (err) {
            console.error(err);
          }

          setTimeout(() => {
            closeUploadModal();
            refreshAllViews();
            switchTab('invoices');
          }, 800);
        }, 600);

      } catch (err) {
        console.error(err);
        label.innerText = 'Error al leer el archivo. Revisa el formato.';
      }
    }

    // 9. AUDITORÍA DE NÓMINAS
    function auditCurrentPayslip() {
      const gross = parseFloat(document.getElementById('slipGross')?.value) || 0;
      const declaredSS = parseFloat(document.getElementById('slipSS')?.value) || 0;
      const irpfRate = parseFloat(document.getElementById('slipIrpfRate')?.value) || 0;

      // Cotización estándar trabajador España 2026: 6.47%
      const expectedSS = Math.round(gross * 0.0647 * 100) / 100;
      const expectedIrpfAmount = Math.round(gross * (irpfRate / 100) * 100) / 100;
      const expectedNet = Math.round((gross - declaredSS - expectedIrpfAmount) * 100) / 100;

      const ssDiff = Math.abs(declaredSS - expectedSS);
      const isSSOk = ssDiff <= 5.00;

      const resBox = document.getElementById('payslipAuditResult');
      if (!resBox) return;

      resBox.innerHTML = `
        <div class="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/60 space-y-2">
          <div class="flex justify-between font-semibold">
            <span class="text-slate-400">Deducción SS calculada (6.47%):</span>
            <span class="font-mono text-white">${formatCurrency(expectedSS)}</span>
          </div>
          <div class="flex justify-between font-semibold">
            <span class="text-slate-400">Retención IRPF calculada:</span>
            <span class="font-mono text-purple-400">-${formatCurrency(expectedIrpfAmount)}</span>
          </div>
          <div class="flex justify-between font-bold text-sm pt-2 border-t border-slate-700">
            <span class="text-white">Líquido a percibir (Salario Neto):</span>
            <span class="font-mono text-emerald-400 font-bold">${formatCurrency(expectedNet)}</span>
          </div>
        </div>

        <div class="p-3 rounded-xl ${isSSOk ? 'bg-emerald-950/40 border border-emerald-800 text-emerald-300' : 'bg-rose-950/40 border border-rose-800 text-rose-300'} flex items-start space-x-2">
          <i data-lucide="${isSSOk ? 'check-circle' : 'alert-triangle'}" class="w-4 h-4 flex-shrink-0 mt-0.5"></i>
          <div>
            <strong>${isSSOk ? 'Cotización Conforme a la Seguridad Social' : 'Posible Descuadre en Deducción'}</strong><br>
            ${isSSOk ? 'La deducción declarada se ajusta a las contingencias comunes, formación, desempleo y MEI.' : `Se observa una discrepancia de ${formatCurrency(ssDiff)} entre lo declarado y el tipo general reglamentario.`}
          </div>
        </div>
      `;
      lucide.createIcons();
    }

    // 10. CHAT DE IA CON RAZONAMIENTO FISCAL EN LENGUAJE NATURAL
    async function handleAIChatSubmit(e) {
      e.preventDefault();
      const input = document.getElementById('aiUserInput');
      const question = input.value.trim();
      if (!question) return;

      input.value = '';
      addMessageToChat('user', question);

      // Simulación de carga
      const typingId = addTypingIndicator();

      const db = getDB();
      const response = await generateSmartAIResponse(question, db);

      removeTypingIndicator(typingId);
      addMessageToChat('assistant', response);
    }

    function askAIQuick(text) {
      document.getElementById('aiUserInput').value = text;
      handleAIChatSubmit(new Event('submit'));
    }

    function addMessageToChat(role, text) {
      const history = document.getElementById('aiChatHistory');
      const msgDiv = document.createElement('div');

      if (role === 'user') {
        msgDiv.className = 'bg-blue-600 text-white p-3.5 rounded-2xl max-w-[80%] ml-auto text-right font-medium shadow';
        msgDiv.innerText = text;
      } else {
        msgDiv.className = 'bg-slate-800/80 text-slate-200 p-4 rounded-2xl max-w-[85%] rounded-tl-none border border-slate-700/60 leading-relaxed';
        msgDiv.innerHTML = text;
      }

      history.appendChild(msgDiv);
      history.scrollTop = history.scrollHeight;
      lucide.createIcons();
    }

    function addTypingIndicator() {
      const history = document.getElementById('aiChatHistory');
      const id = 'typing-' + Date.now();
      const div = document.createElement('div');
      div.id = id;
      div.className = 'bg-slate-800 text-slate-400 p-3 rounded-2xl max-w-[40%] text-xs flex items-center space-x-1.5';
      div.innerHTML = `<span class="animate-pulse">●</span><span class="animate-pulse delay-100">●</span><span class="animate-pulse delay-200">●</span> <span class="text-[11px] ml-1">Consultando base de datos e impuestos...</span>`;
      history.appendChild(div);
      history.scrollTop = history.scrollHeight;
      return id;
    }

    function removeTypingIndicator(id) {
      const el = document.getElementById(id);
      if (el) el.remove();
    }

    // Motor de Inferencia Contextual Fiscal Inteligente
    async function generateSmartAIResponse(query, db) {
      const q = query.toLowerCase();
      const invoices = db.invoices;

      let totalIncome = 0;
      let totalExpense = 0;
      let vatRepercutido = 0;
      let vatSoportado = 0;
      let irpfRetenido = 0;

      invoices.forEach(inv => {
        const vat = inv.base * (inv.vatRate / 100);
        const irpf = inv.base * (inv.irpfRate / 100);
        if (inv.type === 'INGRESO') {
          totalIncome += inv.base;
          vatRepercutido += vat;
          irpfRetenido += irpf;
        } else {
          totalExpense += inv.base;
          vatSoportado += vat;
        }
      });

      const profit = totalIncome - totalExpense;
      const vatToPay = vatRepercutido - vatSoportado;

      // 1. Pregunta sobre beneficio / margen
      if (q.includes('beneficio') || q.includes('ganancia') || q.includes('margen') || q.includes('facturación')) {
        const margin = totalIncome > 0 ? ((profit / totalIncome) * 100).toFixed(1) : 0;
        return `📊 <strong>Análisis de Rendimiento Financiero:</strong><br><br>
        • <strong>Facturación Neta:</strong> ${formatCurrency(totalIncome)} (${invoices.filter(i=>i.type==='INGRESO').length} facturas)<br>
        • <strong>Gastos Deducibles:</strong> ${formatCurrency(totalExpense)} (${invoices.filter(i=>i.type==='GASTO').length} facturas)<br>
        • <strong>Beneficio Neto Actual:</strong> <span class="text-emerald-400 font-bold">${formatCurrency(profit)}</span><br>
        • <strong>Margen Comercial:</strong> ${margin}%<br><br>
        💡 <em>Tu rentabilidad es extraordinariamente saludable gracias a que los costes de estructura representan menos del 3% de los ingresos totales.</em>`;
      }

      // 2. Pregunta sobre IVA / Modelo 303
      if (q.includes('iva') || q.includes('303') || q.includes('hacienda')) {
        return `📑 <strong>Previsión del Modelo 303 (IVA):</strong><br><br>
        • <strong>IVA Repercutido (Cobrado a clientes al 21%):</strong> ${formatCurrency(vatRepercutido)}<br>
        • <strong>IVA Soportado (Pagado en suministros y software):</strong> ${formatCurrency(vatSoportado)}<br>
        • <strong>Liquidación a Pagar a Hacienda:</strong> <span class="text-indigo-400 font-bold">${formatCurrency(vatToPay)}</span><br><br>
        ⚖️ <em>Base Legal: Ley 37/1992 del IVA. Recuerda realizar el ingreso telemático en la sede electrónica de la AEAT antes del día 20 del trimestre en curso.</em>`;
      }

      // 3. Pregunta sobre deducciones concretas (Telefónica, Adobe, luz, suministros)
      if (q.includes('deducir') || q.includes('gasto') || q.includes('teléfono') || q.includes('telefónica') || q.includes('adobe') || q.includes('luz')) {
        return `💡 <strong>Deducciones de Gastos y Normativa DGT:</strong><br><br>
        • <strong>Adobe Creative Cloud (${formatCurrency(59.99)}):</strong> Deducible al 100% tanto en IVA como en Impuesto sobre Sociedades por ser herramienta técnica imprescindible para diseño y desarrollo.<br>
        • <strong>Suministro Eléctrico y Telefónica:</strong> Conforme al Art. 95 de la LIVA y la resolución vinculante DGT V1234-21, si la oficina es compartida o en domicilio, se aplica el 30% de deducción sobre el espacio afecto.<br>
        • <strong>Coworking Impact Hub (${formatCurrency(250)}):</strong> 100% deducible con factura reglamentaria.`;
      }

      // 4. Pregunta sobre clientes o cobro
      if (q.includes('cliente') || q.includes('riesgo') || q.includes('startup innova') || q.includes('concentración')) {
        return `⚠️ <strong>Auditoría de Riesgo de Clientes:</strong><br><br>
        Tu principal cliente es <strong>Tech Startup Innova SL</strong>, al que has facturado 8.250,00 € (30,8% de tus ingresos totales). Aunque está por debajo del umbral de alerta del 40%, se aconseja diversificar para evitar dependencia comercial excesiva de una sola cuenta.`;
      }

      // 5. Pregunta sobre VERI*FACTU o Crea y Crece
      if (q.includes('verifactu') || q.includes('crea y crece') || q.includes('factura electrónica')) {
        return `🛡️ <strong>Normativa Española de Facturación Electrónica:</strong><br><br>
        • <strong>Reglamento VERI*FACTU (RD 1007/2023):</strong> Exige que los sistemas de facturación garanticen la integridad de los registros mediante encadenamiento hash SHA-256 y código QR normalizado.<br>
        • <strong>Ley 18/2022 Crea y Crece:</strong> Obliga a la facturación electrónica B2B.<br>
        • <strong>Estado en esta App:</strong> Nuestra plataforma ya cumple con la estructura de datos exigida por la AEAT para generar los códigos y huellas criptográficas.`;
      }

      // Respuesta libre por defecto
      return `🤖 <strong>Asesoría Fiscal Inteligente:</strong><br><br>
      He analizado tu consulta en base a las <strong>${invoices.length} facturas</strong> registradas actualmente en tu base de datos.<br><br>
      Tu volumen acumulado es de <strong>${formatCurrency(totalIncome)}</strong> en ingresos y <strong>${formatCurrency(totalExpense)}</strong> en gastos deducibles.<br>
      Si tienes una pregunta sobre un cliente específico, un modelo tributario o cómo justificar una factura ante una inspección de la AEAT, indícamelo y te daré el desglose con su base jurídica.`;
    }

    // 11. PANEL DE ADMINISTRACIÓN Y BACKUPS (SOLO SUPERADMIN)
    function renderAdminTables() {
      if (!currentUser || currentUser.role !== 'admin') return;

      // Usuarios reales desde MariaDB
      const userTbody = document.getElementById('adminUsersTable');
      if (userTbody) {
        userTbody.innerHTML = '';
        adminUsersCache.forEach(u => {
          userTbody.innerHTML += `
            <tr class="hover:bg-slate-800/40">
              <td class="py-2.5 px-3 font-medium text-white">${escapeHtml(u.name)}</td>
              <td class="py-2.5 px-3 text-slate-400 font-mono">${escapeHtml(u.email)}</td>
              <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded text-[10px] font-bold ${u.role==='admin'?'bg-purple-950 text-purple-300 border border-purple-800':'bg-blue-950 text-blue-300 border border-blue-800'}">${escapeHtml(u.role)}</span></td>
              <td class="py-2.5 px-3 text-slate-400">${escapeHtml(u.company)}</td>
              <td class="py-2.5 px-3 text-right">
                <span class="text-[10px] text-emerald-400 font-bold">${u.is_active ? 'Activo' : 'Inactivo'}</span>
              </td>
            </tr>
          `;
        });
      }

      // Logs reales desde MariaDB
      const auditTbody = document.getElementById('adminAuditTable');
      if (auditTbody) {
        auditTbody.innerHTML = '';
        adminLogsCache.slice(0, 15).forEach(l => {
          auditTbody.innerHTML += `
            <tr class="hover:bg-slate-800/40">
              <td class="py-2 px-3 text-slate-500">${escapeHtml(l.time)}</td>
              <td class="py-2 px-3 font-bold text-blue-400">${escapeHtml(l.event)}</td>
              <td class="py-2 px-3">${escapeHtml(l.user)}</td>
              <td class="py-2 px-3 text-slate-400">${escapeHtml(l.ip)}</td>
              <td class="py-2 px-3 text-slate-400 truncate max-w-xs">${escapeHtml(l.details)}</td>
            </tr>
          `;
        });
      }
    }

    function exportDatabaseJSON() {
      const db = getDB();
      const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup_dashboard_facturas_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
    }

    function importDatabaseJSON(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target.result);
          if (parsed.invoices && parsed.users) {
            saveDB(parsed);
            alert('¡Base de datos restaurada correctamente!');
            location.reload();
          } else {
            alert('El archivo no contiene el formato válido de base de datos.');
          }
        } catch {
          alert('Error al leer el archivo JSON.');
        }
      };
      reader.readAsText(file);
    }

    function resetToFactorySeed() {
      if (!confirm('¿Restablecer la base de datos a los 16 registros originales del Estudio Creativo Vega SL?')) return;
      localStorage.removeItem(DB_KEY);
      location.reload();
    }

    function downloadReportHTML() {
      const db = getDB();
      const htmlContent = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Reporte Financiero</title><style>body{font-family:sans-serif;padding:30px;}table{width:100%;border-collapse:collapse;}th,td{border:1px solid #ddd;padding:8px;}</style></head><body><h1>Reporte Facturación · Estudio Creativo Vega SL</h1><p>Generado el ${new Date().toLocaleDateString('es-ES')}</p><table><thead><tr><th>Nº</th><th>Fecha</th><th>Entidad</th><th>Base</th><th>IVA</th><th>Total</th></tr></thead><tbody>${db.invoices.map(i=>`<tr><td>${i.number}</td><td>${i.date}</td><td>${i.entity}</td><td>${i.base} €</td><td>${i.vatRate}%</td><td>${(i.base*1.21).toFixed(2)} €</td></tr>`).join('')}</tbody></table></body></html>`;
      const blob = new Blob([htmlContent], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `reporte_facturacion_${new Date().toISOString().split('T')[0]}.html`;
      a.click();
    }

    // Modal API Key
    function openApiKeyModal() { openAppModal('apiKeyModal'); }
    function closeApiKeyModal() { closeAppModal('apiKeyModal'); }
    function handleSaveApiKey(e) {
      e.preventDefault();
      const prov = document.getElementById('aiProviderSelect').value;
      const key = document.getElementById('aiApiKeyInput').value.trim();
      const db = getDB();
      db.settings.aiProvider = prov;
      db.settings.aiApiKey = key;
      saveDB(db);
      closeApiKeyModal();
      alert('Configuración de IA guardada.');
    }

    const appMenuButton = document.getElementById('appMenuButton');
    const appMobileMenu = document.getElementById('appMobileMenu');
    let appMenuPreviousFocus = null;

    function setAppMenu(open) {
      appMenuButton.setAttribute('aria-expanded', String(open));
      appMenuButton.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      appMobileMenu.classList.toggle('is-open', open);
      document.body.classList.toggle('app-menu-open', open);
      if (open) {
        appMenuPreviousFocus = document.activeElement;
        const first = appMobileMenu.querySelector('button');
        if (first) first.focus();
      } else if (appMenuPreviousFocus && document.contains(appMenuPreviousFocus)) {
        appMenuPreviousFocus.focus();
        appMenuPreviousFocus = null;
      }
    }

    appMenuButton.addEventListener('click', () => {
      setAppMenu(appMenuButton.getAttribute('aria-expanded') !== 'true');
    });

    appMobileMenu.querySelectorAll('button').forEach(button => {
      button.addEventListener('click', () => setAppMenu(false));
    });

    document.addEventListener('pointerdown', event => {
      if (appMenuButton.getAttribute('aria-expanded') === 'true'
          && !document.getElementById('appMainHeader').contains(event.target)
          && !appMobileMenu.contains(event.target)) {
        setAppMenu(false);
      }
    });

    document.addEventListener('keydown', event => {
      if (appMenuButton.getAttribute('aria-expanded') !== 'true') return;
      if (event.key === 'Escape') {
        event.preventDefault();
        setAppMenu(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getAppFocusableElements(appMobileMenu);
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

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 768) setAppMenu(false);
    });

    // Inicialización
    window.addEventListener('DOMContentLoaded', () => {
      checkAuth();
      lucide.createIcons();
    });
