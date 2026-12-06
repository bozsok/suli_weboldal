<?php
/**
 * Bal Oldali Navigációs Sáv (sidebar.php)
 * Nagykőrösi Petőfi Sándor Általános Iskola
 */
if (!isset($base_url)) {
    $base_url = '';
}
if (!isset($active_page)) {
    $active_page = 'fooldal';
}
?>
<!-- 1. Oszlop: Bal oldali vertikális navigáció -->
<aside class="app-sidebar">
    <nav class="sidebar-nav">
        <a href="<?php echo $base_url; ?>index.php" class="nav-link <?php echo ($active_page === 'fooldal') ? 'active' : ''; ?>">
            <span class="material-symbols-outlined">home</span>
            <span>Főoldal</span>
        </a>
        <a href="<?php echo $base_url; ?>iskolank/tortenetunk.php" class="nav-link <?php echo ($active_page === 'iskolank') ? 'active' : ''; ?>">
            <span class="material-symbols-outlined">school</span>
            <span>Iskolánk</span>
        </a>
        <a href="<?php echo $base_url; ?>kozosseg/tanaraink.php" class="nav-link <?php echo ($active_page === 'kozosseg') ? 'active' : ''; ?>">
            <span class="material-symbols-outlined">groups</span>
            <span>Közösség</span>
        </a>
        <a href="<?php echo $base_url; ?>tudastar/tanev-rendje.php" class="nav-link <?php echo ($active_page === 'tudastar') ? 'active' : ''; ?>">
            <span class="material-symbols-outlined">menu_book</span>
            <span>Tudástár</span>
        </a>
        <a href="<?php echo $base_url; ?>galeria/index.php" class="nav-link <?php echo ($active_page === 'galeria') ? 'active' : ''; ?>">
            <span class="material-symbols-outlined">photo_library</span>
            <span>Galéria</span>
        </a>
    </nav>

    <!-- Bal oldali kattintható Elérhetőség blokk (Zsuzsi 13. pontja) -->
    <a href="<?php echo $base_url; ?>iskolank/elerhetosegek.php" class="sidebar-contact-card" title="Ugrás a részletes elérhetőségekhez">
        <div class="sidebar-contact-title">Elérhetőség:</div>
        <div class="sidebar-contact-info">
            H-2750 Nagykőrös, Vadas utca 1.<br>
            +36-30/752-30-46
        </div>
        <span class="material-symbols-outlined sidebar-contact-bg-icon">contact_support</span>
    </a>
</aside>

