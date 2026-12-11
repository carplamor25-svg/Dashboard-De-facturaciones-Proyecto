/**
 * Selector de idioma ES / EN gratuito con Google Translate Website Element.
 * - No requiere API Key ni tarjeta de facturación.
 * - Oculta la barra superior de Google para no descuadrar el diseño.
 * - Persiste el idioma entre portada, /app/, /bascont/, /correos_cor/ y /gestor/.
 */
(function () {
  const LANG_KEY = 'DASHBOARD_APP_LANG';

  // 1. Inyectar CSS para ocultar el banner superior de Google Translate
  const style = document.createElement('style');
  style.textContent = `
    .goog-te-banner-frame.skiptranslate,
    iframe.VIpgJd-ZVi9od-ORHb-OEVmcd,
    .VIpgJd-ZVi9od-ORHb-OEVmcd,
    #goog-gt-tt,
    .goog-te-balloon-frame {
      display: none !important;
    }
    body {
      top: 0px !important;
      position: static !important;
    }
    #google_translate_element {
      display: none !important;
    }
  `;
  document.head.appendChild(style);

  // 2. Contenedor oculto para Google Translate
  const gtDiv = document.createElement('div');
  gtDiv.id = 'google_translate_element';
  gtDiv.setAttribute('aria-hidden', 'true');
  document.addEventListener('DOMContentLoaded', () => {
    document.body.appendChild(gtDiv);
    renderLanguageSwitchers();
  });

  function getSavedLang() {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'es') return saved;
    const match = document.cookie.match(/(?:^|;\s*)googtrans=\/es\/(en|es)/);
    return match ? match[1] : 'es';
  }

  function updateDocumentLanguage(lang) {
    document.documentElement.lang = lang;
  }

  function setGoogTransCookie(lang) {
    const value = lang === 'en' ? '/es/en' : '/es/es';
    document.cookie = `googtrans=${value}; path=/; SameSite=Lax`;
    const host = window.location.hostname;
    if (host && host.includes('.')) {
      document.cookie = `googtrans=${value}; path=/; domain=.${host}; SameSite=Lax`;
    }
  }

  function applyGoogleLanguage(lang) {
    localStorage.setItem(LANG_KEY, lang);
    setGoogTransCookie(lang);
    updateDocumentLanguage(lang);
    updateSwitcherButtons(lang);

    const select = document.querySelector('.goog-te-combo');
    if (select) {
      select.value = lang;
      select.dispatchEvent(new Event('change'));
    } else if (lang === 'en') {
      // Si aún no cargó el combo de Google, recargar aplicando la cookie
      window.location.reload();
    }
  }

  function updateSwitcherButtons(activeLang) {
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      const btnLang = btn.getAttribute('data-lang-btn');
      if (btnLang === activeLang) {
        btn.className = 'px-2 py-1 rounded-lg bg-blue-600 text-white font-bold transition-colors';
      } else {
        btn.className = 'px-2 py-1 rounded-lg text-slate-400 hover:text-white font-semibold transition-colors';
      }
    });
  }

  function renderLanguageSwitchers() {
    const current = getSavedLang();
    updateDocumentLanguage(current);
    document.querySelectorAll('[data-lang-switcher]').forEach((container) => {
      container.classList.add('notranslate');
      container.innerHTML = `
        <div class="inline-flex items-center bg-slate-800/90 border border-slate-700/80 rounded-xl p-0.5 text-[11px] flex-shrink-0" title="Cambiar idioma / Switch language" aria-label="Cambiar idioma / Switch language">
          <button type="button" data-lang-btn="es" aria-label="Cambiar a español">ES</button>
          <button type="button" data-lang-btn="en" aria-label="Switch to English">EN</button>
        </div>
      `;
      container.querySelectorAll('[data-lang-btn]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = btn.getAttribute('data-lang-btn');
          if (target === 'es' && getSavedLang() === 'en') {
            localStorage.setItem(LANG_KEY, 'es');
            setGoogTransCookie('es');
            updateDocumentLanguage('es');
            window.location.reload();
          } else {
            applyGoogleLanguage(target);
          }
        });
      });
    });
    updateSwitcherButtons(current);
  }

  // Aplicar cookie inicial antes de cargar Google Translate
  const initialLang = getSavedLang();
  updateDocumentLanguage(initialLang);
  setGoogTransCookie(initialLang);

  function initializeGoogleTranslate() {
    if (!window.google || !window.google.translate) return;
    new window.google.translate.TranslateElement(
      {
        pageLanguage: 'es',
        includedLanguages: 'es,en',
        autoDisplay: false,
      },
      'google_translate_element'
    );

    if (getSavedLang() === 'en') {
      setTimeout(() => {
        const select = document.querySelector('.goog-te-combo');
        if (select && select.value !== 'en') {
          select.value = 'en';
          select.dispatchEvent(new Event('change'));
        }
      }, 350);
    }
  }

  // Callback global requerido por Google Translate
  window.googleTranslateElementInit = function () {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initializeGoogleTranslate, { once: true });
    } else {
      initializeGoogleTranslate();
    }
  };

  // Cargar script oficial gratuito de Google Translate
  const gtScript = document.createElement('script');
  gtScript.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
  gtScript.async = true;
  document.head.appendChild(gtScript);
})();

