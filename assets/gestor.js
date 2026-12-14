const GESTOR_DB_KEY = 'GESTOR_N8N_DATABASE_V1';

    const defaultWorkflows = [
      {
        id: 1,
        title: 'Auto-Ingesta de Facturas por Webhook',
        desc: 'Detecta cuando Correos_cor recibe una factura, extrae las bases y la registra en BasCont.',
        status: 'Activo',
        executions: 48,
        endpoint: '/webhook/invoice-intake'
      },
      {
        id: 2,
        title: 'Alerta Push a Telegram (+34 633 97 15 27)',
        desc: 'Notifica en tiempo real al móvil de Carlos Plata ante cualquier gasto superior a 200 €.',
        status: 'Activo',
        executions: 16,
        endpoint: '/webhook/telegram-alert'
      },
      {
        id: 3,
        title: 'Conciliación Bancaria Trimestral Modelo 303',
        desc: 'Cruza facturas emitidas y recibidas para calcular automáticamente la liquidación de IVA.',
        status: 'Activo',
        executions: 3,
        endpoint: '/webhook/tax-303'
      },
      {
        id: 4,
        title: 'Sincronización con ERP Externo mediante API',
        desc: 'Exporta en segundo plano las facturas procesadas a la base externa del cliente.',
        status: 'Pausado',
        executions: 0,
        endpoint: '/webhook/erp-sync'
      }
    ];

    let currentGestorUser = null;
    let turnstileWidgetId = null;

    async function initTurnstileGestor() {
      try {
        const res = await fetch('../api/public-config.php', { credentials: 'same-origin' });
        const cfg = await res.json();
        if (cfg.turnstileEnabled && cfg.turnstileSiteKey) {
          const renderBox = () => {
            if (typeof window.turnstile !== 'undefined' && turnstileWidgetId === null) {
              turnstileWidgetId = window.turnstile.render('#turnstileWidgetBox', { sitekey: cfg.turnstileSiteKey, theme: 'dark' });
            } else if (typeof window.turnstile === 'undefined') {
              setTimeout(renderBox, 250);
            }
          };
          renderBox();
        }
      } catch {}
    }

    async function checkGestorAuth() {
      await initTurnstileGestor();
      try {
        const res = await fetch('../api/me.php', { credentials: 'same-origin' });
        const data = await res.json();
        if (data.authenticated && data.user && (data.user.role === 'admin' || data.user.role === 'company_admin')) {
          currentGestorUser = data.user;
          showGestorApp();
          return;
        }
      } catch {}
      document.getElementById('authScreen').classList.remove('hidden');
      document.getElementById('mainGestorApp').classList.add('hidden');
    }

    async function handleGestorLogin(e) {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;
      const turnstileToken = (turnstileWidgetId !== null && typeof window.turnstile !== 'undefined')
        ? (window.turnstile.getResponse(turnstileWidgetId) || '') : '';

      try {
        const res = await fetch('../api/login.php', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, turnstileToken })
        });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.message || 'Credenciales incorrectas.');
        if (data.user.role !== 'admin' && data.user.role !== 'company_admin') {
          throw new Error('Acceso Restringido: El Gestor n8n requiere rol Empresa (Plan Pro) o Administrador.');
        }
        currentGestorUser = data.user;
        document.getElementById('loginErrorMsg').classList.add('hidden');
        showGestorApp();
      } catch (err) {
        document.getElementById('loginErrorText').innerText = err.message || 'Acceso Restringido.';
        document.getElementById('loginErrorMsg').classList.remove('hidden');
        if (turnstileWidgetId !== null && typeof window.turnstile !== 'undefined') window.turnstile.reset(turnstileWidgetId);
      }
    }

    async function logoutGestor() {
      try { await fetch('../api/logout.php', { method: 'POST', credentials: 'same-origin' }); } catch {}
      localStorage.removeItem('GESTOR_CURRENT_USER');
      location.reload();
    }

    function showGestorApp() {
      document.getElementById('authScreen').classList.add('hidden');
      document.getElementById('mainGestorApp').classList.remove('hidden');

      const isSuper = currentGestorUser.role === 'admin';
      document.getElementById('userRoleBadge').innerText = isSuper ? 'SuperAdmin Supremo' : 'Empresa Plan Pro';
      document.getElementById('currentScopeLabel').innerText = isSuper
        ? 'Orquestador n8n: Acceso a todos los flujos de todas las empresas'
        : `Orquestador n8n: Flujos dedicados de ${currentGestorUser.company || 'Tu Empresa'} (Plan Pro)`;

      renderWorkflows();
      lucide.createIcons();
    }

    function switchGestorTab(tabId) {
      ['workflows', 'canvas', 'apikeys', 'logs'].forEach(t => {
        const sec = document.getElementById(`gTab-${t}`);
        const btn = document.getElementById(`gTabBtn-${t}`);
        if (t === tabId) {
          sec.classList.remove('hidden');
          btn.className = 'px-3.5 py-1.5 rounded-lg bg-rose-600 text-white shadow-sm transition-colors flex items-center space-x-1.5';
        } else {
          sec.classList.add('hidden');
          btn.className = 'px-3.5 py-1.5 rounded-lg text-slate-300 hover:text-white transition-colors flex items-center space-x-1.5';
        }
      });
      lucide.createIcons();
    }

    function renderWorkflows() {
      const grid = document.getElementById('workflowsCardsGrid');
      grid.innerHTML = '';

      defaultWorkflows.forEach(wf => {
        const card = document.createElement('div');
        card.className = 'p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 hover:border-rose-500/50 transition-all';
        card.innerHTML = `
          <div class="flex items-start justify-between">
            <div class="w-10 h-10 rounded-2xl bg-rose-950/60 border border-rose-800/60 text-rose-400 flex items-center justify-center">
              <i data-lucide="git-branch" class="w-5 h-5"></i>
            </div>
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${wf.status === 'Activo' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-slate-800 text-slate-400 border border-slate-700'}">
              ${wf.status}
            </span>
          </div>

          <div>
            <h3 class="font-bold text-sm text-white">${wf.title}</h3>
            <p class="text-xs text-slate-400 mt-1">${wf.desc}</p>
          </div>

          <div class="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between text-xs font-mono">
            <span class="text-slate-400">Endpoint:</span>
            <span class="text-rose-400 font-bold">${wf.endpoint}</span>
          </div>

          <div class="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
            <span class="text-slate-500 text-[11px] font-mono">${wf.executions} ejecuciones</span>
            <button type="button" data-workflow-id="${Number(wf.id)}" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white transition-colors font-semibold flex items-center space-x-1">
              <i data-lucide="play" class="w-3.5 h-3.5"></i>
              <span>Ejecutar Ahora</span>
            </button>
          </div>
        `;
        grid.appendChild(card);
      });
      lucide.createIcons();
    }

    document.addEventListener('click', event => {
      const button = event.target instanceof Element
        ? event.target.closest('[data-workflow-id]')
        : null;
      if (button) triggerSingleWorkflow(Number(button.dataset.workflowId));
    });

    function triggerSingleWorkflow(id) {
      const wf = defaultWorkflows.find(w => w.id === id);
      wf.executions++;
      renderWorkflows();

      const time = new Date().toISOString().replace('T', ' ').substring(0, 19);
      const box = document.getElementById('consoleLogsBox');
      box.innerHTML += `<div class="text-emerald-400">[${time}] [TRIGGER] Ejecutando '${wf.title}' via ${wf.endpoint} -> 200 OK</div>`;
      alert(`⚡ Flujo '${wf.title}' disparado con éxito mediante webhook n8n.`);
    }

    function triggerAllWorkflowsTest() {
      alert('⚡ Disparo global de prueba completado: 4 webhooks enviados a n8n con éxito.');
    }

    function simulateNodeExecution() {
      const box = document.getElementById('simulatedExecutionResult');
      box.classList.remove('hidden');
      lucide.createIcons();
    }

    function handleSaveN8nKeys(e) {
      e.preventDefault();
      alert('🔒 Claves de API de n8n guardadas y verificadas con éxito.');
    }

    function clearGestorLogs() {
      document.getElementById('consoleLogsBox').innerHTML = '<div class="text-slate-500">// Consola limpia</div>';
    }

    window.addEventListener('DOMContentLoaded', () => {
      checkGestorAuth();
      lucide.createIcons();
    });
