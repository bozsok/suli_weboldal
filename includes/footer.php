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
                <p>2750 Nagykőrös, Hősök tere 1. | Telefon: +36-53/350-058 | E-mail: titkarsag@petofi-nagykoros.hu</p>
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
                    Iskolai Eseménynaptár
                </h3>
                <button type="button" class="modal-close-btn js-close-modal" aria-label="Ablak bezárása">
                    <span class="material-symbols-outlined">close</span>
                </button>
            </div>
            <div class="modal-body">
                <p>Tekintse meg az aktuális félév legfontosabb iskolai eseményeit, szüneteit és rendezvényeit!</p>
                
                <div style="background-color: var(--color-surface-container); border-radius: var(--radius-md); padding: 20px; margin: 16px 0;">
                    <h4 style="color: var(--color-tertiary); margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
                        <span class="material-symbols-outlined">event</span>
                        Közelgő kiemelt események
                    </h4>
                    <ul style="list-style: none; display: flex; flex-direction: column; gap: 12px;">
                        <li style="display: flex; justify-content: space-between; border-bottom: 1px dashed var(--color-outline-variant); padding-bottom: 8px;">
                            <strong>Papírgyűjtés (Őszi akció)</strong>
                            <span>2024. szept. 15. 08:00</span>
                        </li>
                        <li style="display: flex; justify-content: space-between; border-bottom: 1px dashed var(--color-outline-variant); padding-bottom: 8px;">
                            <strong>Ismerkedj velünk keddenként (Ovis program)</strong>
                            <span>Minden kedden 16:30</span>
                        </li>
                        <li style="display: flex; justify-content: space-between; border-bottom: 1px dashed var(--color-outline-variant); padding-bottom: 8px;">
                            <strong>Őszi szünet kezdete</strong>
                            <span>2024. okt. 28.</span>
                        </li>
                        <li style="display: flex; justify-content: space-between; padding-bottom: 4px;">
                            <strong>Szalagavató és Iskolai Bál</strong>
                            <span>2024. nov. 15. 17:00</span>
                        </li>
                    </ul>
                </div>

                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-top: 20px;">
                    <a href="<?php echo $base_url; ?>tudastar/tanev-rendje.php" class="btn-tactile btn-outline">
                        <span class="material-symbols-outlined">menu_book</span>
                        Teljes tanév rendje
                    </a>
                    <button type="button" class="btn-tactile btn-tertiary" onclick="alert('Naptár importálás (iCal/Google Naptár fájl) hamarosan elérhető!');">
                        <span class="material-symbols-outlined">download</span>
                        Naptár importálása (.ics)
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- Fő JavaScript fájl -->
    <script src="<?php echo $base_url; ?>assets/js/main.js"></script>
</body>
</html>

