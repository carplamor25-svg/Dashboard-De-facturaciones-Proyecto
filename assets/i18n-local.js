/**
 * Traductor local ES/EN. No usa API, cookies ni servicios externos.
 */
(function () {
  const LANG_KEY = 'DASHBOARD_APP_LANG';
  const dictionary = {
    'Acceso a la Aplicación': 'Access to the Application',
    'Dashboard de Facturaciones v2.0 · Protección Cloudflare': 'Invoices Dashboard v2.0 · Cloudflare Protection',
    'Iniciar Sesión': 'Log In',
    'Registrarse': 'Register',
    'Correo Electrónico': 'Email',
    'Contraseña': 'Password',
    'Entrar al Sistema': 'Log In',
    'Nombre y Apellidos': 'Full Name',
    'Empresa / Autónomo': 'Company / Self-employed',
    'NIF / CIF': 'Tax ID',
    'Contraseña (mín. 8 caracteres)': 'Password (min. 8 characters)',
    'Crear Cuenta y Guardar en BD': 'Create Account and Save to Database',
    'No se pudo completar el registro.': 'Registration could not be completed.',
    'Credenciales incorrectas.': 'Incorrect credentials.',
    'Volver a la Portada del Proyecto': 'Back to the Project Homepage',
    'Dashboard Facturas': 'Invoices Dashboard',
    'SuperAdmin': 'SuperAdmin',
    'Estudio Creativo Vega SL · CIF B-12345678': 'Estudio Creativo Vega SL · Tax ID B-12345678',
    'Finanzas': 'Finances',
    'Facturas': 'Invoices',
    'Modelos Fiscales': 'Tax Models',
    'Nóminas': 'Payroll',
    'Asistente IA': 'AI Assistant',
    'Admin & BD': 'Admin & Database',
    'Correos_cor': 'Emails',
    'BasCont': 'BasCont',
    'Gestor': 'Manager',
    'Panel Financiero Inteligente': 'Smart Financial Dashboard',
    'Extracción con IA en tiempo real · Cumplimiento de normativa española (IVA, IRPF, VERI*FACTU)': 'Real-time AI extraction · Spanish tax compliance (VAT, Income Tax, VERI*FACTU)',
    'Subir Factura PDF': 'Upload Invoice PDF',
    'Descargar HTML': 'Download HTML',
    'Facturación Neta': 'Net Invoicing',
    '10 facturas emitidas': '10 issued invoices',
    'Gastos Deducibles': 'Deductible Expenses',
    '6 facturas recibidas': '6 received invoices',
    'Beneficio Neto': 'Net Profit',
    'Margen Comercial: 97.8%': 'Commercial Margin: 97.8%',
    'Modelo 303 (IVA a Pagar)': 'Model 303 (VAT Payable)',
    'Repercutido − Soportado': 'Output − Input',
    'Evolución Mensual (Base Imponible)': 'Monthly Evolution (Taxable Base)',
    'Top Clientes por Facturación': 'Top Clients by Invoicing',
    'Ver Desglose Fiscal Completo →': 'View Full Tax Breakdown →',
    'Registro Maestro de Facturas': 'Master Invoice Register',
    'Consulta, edita datos de facturas o sube documentos PDF en tiempo real.': 'View and edit invoice data or upload PDF documents in real time.',
    'Subir PDF / Imagen': 'Upload PDF / Image',
    'Añadir a Mano': 'Add Manually',
    'Todos los tipos': 'All types',
    'Ingresos (Emitidas)': 'Income (Issued)',
    'Gastos (Recibidas)': 'Expenses (Received)',
    'Tipo': 'Type',
    'Nº Factura': 'Invoice No.',
    'Fecha': 'Date',
    'Cliente / Proveedor': 'Customer / Supplier',
    'Concepto': 'Description',
    'Base Imponible': 'Taxable Base',
    'IVA': 'VAT',
    'IRPF': 'Income Tax',
    'Total': 'Total',
    'Acciones': 'Actions',
    'Previsión y Liquidación Fiscal': 'Tax Forecast and Settlement',
    'Cuadre exacto para los modelos trimestrales de la Agencia Tributaria (AEAT).': 'Exact reconciliation for quarterly tax models of the Spanish Tax Agency (AEAT).',
    'Modelo 303 (IVA Trimestral)': 'Model 303 (Quarterly VAT)',
    'Oficial AEAT': 'Official AEAT',
    '[01-09] IVA Repercutido General (21%)': '[01-09] General Output VAT (21%)',
    '[28-39] IVA Soportado Deducible': '[28-39] Deductible Input VAT',
    '[71] Resultado de la Autoliquidación': '[71] Settlement Result',
    'Recuerda ingresar este importe en el banco o domiciliarlo antes del día 20 del mes siguiente al fin de trimestre.': 'Remember to pay this amount by bank transfer or direct debit before the 20th of the month following the quarter.',
    'Modelo 111 / 130 (Retenciones IRPF)': 'Model 111 / 130 (Income Tax Withholding)',
    'LIRPF Art. 128': 'Income Tax Law Art. 128',
    'Base total sujeta a retención del 15%': 'Total base subject to 15% withholding',
    'Total retenciones soportadas': 'Total withholding',
    'Deducible en Declaración Anual / Modelo 200': 'Deductible in Annual Return / Model 200',
    'Tus clientes ya han ingresado estas retenciones en tu nombre en Hacienda, aminorando tu cuota final.': 'Your customers have already paid these withholdings to the tax authority on your behalf, reducing your final tax amount.',
    'Auditoría Inteligente de Nóminas': 'Smart Payroll Audit',
    'Detección de anomalías en cotizaciones de Seguridad Social y retenciones salariales.': 'Detection of anomalies in Social Security contributions and salary withholdings.',
    'Simulador de Auditoría de Nómina': 'Payroll Audit Simulator',
    'Nombre Trabajador': 'Employee Name',
    'Salario Bruto (€)': 'Gross Salary (€)',
    'Deducción Seguridad Social Declarada (€)': 'Declared Social Security Deduction (€)',
    'Retención IRPF (%)': 'Income Tax Withholding (%)',
    'Resultado del Análisis de la IA': 'AI Analysis Result',
    'Asistente Financiero y Fiscal con IA': 'AI Financial and Tax Assistant',
    'Pregunta cualquier duda sobre tus facturas, gastos deducibles o liquidaciones en lenguaje natural.': 'Ask any question about your invoices, deductible expenses or tax settlements in natural language.',
    'Configurar API de IA Gratuita (Opcional)': 'Configure Free AI API (Optional)',
    '¡Hola, Carlos!': 'Hello, Carlos!',
    'Soy tu asesor fiscal inteligente. Conozco todas las facturas y nóminas de tu empresa': 'I am your smart tax advisor. I know all the invoices and payroll records for your company',
    'Estudio Creativo Vega SL': 'Estudio Creativo Vega SL',
    'Puedes hacerme cualquier pregunta como:': 'You can ask me questions such as:',
    '¿Cuánto beneficio neto llevo este trimestre?': 'How much net profit have I made this quarter?',
    '¿Puedo deducir el gasto de Adobe o la luz?': 'Can I deduct Adobe or electricity expenses?',
    '¿Qué porcentaje de IRPF me retiene Tech Startup Innova?': 'What income tax percentage does Tech Startup Innova withhold?',
    '¿Cómo me afectará la normativa VERI*FACTU y la Ley Crea y Crece?': 'How will VERI*FACTU and the Crea y Crece Law affect me?',
    '💼 Beneficio y margen': '💼 Profit and margin',
    '📑 Modelo 303 IVA': '📑 Model 303 VAT',
    '📶 Deducir Telefónica': '📶 Deduct Telefónica',
    '⚠️ Concentración clientes': '⚠️ Customer concentration',
    'Preguntar': 'Ask',
    'Administración de Plataforma y Base de Datos': 'Platform and Database Administration',
    'Panel reservado exclusivamente al Administrador de Plataforma. Control de usuarios, base de datos y auditoría.': 'Panel reserved exclusively for the Platform Administrator. Manage users, database and audit logs.',
    'Descargar Copia de BD (JSON)': 'Download Database Backup (JSON)',
    'Exporta todas las tablas, usuarios y facturas en formato estructurado.': 'Export all tables, users and invoices in structured format.',
    'Restaurar Copia de BD': 'Restore Database Backup',
    'Carga un archivo JSON de respaldo para recuperar información.': 'Upload a JSON backup file to recover information.',
    'Restablecer Datos Demo': 'Reset Demo Data',
    'Vuelve a cargar las 16 facturas originales del kit (Estudio Vega SL).': 'Reload the 16 original kit invoices (Estudio Vega SL).',
    'Usuarios Registrados en la Base de Datos': 'Registered Database Users',
    'Crear Nuevo Usuario': 'Create New User',
    'Nombre': 'Name',
    'Email': 'Email',
    'Rol': 'Role',
    'Empresa': 'Company',
    'Registro de Ciberseguridad y Auditoría (Inmutable)': 'Cybersecurity and Audit Log (Immutable)',
    'OWASP ASVS Nivel 2': 'OWASP ASVS Level 2',
    'Timestamp (UTC)': 'Timestamp (UTC)',
    'Evento': 'Event',
    'Usuario': 'User',
    'IP Origen': 'Source IP',
    'Detalle': 'Detail',
    'Subir Factura para Extracción': 'Upload Invoice for Extraction',
    'Lectura directa en cliente con PDF.js e IA': 'Direct browser extraction with PDF.js and AI',
    'Arrastra tu factura PDF o imagen aquí': 'Drag your PDF invoice or image here',
    'Soporta PDF, PNG, JPG, XML Facturae': 'Supports PDF, PNG, JPG and Facturae XML',
    'Seleccionar Archivo': 'Select File',
    'Extrayendo texto del PDF...': 'Extracting text from PDF...',
    'Guardar y Recalcular': 'Save and Recalculate',
    'Conexión con IA Externa (Opcional)': 'External AI Connection (Optional)',
    'Usa el motor integrado o tu propia API gratuita': 'Use the built-in engine or your own free API',
    'Proveedor de IA': 'AI Provider',
    'Motor Inteligente Integrado (Gratis, sin clave)': 'Built-in Smart Engine (Free, no key)',
    'Groq Cloud (Llama 3 70B - Gratis con API Key)': 'Groq Cloud (Llama 3 70B - Free with API Key)',
    'OpenRouter (Gemma 2 / Llama 3 Free)': 'OpenRouter (Gemma 2 / Llama 3 Free)',
    'API Key del Proveedor': 'Provider API Key',
    'Guardar Configuración': 'Save Configuration',
    '¿Dónde conseguir claves gratis?': 'Where can I get free keys?',
    'Dashboard de Facturaciones': 'Invoices Dashboard',
    'Dashboard de Facturaciones — Tus facturas, organizadas solas | Carlos Plata Morán': 'Invoices Dashboard — Your invoices, organized automatically | Carlos Plata Morán',
    'Dashboard Facturas': 'Invoices Dashboard',
    'v2.0 PRO': 'v2.0 PRO',
    'Tus facturas, organizadas solas · Carlos Plata': 'Your invoices, organized automatically · Carlos Plata',
    'Roles y Vistas': 'Roles and Views',
    'Ciberseguridad': 'Cybersecurity',
    'Automatización': 'Automation',
    'Planes y Precios': 'Plans and Pricing',
    'Contacto': 'Contact',
    'Entrar a la App': 'Enter the App',
    'Proyecto Final 2º DAW · Con Base de Datos Relacional y Roles Segregados': 'Final 2nd-Year Web Development Project · Relational Database and Segregated Roles',
    'Tus facturas y nóminas,': 'Your invoices and payroll,',
    'organizadas solas': 'organized automatically',
    'con IA y Privacidad Total': 'with AI and Complete Privacy',
    'Probar la Aplicación Web (3 Vistas)': 'Try the Web Application (3 Views)',
    'Simulador de Bot Telegram': 'Telegram Bot Simulator',
    'Privacidad (Sin Persistencia)': 'Privacy (No Persistence)',
    'Extracción OCR con IA': 'AI OCR Extraction',
    'Ciberseguridad y 2FA': 'Cybersecurity and 2FA',
    'Control de Acceso Basado en Roles (RBAC)': 'Role-Based Access Control (RBAC)',
    'Una aplicación web adaptada a cada necesidad': 'A web application adapted to every need',
    'Vista Empleado': 'Employee View',
    'Solo Consulta': 'Read Only',
    'Vista Empresa': 'Company View',
    'Gestor Completo': 'Full Manager',
    'Vista Administrador': 'Administrator View',
    'SuperAdmin': 'SuperAdmin',
    'Probar Vista Empleado': 'Try Employee View',
    'Probar Vista Empresa (Editar)': 'Try Company View (Edit)',
    'Probar Vista Administrador': 'Try Administrator View',
    'Facturación Neta': 'Net Invoicing',
    'Gastos Deducibles': 'Deductible Expenses',
    'Beneficio Neto': 'Net Profit',
    'Modelo 303 (IVA a Pagar)': 'Model 303 (VAT Payable)',
    'Subir nuevas facturas o nóminas (PDF / Imagen)': 'Upload new invoices or payroll (PDF / Image)',
    'Seleccionar Facturas': 'Select Invoices',
    'Añadir Factura a Mano': 'Add Invoice Manually',
    'Procesando con IA...': 'Processing with AI...',
    'Modo Empleado (Vista Consulta Activa)': 'Employee Mode (Read-Only View Active)',
    'Registro de Facturas Procesadas': 'Processed Invoice Register',
    'Empresas Registradas': 'Registered Companies',
    'Ingresos Recurrentes (MRR)': 'Recurring Revenue (MRR)',
    'Archivos Destruidos (DoD 5220.22-M)': 'Destroyed Files (DoD 5220.22-M)',
    'Logs de Auditoría de Ciberseguridad (Inmutables)': 'Cybersecurity Audit Logs (Immutable)',
    'Monitor Activo': 'Monitor Active',
    'Automatización de Procesos': 'Process Automation',
    'Los 3 Flujos Inteligentes del Proyecto': 'The 3 Smart Project Workflows',
    'Bot Asistente de Facturas (Telegram)': 'Invoice Assistant Bot (Telegram)',
    'Abrir en App': 'Open in App',
    'Recepción y Entrega por Correo (EmailJS / SMTP)': 'Email Receipt and Delivery (EmailJS / SMTP)',
    'Ciberseguridad y Borrado Demostrable': 'Cybersecurity and Verifiable Deletion',
    'Modelos de Suscripción': 'Subscription Plans',
    'Precios transparentes y sin permanencia': 'Transparent prices with no long-term commitment',
    'Prueba': 'Trial',
    'Gratuito': 'Free',
    'Autónomos': 'Self-employed',
    'Básico': 'Basic',
    'Profesional': 'Professional',
    'Instalación Única': 'One-time Installation',
    'Contratar Plan': 'Subscribe',
    'Contratar Profesional': 'Subscribe to Professional',
    'Solicitar Instalación': 'Request Installation',
    'Atención Directa': 'Direct Support',
    'Abrir Telegram': 'Open Telegram',
    'Chat de WhatsApp': 'WhatsApp Chat',
    'Escribir por WhatsApp': 'Message on WhatsApp',
    'Llamada Telefónica': 'Phone Call',
    'Llamar al Móvil': 'Call Mobile',
    'Perfil Profesional': 'Professional Profile',
    'Ver LinkedIn': 'View LinkedIn',
    'Asistente de Selección de Plan': 'Plan Selection Assistant',
    'Enviar Consulta por Correo': 'Send Inquiry by Email',
    'Nombre Completo *': 'Full Name *',
    'Plan de Interés': 'Plan of Interest',
    'Teléfono / WhatsApp (Opcional)': 'Phone / WhatsApp (Optional)',
    'Mensaje o Detalles de tu Empresa *': 'Message or Company Details *',
    'Acceso a la Aplicación': 'Access to the Application',
    'Iniciar Sesión (/app)': 'Log In (/app)',
    'Crear Cuenta Nueva (Registro)': 'Create New Account (Register)',
    'Acceder a Correos_cor (Gestor de Facturas por Email)': 'Access Emails (Invoice Email Manager)',
    'BasCont (BD Pro)': 'BasCont (Pro Database)',
    'Gestor (n8n Pro)': 'Manager (n8n Pro)',
    'BasCont · Gestor de Base de Datos y Usuarios | Carlos Plata Morán': 'BasCont · Database and User Manager | Carlos Plata Morán',
    'Gestor de Base de Datos Contable & Usuarios': 'Accounting Database and User Manager',
    'Exclusivo Plan Pro & SuperAdmin': 'Exclusive to Pro Plan & SuperAdmin',
    'Entrar al Panel de Base de Datos': 'Enter the Database Panel',
    '¿No tienes cuenta? Regístrate aquí': 'No account? Register here',
    'Portada': 'Homepage',
    'Plan Pro Activo · RLS Habilitado': 'Pro Plan Active · RLS Enabled',
    'Usuarios de la BD': 'Database Users',
    'Campos y Esquema': 'Fields and Schema',
    'Conexión Externa & API Key': 'External Connection & API Key',
    'Seguridad OWASP Top 10': 'OWASP Top 10 Security',
    'Gestor': 'Manager',
    'Control de Usuarios de la Base de Datos': 'Database User Control',
    'Añadir Usuario a la Base de Datos': 'Add Database User',
    'Usuario / Nombre': 'User / Name',
    'Rol Asignado': 'Assigned Role',
    'Ámbito Empresa': 'Company Scope',
    'Permisos Tablas': 'Table Permissions',
    'Estado': 'Status',
    'Esquema Contable & Campos Personalizados': 'Accounting Schema & Custom Fields',
    'Añadir Campo a la BD': 'Add Database Field',
    'Conexión de Base de Datos Externa mediante API Key': 'External Database Connection via API Key',
    'Credenciales de la API Externa': 'External API Credentials',
    'Motor de Base de Datos': 'Database Engine',
    'Host / URL del Servidor': 'Host / Server URL',
    'API Key / Token de Conexión Segura': 'API Key / Secure Connection Token',
    'Modo SSL / Cifrado': 'SSL / Encryption Mode',
    'Pool de Conexiones': 'Connection Pool',
    'Probar y Guardar Conexión Externa': 'Test and Save External Connection',
    'Estado de Sincronización': 'Synchronization Status',
    'Exportar Esquema y Usuarios (JSON)': 'Export Schema and Users (JSON)',
    'Restaurar Copia de BasCont': 'Restore BasCont Backup',
    'Restablecer Esquema Inicial': 'Reset Initial Schema',
    'Controles OWASP Top 10 Activos en BasCont': 'Active OWASP Top 10 Controls in BasCont',
    'Guardar y Crear Usuario en BD': 'Save and Create Database User',
    'Añadir Campo a la Tabla': 'Add Field to Table',
    'Ejecutar ALTER TABLE y Añadir Columna': 'Run ALTER TABLE and Add Column',
    'Correos_cor · Gestor Automatizado de Facturas por Email | Carlos Plata Morán': 'Emails · Automated Invoice Email Manager | Carlos Plata Morán',
    'Gestor de Correos de Facturas & Automatización': 'Invoice Email Manager & Automation',
    'Correo Electrónico Autorizado': 'Authorized Email',
    'Contraseña de Acceso': 'Access Password',
    'Entrar al Gestor de Correos': 'Enter the Email Manager',
    'IMAP/SMTP Activo': 'IMAP/SMTP Active',
    'Facturas Recibidas': 'Received Invoices',
    'Envíos a Clientes': 'Customer Deliveries',
    'Cuentas de Empresa': 'Company Accounts',
    'Automatización & API': 'Automation & API',
    'Ciberseguridad & Logs': 'Cybersecurity & Logs',
    'Bandeja Inteligente de Facturas Recibidas': 'Smart Received Invoice Inbox',
    'Simular Llegada de Factura por Email': 'Simulate Invoice Arrival by Email',
    'Redactar Envío': 'Compose Delivery',
    'Correos Procesados': 'Processed Emails',
    'Importe Total Detectado': 'Total Detected Amount',
    'Cuentas Vinculadas': 'Linked Accounts',
    'Todas las cuentas': 'All accounts',
    'Buzón sincronizado en tiempo real': 'Inbox synchronized in real time',
    'Seguridad': 'Security',
    'Remitente / Proveedor': 'Sender / Supplier',
    'Buzón Receptor': 'Receiving Inbox',
    'Asunto del Correo': 'Email Subject',
    'Adjunto Factura': 'Invoice Attachment',
    'Fecha': 'Date',
    'Registro de Envíos de Facturas a Clientes': 'Customer Invoice Delivery Log',
    'Nuevo Envío de Factura': 'New Invoice Delivery',
    'Estado Entrega': 'Delivery Status',
    'Cliente Destinatario': 'Recipient Customer',
    'Nº Factura Adjunta': 'Attached Invoice No.',
    'Asunto': 'Subject',
    'Total Facturado': 'Total Invoiced',
    'Firma Digital': 'Digital Signature',
    'Cuentas de Correo Corporativas Vinculadas': 'Linked Corporate Email Accounts',
    'Vincular Nueva Cuenta': 'Link New Account',
    'Automatización de Correos & Integración de APIs': 'Email Automation & API Integration',
    'API Key de Envío Automático': 'Automatic Delivery API Key',
    'Proveedor de Servicio': 'Service Provider',
    'Clave de API / Token': 'API Key / Token',
    'Webhook Receptor (Opcional)': 'Receiving Webhook (Optional)',
    'Guardar Configuración de API': 'Save API Configuration',
    'Reglas Activas del Pipeline de Facturas': 'Active Invoice Pipeline Rules',
    'Motor Automatizado On': 'Automation Engine On',
    'Ciberseguridad de Correos & Auditoría de Acceso': 'Email Cybersecurity & Access Audit',
    'Descargar Copia BD Correos (JSON)': 'Download Email Database Backup (JSON)',
    'Restaurar Copia de Correos': 'Restore Email Backup',
    'Restablecer Datos Demo': 'Reset Demo Data',
    'Registro de Auditoría de Ciberseguridad (Logs en Vivo)': 'Cybersecurity Audit Log (Live Logs)',
    'Conforme a RGPD y ENS': 'Compliant with GDPR and ENS',
    'Asunto del correo': 'Email subject',
    'Pasar al Dashboard de Facturas': 'Go to the Invoices Dashboard',
    'Enviar Factura por Correo a Cliente': 'Send Invoice to Customer by Email',
    'Buzón de Salida (De)': 'Outgoing Inbox (From)',
    'Cliente Destinatario (Para)': 'Recipient Customer (To)',
    'Factura a Adjuntar': 'Invoice to Attach',
    'Mensaje al Cliente': 'Message to Customer',
    'Firmar y Enviar Factura por Correo': 'Sign and Send Invoice by Email',
    'Vincular Nueva Cuenta Corporativa': 'Link New Corporate Account',
    'Dirección de Correo': 'Email Address',
    'Nombre Visible': 'Display Name',
    'Servidor IMAP': 'IMAP Server',
    'Puerto (SSL)': 'Port (SSL)',
    'Contraseña de Aplicación / Buzón': 'Application / Mailbox Password',
    'Verificar Conexión y Guardar Cuenta': 'Verify Connection and Save Account',
    'Gestor n8n · Hub de Automatizaciones y Flujos | Carlos Plata Morán': 'n8n Manager · Automation and Workflow Hub | Carlos Plata Morán',
    'Orquestador de Automatizaciones y Webhooks': 'Automation and Webhook Orchestrator',
    'Entrar al Gestor de Automatizaciones': 'Enter the Automation Manager',
    'n8n Engine Online': 'n8n Engine Online',
    'Orquestación de Procesos Automatizados y Webhooks': 'Automated Process and Webhook Orchestration',
    'Flujos de Trabajo n8n': 'n8n Workflows',
    'Lienzo Gráfico de Nodos': 'Node Graph Canvas',
    'API Keys & Conexión': 'API Keys & Connection',
    'Consola en Vivo': 'Live Console',
    'Automatizaciones n8n Disponibles': 'Available n8n Automations',
    'Lienzo Gráfico de Nodos (Pipeline n8n)': 'Node Graph Canvas (n8n Pipeline)',
    'Simular Flujo Completo': 'Simulate Complete Workflow',
    'Webhook Inbound': 'Inbound Webhook',
    'Extractor IA': 'AI Extractor',
    'BasCont DB': 'BasCont Database',
    'Alerta Telegram': 'Telegram Alert',
    'Configuración de Instancia n8n & API Keys': 'n8n Instance & API Keys Configuration',
    'Parámetros de Conexión': 'Connection Parameters',
    'URL de la Instancia n8n': 'n8n Instance URL',
    'n8n API Key (v1 Token)': 'n8n API Key (v1 Token)',
    'Secreto HMAC Webhook (Anti-Spoofing)': 'HMAC Webhook Secret (Anti-Spoofing)',
    'Guardar y Verificar Enlace con n8n': 'Save and Verify n8n Connection',
    'Cómo Conectar tu n8n en Producción': 'How to Connect Your n8n in Production',
    'Consola de Ejecuciones de Automatización': 'Automation Execution Console',
    'Trazas de llamadas HTTP POST, payloads JSON y estado de retorno.': 'HTTP POST call traces, JSON payloads and response status.',
    'Limpiar Consola': 'Clear Console'
  };

  function getSavedLang() {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === 'en' ? 'en' : 'es';
  }

  function translatedText(text) {
    const normalized = text.trim();
    if (!normalized) return text;
    return dictionary[normalized] || text;
  }

  function translateAttributes(element) {
    ['placeholder', 'title', 'aria-label'].forEach((attr) => {
      const value = element.getAttribute(attr);
      if (!value) return;
      const translated = translatedText(value);
      if (translated !== value) element.setAttribute(attr, translated);
    });
  }

  function translateRoot(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === Node.TEXT_NODE) {
        const original = node.nodeValue;
        const trimmed = original.trim();
        const translated = translatedText(trimmed);
        if (trimmed && translated !== trimmed) node.nodeValue = original.replace(trimmed, translated);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        translateAttributes(node);
      }
    }
  }

  function applyLanguage(lang) {
    const target = lang === 'en' ? 'en' : 'es';
    localStorage.setItem(LANG_KEY, target);
    document.documentElement.lang = target;
    if (target === 'es') {
      window.location.reload();
      return;
    }
    document.title = translatedText(document.title);
    translateRoot(document.body);
    updateSwitcherButtons(target);
  }

  function updateSwitcherButtons(activeLang) {
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      const active = btn.getAttribute('data-lang-btn') === activeLang;
      btn.className = active
        ? 'px-2 py-1 rounded-lg bg-blue-600 text-white font-bold transition-colors'
        : 'px-2 py-1 rounded-lg text-slate-400 hover:text-white font-semibold transition-colors';
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function renderLanguageSwitchers() {
    document.querySelectorAll('[data-lang-switcher]').forEach((container) => {
      container.classList.add('notranslate');
      container.innerHTML = `
        <div role="group" aria-label="Idioma / Language" class="inline-flex items-center bg-slate-800/90 border border-slate-700/80 rounded-xl p-0.5 text-[11px] flex-shrink-0">
          <button type="button" data-lang-btn="es" aria-label="Cambiar a español">ES</button>
          <button type="button" data-lang-btn="en" aria-label="Switch to English">EN</button>
        </div>`;
      container.querySelectorAll('[data-lang-btn]').forEach((btn) => {
        btn.addEventListener('click', () => applyLanguage(btn.getAttribute('data-lang-btn')));
      });
    });
    updateSwitcherButtons(getSavedLang());
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderLanguageSwitchers();
    if (getSavedLang() === 'en') applyLanguage('en');
  });

  const observer = new MutationObserver((records) => {
    if (getSavedLang() !== 'en') return;
    records.forEach((record) => {
      record.addedNodes.forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE) translateRoot(node);
      });
      if (record.type === 'characterData' && record.target.nodeType === Node.TEXT_NODE) {
        const trimmed = record.target.nodeValue.trim();
        const translated = translatedText(trimmed);
        if (trimmed && translated !== trimmed) {
          record.target.nodeValue = record.target.nodeValue.replace(trimmed, translated);
        }
      }
    });
  });
  observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
