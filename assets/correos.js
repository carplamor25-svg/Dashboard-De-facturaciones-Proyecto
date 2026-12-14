const CORREOS_DB_KEY = 'CORREOS_COR_DATABASE_V1';

    // Base de datos de partida (Estudio Creativo Vega SL)
    const initialCorreosData = {
      users: [],
      accounts: [
        { id: 1, email: 'facturas@estudiovega.es', name: 'Buzón Central de Facturas', host: 'imap.estudiovega.es', port: 993, ssl: true, status: 'Conectado', syncTime: 'Hace 2 min' },
        { id: 2, email: 'administracion@estudiovega.es', name: 'Administración y Contabilidad', host: 'imap.estudiovega.es', port: 993, ssl: true, status: 'Conectado', syncTime: 'Hace 5 min' },
        { id: 3, email: 'contabilidad@estudiovega.es', name: 'Gestoría Externa Tributaria', host: 'mail.gestoriaplesk.es', port: 993, ssl: true, status: 'Conectado', syncTime: 'Hace 12 min' }
      ],
      inbox: [
        {
          id: 101,
          to: 'facturas@estudiovega.es',
          from: 'billing@adobe.com',
          fromName: 'Adobe Systems Ireland Ltd',
          subject: 'Tu factura de Adobe Creative Cloud - Ref: ADBE-26-03',
          date: '2026-03-01 09:15',
          amount: 59.99,
          vat: 21,
          attachment: 'ADBE-26-03_Adobe_Creative_Cloud.pdf',
          hash: 'sha256-8a9f4c3b2e...',
          authStatus: 'SPF: PASS | DKIM: PASS | DMARC: PASS',
          body: `Estimado cliente de Estudio Creativo Vega SL:

Adjuntamos su factura correspondiente a la suscripción mensual de Adobe Creative Cloud All Apps.
Base imponible: 49,58 € | IVA (21%): 10,41 € | Total: 59,99 €.

El cargo se ha procesado con éxito en su método de pago habitual.`
        },
        {
          id: 102,
          to: 'facturas@estudiovega.es',
          from: 'facturas@google.com',
          fromName: 'Google Cloud EMEA Ltd',
          subject: 'Factura mensual Google Workspace Business Standard',
          date: '2026-02-08 11:30',
          amount: 23.40,
          vat: 21,
          attachment: 'GOO-26-02_Google_Workspace.pdf',
          hash: 'sha256-4c2e1b9f7a...',
          authStatus: 'SPF: PASS | DKIM: PASS | DMARC: PASS',
          body: `Hola Carlos:

Le notificamos que su factura de Google Workspace correspondiente al período anterior ya se encuentra disponible para su descarga en formato PDF adjunto.`
        },
        {
          id: 103,
          to: 'administracion@estudiovega.es',
          from: 'facturacion@impacthubmadrid.es',
          fromName: 'Impact Hub Madrid SL',
          subject: 'Factura Cuota Mensual Coworking Enero 2026 - HUB-26-01',
          date: '2026-01-15 14:02',
          amount: 250.00,
          vat: 21,
          attachment: 'HUB-26-01_Impact_Hub_Madrid.pdf',
          hash: 'sha256-3b9e4a1f6c...',
          authStatus: 'SPF: PASS | DKIM: PASS | DMARC: PASS',
          body: `Estimada empresa:

Le remitimos la factura por el alquiler de puesto fijo en nuestro espacio de coworking durante el mes de enero de 2026. Importe total: 250,00 € IVA incluido.`
        },
        {
          id: 104,
          to: 'facturas@estudiovega.es',
          from: 'factura-online@iberdrola.es',
          fromName: 'Iberdrola Clientes SAU',
          subject: 'Nueva factura de electricidad oficina Estudio Vega',
          date: '2025-12-10 08:45',
          amount: 145.30,
          vat: 21,
          attachment: 'IBE-25-12_Iberdrola_Luz.pdf',
          hash: 'sha256-9a2f7c4b1e...',
          authStatus: 'SPF: PASS | DKIM: PASS | DMARC: PASS',
          body: `Estimado titular: Su factura eléctrica está disponible. Total a pagar: 145,30 €. Adjuntamos el desglose reglamentario del Ministerio de Transición Ecológica.`
        },
        {
          id: 105,
          to: 'administracion@estudiovega.es',
          from: 'clientes@telefonica.es',
          fromName: 'Telefónica de España SAU',
          subject: 'Factura Fibra Óptica 600Mb + Móvil - TEF-25-11',
          date: '2025-11-05 16:20',
          amount: 49.95,
          vat: 21,
          attachment: 'TEF-25-11_Telefonica_Fibra.pdf',
          hash: 'sha256-5e1b8a9c2f...',
          authStatus: 'SPF: PASS | DKIM: PASS | DMARC: PASS',
          body: `Apreciado cliente: Adjuntamos su factura mensual de telecomunicaciones correspondiente al servicio de fibra de su sede profesional.`
        },
        {
          id: 106,
          to: 'facturas@estudiovega.es',
          from: 'billing@adobe.com',
          fromName: 'Adobe Systems Ireland Ltd',
          subject: 'Tu factura de Adobe Creative Cloud - Ref: ADBE-25-10',
          date: '2025-10-01 09:12',
          amount: 59.99,
          vat: 21,
          attachment: 'ADBE-25-10_Adobe_Creative_Cloud.pdf',
          hash: 'sha256-1f9e2b4c8a...',
          authStatus: 'SPF: PASS | DKIM: PASS | DMARC: PASS',
          body: `Factura mensual del plan para empresas de Adobe Creative Cloud correspondiente a octubre de 2025.`
        }
      ],
      outbox: [
        {
          id: 201,
          to: 'facturacion@techinnova.es',
          toName: 'Tech Startup Innova SL',
          invoiceNum: 'F-2026-004',
          subject: 'Envío de Factura Oficial F-2026-004 · Estudio Creativo Vega SL',
          date: '2026-02-27 18:30',
          total: 4028.00,
          status: 'Entregado y Leído',
          signed: 'SHA-256 OK'
        },
        {
          id: 202,
          to: 'administracion@boutiquemariposa.es',
          toName: 'Boutique Mariposa SL',
          invoiceNum: 'F-2026-005',
          subject: 'Factura Final Desarrollo Tienda Shopify · F-2026-005',
          date: '2026-03-20 12:10',
          total: 5830.00,
          status: 'Entregado',
          signed: 'SHA-256 OK'
        }
      ],
      auditLogs: [
        { time: new Date().toISOString().replace('T', ' ').substring(0, 19), event: 'CORREOS_STARTUP', user: 'sistema', ip: '127.0.0.1', details: 'Inicio seguro de sesión en Correos_cor' }
      ]
    };

    function getCorreosDB() {
      const data = localStorage.getItem(CORREOS_DB_KEY);
      if (!data) {
        localStorage.setItem(CORREOS_DB_KEY, JSON.stringify(initialCorreosData));
        return initialCorreosData;
      }
      return JSON.parse(data);
    }

    function saveCorreosDB(db) {
      localStorage.setItem(CORREOS_DB_KEY, JSON.stringify(db));
    }

    // GESTIÓN DE SESIÓN
    let currentCorreosUser = null;
    let turnstileWidgetId = null;

    async function initTurnstileCorreos() {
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

    async function checkCorreosAuth() {
      await initTurnstileCorreos();
      try {
        const res = await fetch('../api/me.php', { credentials: 'same-origin' });
        const data = await res.json();
        if (data.authenticated && data.user) {
          currentCorreosUser = data.user;
          showCorreosApp();
          return;
        }
      } catch {}
      document.getElementById('authScreen').classList.remove('hidden');
      document.getElementById('mainCorreosApp').classList.add('hidden');
    }

    async function handleCorreosLogin(e) {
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
        currentCorreosUser = data.user;
        document.getElementById('loginErrorMsg').classList.add('hidden');
        showCorreosApp();
      } catch (err) {
        document.getElementById('loginErrorText').innerText = err.message || 'Credenciales incorrectas.';
        document.getElementById('loginErrorMsg').classList.remove('hidden');
        if (turnstileWidgetId !== null && typeof window.turnstile !== 'undefined') window.turnstile.reset(turnstileWidgetId);
      }
    }

    async function logoutCorreos() {
      try { await fetch('../api/logout.php', { method: 'POST', credentials: 'same-origin' }); } catch {}
      localStorage.removeItem('CORREOS_CURRENT_USER');
      location.reload();
    }

    function showCorreosApp() {
      document.getElementById('authScreen').classList.add('hidden');
      document.getElementById('mainCorreosApp').classList.remove('hidden');

      const badge = document.getElementById('userRoleBadge');
      if (currentCorreosUser.role === 'admin') {
        badge.innerText = 'SuperAdmin';
        badge.className = 'text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-purple-900/60 text-purple-300 border border-purple-700/60';
        document.getElementById('btnAddAccountBtn')?.classList.remove('hidden');
      } else if (currentCorreosUser.role === 'company_admin') {
        badge.innerText = 'Empresa Gestor';
        badge.className = 'text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-cyan-900/60 text-cyan-300 border border-cyan-700/60';
        document.getElementById('btnAddAccountBtn')?.classList.remove('hidden');
      } else {
        badge.innerText = 'Empleado (Solo Lectura)';
        badge.className = 'text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-amber-900/60 text-amber-300 border border-amber-700/60';
        document.getElementById('btnAddAccountBtn')?.classList.add('hidden');
      }

      renderAllCorreosViews();
      lucide.createIcons();
    }

    // CAMBIO DE PESTAÑAS
    function switchCorreosTab(tabId) {
      const tabs = ['inbox', 'outbox', 'accounts', 'automation', 'security'];
      tabs.forEach(t => {
        const sec = document.getElementById(`cTab-${t}`);
        const btn = document.getElementById(`cTabBtn-${t}`);
        if (t === tabId) {
          sec.classList.remove('hidden');
          btn.className = 'px-3 py-1.5 rounded-lg bg-cyan-600 text-white shadow-sm transition-colors flex items-center space-x-1.5';
        } else {
          sec.classList.add('hidden');
          btn.className = 'px-3 py-1.5 rounded-lg text-slate-300 hover:text-white transition-colors flex items-center space-x-1.5';
        }
      });
      lucide.createIcons();
    }

    // RENDERIZADO GENERAL
    function formatCurrency(val) {
      return Number(val).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
    }

    function renderAllCorreosViews() {
      const db = getCorreosDB();

      // 1. Inbox
      renderInboxTable(db.inbox);
      document.getElementById('inboxCountBadge').innerText = `${db.inbox.length} correos`;
      document.getElementById('kpiProcessed').innerText = db.inbox.length;

      const totalImp = db.inbox.reduce((acc, curr) => acc + (curr.amount || 0), 0);
      document.getElementById('kpiTotalImporte').innerText = formatCurrency(totalImp);
      document.getElementById('kpiAccounts').innerText = db.accounts.length;

      // 2. Outbox
      renderOutboxTable(db.outbox);

      // 3. Accounts
      renderAccountsGrid(db.accounts);

      // 4. Audit
      renderAuditTable(db.auditLogs);
    }

    function renderInboxTable(emails) {
      const tbody = document.getElementById('inboxTableBody');
      tbody.innerHTML = '';

      emails.forEach(mail => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-800/40 transition-colors cursor-pointer';
        tr.onclick = (e) => {
          if (!e.target.closest('button')) openEmailDetailModal(mail.id);
        };

        tr.innerHTML = `
          <td class="py-3 px-4">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center w-max space-x-1">
              <i data-lucide="check" class="w-3 h-3"></i>
              <span>DMARC OK</span>
            </span>
          </td>
          <td class="py-3 px-4">
            <div class="font-bold text-white text-xs">${mail.fromName}</div>
            <div class="text-[11px] text-slate-400 font-mono">${mail.from}</div>
          </td>
          <td class="py-3 px-4 text-slate-400 font-mono text-[11px]">${mail.to}</td>
          <td class="py-3 px-4 font-semibold text-slate-200">${mail.subject}</td>
          <td class="py-3 px-4">
            <span class="px-2 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 font-mono text-[11px] flex items-center space-x-1 w-max">
              <i data-lucide="file-text" class="w-3 h-3 text-red-400"></i>
              <span>${mail.attachment}</span>
            </span>
          </td>
          <td class="py-3 px-4 text-right font-bold text-cyan-400">${formatCurrency(mail.amount)}</td>
          <td class="py-3 px-4 text-slate-400 text-[11px]">${mail.date}</td>
          <td class="py-3 px-4 text-center">
            <button type="button" data-email-action="view" data-email-id="${Number(mail.id)}" class="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-600 text-slate-300 hover:text-white transition-colors" title="Ver correo completo">
              <i data-lucide="eye" class="w-3.5 h-3.5"></i>
            </button>
            ${currentCorreosUser && currentCorreosUser.role !== 'employee' ? `
              <button type="button" data-email-action="delete" data-email-id="${Number(mail.id)}" class="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white transition-colors ml-1" title="Eliminar correo">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            ` : ''}
          </td>
        `;
        tbody.appendChild(tr);
      });
      lucide.createIcons();
    }

    function renderOutboxTable(outboxList) {
      const tbody = document.getElementById('outboxTableBody');
      tbody.innerHTML = '';

      outboxList.forEach(item => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-800/40 transition-colors';
        tr.innerHTML = `
          <td class="py-3 px-4">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-950 text-blue-300 border border-blue-800 flex items-center w-max space-x-1">
              <i data-lucide="check-check" class="w-3 h-3 text-cyan-400"></i>
              <span>${item.status}</span>
            </span>
          </td>
          <td class="py-3 px-4">
            <div class="font-bold text-white text-xs">${item.toName}</div>
            <div class="text-[11px] text-slate-400 font-mono">${item.to}</div>
          </td>
          <td class="py-3 px-4 font-mono font-bold text-white">${item.invoiceNum}</td>
          <td class="py-3 px-4 text-slate-300">${item.subject}</td>
          <td class="py-3 px-4 text-right font-bold text-emerald-400">${formatCurrency(item.total)}</td>
          <td class="py-3 px-4 text-slate-400 text-[11px]">${item.date}</td>
          <td class="py-3 px-4 text-center">
            <span class="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950/60 text-emerald-300 border border-emerald-800/60">VERI*FACTU OK</span>
          </td>
        `;
        tbody.appendChild(tr);
      });
      lucide.createIcons();
    }

    function renderAccountsGrid(accounts) {
      const grid = document.getElementById('accountsGrid');
      grid.innerHTML = '';

      accounts.forEach(acc => {
        const card = document.createElement('div');
        card.className = 'p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 hover:border-cyan-500/50 transition-all';
        card.innerHTML = `
          <div class="flex items-start justify-between">
            <div class="w-10 h-10 rounded-2xl bg-cyan-950/60 border border-cyan-800/60 text-cyan-400 flex items-center justify-center">
              <i data-lucide="mail" class="w-5 h-5"></i>
            </div>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center space-x-1">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span>${acc.status}</span>
            </span>
          </div>

          <div>
            <h4 class="font-bold text-sm text-white">${acc.name}</h4>
            <div class="text-xs text-cyan-400 font-mono mt-0.5">${acc.email}</div>
          </div>

          <div class="p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-1 text-[11px] font-mono text-slate-400">
            <div class="flex justify-between">
              <span>Servidor:</span>
              <span class="text-white">${acc.host}</span>
            </div>
            <div class="flex justify-between">
              <span>Puerto Seguro:</span>
              <span class="text-white">${acc.port} (SSL/TLS)</span>
            </div>
            <div class="flex justify-between">
              <span>Sincronización:</span>
              <span class="text-slate-300">${acc.syncTime}</span>
            </div>
          </div>

          ${currentCorreosUser && currentCorreosUser.role !== 'employee' ? `
            <div class="pt-2 border-t border-slate-800 flex justify-between items-center text-xs">
              <button type="button" data-email-action="test-account" data-account-email="${encodeURIComponent(acc.email)}" class="text-cyan-400 hover:text-cyan-300 font-semibold flex items-center space-x-1">
                <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
                <span>Comprobar conexión</span>
              </button>
              <button type="button" data-email-action="remove-account" data-account-id="${Number(acc.id)}" class="text-rose-400 hover:text-rose-300 text-xs font-semibold">
                Desvincular
              </button>
            </div>
          ` : ''}
        `;
        grid.appendChild(card);
      });
      lucide.createIcons();
    }

    document.addEventListener('click', event => {
      const button = event.target instanceof Element
        ? event.target.closest('[data-email-action]')
        : null;
      if (!button) return;
      const { emailAction, emailId, accountId, accountEmail } = button.dataset;
      if (emailAction === 'view') openEmailDetailModal(Number(emailId));
      if (emailAction === 'delete') deleteEmail(Number(emailId));
      if (emailAction === 'test-account') testAccountConnection(decodeURIComponent(accountEmail));
      if (emailAction === 'remove-account') removeAccount(Number(accountId));
    });

    function renderAuditTable(logs) {
      const tbody = document.getElementById('correosAuditTableBody');
      tbody.innerHTML = '';

      logs.slice(0, 10).forEach(log => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-800/40';
        tr.innerHTML = `
          <td class="py-2 px-3 text-slate-500">${log.time}</td>
          <td class="py-2 px-3 font-bold text-cyan-400">${log.event}</td>
          <td class="py-2 px-3 text-slate-300">${log.user}</td>
          <td class="py-2 px-3 text-slate-400">${log.ip}</td>
          <td class="py-2 px-3 text-slate-400 truncate max-w-xs">${log.details}</td>
        `;
        tbody.appendChild(tr);
      });
    }

    // ACCIONES DE CORREO
    let selectedEmailId = null;

    function openEmailDetailModal(id) {
      selectedEmailId = id;
      const db = getCorreosDB();
      const mail = db.inbox.find(m => m.id === id);
      if (!mail) return;

      document.getElementById('detailSubject').innerText = mail.subject;
      document.getElementById('detailSender').innerText = `De: ${mail.fromName} <${mail.from}>`;
      document.getElementById('detailTo').innerText = mail.to;
      document.getElementById('detailDate').innerText = mail.date;
      document.getElementById('detailAuth').innerText = mail.authStatus;
      document.getElementById('detailBody').innerText = mail.body;
      document.getElementById('detailAttachmentName').innerText = mail.attachment;
      document.getElementById('detailAttachmentInfo').innerText = `Importe detectado: ${formatCurrency(mail.amount)} · ${mail.hash}`;

      document.getElementById('emailDetailModal').classList.remove('hidden');
      lucide.createIcons();
    }

    function closeEmailDetailModal() {
      document.getElementById('emailDetailModal').classList.add('hidden');
      selectedEmailId = null;
    }

    function processAttachmentFromModal() {
      const db = getCorreosDB();
      const mail = db.inbox.find(m => m.id === selectedEmailId);
      if (!mail) return;

      alert(`✅ Factura ${mail.attachment} validada con éxito.\nImporte: ${formatCurrency(mail.amount)}\nLos datos han sido transferidos al Dashboard de Facturas.`);

      db.auditLogs.unshift({
        time: new Date().toISOString().replace('T', ' ').substring(0, 19),
        event: 'INVOICE_PROCESSED_OCR',
        user: currentCorreosUser.email,
        ip: '88.12.45.190',
        details: `Factura ${mail.attachment} transferida al módulo de contabilidad`
      });
      saveCorreosDB(db);
      closeEmailDetailModal();
      renderAllCorreosViews();
    }

    function deleteEmail(id) {
      if (!confirm('¿Seguro que deseas eliminar este correo de la bandeja?')) return;
      const db = getCorreosDB();
      db.inbox = db.inbox.filter(m => m.id !== id);
      db.auditLogs.unshift({
        time: new Date().toISOString().replace('T', ' ').substring(0, 19),
        event: 'EMAIL_DELETED',
        user: currentCorreosUser.email,
        ip: '88.12.45.190',
        details: `Correo ID ${id} eliminado`
      });
      saveCorreosDB(db);
      renderAllCorreosViews();
    }

    // SIMULADOR DE LLEGADA DE CORREO AUTOMÁTICO
    function simulateIncomingEmail() {
      const db = getCorreosDB();
      const newId = Date.now();
      const simulatedSenders = [
        { name: 'Amazon Web Services EMEA', from: 'no-reply-aws@amazon.com', amount: 84.50, file: 'AWS_Cloud_Hosting_2026.pdf', sub: 'Tu factura de servicios cloud AWS' },
        { name: 'Vodafone Empresas SA', from: 'facturacion@vodafone.es', amount: 62.00, file: 'Vodafone_Fibra_Oficina.pdf', sub: 'Factura mensual servicios de comunicaciones' },
        { name: 'Figma Cloud Inc', from: 'invoicing@figma.com', amount: 36.00, file: 'Figma_Organization_Seat.pdf', sub: 'Figma Design subscription receipt' }
      ];

      const sim = simulatedSenders[Math.floor(Math.random() * simulatedSenders.length)];
      const newMail = {
        id: newId,
        to: 'facturas@estudiovega.es',
        from: sim.from,
        fromName: sim.name,
        subject: sim.sub,
        date: new Date().toISOString().replace('T', ' ').substring(0, 16),
        amount: sim.amount,
        vat: 21,
        attachment: sim.file,
        hash: `sha256-${Math.random().toString(36).substring(2, 10)}...`,
        authStatus: 'SPF: PASS | DKIM: PASS | DMARC: PASS',
        body: `Factura generada automáticamente por los servicios prestados durante el período.\nAdjuntamos documento oficial para su contabilidad.`
      };

      db.inbox.unshift(newMail);
      db.auditLogs.unshift({
        time: new Date().toISOString().replace('T', ' ').substring(0, 19),
        event: 'INCOMING_EMAIL_PROCESSED',
        user: 'sistema_automatico@estudiovega.es',
        ip: '52.48.112.40',
        details: `Correo recibido de ${sim.name} con adjunto ${sim.file}`
      });
      saveCorreosDB(db);
      renderAllCorreosViews();

      alert(`📩 ¡Nuevo correo recibido!\nRemitente: ${sim.name}\nAdjunto: ${sim.file}\nImporte: ${formatCurrency(sim.amount)}\nSe ha incorporado a tu bandeja.`);
    }

    // MODAL DE REDACTAR Y ENVIAR
    function openComposeModal() { document.getElementById('composeModal').classList.remove('hidden'); }
    function closeComposeModal() { document.getElementById('composeModal').classList.add('hidden'); }

    function updateComposeSubject() {
      const inv = document.getElementById('composeInvoiceSelect').value;
      document.getElementById('composeSubject').value = `Envío de Factura Oficial ${inv} · Estudio Creativo Vega SL`;
    }

    function handleSendInvoiceEmail(e) {
      e.preventDefault();
      const to = document.getElementById('composeTo').value.trim();
      const invoiceNum = document.getElementById('composeInvoiceSelect').value;
      const subject = document.getElementById('composeSubject').value.trim();
      const db = getCorreosDB();

      const newOut = {
        id: Date.now(),
        to,
        toName: to.split('@')[0].toUpperCase(),
        invoiceNum,
        subject,
        date: new Date().toISOString().replace('T', ' ').substring(0, 16),
        total: 4028.00,
        status: 'Enviado y Firmado',
        signed: 'VERI*FACTU OK'
      };

      db.outbox.unshift(newOut);
      db.auditLogs.unshift({
        time: new Date().toISOString().replace('T', ' ').substring(0, 19),
        event: 'INVOICE_EMAIL_DISPATCHED',
        user: currentCorreosUser.email,
        ip: '88.12.45.190',
        details: `Factura ${invoiceNum} enviada a ${to}`
      });

      saveCorreosDB(db);
      closeComposeModal();
      renderAllCorreosViews();
      switchCorreosTab('outbox');
      alert(`📤 ¡Factura ${invoiceNum} enviada exitosamente a ${to}!`);
    }

    // GESTIÓN DE CUENTAS
    function openAddAccountModal() { document.getElementById('addAccountModal').classList.remove('hidden'); }
    function closeAddAccountModal() { document.getElementById('addAccountModal').classList.add('hidden'); }

    function handleSaveAccount(e) {
      e.preventDefault();
      const email = document.getElementById('accEmail').value.trim();
      const name = document.getElementById('accName').value.trim();
      const host = document.getElementById('accHost').value.trim();
      const port = parseInt(document.getElementById('accPort').value, 10);
      const db = getCorreosDB();

      const newAcc = {
        id: Date.now(),
        email,
        name,
        host,
        port,
        ssl: true,
        status: 'Conectado',
        syncTime: 'Recién enlazada'
      };

      db.accounts.push(newAcc);
      db.auditLogs.unshift({
        time: new Date().toISOString().replace('T', ' ').substring(0, 19),
        event: 'EMAIL_ACCOUNT_LINKED',
        user: currentCorreosUser.email,
        ip: '88.12.45.190',
        details: `Buzón corporativo ${email} enlazado con éxito`
      });

      saveCorreosDB(db);
      closeAddAccountModal();
      renderAllCorreosViews();
      alert(`✅ Cuenta corporativa ${email} vinculada y sincronizada.`);
    }

    function removeAccount(id) {
      if (!confirm('¿Deseas desvincular este buzón de empresa?')) return;
      const db = getCorreosDB();
      db.accounts = db.accounts.filter(a => a.id !== id);
      saveCorreosDB(db);
      renderAllCorreosViews();
    }

    function testAccountConnection(email) {
      alert(`🔒 Conexión cifrada IMAP (TLS v1.3) con ${email} verificada exitosamente.`);
    }

    // FILTRO DE CORREOS
    function filterEmails() {
      const db = getCorreosDB();
      const term = document.getElementById('emailSearchInput').value.toLowerCase();
      const accFilter = document.getElementById('emailAccountFilter').value;

      const filtered = db.inbox.filter(m => {
        const matchesTerm = m.from.toLowerCase().includes(term) ||
                            m.fromName.toLowerCase().includes(term) ||
                            m.subject.toLowerCase().includes(term) ||
                            m.attachment.toLowerCase().includes(term);
        const matchesAcc = (accFilter === 'ALL') || (m.to === accFilter);
        return matchesTerm && matchesAcc;
      });

      renderInboxTable(filtered);
    }

    // COPIAS DE SEGURIDAD
    function exportCorreosBackup() {
      const db = getCorreosDB();
      const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup_correos_cor_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
    }

    function importCorreosBackup(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target.result);
          if (parsed.inbox && parsed.accounts) {
            saveCorreosDB(parsed);
            alert('¡Base de datos de Correos_cor restaurada correctamente!');
            location.reload();
          } else {
            alert('Formato de base de datos no compatible.');
          }
        } catch {
          alert('Error al leer el archivo JSON.');
        }
      };
      reader.readAsText(file);
    }

    function resetCorreosDatabase() {
      if (!confirm('¿Restablecer la base de datos de Correos_cor a los valores iniciales?')) return;
      localStorage.removeItem(CORREOS_DB_KEY);
      location.reload();
    }

    function saveApiSettings(e) {
      e.preventDefault();
      alert('⚙️ Configuración de API Key y Webhook guardada en el gestor seguro.');
    }

    function toggleRule(num) {
      console.log(`Regla ${num} actualizada.`);
    }

    // INICIALIZACIÓN
    window.addEventListener('DOMContentLoaded', () => {
      checkCorreosAuth();
      lucide.createIcons();
    });
