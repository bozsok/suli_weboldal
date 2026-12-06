<?php
/**
 * Közös Lábléc & Modálok (footer.php)
 * Nagykőrösi Petőfi Sándor Általános Iskola
 */
if (!isset($base_url)) {
    $base_url = '';
}
?>
    </div> <!-- /.app-layout vége -->

    <!-- Teljes szélességű Lábléc -->
    <footer class="app-footer">
        <div class="footer-container">
            <div class="footer-info">
                <h2>Nagykőrösi Petőfi Sándor Általános Iskola</h2>
                <p>2750 Nagykőrös, Vadas utca 4. | Telefon: +36 30 752-3046 | E-mail: petofisandor.nagykoros@cegleditk.hu</p>
                <p class="footer-copyright">© <?php echo date('Y'); ?> Nagykőrösi Petőfi Sándor Általános Iskola. Minden jog fenntartva.</p>
            </div>
            <div class="footer-links">
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" class="footer-link-pill">Facebook</a>
                <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" class="footer-link-pill">YouTube</a>
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" class="footer-link-pill">Instagram</a>
                <a href="<?php echo $base_url; ?>tudastar/letoltesek.php#adatvedelem" class="footer-link-pill">Adatvédelem</a>
                <a href="<?php echo $base_url; ?>iskolank/tortenetunk.php" class="footer-link-pill">Impresszum</a>
            </div>
        </div>
    </footer>

    <!-- Eseménynaptár Modal Ablak (Zsuzsi 4. pontja: teljes értékű naptár modal importtal) -->
    <div class="modal-overlay" id="calendar-modal" role="dialog" aria-modal="true" aria-labelledby="modal-calendar-title">
        <div class="modal-dialog sticker-card">
            <div class="modal-header">
                <h3 id="modal-calendar-title">
                    <span class="material-symbols-outlined">calendar_month</span>
                    Iskolai eseménynaptár
                </h3>
                <button type="button" class="modal-close-btn js-close-modal" aria-label="Ablak bezárása">
                    <span class="material-symbols-outlined">close</span>
                </button>
            </div>
            <div class="modal-body">
                <p>Tekintse meg az aktuális félév legfontosabb iskolai eseményeit, szüneteit és rendezvényeit!</p>
                
                <div class="calendar-events-box">
                    <h4 class="calendar-events-title">
                        <span class="material-symbols-outlined">event</span>
                        Közelgő kiemelt események
                    </h4>
                    <ul class="calendar-events-list">
                        <li class="calendar-event-item">
                            <strong>Papírgyűjtés (őszi akció)</strong>
                            <span>2026. szept. 15. 08:00</span>
                        </li>
                        <li class="calendar-event-item">
                            <strong>Ismerkedj velünk keddenként! (ovis program)</strong>
                            <span>Minden kedden 16:30</span>
                        </li>
                        <li class="calendar-event-item">
                            <strong>Őszi szünet kezdete</strong>
                            <span>2026. okt. 28.</span>
                        </li>
                        <li class="calendar-event-item">
                            <strong>Szalagavató és iskolai bál</strong>
                            <span>2026. nov. 15. 17:00</span>
                        </li>
                    </ul>
                </div>

                <div class="modal-actions">
                    <a href="<?php echo $base_url; ?>tudastar/tanev-rendje.php" class="btn-tactile btn-outline">
                        <span class="material-symbols-outlined">menu_book</span>
                        Teljes tanév rendje
                    </a>
                    <button type="button" class="btn-tactile btn-tertiary js-info-modal-trigger" data-modal-title="Naptár importálása (.ics)" data-modal-message="A naptár importálása (iCal / Google Naptár fájl) hamarosan elérhető lesz!">
                        <span class="material-symbols-outlined">download</span>
                        Naptár importálása (.ics)
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- Központi Értesítő Modal (natív alert() helyett) -->
    <div class="modal-overlay modal-layer-top" id="info-modal" role="dialog" aria-modal="true" aria-labelledby="info-modal-title">
        <div class="modal-dialog sticker-card">
            <div class="modal-header">
                <h3 id="info-modal-title">
                    <span class="material-symbols-outlined">info</span>
                    <span id="info-modal-title-text">Tájékoztatás</span>
                </h3>
                <button type="button" class="modal-close-btn js-close-info-modal" aria-label="Ablak bezárása">
                    <span class="material-symbols-outlined">close</span>
                </button>
            </div>
            <div class="modal-body">
                <p id="info-modal-message"></p>
                <div class="modal-actions">
                    <button type="button" class="btn-tactile btn-primary js-close-info-modal">Rendben</button>
                </div>
            </div>
        </div>
    </div>

    <!-- Központi Lightbox Galéria-megtekintő Modal (bárhol használható az oldalon) -->
    <div class="modal-overlay lightbox-overlay" id="lightbox-modal" role="dialog" aria-modal="true" aria-label="Képnagyító galéria">
        <div class="lightbox-shell">
            <div class="lightbox-topbar">
                <span class="lightbox-counter" id="lightbox-counter">1 / 1</span>
                <button type="button" class="modal-close-btn js-close-lightbox" aria-label="Bezárás">
                    <span class="material-symbols-outlined">close</span>
                </button>
            </div>
            <div class="lightbox-stage">
                <button type="button" class="lightbox-nav-btn lightbox-prev" id="lightbox-prev" aria-label="Előző kép">
                    <span class="material-symbols-outlined">chevron_left</span>
                </button>
                <img src="" alt="Nagyított kép" class="lightbox-img" id="lightbox-img">
                <button type="button" class="lightbox-nav-btn lightbox-next" id="lightbox-next" aria-label="Következő kép">
                    <span class="material-symbols-outlined">chevron_right</span>
                </button>
            </div>
        </div>
    </div>

    <!-- Kijelentkezés Megerősítése Modal -->
    <div class="modal-overlay" id="logout-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="logout-confirm-title">
        <div class="modal-dialog sticker-card">
            <div class="modal-header">
                <h3 id="logout-confirm-title">
                    <span class="material-symbols-outlined">logout</span>
                    Kijelentkezés megerősítése
                </h3>
                <button type="button" class="modal-close-btn js-close-logout-modal" aria-label="Bezárás">
                    <span class="material-symbols-outlined">close</span>
                </button>
            </div>
            <div class="modal-body">
                <p>Biztosan ki szeretnél jelentkezni az adminisztrációs felületről?</p>
                <div class="modal-actions">
                    <button type="button" class="btn-tactile btn-outline js-close-logout-modal">Mégse</button>
                    <button type="button" class="btn-tactile btn-danger" id="btn-confirm-logout">
                        <span class="material-symbols-outlined">logout</span>
                        <span>Kijelentkezés</span>
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- Vissza az oldal tetejére gomb -->
    <button type="button" class="scroll-top-btn" id="scroll-top-btn" aria-label="Vissza az oldal tetejére" title="Vissza az oldal tetejére">
        <span class="material-symbols-outlined">arrow_upward</span>
    </button>

    <!-- Fő JavaScript fájl -->
    <script src="<?php echo $base_url; ?>assets/js/main.js"></script>
</body>
</html>

