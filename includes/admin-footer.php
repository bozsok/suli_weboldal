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

    <!-- Vissza az oldal tetejére gomb -->
    <button type="button" class="scroll-top-btn" id="scroll-top-btn" aria-label="Vissza az oldal tetejére" title="Vissza az oldal tetejére">
        <span class="material-symbols-outlined">arrow_upward</span>
    </button>

    <script src="<?php echo $base_url; ?>assets/js/main.js"></script>
</body>
</html>
