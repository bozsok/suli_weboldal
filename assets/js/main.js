/**
 * Nagykőrösi Petőfi Sándor Általános Iskola - Fő JavaScript (main.js)
 * Tiszta, natív Vanilla JS, függőségek nélkül.
 */

document.addEventListener('DOMContentLoaded', () => {
    // -------------------------------------------------------------
    // 0. Admin munkamenet (sessionStorage – ablak bezárásáig / kijelentkezésig aktív)
    // -------------------------------------------------------------
    const SESSION_KEY = 'petofi_admin_session';

    function getAdminSession() {
        try {
            const raw = sessionStorage.getItem(SESSION_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }

    const adminSession = getAdminSession();
    const loginForm = document.getElementById('admin-login-form');

    if (loginForm) {
        if (adminSession) {
            window.location.replace('index.php');
            return;
        }
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const usernameInput = document.getElementById('login-username');
            const username = (usernameInput && usernameInput.value.trim()) || 'admin';
            sessionStorage.setItem(SESSION_KEY, JSON.stringify({
                username,
                loggedInAt: Date.now()
            }));
            window.location.href = 'index.php';
        });
    }

    if (document.body.classList.contains('admin-body') && !adminSession) {
        window.location.replace('login.php');
        return;
    }

    const publicAdminBar = document.getElementById('public-admin-bar');
    if (publicAdminBar && adminSession) {
        document.body.classList.add('has-admin-bar');
        publicAdminBar.classList.add('is-visible');

        const userSpan = document.getElementById('public-admin-user');
        if (userSpan) {
            userSpan.textContent = `Bejelentkezve: ${adminSession.username}`;
        }

        const authBtn = document.getElementById('header-auth-btn');
        const authIcon = document.getElementById('header-auth-icon');
        const authLabel = document.getElementById('header-auth-label');
        if (authBtn && authBtn.dataset.adminHref) {
            authBtn.setAttribute('href', authBtn.dataset.adminHref);
            if (authIcon) authIcon.textContent = 'admin_panel_settings';
            if (authLabel) authLabel.textContent = 'Adminisztrációs felület';
        }
    }

    const logoutModal = document.getElementById('logout-confirm-modal');
    const btnConfirmLogout = document.getElementById('btn-confirm-logout');
    let pendingLogoutRedirect = 'index.php';

    function openLogoutModal(redirectUrl) {
        pendingLogoutRedirect = redirectUrl || 'index.php';
        if (!logoutModal) {
            sessionStorage.removeItem(SESSION_KEY);
            window.location.href = pendingLogoutRedirect;
            return;
        }
        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
        document.documentElement.style.setProperty('--scrollbar-width', `${scrollbarWidth}px`);
        document.body.classList.add('is-scroll-locked');
        logoutModal.classList.add('active');
    }

    function closeLogoutModal() {
        if (!logoutModal || !logoutModal.classList.contains('active')) return;
        logoutModal.classList.remove('active');
        setTimeout(() => {
            if (!document.querySelector('.modal-overlay.active')) {
                document.body.classList.remove('is-scroll-locked');
                document.documentElement.style.removeProperty('--scrollbar-width');
            }
        }, 250);
    }

    document.querySelectorAll('.js-admin-logout').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            openLogoutModal(btn.dataset.redirect || 'index.php');
        });
    });

    if (btnConfirmLogout) {
        btnConfirmLogout.addEventListener('click', () => {
            sessionStorage.removeItem(SESSION_KEY);
            window.location.href = pendingLogoutRedirect;
        });
    }

    document.querySelectorAll('.js-close-logout-modal').forEach(btn => {
        btn.addEventListener('click', closeLogoutModal);
    });

    if (logoutModal) {
        logoutModal.addEventListener('click', (e) => {
            if (e.target === logoutModal) closeLogoutModal();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && logoutModal && logoutModal.classList.contains('active')) {
            closeLogoutModal();
        }
    });

    // -------------------------------------------------------------
    // 1. Sötét / Világos mód (Dark Mode) kezelése
    // -------------------------------------------------------------
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    const currentTheme = localStorage.getItem('petofi_theme') || 'light';

    function applyTheme(theme) {
        if (theme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
            if (themeIcon) themeIcon.textContent = 'light_mode';
        } else {
            document.documentElement.removeAttribute('data-theme');
            if (themeIcon) themeIcon.textContent = 'dark_mode';
        }
    }

    applyTheme(currentTheme);

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
            const newTheme = isDark ? 'light' : 'dark';
            localStorage.setItem('petofi_theme', newTheme);
            applyTheme(newTheme);
        });
    }

    // -------------------------------------------------------------
    // 2. Facebook-szerű Hírkártya kibontás / összecsukás (Zsuzsi 8. pontja)
    //    Eseménydelegálással a dinamikusan betöltött hírekhez is
    // -------------------------------------------------------------
    document.addEventListener('click', (e) => {
        const button = e.target.closest('.js-expand-card');
        if (!button) return;

        e.preventDefault();
        const card = button.closest('.news-card');
        if (!card) return;

        const isExpanded = card.classList.toggle('expanded');
        const labelSpan = button.querySelector('.btn-label');
        const iconSpan = button.querySelector('.material-symbols-outlined');

        if (labelSpan) {
            labelSpan.textContent = isExpanded ? 'Kevesebb' : 'Esemény részletei';
        }
        if (iconSpan) {
            iconSpan.textContent = isExpanded ? 'expand_less' : 'arrow_forward';
        }
    });

    // -------------------------------------------------------------
    // 2/b. Főoldali dinamikus hírfolyam betöltése (data/news/<tanév>.json)
    // -------------------------------------------------------------
    const dynamicFeed = document.getElementById('dynamic-news-feed');
    if (dynamicFeed) {
        const escapeHtml = (str) => String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');

        const formatRichText = (raw) => {
            const str = String(raw || '').trim();
            if (!str) return '';
            if (!/<[a-z][\s\S]*>/i.test(str)) {
                return escapeHtml(str).replace(/\n/g, '<br>');
            }

            const allowedTags = new Set([
                'B', 'STRONG', 'I', 'EM', 'U', 'SUB', 'SUP',
                'UL', 'OL', 'LI', 'P', 'DIV', 'BR', 'BLOCKQUOTE', 'A', 'SPAN'
            ]);
            const allowedClassRegex = /^(rt-pt-(8|9|10|11|12|14|16|18|20|22|24|26|28|36|48|72)|rt-font-(roboto|merriweather|caveat|mono))$/;

            const tpl = document.createElement('template');
            tpl.innerHTML = str;

            const cleanNode = (node) => {
                for (const child of Array.from(node.childNodes)) {
                    if (child.nodeType === Node.ELEMENT_NODE) {
                        const tag = child.tagName.toUpperCase();
                        if (!allowedTags.has(tag)) {
                            if (tag === 'SCRIPT' || tag === 'STYLE') {
                                child.remove();
                            } else {
                                cleanNode(child);
                                while (child.firstChild) {
                                    node.insertBefore(child.firstChild, child);
                                }
                                child.remove();
                            }
                            continue;
                        }
                        for (const attr of Array.from(child.attributes)) {
                            const name = attr.name.toLowerCase();
                            if (tag === 'A' && name === 'href') {
                                if (!/^https?:\/\//i.test(attr.value.trim())) {
                                    child.removeAttribute('href');
                                }
                            } else if (tag === 'SPAN' && name === 'class') {
                                const safe = attr.value.split(/\s+/).filter(c => allowedClassRegex.test(c));
                                if (safe.length > 0) child.setAttribute('class', safe.join(' '));
                                else child.removeAttribute('class');
                            } else {
                                child.removeAttribute(attr.name);
                            }
                        }
                        if (tag === 'A' && child.hasAttribute('href')) {
                            child.setAttribute('target', '_blank');
                            child.setAttribute('rel', 'noopener noreferrer');
                        }
                        cleanNode(child);
                    }
                }
            };

            cleanNode(tpl.content);
            const wrap = document.createElement('div');
            wrap.appendChild(tpl.content.cloneNode(true));
            return wrap.innerHTML.trim();
        };

        fetch('api/news.php')
            .then(res => res.ok ? res.json() : null)
            .then(data => {
                if (!data || !Array.isArray(data.news)) return;
                const published = data.news.filter(item => item.status === 'published');
                if (published.length === 0) {
                    dynamicFeed.innerHTML = '<article class="news-card sticker-card"><div class="news-card-body"><p class="news-card-text">Jelenleg nincs közzétett hír ebben a tanévben.</p></div></article>';
                    return;
                }

                dynamicFeed.innerHTML = published.map(item => {
                    const accentClass = item.accent && item.accent !== 'primary' ? `border-${item.accent}` : '';
                    const starClass = `star-${item.accent || 'primary'}`;
                    const avatarClass = item.accent === 'secondary' ? 'avatar-tertiary' : '';
                    const btnClass = item.accent === 'tertiary' ? 'btn-tertiary' : 'btn-secondary';
                    const summaryHtml = formatRichText(item.summary);
                    const detailsHtml = item.details ? formatRichText(item.details) : '';

                    const headerHtml = `
                        <div class="news-card-header">
                            <div class="news-card-avatar ${avatarClass}">
                                <span class="material-symbols-outlined">${escapeHtml(item.avatarIcon || 'school')}</span>
                            </div>
                            <div>
                                <div class="news-card-author">${escapeHtml(item.author)}</div>
                                <div class="news-card-meta">${escapeHtml(item.publishDate)} • ${escapeHtml(item.category)}</div>
                            </div>
                        </div>
                    `;

                    const galleryList = Array.isArray(item.gallery) ? item.gallery.filter(Boolean) : [];
                    const attachmentsList = Array.isArray(item.attachments) ? item.attachments.filter(a => a && a.label && a.url) : [];
                    const lbGroup = escapeHtml(item.id || 'news');
                    const hasCoverLink = Boolean(item.imageLink);

                    const galleryHtml = galleryList.length > 0 ? `
                        <div class="news-card-gallery">
                            ${galleryList.map((gSrc, idx) => `
                                <button type="button" class="news-card-gallery-thumb" data-lightbox-group="${lbGroup}" data-lightbox-src="${escapeHtml(gSrc)}" data-lightbox-index="${(item.template !== 'E' && item.image && !hasCoverLink) ? idx + 1 : idx}" aria-label="Kép nagyítása">
                                    <img src="${escapeHtml(gSrc)}" alt="${escapeHtml(item.title)} – fotó ${idx + 2}">
                                </button>
                            `).join('')}
                        </div>
                    ` : '';

                    const attachmentsHtml = attachmentsList.length > 0 ? `
                        <div class="news-card-attachments">
                            ${attachmentsList.map(att => {
                                const icon = att.isPdf ? 'picture_as_pdf' : (att.mode === 'download' ? 'download' : 'open_in_new');
                                const linkAttrs = att.mode === 'download'
                                    ? ' download'
                                    : ' target="_blank" rel="noopener noreferrer"';
                                return `<a href="${escapeHtml(att.url)}" class="news-attachment-btn"${linkAttrs}><span class="material-symbols-outlined">${icon}</span><span>${escapeHtml(att.label)}</span></a>`;
                            }).join('')}
                        </div>
                    ` : '';

                    const extraHtml = (detailsHtml || galleryHtml) ? `
                        <div class="news-card-extra">
                            ${detailsHtml ? `<div class="news-card-text">${detailsHtml}</div>` : ''}
                            ${galleryHtml}
                            ${attachmentsHtml}
                        </div>
                        <button type="button" class="btn-tactile ${btnClass} js-expand-card news-card-action">
                            <span class="btn-label">Esemény részletei</span>
                            <span class="material-symbols-outlined">arrow_forward</span>
                        </button>
                    ` : attachmentsHtml;

                    const textHtml = `
                        <h3 class="news-card-title">${escapeHtml(item.title)}</h3>
                        <div class="news-card-text">${summaryHtml}</div>
                        ${extraHtml}
                    `;

                    const editBtnHtml = adminSession ? `
                        <a href="admin/fooldal.php?edit=${encodeURIComponent(item.id)}" class="admin-quick-edit-btn" title="Hír szerkesztése" aria-label="Hír szerkesztése">
                            <span class="material-symbols-outlined">edit</span>
                        </a>
                    ` : '';

                    const isCoverPdf = hasCoverLink && item.imageLink.toLowerCase().endsWith('.pdf');
                    const coverBadgeHtml = hasCoverLink ? `
                        <span class="news-media-link-badge">
                            <span class="material-symbols-outlined">${isCoverPdf ? 'picture_as_pdf' : 'open_in_new'}</span>
                            <span>${isCoverPdf ? 'PDF megnyitása' : 'Megnyitás'}</span>
                        </span>
                    ` : '';

                    const buildMediaHtml = (mediaClass) => {
                        if (!item.image) return '';
                        if (hasCoverLink) {
                            return `<a href="${escapeHtml(item.imageLink)}" target="_blank" rel="noopener noreferrer" class="${mediaClass} is-clickable has-link" title="${isCoverPdf ? 'PDF megnyitása új lapon' : 'Hivatkozás megnyitása új lapon'}"><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}">${coverBadgeHtml}</a>`;
                        }
                        return `<div class="${mediaClass} is-clickable" data-lightbox-group="${lbGroup}" data-lightbox-src="${escapeHtml(item.image)}" data-lightbox-index="0"><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}"></div>`;
                    };

                    if (item.template === 'E') {
                        return `
                            <article class="news-card ${accentClass} sticker-card card-pop">
                                ${editBtnHtml}
                                <span class="material-symbols-outlined sticker-badge-star ${starClass}">star</span>
                                ${headerHtml}
                                <div class="news-card-body">${textHtml}</div>
                            </article>
                        `;
                    }

                    if (item.template === 'D') {
                        return `
                            <article class="news-card ${accentClass} sticker-card card-pop">
                                ${editBtnHtml}
                                <span class="material-symbols-outlined sticker-badge-star ${starClass}">star</span>
                                ${headerHtml}
                                <div class="news-card-body">${textHtml}</div>
                                ${buildMediaHtml('news-card-media')}
                            </article>
                        `;
                    }

                    if ((item.template === 'B' || item.template === 'C') && item.image) {
                        const splitClass = item.template === 'C' ? 'news-card-split split-left-img' : 'news-card-split';
                        const mediaBlock = buildMediaHtml('news-card-split-media');
                        const bodyBlock = `<div class="news-card-split-body">${textHtml}</div>`;
                        return `
                            <article class="news-card ${accentClass} sticker-card card-pop">
                                ${editBtnHtml}
                                <span class="material-symbols-outlined sticker-badge-star ${starClass}">star</span>
                                ${headerHtml}
                                <div class="${splitClass}">
                                    ${item.template === 'C' ? mediaBlock + bodyBlock : bodyBlock + mediaBlock}
                                </div>
                            </article>
                        `;
                    }

                    return `
                        <article class="news-card ${accentClass} sticker-card card-pop">
                            ${editBtnHtml}
                            <span class="material-symbols-outlined sticker-badge-star ${starClass}">star</span>
                            ${headerHtml}
                            ${buildMediaHtml('news-card-media')}
                            <div class="news-card-body">${textHtml}</div>
                        </article>
                    `;
                }).join('');
            })
            .catch(() => {
                // Hálózati hiba esetén a beágyazott tartalom marad látható
            });
    }

    // -------------------------------------------------------------
    // 3. Eseménynaptár Modal ablak kezelése (Zsuzsi 4. pontja)
    // -------------------------------------------------------------
    const calendarModal = document.getElementById('calendar-modal');
    const openCalendarBtns = document.querySelectorAll('.js-open-calendar');
    const closeCalendarBtns = document.querySelectorAll('.js-close-modal');

    let modalCloseTimer = null;

    function lockBodyScroll() {
        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
        document.documentElement.style.setProperty('--scrollbar-width', `${scrollbarWidth}px`);
        document.body.classList.add('is-scroll-locked');
    }

    function unlockBodyScroll() {
        document.body.classList.remove('is-scroll-locked');
        document.documentElement.style.removeProperty('--scrollbar-width');
    }

    function openModal() {
        if (calendarModal) {
            if (modalCloseTimer) {
                clearTimeout(modalCloseTimer);
                modalCloseTimer = null;
            }
            lockBodyScroll();
            calendarModal.classList.add('active');
        }
    }

    function closeModal() {
        if (calendarModal) {
            calendarModal.classList.remove('active');
            modalCloseTimer = setTimeout(() => {
                unlockBodyScroll();
                modalCloseTimer = null;
            }, 250);
        }
    }

    openCalendarBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            openModal();
        });
    });

    closeCalendarBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            closeModal();
        });
    });

    if (calendarModal) {
        calendarModal.addEventListener('click', (e) => {
            if (e.target === calendarModal) {
                closeModal();
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && calendarModal && calendarModal.classList.contains('active')) {
            closeModal();
        }
    });

    // -------------------------------------------------------------
    // 3/b. Központi Lightbox Galéria-megtekintő (bárhol működik data-lightbox-src alapján)
    // -------------------------------------------------------------
    const lightboxModal = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCounter = document.getElementById('lightbox-counter');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');

    let lbImages = [];
    let lbIndex = 0;

    function updateLightboxView() {
        if (!lightboxImg || lbImages.length === 0) return;
        lightboxImg.src = lbImages[lbIndex];
        if (lightboxCounter) {
            lightboxCounter.textContent = `${lbIndex + 1} / ${lbImages.length}`;
        }
        const single = lbImages.length <= 1;
        if (lightboxPrev) lightboxPrev.classList.toggle('is-hidden', single);
        if (lightboxNext) lightboxNext.classList.toggle('is-hidden', single);
    }

    function openLightbox(images, startIndex) {
        if (!lightboxModal || images.length === 0) return;
        lbImages = images;
        lbIndex = Math.max(0, Math.min(startIndex, images.length - 1));
        updateLightboxView();
        lockBodyScroll();
        lightboxModal.classList.add('active');
    }

    function closeLightbox() {
        if (!lightboxModal || !lightboxModal.classList.contains('active')) return;
        lightboxModal.classList.remove('active');
        setTimeout(() => {
            unlockBodyScroll();
        }, 250);
    }

    document.addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-lightbox-src]');
        if (!trigger || !lightboxModal) return;
        e.preventDefault();

        const group = trigger.dataset.lightboxGroup;
        if (group) {
            const nodes = Array.from(document.querySelectorAll(`[data-lightbox-group="${CSS.escape(group)}"][data-lightbox-src]`));
            const images = nodes.map(n => n.dataset.lightboxSrc).filter(Boolean);
            const idx = nodes.indexOf(trigger);
            openLightbox(images, idx >= 0 ? idx : 0);
        } else {
            openLightbox([trigger.dataset.lightboxSrc], 0);
        }
    });

    if (lightboxPrev) {
        lightboxPrev.addEventListener('click', () => {
            if (lbImages.length <= 1) return;
            lbIndex = (lbIndex - 1 + lbImages.length) % lbImages.length;
            updateLightboxView();
        });
    }

    if (lightboxNext) {
        lightboxNext.addEventListener('click', () => {
            if (lbImages.length <= 1) return;
            lbIndex = (lbIndex + 1) % lbImages.length;
            updateLightboxView();
        });
    }

    document.querySelectorAll('.js-close-lightbox').forEach(btn => {
        btn.addEventListener('click', closeLightbox);
    });

    if (lightboxModal) {
        lightboxModal.addEventListener('click', (e) => {
            if (e.target === lightboxModal) closeLightbox();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (!lightboxModal || !lightboxModal.classList.contains('active')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft' && lbImages.length > 1) {
            lbIndex = (lbIndex - 1 + lbImages.length) % lbImages.length;
            updateLightboxView();
        }
        if (e.key === 'ArrowRight' && lbImages.length > 1) {
            lbIndex = (lbIndex + 1) % lbImages.length;
            updateLightboxView();
        }
    });

    // -------------------------------------------------------------
    // 3/c. Központi Értesítő Modal (natív alert() helyett)
    // -------------------------------------------------------------
    const infoModal = document.getElementById('info-modal');
    const infoModalTitle = document.getElementById('info-modal-title-text');
    const infoModalMsg = document.getElementById('info-modal-message');

    function openInfoModal(title, message) {
        if (!infoModal) return;
        if (infoModalTitle) infoModalTitle.textContent = title || 'Tájékoztatás';
        if (infoModalMsg) infoModalMsg.textContent = message || '';
        lockBodyScroll();
        infoModal.classList.add('active');
    }

    function closeInfoModal() {
        if (!infoModal || !infoModal.classList.contains('active')) return;
        infoModal.classList.remove('active');
        setTimeout(() => {
            if (!document.querySelector('.modal-overlay.active')) {
                unlockBodyScroll();
            }
        }, 250);
    }

    document.addEventListener('click', (e) => {
        const trigger = e.target.closest('.js-info-modal-trigger');
        if (!trigger) return;
        e.preventDefault();
        openInfoModal(trigger.dataset.modalTitle, trigger.dataset.modalMessage);
    });

    document.querySelectorAll('.js-close-info-modal').forEach(btn => {
        btn.addEventListener('click', closeInfoModal);
    });

    if (infoModal) {
        infoModal.addEventListener('click', (e) => {
            if (e.target === infoModal) closeInfoModal();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && infoModal && infoModal.classList.contains('active')) {
            closeInfoModal();
        }
    });

    // -------------------------------------------------------------
    // 4. Mobil fiókmenü (Drawer) nyitása és bezárása
    // -------------------------------------------------------------
    const mobileMenuBtn = document.getElementById('mobile-menu-toggle');
    const sidebar = document.querySelector('.app-sidebar');
    const mobileBackdrop = document.getElementById('mobile-nav-backdrop');

    function closeMobileMenu() {
        if (sidebar) sidebar.classList.remove('is-open');
        if (mobileBackdrop) mobileBackdrop.classList.remove('is-open');
        if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'false');
        unlockBodyScroll();
    }

    if (mobileMenuBtn && sidebar) {
        mobileMenuBtn.addEventListener('click', () => {
            const isOpen = sidebar.classList.toggle('is-open');
            if (mobileBackdrop) mobileBackdrop.classList.toggle('is-open', isOpen);
            mobileMenuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            if (isOpen) {
                lockBodyScroll();
            } else {
                unlockBodyScroll();
            }
        });
    }

    if (mobileBackdrop) {
        mobileBackdrop.addEventListener('click', closeMobileMenu);
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && sidebar && sidebar.classList.contains('is-open')) {
            closeMobileMenu();
        }
    });

    // -------------------------------------------------------------
    // 5. Fejléc árnyék & Vissza a tetejére gomb gördítéskor
    // -------------------------------------------------------------
    const header = document.querySelector('.app-header');
    const scrollTopBtn = document.getElementById('scroll-top-btn');
    const SCROLL_TOP_THRESHOLD = 300;

    function handleScroll() {
        const scrollY = window.scrollY;

        if (header) {
            header.classList.toggle('is-scrolled', scrollY > 20);
        }

        if (scrollTopBtn) {
            scrollTopBtn.classList.toggle('is-visible', scrollY > SCROLL_TOP_THRESHOLD);
        }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
});

