<?php
/**
 * Jobb Oldali Gyorselérés Sáv (quick-links.php)
 * Nagykőrösi Petőfi Sándor Általános Iskola
 * PONTOS másolata a Source/főoldal/code.html tartalmának és stílusainak
 */
if (!isset($base_url)) {
    $base_url = '';
}
?>
<!-- Column 3: Right Sidebar Quick Links (Fixed position feeling within relative container) -->
<aside class="app-quick-sidebar">
    <!-- 1. Kártya: KRÉTA bejelentkezés -->
    <a href="https://petofi-nagykoros.e-kreta.hu/" target="_blank" rel="noopener noreferrer" class="quick-widget-card border-primary sticker-card" title="KRÉTA bejelentkezés">
        <div class="quick-widget-icon icon-primary">
            <span class="material-symbols-outlined">login</span>
        </div>
        <span class="quick-widget-text text-primary">KRÉTA bejelentkezés</span>
    </a>

    <!-- 2. Kártya: GDPR tájékoztató -->
    <a href="<?php echo $base_url; ?>tudastar/letoltesek.php#gdpr" class="quick-widget-card border-secondary sticker-card" title="GDPR tájékoztató megtekintése">
        <div class="quick-widget-icon icon-secondary">
            <span class="material-symbols-outlined">description</span>
        </div>
        <span class="quick-widget-text text-on-surface">GDPR tájékoztató</span>
    </a>

    <!-- 3. Kártya: Felvételi körzeteink -->
    <a href="<?php echo $base_url; ?>tudastar/letoltesek.php#korzetek" class="quick-widget-card border-tertiary sticker-card" title="Felvételi körzetek megtekintése">
        <div class="quick-widget-icon icon-tertiary">
            <span class="material-symbols-outlined">map</span>
        </div>
        <span class="quick-widget-text text-on-surface">Felvételi körzeteink</span>
    </a>

    <!-- 4. Kártya: Határtalanul! -->
    <a href="<?php echo $base_url; ?>kozosseg/tanuloink.php#hatartalanul" class="quick-widget-card border-primary-light sticker-card" title="Határtalanul! program">
        <div class="quick-widget-icon icon-primary">
            <span class="material-symbols-outlined">public</span>
        </div>
        <span class="quick-widget-text text-on-surface">Határtalanul!</span>
    </a>

    <!-- Dekoratív Iskolai Doodle (a forrásfájl alapján) -->
    <div class="sidebar-doodle-wrap">
        <div class="sidebar-doodle-img doodle-float"></div>
    </div>
</aside>
