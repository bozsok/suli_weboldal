<?php
/**
 * Közös Admin Lábléc (includes/admin-footer.php)
 * Nagykőrösi Petőfi Sándor Általános Iskola
 */
if (!isset($base_url)) {
    $base_url = '../';
}
?>
    </div> <!-- /.admin-shell vége -->

    <!-- Kijelentkezés Megerősítése Modal -->
    <div class="modal-overlay modal-layer-top" id="logout-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="logout-confirm-title">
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

    <script src="<?php echo $base_url; ?>assets/js/main.js"></script>
</body>
</html>
