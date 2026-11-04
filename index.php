<?php
/**
 * Főoldal (index.php)
 * Nagykőrösi Petőfi Sándor Általános Iskola
 */
$page_title = 'Petőfi Sándor Általános Iskola - Nagykőrös';
$active_page = 'fooldal';
$base_url = '';

include 'includes/header.php';
include 'includes/sidebar.php';
?>

<!-- 2. Oszlop: Középső Hírfolyam és Események (Zsuzsi 1. és 2. pontja: szélesebb és önállóan gördül) -->
<main class="main-content">
    <!-- Felső Rögzített Kapszulák (Zsuzsi 3., 4., 5. pontja) -->
    <div class="ribbon-capsules-grid">
        <!-- 1. Kapszula: Naptár (Modal ablakot nyit meg, Zsuzsi 4. pontja) -->
        <div class="ribbon-capsule capsule-calendar sticker-card js-open-calendar" title="Iskolai eseménynaptár megnyitása">
            <div class="ribbon-capsule-icon">
                <span class="material-symbols-outlined">calendar_month</span>
            </div>
            <div>
                <div class="ribbon-capsule-title">Papírgyűjtés</div>
                <div class="ribbon-capsule-subtitle">Szept. 15. 08:00 (Naptár)</div>
            </div>
        </div>

        <!-- 2. Kapszula: Napi Ebédmenü -->
        <a href="tudastar/letoltesek.php#etlap" class="ribbon-capsule capsule-menu sticker-card" title="Mai étlap megtekintése">
            <div class="ribbon-capsule-icon">
                <span class="material-symbols-outlined">restaurant</span>
            </div>
            <div>
                <div class="ribbon-capsule-title">Mai Ebédmenü</div>
                <div class="ribbon-capsule-subtitle">Bakonyi sertésszelet</div>
            </div>
        </a>

        <!-- 3. Kapszula: Ovis program (Zsuzsi 5. pontja) -->
        <a href="iskolank/tortenetunk.php#beiskolazas" class="ribbon-capsule capsule-preschool sticker-card" title="Ismerkedj velünk keddenként!">
            <div class="ribbon-capsule-icon">
                <span class="material-symbols-outlined">child_care</span>
            </div>
            <div>
                <div class="ribbon-capsule-title">Ovis program</div>
                <div class="ribbon-capsule-subtitle">Keddenként 16:30</div>
            </div>
        </a>
    </div>

    <!-- Hírek szekció -->
    <section class="news-feed">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
            <h2 style="display: flex; align-items: center; gap: 8px;">
                Friss Híreink
                <span class="material-symbols-outlined" style="color: var(--color-primary); font-variation-settings: 'FILL' 1;">auto_awesome</span>
            </h2>
        </div>

        <!-- 1. Hír: Szalagavató és Bál (Zsuzsi 7. és 8. pontja: feltöltő megjelölve, Facebook-szerű kibontás) -->
        <article class="news-card sticker-card card-pop">
            <span class="material-symbols-outlined sticker-badge-star" style="color: var(--color-primary-container);">star</span>
            
            <div class="news-card-header">
                <div class="news-card-avatar">
                    <span class="material-symbols-outlined">school</span>
                </div>
                <div>
                    <div class="news-card-author">Iskolavezetőség</div>
                    <div class="news-card-meta">2 órája • Iskolai Esemény</div>
                </div>
            </div>

            <div class="news-card-media">
                <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuCtUDfsAVaJdEW7DqNeDI_fQZvF6TnHOunV2m4EBqlzU5n4pcu2wzbxg2hL2ViTlFnBXHbs6CM0NQq7XCgrqNr5XZcPzLsJTbCniH-mct86p14vocvzpxN6aV8CVSZbmITHEUA-NzLq_dL8zko1hJ9u7IVYYCPibiKi_Z9jfxqcV2vyQMfs7EvcHdp5Kd5S1BaoHMM1h_MnEI9T3-vG-MhDDlfpFuP5l7gD14RYHs-a21KIzuBaozzjUw" alt="Szalagavató és Iskolai Bál">
            </div>

            <div class="news-card-body">
                <h3 class="news-card-title">Szalagavató és Iskolai Bál: Jelentkezés elindult!</h3>
                <p class="news-card-text">
                    Nagy örömmel jelentjük be, hogy az idei bálunk előkészületei gőzerővel folynak. Várunk minden kedves szülőt, pedagógust és diákot egy felejthetetlen közösségi estére a városi sportcsarnokban.
                </p>

                <!-- Facebook-szerűen kibontható teljes tartalom (Zsuzsi 8. pontja) -->
                <div class="news-card-extra">
                    <p class="news-card-text">
                        <strong>A program részletei:</strong><br>
                        • 17:00 – Ünnepélyes megnyitó és a 8. osztályosok keringője<br>
                        • 18:30 – Vacsora a regisztrált vendégeknek<br>
                        • 20:00 – Tombolahúzás értékes felajánlásokkal<br>
                        • 21:00 – Élőzene és tánc kifulladásig<br><br>
                        <em>A belépőjegyek és támogatói jegyek az iskola titkárságán és a szülői munkaközösség képviselőinél vásárolhatók meg.</em>
                    </p>
                </div>

                <button type="button" class="btn-tactile btn-secondary js-expand-card" style="margin-top: 12px;">
                    <span class="btn-label">Esemény részletei</span>
                    <span class="material-symbols-outlined">arrow_forward</span>
                </button>
            </div>
        </article>

        <!-- 2. Hír: Természettudományi Munkaközösség -->
        <article class="news-card border-secondary sticker-card card-pop">
            <span class="material-symbols-outlined sticker-badge-star" style="color: var(--color-secondary-container);">star</span>
            
            <div class="news-card-header">
                <div class="news-card-avatar" style="background-color: var(--color-tertiary-container); color: var(--color-tertiary);">
                    <span class="material-symbols-outlined">science</span>
                </div>
                <div>
                    <div class="news-card-author">Természettudományi Munkaközösség</div>
                    <div class="news-card-meta">Tegnap • Projektmunka</div>
                </div>
            </div>

            <div class="news-card-media">
                <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuCM5XQmuFIgKZ1XljJpkf2KK_bZDAbItUQwGcO9PrSnxBz4CmNeHCjQbNlfjy-kpcEJT13xDmpWiXDWaMaO0Zl0k2q3X7jYUgAQ-CF7IhFn398zP6psW2UsKkCfguAITZe-LEWXMIXM7tXcsrgwtabUzgSk63epOJbK2AJlngpzU_IDcS3-ji8jw9G5QFo_PF_2aVUlNFgMby5lyxnnO7oR4HIQBEE547DzSVHs744rhopWqHxgorgeqQ" alt="Természettudományos projektmunka">
            </div>

            <div class="news-card-body">
                <h3 class="news-card-title">Megújuló energiaforrások a 6.b osztályban</h3>
                <p class="news-card-text">
                    A 6.b osztályos tanulóink egy különleges természettudományos projekt keretében vizsgálták a nap- és szélenergia gyakorlati hasznosítását, valamint működő maketteket építettek.
                </p>

                <div class="news-card-extra">
                    <p class="news-card-text">
                        A diákok kis csoportokban dolgoztak, és saját készítésű mini szélturbinákat, valamint napkollektor modelleket mutattak be a többi osztálynak a természettudományi laboratóriumban. Gratulálunk a felkészítő tanároknak és az ügyes diákoknak!
                    </p>
                </div>

                <button type="button" class="btn-tactile btn-tertiary js-expand-card" style="margin-top: 12px;">
                    <span class="btn-label">Esemény részletei</span>
                    <span class="material-symbols-outlined">arrow_forward</span>
                </button>
            </div>
        </article>

        <!-- 3. Hír: Tanév rendje letölthető dokumentum -->
        <article class="news-card border-tertiary sticker-card card-pop" style="padding: 24px; display: flex; align-items: center; gap: 24px; flex-wrap: wrap;">
            <div style="width: 80px; height: 80px; background-color: var(--color-error-container); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; color: var(--color-error); flex-shrink: 0; box-shadow: var(--shadow-sm); transform: rotate(-3deg);">
                <span class="material-symbols-outlined" style="font-size: 48px;">picture_as_pdf</span>
            </div>
            <div style="flex-grow: 1; min-width: 200px;">
                <h3 style="font-size: 22px; margin-bottom: 4px;">Tanév rendje és fontos időpontok</h3>
                <p style="color: var(--color-on-surface-variant); margin: 0;">2024/2025-ös tanév • PDF dokumentum (1.2 MB)</p>
            </div>
            <a href="tudastar/tanev-rendje.php" class="btn-tactile btn-tertiary">
                <span class="material-symbols-outlined">download</span>
                <span>Megtekintés</span>
            </a>
        </article>

        <!-- A Hét Kérdése (Zsuzsi 11. pontja) -->
        <div class="question-card sticker-card">
            <div class="question-icon-wrap">
                <span class="material-symbols-outlined" style="font-size: 32px;">psychology</span>
            </div>
            <div class="question-content">
                <h4>Hét kérdése! 💡</h4>
                <p>Mi volt a legemlékezetesebb élményed ezen a héten az iskolában?</p>
            </div>
            <button type="button" class="btn-tactile btn-outline" onclick="alert('Köszönjük a válaszodat! A válaszokat az iskolagyűlésen összesítjük.');">
                <span>Megosztom!</span>
            </button>
        </div>

        <!-- Megjegyzés: Zsuzsi 12. pontja alapján az 'Üzenet' és 'Médiatár' gombok kivezetésre kerültek! -->
    </section>
</main>

<?php
include 'includes/quick-links.php';
include 'includes/footer.php';
?>

