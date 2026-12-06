<?php
/**
 * Közös Admin Fejléc & Breadcrumb (includes/admin-header.php)
 * Nagykőrösi Petőfi Sándor Általános Iskola
 */
if (!isset($base_url)) {
    $base_url = '../';
}
if (!isset($page_title)) {
    $page_title = 'Adminisztráció – Petőfi Sándor Általános Iskola';
}
if (!isset($breadcrumb_current)) {
    $breadcrumb_current = '';
}
?>
<!DOCTYPE html>
<html lang="hu">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo htmlspecialchars($page_title); ?></title>

    <!-- Helyi Quicksand betűtípus előtöltése (nincs FOUT villanás) -->
    <link rel="preload" href="<?php echo $base_url; ?>assets/fonts/quicksand-latin-ext.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preload" href="<?php echo $base_url; ?>assets/fonts/quicksand-latin.woff2" as="font" type="font/woff2" crossorigin>

    <!-- Kiegészítő Google Betűtípusok & Material Ikonok -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=JetBrains+Mono:wght@500&family=Merriweather:wght@400;700&family=Roboto:wght@400;500;700&display=fallback" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" rel="stylesheet">

    <!-- Külső Tiszta CSS Architektúra -->
    <link rel="stylesheet" href="<?php echo $base_url; ?>assets/css/variables.css">
    <link rel="stylesheet" href="<?php echo $base_url; ?>assets/css/base.css">
    <link rel="stylesheet" href="<?php echo $base_url; ?>assets/css/layout.css">
    <link rel="stylesheet" href="<?php echo $base_url; ?>assets/css/components.css">
    <link rel="stylesheet" href="<?php echo $base_url; ?>assets/css/pages/admin.css">
</head>
<body class="admin-body">
    <header class="app-header">
        <div class="header-container">
            <a href="<?php echo $base_url; ?>admin/index.php" class="header-brand" title="Adminisztrációs irányítópult">
                <div class="brand-badge">
                    P
                    <div class="brand-smiley">
                        <span class="material-symbols-outlined icon-filled">sentiment_satisfied</span>
                    </div>
                </div>
                <div class="admin-brand-text">
                    <span class="brand-title">Petőfi <span class="brand-title-accent">Admin</span></span>
                    <span class="admin-brand-subtitle">Tartalomkezelő rendszer</span>
                </div>
            </a>

            <div class="header-actions">
                <button type="button" class="theme-toggle-btn" id="theme-toggle" title="Téma váltása (Sötét / Világos)">
                    <span class="material-symbols-outlined" id="theme-icon">dark_mode</span>
                </button>

                <a href="<?php echo $base_url; ?>admin/login.php" class="btn-tactile btn-primary admin-nav-btn js-admin-logout" data-redirect="<?php echo $base_url; ?>admin/login.php">
                    <span class="material-symbols-outlined">logout</span>
                    <span>Kijelentkezés</span>
                </a>
            </div>
        </div>
    </header>

    <div class="admin-shell">
        <nav class="admin-breadcrumb" id="admin-breadcrumb" aria-label="Útvonaljelző">
            <a href="<?php echo $base_url; ?>index.php" class="admin-breadcrumb-link">
                <span class="material-symbols-outlined">home</span>
                <span>Weboldal</span>
            </a>
            <span class="material-symbols-outlined admin-breadcrumb-sep">chevron_right</span>
            <a href="<?php echo $base_url; ?>admin/index.php" class="admin-breadcrumb-link">
                <span>Admin irányítópult</span>
            </a>
            <?php if (!empty($breadcrumb_current)): ?>
            <span class="material-symbols-outlined admin-breadcrumb-sep">chevron_right</span>
            <span class="admin-breadcrumb-current" id="admin-breadcrumb-current"><?php echo htmlspecialchars($breadcrumb_current); ?></span>
            <?php endif; ?>
        </nav>
