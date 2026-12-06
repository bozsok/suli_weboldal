/**
 * Nagykőrösi Petőfi Sándor Általános Iskola - Fő JavaScript (main.js)
 * Tiszta, natív Vanilla JS, függőségek nélkül.
 */

document.addEventListener('DOMContentLoaded', () => {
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
    // -------------------------------------------------------------
    document.querySelectorAll('.js-expand-card').forEach(button => {
        button.addEventListener('click', (e) => {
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
    });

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

