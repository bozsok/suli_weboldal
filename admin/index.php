<?php
/**
 * Adminisztrációs Irányítópult (admin/index.php)
 * Nagykőrösi Petőfi Sándor Általános Iskola
 */
$page_title = 'Adminisztrációs irányítópult – Petőfi Sándor Általános Iskola';
$base_url = '../';
$breadcrumb_current = '';

include '../includes/admin-header.php';
?>

<main>
    <section class="admin-hero">
        <div class="admin-welcome-pill">
            <span class="material-symbols-outlined">waving_hand</span>
            <span>Üdvözlünk az adminisztrációs felületen!</span>
        </div>
        <h1 class="admin-hero-title">Mit szeretnél létrehozni vagy módosítani?</h1>
        <p class="admin-hero-desc">
            Válaszd ki azt a területet, amelynek tartalmait frissíteni szeretnéd az iskola weboldalán.
        </p>
    </section>

    <section class="admin-hub-grid" aria-label="Szerkeszthető területek">
        <!-- 1. Főoldal -->
        <a href="fooldal.php" class="admin-hub-card hub-primary">
            <span class="admin-hub-badge">Szerkesztés</span>
            <div class="admin-hub-icon">
                <span class="material-symbols-outlined icon-filled">home</span>
            </div>
            <h2>Főoldal</h2>
            <p>Friss hírek, események és kiemelt információk kezelése.</p>
        </a>

        <!-- 2. Iskolánk -->
        <a href="#iskolank-hamarosan" class="admin-hub-card hub-tertiary" title="Következő fejlesztési lépésben készül el">
            <span class="admin-hub-badge badge-soon">Következő</span>
            <div class="admin-hub-icon">
                <span class="material-symbols-outlined icon-filled">school</span>
            </div>
            <h2>Iskolánk</h2>
            <p>Történetünk, alapítványunk, elérhetőségek és köszöntők.</p>
        </a>

        <!-- 3. Közösség -->
        <a href="#kozosseg-hamarosan" class="admin-hub-card hub-secondary" title="Következő fejlesztési lépésben készül el">
            <span class="admin-hub-badge badge-soon">Következő</span>
            <div class="admin-hub-icon">
                <span class="material-symbols-outlined icon-filled">groups</span>
            </div>
            <h2>Közösség</h2>
            <p>Osztályok, tanáraink, tanulóink és szülői munkaközösség.</p>
        </a>

        <!-- 4. Tudástár -->
        <a href="#tudastar-hamarosan" class="admin-hub-card hub-error" title="Következő fejlesztési lépésben készül el">
            <span class="admin-hub-badge badge-soon">Következő</span>
            <div class="admin-hub-icon">
                <span class="material-symbols-outlined icon-filled">local_library</span>
            </div>
            <h2>Tudástár</h2>
            <p>Tanév rendje, letölthető dokumentumok és tantárgyak.</p>
        </a>

        <!-- 5. Galéria -->
        <a href="#galeria-hamarosan" class="admin-hub-card hub-gallery" title="Következő fejlesztési lépésben készül el">
            <span class="admin-hub-badge badge-soon">Következő</span>
            <div class="admin-hub-icon">
                <span class="material-symbols-outlined icon-filled">photo_library</span>
            </div>
            <h2>Galéria</h2>
            <p>Tanévenkénti fotóalbumok és rendezvényképek kezelése.</p>
        </a>
    </section>
</main>

<?php
include '../includes/admin-footer.php';
?>
