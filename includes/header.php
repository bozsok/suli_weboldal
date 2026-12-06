<?php
/**
 * Közös Fejléc (header.php)
 * Nagykőrösi Petőfi Sándor Általános Iskola
 */
if (!isset($base_url)) {
    $base_url = '';
}
if (!isset($page_title)) {
    $page_title = 'Petőfi Sándor Általános Iskola – Nagykőrös';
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
    <link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=JetBrains+Mono:wght@500;700&family=Merriweather:wght@400;700&family=Roboto:wght@400;500;700&display=fallback" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" rel="stylesheet">

    <!-- Külső Tiszta CSS Architektúra (Nincs Tailwind CDN, nincs előfordítás) -->
    <link rel="stylesheet" href="<?php echo $base_url; ?>assets/css/variables.css">
    <link rel="stylesheet" href="<?php echo $base_url; ?>assets/css/base.css">
    <link rel="stylesheet" href="<?php echo $base_url; ?>assets/css/layout.css">
    <link rel="stylesheet" href="<?php echo $base_url; ?>assets/css/components.css">
    <?php if (isset($page_css) && !empty($page_css)): ?>
    <link rel="stylesheet" href="<?php echo $base_url; ?>assets/css/pages/<?php echo $page_css; ?>">
    <?php endif; ?>
</head>
<body>
    <!-- Rögzített Felső Fejléc -->
    <header class="app-header">
        <div class="header-container">
            <!-- Iskola Logó és Cím -->
            <a href="<?php echo $base_url; ?>index.php" class="header-brand" title="Vissza a főoldalra">
                <div class="brand-badge">
                    P
                    <div class="brand-smiley">
                        <span class="material-symbols-outlined icon-filled">sentiment_satisfied</span>
                    </div>
                </div>
                <h1 class="brand-title">Nagykőrösi Petőfi Sándor <span class="brand-title-accent">Általános Iskola</span></h1>
            </a>

            <!-- Keresőmező és Jobb oldali Funkciók -->
            <div class="header-search-wrap">
                <div class="header-search">
                    <input type="text" class="header-search-input" placeholder="Keresés az oldalon..." aria-label="Keresés az oldalon">
                    <button type="button" class="header-search-btn" title="Keresés indítása">
                        <span class="material-symbols-outlined">search</span>
                    </button>
                </div>

                <div class="header-actions">
                    <!-- Sötét / Világos Mód Kapcsoló -->
                    <button type="button" class="theme-toggle-btn" id="theme-toggle" title="Téma váltása (sötét/világos)">
                        <span class="material-symbols-outlined" id="theme-icon">dark_mode</span>
                    </button>

                    <!-- Bejelentkezés / Admin Gomb -->
                    <a href="<?php echo $base_url; ?>admin/login.php" class="btn-tactile btn-primary header-login-btn" id="header-auth-btn" data-admin-href="<?php echo $base_url; ?>admin/index.php">
                        <span class="material-symbols-outlined" id="header-auth-icon">login</span>
                        <span id="header-auth-label">Bejelentkezés</span>
                    </a>

                    <!-- Mobil Menü Gomb -->
                    <button type="button" class="mobile-menu-btn" id="mobile-menu-toggle" aria-expanded="false" aria-label="Menü megnyitása" title="Menü megnyitása">
                        <span class="material-symbols-outlined">menu</span>
                    </button>
                </div>
            </div>
        </div>
    </header>

    <!-- Csak bejelentkezett adminnál megjelenő Breadcrumb Sáv -->
    <div class="public-admin-bar" id="public-admin-bar" aria-label="Adminisztrációs útvonaljelző">
        <div class="public-admin-bar-inner">
            <nav class="public-admin-breadcrumb">
                <span class="public-admin-crumb-current">
                    <span class="material-symbols-outlined">home</span>
                    <span>Weboldal</span>
                </span>
                <span class="material-symbols-outlined public-admin-sep">chevron_right</span>
                <a href="<?php echo $base_url; ?>admin/index.php" class="public-admin-crumb-link">
                    <span class="material-symbols-outlined">dashboard</span>
                    <span>Adminisztrációs irányítópult</span>
                </a>
                <span class="material-symbols-outlined public-admin-sep">chevron_right</span>
                <a href="<?php echo $base_url; ?>admin/fooldal.php" class="public-admin-crumb-link">
                    <span class="material-symbols-outlined">edit_note</span>
                    <span>Főoldal szerkesztése</span>
                </a>
            </nav>
            <div class="public-admin-bar-actions">
                <span class="public-admin-user" id="public-admin-user"></span>
                <button type="button" class="public-admin-logout-btn js-admin-logout" data-redirect="<?php echo $base_url; ?>index.php">
                    <span class="material-symbols-outlined">logout</span>
                    <span>Kijelentkezés</span>
                </button>
            </div>
        </div>
    </div>

    <!-- Mobil Fiókmenü Háttér -->
    <div class="mobile-nav-backdrop" id="mobile-nav-backdrop"></div>

    <!-- Fő 3 Oszlopos Layout Tartó -->
    <div class="app-layout">

