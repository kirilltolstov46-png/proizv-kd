// ==========================================================================
// app.js — Интерактивная логика сайта инженера-конструктора (proizv-kd.ru)
// Работает совместно с глобальным массивом PORTFOLIO_PROJECTS из projects.js
// ==========================================================================

(function () {
  'use strict';

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function createFallbackSvgDataUri(title, categoryName) {
    const safeCat = (categoryName || 'Проект КБ').slice(0, 32);
    const safeTitle = (title || 'Чертежи и 3D-модель').slice(0, 42);
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
        <defs>
          <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#CBD5E1" stroke-width="0.8"/>
          </pattern>
        </defs>
        <rect width="640" height="400" fill="#F1F5F9"/>
        <rect width="640" height="400" fill="url(#grid)"/>
        <rect x="20" y="20" width="600" height="360" fill="none" stroke="#1F4E78" stroke-width="1.5"/>
        <rect x="400" y="320" width="220" height="60" fill="#FFFFFF" stroke="#1F4E78" stroke-width="1.5"/>
        <line x1="400" y1="350" x2="620" y2="350" stroke="#1F4E78" stroke-width="1"/>
        <text x="412" y="340" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="11" font-weight="700" fill="#1F4E78">ЕСКД • КОМПАС-3D • DXF</text>
        <text x="412" y="369" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="11" fill="#475569">${safeCat}</text>
        <g transform="translate(320, 175)" stroke="#1F4E78" stroke-width="2" fill="none">
          <polygon points="0,-55 65,-20 65,45 0,80 -65,45 -65,-20" fill="#EBF4FF" fill-opacity="0.7"/>
          <polyline points="-65,-20 0,15 65,-20"/>
          <line x1="0" y1="15" x2="0" y2="80"/>
          <line x1="-95" y1="0" x2="95" y2="0" stroke="#2B6CB0" stroke-width="1" stroke-dasharray="6,4"/>
          <line x1="0" y1="-80" x2="0" y2="100" stroke="#2B6CB0" stroke-width="1" stroke-dasharray="6,4"/>
        </g>
        <text x="320" y="292" text-anchor="middle" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" fill="#1E293B">${safeTitle}</text>
      </svg>
    `.trim();
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  // ========================================================================
  // 1. ОТРИСОВКА И ФИЛЬТРАЦИЯ ПОРТФОЛИО (#portfolioGrid)
  // ========================================================================
  function initPortfolio() {
    const grid = document.getElementById('portfolioGrid');
    const filterButtons = document.querySelectorAll('.filter-btn[data-filter]');
    const projects = typeof PORTFOLIO_PROJECTS !== 'undefined' && Array.isArray(PORTFOLIO_PROJECTS)
      ? PORTFOLIO_PROJECTS
      : [];

    if (!grid) return;

    function renderProjects(filterCode) {
      const filtered = !filterCode || filterCode === 'all'
        ? projects
        : projects.filter(function (item) {
            return item.category === filterCode;
          });

      if (filtered.length === 0) {
        grid.innerHTML = '<p style="color:#475569;grid-column:1/-1;">В данной категории проекты скоро будут добавлены.</p>';
        return;
      }

      grid.innerHTML = filtered.map(function (item) {
        const fallbackUri = createFallbackSvgDataUri(item.title, item.categoryName);
        const imgSrc = item.image ? escapeHtml(item.image) : fallbackUri;

        return `
          <article class="portfolio-card" data-category="${escapeHtml(item.category)}">
            <div class="portfolio-card__media">
              <span class="portfolio-card__tag">${escapeHtml(item.categoryName)}</span>
              <img
                src="${imgSrc}"
                alt="${escapeHtml(item.title)}"
                title="Нажмите, чтобы увеличить чертёж"
                style="cursor: zoom-in;"
                loading="lazy"
                onerror="this.onerror=null;this.src='${fallbackUri}';"
              />
            </div>
            <div class="portfolio-card__body">
              <h3 class="portfolio-card__title">${escapeHtml(item.title)}</h3>
              <p class="case-row"><strong>Задача:</strong> ${escapeHtml(item.task)}</p>
              <p class="case-row"><strong>Инженерное решение:</strong> ${escapeHtml(item.solution)}</p>
              <p class="case-result">Результат для цеха: ${escapeHtml(item.result)}</p>
            </div>
          </article>
        `;
      }).join('');
    }

    renderProjects('all');

    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const filterValue = btn.getAttribute('data-filter') || 'all';

        filterButtons.forEach(function (b) {
          b.classList.remove('active', 'is-active');
        });
        btn.classList.add('active');

        renderProjects(filterValue);
      });
    });
  }

  // ========================================================================
  // 2. ПЕРЕКЛЮЧЕНИЕ 5 ВКЛАДОК «ЧТО ВХОДИТ В КОМПЛЕКТ КД» (.doc-tab-btn -> .doc-panel)
  // ========================================================================
  function initDocTabs() {
    const docButtons = document.querySelectorAll('.tab-btn, .doc-tab-btn');
    const docPanels = document.querySelectorAll('.tab-panel, .doc-panel');

    if (!docButtons.length || !docPanels.length) return;

    docButtons.forEach(function (btn, index) {
      btn.addEventListener('click', function () {
        const targetSelector = btn.getAttribute('data-target') || btn.getAttribute('data-tab');

        docButtons.forEach(function (b) {
          b.classList.remove('active', 'is-active');
        });
        btn.classList.add('active');

        docPanels.forEach(function (panel, pIndex) {
          panel.classList.remove('active', 'is-active');
          if (targetSelector) {
            const cleanId = targetSelector.replace(/^#/, '');
            if (panel.id === cleanId || panel.getAttribute('data-panel') === cleanId) {
              panel.classList.add('active');
            }
          } else if (pIndex === index) {
            panel.classList.add('active');
          }
        });
      });
    });
  }

  // ========================================================================
  // 3. ПЕРЕКЛЮЧЕНИЕ 2 ВКЛАДОК «СТОИМОСТЬ» (.price-tab-btn -> #priceTabCad / #priceTabSoft)
  // ========================================================================
  function initPriceTabs() {
    const priceButtons = document.querySelectorAll('.price-tab-btn');
    const cadPanel = document.getElementById('priceTabCad');
    const softPanel = document.getElementById('priceTabSoft');

    if (!priceButtons.length) return;

    priceButtons.forEach(function (btn, index) {
      btn.addEventListener('click', function () {
        const target = (btn.getAttribute('data-target') || btn.getAttribute('data-tab') || '').replace(/^#/, '');

        priceButtons.forEach(function (b) {
          b.classList.remove('active', 'is-active');
        });
        btn.classList.add('active');

        if (cadPanel && softPanel) {
          cadPanel.classList.remove('active', 'is-active');
          softPanel.classList.remove('active', 'is-active');

          if (target === 'priceTabSoft' || (!target && index === 1)) {
            softPanel.classList.add('active');
          } else {
            cadPanel.classList.add('active');
          }
        }
      });
    });
  }

  // ========================================================================
  // 4. МОБИЛЬНОЕ БУРГЕР-МЕНЮ
  // ========================================================================
  function initMobileMenu() {
    const burgerBtn = document.getElementById('burgerBtn') || document.querySelector('.burger');
    const mobileMenu = document.getElementById('mobileMenu') || document.querySelector('.mobile-menu');

    if (!burgerBtn || !mobileMenu) return;

    function closeMenu() {
      mobileMenu.classList.remove('active', 'is-open');
      burgerBtn.classList.remove('active', 'is-open');
      burgerBtn.setAttribute('aria-expanded', 'false');
      mobileMenu.setAttribute('aria-hidden', 'true');
    }

    burgerBtn.addEventListener('click', function () {
      const isOpen = !mobileMenu.classList.contains('active') && !mobileMenu.classList.contains('is-open');
      if (isOpen) {
        mobileMenu.classList.add('active', 'is-open');
        burgerBtn.classList.add('active', 'is-open');
        burgerBtn.setAttribute('aria-expanded', 'true');
        mobileMenu.setAttribute('aria-hidden', 'false');
      } else {
        closeMenu();
      }
    });

    mobileMenu.querySelectorAll('a, button').forEach(function (el) {
      el.addEventListener('click', closeMenu);
    });
  }

  // ========================================================================
  // 5. МОДАЛЬНОЕ ОКНО ЗАЯВКИ (openModal / closeModal + Formspree)
  // ========================================================================
  function initModal() {
    const overlay = document.getElementById('modalOverlay') || document.getElementById('requestModal') || document.querySelector('.modal-overlay');
    const topicInput = document.getElementById('modalTopic') || document.getElementById('modalSubject');
    const topicLabel = document.getElementById('modalTopicLabel');
    const form = document.getElementById('requestForm') || (overlay ? overlay.querySelector('form') : null);
    const FORMSPREE_ENDPOINT = 'https://formspree.io/f/YOUR_FORM_ID';

    let statusBox = null;
    if (form) {
      statusBox = document.createElement('div');
      statusBox.id = 'formStatusMessage';
      statusBox.setAttribute('role', 'status');
      statusBox.setAttribute('aria-live', 'polite');
      statusBox.style.display = 'none';
      form.appendChild(statusBox);
    }

    function hideStatus() {
      if (!statusBox) return;
      statusBox.style.display = 'none';
      statusBox.textContent = '';
    }

    function showStatus(text, isError) {
      if (!statusBox) return;
      statusBox.textContent = text;
      statusBox.style.display = 'block';
      statusBox.style.marginTop = '12px';
      statusBox.style.padding = '12px 14px';
      statusBox.style.borderRadius = '8px';
      statusBox.style.fontSize = '14px';
      statusBox.style.lineHeight = '1.45';
      if (isError) {
        statusBox.style.backgroundColor = '#FEF2F2';
        statusBox.style.border = '1px solid #FECACA';
        statusBox.style.color = '#991B1B';
      } else {
        statusBox.style.backgroundColor = '#ECFDF5';
        statusBox.style.border = '1px solid #A7F3D0';
        statusBox.style.color = '#065F46';
      }
    }

    window.openModal = function (topic) {
      const selectedTopic = topic || 'Обсудить задачу';
      if (topicInput) topicInput.value = selectedTopic;
      if (topicLabel) topicLabel.textContent = selectedTopic;
      hideStatus();

      if (overlay) {
        overlay.classList.add('active', 'is-open');
        overlay.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      }
    };

    window.closeModal = function () {
      if (overlay) {
        overlay.classList.remove('active', 'is-open');
        overlay.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      }
    };

    if (overlay) {
      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) {
          window.closeModal();
        }
      });

      overlay.querySelectorAll('.modal__close, [data-close-modal]').forEach(function (btn) {
        btn.addEventListener('click', window.closeModal);
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        window.closeModal();
      }
    });

    if (form) {
      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        hideStatus();

        const submitBtn = form.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn ? submitBtn.textContent : 'Отправить заявку';

        const topicVal = (topicInput && topicInput.value.trim()) || 'Заявка с сайта proizv-kd.ru';
        const nameField = form.querySelector('[name="name"]') || document.getElementById('clientName');
        const contactField = form.querySelector('[name="contact"]') || document.getElementById('clientContact');
        const descField = form.querySelector('[name="message"], [name="description"], textarea') || document.getElementById('clientTask');

        const clientName = nameField ? nameField.value.trim() : '';
        const clientContact = contactField ? contactField.value.trim() : '';
        const clientTask = descField ? descField.value.trim() : '';

        const endpoint = (form.getAttribute('action') && form.getAttribute('action').indexOf('formspree.io') !== -1)
          ? form.getAttribute('action')
          : FORMSPREE_ENDPOINT;

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Отправка...';
        }

        try {
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              subject: topicVal,
              name: clientName,
              contact: clientContact,
              task: clientTask,
              _subject: 'Заявка с сайта proizv-kd.ru: ' + topicVal
            })
          });

          if (response.ok) {
            form.reset();
            if (topicInput) topicInput.value = topicVal;
            showStatus('Спасибо! Заявка успешно отправлена. Свяжусь с вами в ближайшее время.', false);
            setTimeout(function () {
              hideStatus();
              window.closeModal();
            }, 2500);
          } else {
            showStatus('Не удалось отправить заявку через форму. Пожалуйста, свяжитесь напрямую: +7 (983) 604-25-50 или tolstov_1998@bk.ru', true);
          }
        } catch (err) {
          showStatus('Ошибка сети при отправке заявки. Пожалуйста, свяжитесь напрямую: +7 (983) 604-25-50 или tolstov_1998@bk.ru', true);
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
          }
        }
      });
    }
  }

  // ========================================================================
  // 6. АВТОНОМНЫЙ ПОЛНОЭКРАННЫЙ ЛАЙТБОКС ДЛЯ ЧЕРТЕЖЕЙ И РЕНДЕРОВ (#kdLightbox)
  // ========================================================================
  function initLightbox() {
    const grid = document.getElementById('portfolioGrid');
    if (!grid) return;

    let lightbox = document.getElementById('kdLightbox');
    if (!lightbox) {
      lightbox = document.createElement('div');
      lightbox.id = 'kdLightbox';
      lightbox.setAttribute('role', 'dialog');
      lightbox.setAttribute('aria-modal', 'true');
      lightbox.setAttribute('aria-hidden', 'true');
      lightbox.style.cssText = [
        'display: none',
        'position: fixed',
        'inset: 0',
        'z-index: 9999',
        'background: rgba(15, 23, 42, 0.92)',
        'flex-direction: column',
        'align-items: center',
        'justify-content: center',
        'padding: 24px',
        'box-sizing: border-box',
        'cursor: zoom-out'
      ].join(';');

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.id = 'kdLightboxClose';
      closeBtn.setAttribute('aria-label', 'Закрыть просмотр');
      closeBtn.innerHTML = '&times;';
      closeBtn.style.cssText = [
        'position: fixed',
        'top: 18px',
        'right: 24px',
        'width: 48px',
        'height: 48px',
        'border: none',
        'border-radius: 50%',
        'background: rgba(255, 255, 255, 0.14)',
        'color: #FFFFFF',
        'font-size: 34px',
        'line-height: 1',
        'cursor: pointer',
        'display: flex',
        'align-items: center',
        'justify-content: center',
        'transition: background 0.2s ease'
      ].join(';');

      closeBtn.addEventListener('mouseenter', function () {
        closeBtn.style.background = 'rgba(255, 255, 255, 0.28)';
      });
      closeBtn.addEventListener('mouseleave', function () {
        closeBtn.style.background = 'rgba(255, 255, 255, 0.14)';
      });

      const img = document.createElement('img');
      img.id = 'kdLightboxImg';
      img.alt = '';
      img.style.cssText = [
        'max-width: 94vw',
        'max-height: 86vh',
        'object-fit: contain',
        'background: #FFFFFF',
        'border-radius: 6px',
        'box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5)',
        'cursor: default'
      ].join(';');

      const caption = document.createElement('div');
      caption.id = 'kdLightboxCaption';
      caption.style.cssText = [
        'margin-top: 14px',
        'color: #FFFFFF',
        'font-size: 16px',
        'line-height: 1.4',
        'text-align: center',
        'max-width: 90vw',
        'font-family: Inter, Segoe UI, Arial, sans-serif',
        'cursor: default'
      ].join(';');

      lightbox.appendChild(closeBtn);
      lightbox.appendChild(img);
      lightbox.appendChild(caption);
      document.body.appendChild(lightbox);
    }

    const lbImg = document.getElementById('kdLightboxImg');
    const lbCaption = document.getElementById('kdLightboxCaption');
    const lbClose = document.getElementById('kdLightboxClose');

    function openLightbox(src, titleText) {
      if (!src) return;
      lbImg.src = src;
      lbImg.alt = titleText || 'Увеличенный чертёж';
      lbCaption.textContent = titleText || '';
      lightbox.style.display = 'flex';
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    window.openLightbox = openLightbox;

    function closeLightbox() {
      if (lightbox.style.display === 'none') return;
      lightbox.style.display = 'none';
      lightbox.setAttribute('aria-hidden', 'true');
      lbImg.src = '';
      document.body.style.overflow = '';
    }

    document.addEventListener('click', function (e) {
      const targetImg = e.target.closest('.portfolio-card img, .js-lightbox-img, .doc-card__preview img');
      if (!targetImg) return;

      const card = targetImg.closest('.portfolio-card');
      const titleEl = card ? card.querySelector('.portfolio-card__title') : null;
      const projectTitle = titleEl ? titleEl.textContent.trim() : (targetImg.alt || '');

      openLightbox(targetImg.currentSrc || targetImg.src, projectTitle);
    });

    lbClose.addEventListener('click', function (e) {
      e.stopPropagation();
      closeLightbox();
    });

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lightbox.style.display === 'flex') {
        closeLightbox();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initPortfolio();
    initDocTabs();
    initPriceTabs();
    initMobileMenu();
    initModal();
    initLightbox();
  });
})();
