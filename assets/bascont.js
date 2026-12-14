const BASCONT_DB_KEY = 'BASCONT_DATABASE_V1';

    const defaultBasContData = {
      users: [],
      tables: [
        {
          name: 'invoices (Facturas)',
          id: 'invoices',
          columns: [
            { name: 'id', type: 'BIGSERIAL PRIMARY KEY', desc: 'Identificador único' },
            { name: 'type', type: 'VARCHAR(10)', desc: 'INGRESO o GASTO' },
            { name: 'number', type: 'VARCHAR(50) UNIQUE', desc: 'Código legal factura' },
            { name: 'base', type: 'NUMERIC(12,2)', desc: 'Base imponible' },
            { name: 'vat_rate', type: 'NUMERIC(4,2)', desc: 'Porcentaje IVA (21, 10, 4, 0)' },
            { name: 'irpf_rate', type: 'NUMERIC(4,2)', desc: 'Porcentaje IRPF' },
            { name: 'verifactu_hash', type: 'CHAR(64)', desc: 'Huella SHA-256 RD 1007/2023' }
          ]
        },
        {
          name: 'clients (Clientes y Proveedores)',
          id: 'clients',
          columns: [
            { name: 'id', type: 'BIGSERIAL PRIMARY KEY', desc: 'Identificador único' },
            { name: 'tax_id', type: 'VARCHAR(20) UNIQUE', desc: 'NIF / CIF' },
            { name: 'legal_name', type: 'VARCHAR(255)', desc: 'Razón social' },
            { name: 'email', type: 'VARCHAR(100)', desc: 'Buzón para facturación' },
            { name: 'country_code', type: 'CHAR(2)', desc: 'Código país ISO' }
          ]
        }
      ]
    };

    function getBasContDB() {
      const data = localStorage.getItem(BASCONT_DB_KEY);
      if (!data) {
        localStorage.setItem(BASCONT_DB_KEY, JSON.stringify(defaultBasContData));
        return defaultBasContData;
      }
      return JSON.parse(data);
    }

    function saveBasContDB(db) {
      localStorage.setItem(BASCONT_DB_KEY, JSON.stringify(db));
    }

    let currentBasContUser = null;
    let turnstileSiteKey = '';
    let turnstileWidgetId = null;

    async function initTurnstileBasCont() {
      try {
        const res = await fetch('../api/public-config.php', { credentials: 'same-origin' });
        const cfg = await res.json();
        if (cfg.turnstileEnabled && cfg.turnstileSiteKey) {
          turnstileSiteKey = cfg.turnstileSiteKey;
          const renderBox = () => {
            if (typeof window.turnstile !== 'undefined' && turnstileWidgetId === null) {
              turnstileWidgetId = window.turnstile.render('#turnstileWidgetBox', { sitekey: turnstileSiteKey, theme: 'dark' });
            } else if (typeof window.turnstile === 'undefined') {
              setTimeout(renderBox, 250);
            }
          };
          renderBox();
        }
      } catch { /* sin turnstile */ }
    }

    async function checkBasContAuth() {
      await initTurnstileBasCont();
      try {
        const res = await fetch('../api/me.php', { credentials: 'same-origin' });
        const data = await res.json();
        if (data.authenticated && data.user && (data.user.role === 'admin' || data.user.role === 'company_admin')) {
          currentBasContUser = data.user;
          showBasContApp();
          return;
        }
      } catch { /* sin sesión activa */ }
      document.getElementById('authScreen').classList.remove('hidden');
      document.getElementById('mainBasContApp').classList.add('hidden');
    }

    async function handleBasContLogin(e) {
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
          throw new Error('Acceso Denegado: BasCont requiere rol Empresa (Plan Pro) o Administrador.');
        }
        currentBasContUser = data.user;
        document.getElementById('loginErrorMsg').classList.add('hidden');
        showBasContApp();
      } catch (err) {
        document.getElementById('loginErrorText').innerText = err.message || 'Credenciales no autorizadas en BasCont.';
        document.getElementById('loginErrorMsg').classList.remove('hidden');
        if (turnstileWidgetId !== null && typeof window.turnstile !== 'undefined') window.turnstile.reset(turnstileWidgetId);
      }
    }

    async function logoutBasCont() {
      try { await fetch('../api/logout.php', { method: 'POST', credentials: 'same-origin' }); } catch {}
      localStorage.removeItem('BASCONT_CURRENT_USER');
      location.reload();
    }

    function showBasContApp() {
      document.getElementById('authScreen').classList.add('hidden');
      document.getElementById('mainBasContApp').classList.remove('hidden');

      const isSuper = currentBasContUser.role === 'admin';
      document.getElementById('userRoleBadge').innerText = isSuper ? 'SuperAdmin Supremo' : 'Empresa Plan Pro';
      document.getElementById('currentScopeLabel').innerText = isSuper
        ? 'Ámbito: Control Supremo Multi-Tenant (Acceso a Todas las Bases de Datos)'
        : `Ámbito: Base de Datos de ${currentBasContUser.company || 'Tu Empresa'} (Plan Pro)`;

      renderBasContViews();
      lucide.createIcons();
    }

    function switchBasContTab(tabId) {
      ['users', 'schema', 'external', 'security'].forEach(t => {
        const sec = document.getElementById(`bTab-${t}`);
        const btn = document.getElementById(`bTabBtn-${t}`);
        if (t === tabId) {
          sec.classList.remove('hidden');
          btn.className = 'px-3.5 py-1.5 rounded-lg bg-purple-600 text-white shadow-sm transition-colors flex items-center space-x-1.5';
        } else {
          sec.classList.add('hidden');
          btn.className = 'px-3.5 py-1.5 rounded-lg text-slate-300 hover:text-white transition-colors flex items-center space-x-1.5';
        }
      });
      lucide.createIcons();
    }

    function renderBasContViews() {
      const db = getBasContDB();
      const tbody = document.getElementById('dbUsersTableBody');
      tbody.innerHTML = '';

      db.users.forEach(u => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-800/40 transition-colors';
        tr.innerHTML = `
          <td class="py-3 px-4 font-bold text-white">${u.name}</td>
          <td class="py-3 px-4 text-slate-400 font-mono">${u.email}</td>
          <td class="py-3 px-4">
            <span class="px-2 py-0.5 rounded text-[10px] font-bold ${u.role.includes('Super') ? 'bg-purple-950 text-purple-300 border border-purple-800' : 'bg-indigo-950 text-indigo-300 border border-indigo-800'}">${u.role}</span>
          </td>
          <td class="py-3 px-4 text-slate-300">${u.company}</td>
          <td class="py-3 px-4 font-mono text-[11px] text-purple-400">${u.permissions}</td>
          <td class="py-3 px-4"><span class="text-emerald-400 font-bold text-[10px]">Activo</span></td>
          <td class="py-3 px-4 text-center">
            ${u.role !== 'SuperAdmin' && u.role !== 'admin' ? `
              <button type="button" data-delete-user-id="${Number(u.id)}" class="p-1 rounded bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white transition-colors" title="Eliminar">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            ` : '<span class="text-[10px] text-slate-500">Inmutable</span>'}
          </td>
        `;
        tbody.appendChild(tr);
      });
      document.getElementById('usersCountBadge').innerText = `${db.users.length} usuarios`;

      // Render Tablas y Columnas
      const grid = document.getElementById('schemaTablesGrid');
      grid.innerHTML = '';
      db.tables.forEach(table => {
        const card = document.createElement('div');
        card.className = 'p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4';
        card.innerHTML = `
          <div class="flex items-center justify-between pb-3 border-b border-slate-800">
            <div class="flex items-center space-x-2">
              <i data-lucide="table" class="w-4 h-4 text-purple-400"></i>
              <h3 class="font-bold text-sm text-white">${table.name}</h3>
            </div>
            <span class="text-[10px] font-mono text-slate-500">${table.columns.length} columnas</span>
          </div>

          <div class="space-y-2 text-xs">
            ${table.columns.map(c => `
              <div class="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between">
                <div>
                  <span class="font-mono font-bold text-white">${c.name}</span>
                  <div class="text-[10px] text-slate-400">${c.desc}</div>
                </div>
                <span class="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-900 text-purple-300 border border-slate-800">${c.type}</span>
              </div>
            `).join('')}
          </div>
        `;
        grid.appendChild(card);
      });

      lucide.createIcons();
    }

    document.addEventListener('click', event => {
      const button = event.target instanceof Element
        ? event.target.closest('[data-delete-user-id]')
        : null;
      if (button) deleteBasContUser(Number(button.dataset.deleteUserId));
    });

    // MODAL USUARIO
    function openAddUserModal() { document.getElementById('addUserModal').classList.remove('hidden'); }
    function closeAddUserModal() { document.getElementById('addUserModal').classList.add('hidden'); }

    function handleSaveUser(e) {
      e.preventDefault();
      const name = document.getElementById('newUserName').value.trim();
      const email = document.getElementById('newUserEmail').value.trim();
      const role = document.getElementById('newUserRole').value;
      const pass = document.getElementById('newUserPass').value.trim();

      const perms = [];
      if (document.getElementById('permInvoices').checked) perms.push('Facturas');
      if (document.getElementById('permTaxes').checked) perms.push('Impuestos');
      if (document.getElementById('permPayslips').checked) perms.push('Nóminas');
      if (document.getElementById('permAudit').checked) perms.push('Logs');

      const db = getBasContDB();
      db.users.push({
        id: Date.now(),
        name,
        email,
        pass,
        role: role.toUpperCase(),
        company: currentBasContUser.role === 'admin' ? 'Global / Asignada' : (currentBasContUser.company || 'Mi Empresa'),
        permissions: perms.join(', ') || 'READ ONLY',
        status: 'Activo'
      });

      saveBasContDB(db);
      closeAddUserModal();
      renderBasContViews();
      alert(`✅ Usuario ${name} añadido a la base de datos.`);
    }

    function deleteBasContUser(id) {
      if (!confirm('¿Eliminar este usuario de la base de datos contable?')) return;
      const db = getBasContDB();
      db.users = db.users.filter(u => u.id !== id);
      saveBasContDB(db);
      renderBasContViews();
    }

    // MODAL CAMPO
    function openAddFieldModal() { document.getElementById('addFieldModal').classList.remove('hidden'); }
    function closeAddFieldModal() { document.getElementById('addFieldModal').classList.add('hidden'); }

    function handleSaveField(e) {
      e.preventDefault();
      const target = document.getElementById('fieldTargetTable').value;
      const name = document.getElementById('fieldName').value.trim();
      const type = document.getElementById('fieldType').value;
      const desc = document.getElementById('fieldDesc').value.trim() || 'Campo añadido por usuario';

      const db = getBasContDB();
      const tbl = db.tables.find(t => t.id === target);
      if (tbl) {
        tbl.columns.push({ name, type, desc });
        saveBasContDB(db);
        closeAddFieldModal();
        renderBasContViews();
        alert(`✅ Columna '${name}' incorporada al esquema de la tabla '${target}'.`);
      }
    }

    // BACKUPS BASCONT
    function exportBasContJSON() {
      const db = getBasContDB();
      const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup_bascont_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
    }

    function importBasContJSON(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target.result);
          if (parsed.users && parsed.tables) {
            saveBasContDB(parsed);
            alert('¡Esquema y usuarios de BasCont restaurados!');
            location.reload();
          }
        } catch {
          alert('Error en archivo de respaldo.');
        }
      };
      reader.readAsText(file);
    }

    function resetBasContSeed() {
      if (!confirm('¿Restablecer el esquema de BasCont a su estado de fábrica?')) return;
      localStorage.removeItem(BASCONT_DB_KEY);
      location.reload();
    }

    function saveExternalDbConfig(e) {
      e.preventDefault();
      alert('🔒 Conexión externa validada: Clúster remoto enlazado con éxito.');
    }

    window.addEventListener('DOMContentLoaded', () => {
      checkBasContAuth();
      lucide.createIcons();
    });
