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

    function openModal() {
        if (calendarModal) {
            calendarModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    function closeModal() {
        if (calendarModal) {
            calendarModal.classList.remove('active');
            document.body.style.overflow = '';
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
    // 4. Fejléc árnyék gördítéskor
    // -------------------------------------------------------------
    const header = document.querySelector('.app-header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 20) {
                header.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
            } else {
                header.style.boxShadow = 'none';
            }
        });
    }
});

