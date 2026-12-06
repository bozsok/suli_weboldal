<?php
/**
 * Közös Fejléc (header.php)
 * Nagykőrösi Petőfi Sándor Általános Iskola
 */
if (!isset($base_url)) {
    $base_url = '';
}
if (!isset($page_title)) {
    $page_title = 'Petőfi Sándor Általános Iskola - Nagykőrös';
}
?>
<!DOCTYPE html>
<html lang="hu">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo htmlspecialchars($page_title); ?></title>

    <!-- Google Betűtípusok & Anyag Ikonok -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Quicksand:wght@500;600;700&display=swap" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet">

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
                <h1 class="brand-title">Petőfi Sándor <span class="brand-title-accent">Iskola</span></h1>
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
                    <button type="button" class="theme-toggle-btn" id="theme-toggle" title="Téma váltása (Sötét / Világos)">
                        <span class="material-symbols-outlined" id="theme-icon">dark_mode</span>
                    </button>

                    <!-- Bejelentkezés Gomb -->
                    <a href="<?php echo $base_url; ?>admin/index.php" class="btn-tactile btn-primary header-login-btn">
                        <span class="material-symbols-outlined">login</span>
                        <span>Bejelentkezés</span>
                    </a>

                    <!-- Mobil Menü Gomb -->
                    <button type="button" class="mobile-menu-btn" id="mobile-menu-toggle" aria-expanded="false" aria-label="Menü megnyitása" title="Menü megnyitása">
                        <span class="material-symbols-outlined">menu</span>
                    </button>
                </div>
            </div>
        </div>
    </header>

    <!-- Mobil Fiókmenü Háttér -->
    <div class="mobile-nav-backdrop" id="mobile-nav-backdrop"></div>

    <!-- Fő 3 Oszlopos Layout Tartó -->
    <div class="app-layout">

