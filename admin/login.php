<?php
/**
 * Admin Bejelentkezés (admin/login.php)
 * Nagykőrösi Petőfi Sándor Általános Iskola
 */
$base_url = '../';
?>
<!DOCTYPE html>
<html lang="hu">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Bejelentkezés – Petőfi Sándor Általános Iskola</title>

    <link rel="preload" href="../assets/fonts/quicksand-latin-ext.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preload" href="../assets/fonts/quicksand-latin.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" rel="stylesheet">

    <link rel="stylesheet" href="../assets/css/variables.css">
    <link rel="stylesheet" href="../assets/css/base.css">
    <link rel="stylesheet" href="../assets/css/layout.css">
    <link rel="stylesheet" href="../assets/css/components.css">
    <link rel="stylesheet" href="../assets/css/pages/admin.css">
</head>
<body>
    <main class="login-page-wrap">
        <section class="login-card">
            <div class="login-brand">
                <div class="brand-badge">
                    P
                    <div class="brand-smiley">
                        <span class="material-symbols-outlined icon-filled">sentiment_satisfied</span>
                    </div>
                </div>
                <h1 class="login-title">Adminisztrációs belépés</h1>
                <p class="login-subtitle">Nagykőrösi Petőfi Sándor Általános Iskola</p>
            </div>

            <form class="login-form" id="admin-login-form" action="index.php" method="get">
                <div class="form-group">
                    <label class="form-label" for="login-username">Felhasználónév</label>
                    <input type="text" id="login-username" name="username" class="form-input" placeholder="pl. iskolavezetes" value="admin" required>
                </div>

                <div class="form-group">
                    <label class="form-label" for="login-password">Jelszó</label>
                    <input type="password" id="login-password" name="password" class="form-input" placeholder="••••••••" value="petofi2026" required>
                </div>

                <button type="submit" class="btn-tactile btn-primary login-submit-btn">
                    <span class="material-symbols-outlined">login</span>
                    <span>Bejelentkezés</span>
                </button>
            </form>

            <div class="login-demo-note">
                Fejlesztői mód: a gombra kattintva azonnal beléphetsz az adminisztrációs irányítópultra. Az éles PHP munkamenet-hitelesítés a szerverre költözéskor aktiválható.
            </div>

            <a href="../index.php" class="login-back-link">
                <span class="material-symbols-outlined">arrow_back</span>
                <span>Vissza a főoldalra</span>
            </a>
        </section>
    </main>

    <script src="../assets/js/main.js"></script>
</body>
</html>
