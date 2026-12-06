<?php
/**
 * Főoldal – Friss Hírek Szerkesztése (admin/fooldal.php)
 * Nagykőrösi Petőfi Sándor Általános Iskola
 * Élő sablonkártya + kattintható modalos szerkesztés + többképes galéria
 */
$page_title = 'Főoldal – Friss hírek szerkesztése | Petőfi Admin';
$base_url = '../';
$breadcrumb_current = 'Főoldal – Friss hírek szerkesztése';

include '../includes/admin-header.php';
?>

<main>
    <div class="admin-page-header">
        <h1 class="admin-page-title" id="editor-heading">Főoldal – Friss hírek szerkesztése</h1>
        <div class="admin-page-actions">
            <button type="button" class="btn-tactile btn-outline" id="btn-reset-form">
                <span class="material-symbols-outlined">add</span>
                <span>Új hír</span>
            </button>
            <button type="button" class="btn-tactile btn-outline" id="btn-preview-news">
                <span class="material-symbols-outlined">visibility</span>
                <span>Előnézet</span>
            </button>
            <button type="button" class="btn-tactile btn-primary" id="btn-publish-news">
                <span class="material-symbols-outlined">send</span>
                <span id="btn-publish-label">Hír közzététele</span>
            </button>
        </div>
    </div>

    <div class="admin-toast" id="admin-toast" role="status" aria-live="polite">
        <span class="material-symbols-outlined" id="admin-toast-icon">check_circle</span>
        <span id="admin-toast-text"></span>
    </div>

    <form id="news-editor-form" class="admin-editor-grid">
        <input type="hidden" id="news-id" value="">
        <input type="hidden" id="news-created-at" value="">

        <!-- 1. Oszlop (Bal): Sablon választása -->
        <div class="admin-editor-col">
            <section class="admin-panel">
                <span class="admin-step-badge">1</span>
                <h2 class="admin-panel-title">Sablon választása</h2>

                <div class="template-list">
                    <label class="template-option">
                        <input type="radio" name="template" value="A" class="template-radio" checked>
                        <div class="template-card">
                            <div class="template-wireframe wireframe-col">
                                <div class="wf-img-top"></div>
                                <div class="wf-lines">
                                    <div class="wf-line"></div>
                                    <div class="wf-line wf-line-short"></div>
                                </div>
                            </div>
                            <div class="template-info">
                                <h3>„A” sablon</h3>
                                <p>Nagy kép felül, szöveg alul.</p>
                            </div>
                        </div>
                    </label>

                    <label class="template-option">
                        <input type="radio" name="template" value="B" class="template-radio">
                        <div class="template-card">
                            <div class="template-wireframe wireframe-row">
                                <div class="wf-lines">
                                    <div class="wf-line"></div>
                                    <div class="wf-line"></div>
                                    <div class="wf-line wf-line-short"></div>
                                </div>
                                <div class="wf-img-side"></div>
                            </div>
                            <div class="template-info">
                                <h3>„B” sablon</h3>
                                <p>Szöveg balra, álló kép jobbra.</p>
                            </div>
                        </div>
                    </label>

                    <label class="template-option">
                        <input type="radio" name="template" value="C" class="template-radio">
                        <div class="template-card">
                            <div class="template-wireframe wireframe-row">
                                <div class="wf-img-side"></div>
                                <div class="wf-lines">
                                    <div class="wf-line"></div>
                                    <div class="wf-line"></div>
                                    <div class="wf-line wf-line-short"></div>
                                </div>
                            </div>
                            <div class="template-info">
                                <h3>„C” sablon</h3>
                                <p>Álló kép balra, szöveg jobbra.</p>
                            </div>
                        </div>
                    </label>

                    <label class="template-option">
                        <input type="radio" name="template" value="D" class="template-radio">
                        <div class="template-card">
                            <div class="template-wireframe wireframe-col">
                                <div class="wf-lines">
                                    <div class="wf-line"></div>
                                    <div class="wf-line wf-line-short"></div>
                                </div>
                                <div class="wf-img-top"></div>
                            </div>
                            <div class="template-info">
                                <h3>„D” sablon</h3>
                                <p>Szöveg felül, nagy kép alul.</p>
                            </div>
                        </div>
                    </label>

                    <label class="template-option">
                        <input type="radio" name="template" value="E" class="template-radio">
                        <div class="template-card">
                            <div class="template-wireframe wireframe-col">
                                <div class="wf-lines">
                                    <div class="wf-line"></div>
                                    <div class="wf-line"></div>
                                    <div class="wf-line"></div>
                                    <div class="wf-line wf-line-short"></div>
                                </div>
                            </div>
                            <div class="template-info">
                                <h3>„E” sablon</h3>
                                <p>Csak szöveg (gyors közlemény).</p>
                            </div>
                        </div>
                    </label>
                </div>
            </section>
        </div>

        <!-- 2. Oszlop (Közép): Élő Sablonkártya (kattintható szerkesztő vászon) -->
        <div class="admin-editor-col">
            <section class="admin-panel">
                <span class="admin-step-badge">2</span>
                <div class="canvas-panel-header">
                    <h2 class="admin-panel-title">Tartalom szerkesztése</h2>
                    <p class="canvas-panel-hint">Kattints a sablon bármelyik elemére a szerkesztéshez, vagy adj hozzá további képeket a + gombbal.</p>
                </div>

                <!-- Dinamikusan renderelt élő sablonkártya -->
                <div class="live-canvas-wrap" id="live-canvas"></div>
            </section>
        </div>

        <!-- 3. Oszlop (Jobb): Publikálás beállításai -->
        <div class="admin-editor-col">
            <section class="admin-panel">
                <span class="admin-step-badge">3</span>
                <h2 class="admin-panel-title">Publikálás beállításai</h2>

                <div class="admin-form">
                    <div class="form-group">
                        <label class="form-label" for="news-school-year">Tanév</label>
                        <select id="news-school-year" class="form-select">
                            <option value="2026-2027">2026/2027-es tanév</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label class="form-label" for="news-author">Feltöltő / Munkaközösség</label>
                        <select id="news-author" class="form-select">
                            <option value="Alsó tagozatos munkaközösség">Alsó tagozatos munkaközösség</option>
                            <option value="Diákönkormányzat">Diákönkormányzat</option>
                            <option value="Humán munkaközösség">Humán munkaközösség</option>
                            <option value="Idegen nyelvi munkaközösség">Idegen nyelvi munkaközösség</option>
                            <option value="Iskolavezetőség" selected>Iskolavezetőség</option>
                            <option value="Művészeti munkaközösség">Művészeti munkaközösség</option>
                            <option value="Szülői munkaközösség">Szülői munkaközösség</option>
                            <option value="Természettudományi munkaközösség">Természettudományi munkaközösség</option>
                            <option value="Testnevelés és sport munkaközösség">Testnevelés és sport munkaközösség</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label class="form-label" for="news-category">Kategória címke</label>
                        <input type="text" id="news-category" class="form-input" value="Iskolai esemény" placeholder="pl. Iskolai esemény, Projektmunka">
                    </div>

                    <div class="form-group">
                        <label class="form-label" for="news-accent">Kártya keretszíne</label>
                        <select id="news-accent" class="form-select">
                            <option value="primary">Iskolasárga (alapértelmezett)</option>
                            <option value="secondary">Kék (hivatali / projekt)</option>
                            <option value="tertiary">Zöld (természet / program)</option>
                            <option value="alert">Piros (sürgős figyelemfelhívás)</option>
                            <option value="warning">Narancssárga (határidő / emlékeztető)</option>
                            <option value="creative">Lila (művészeti / kulturális)</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label class="form-label" for="news-publish-date">Publikálás dátuma</label>
                        <input type="date" id="news-publish-date" class="form-input">
                    </div>

                    <div class="form-group">
                        <label class="form-label" for="news-status">Állapot (jóváhagyás)</label>
                        <select id="news-status" class="form-select">
                            <option value="published">Közzétéve (azonnal látszik)</option>
                            <option value="pending">Jóváhagyásra vár (Eszter jóváhagyása)</option>
                        </select>
                    </div>
                </div>
            </section>
        </div>
    </form>

    <!-- Meglévő hírek listája -->
    <section class="admin-panel admin-news-list-section">
        <div class="admin-news-list-header">
            <h2 class="admin-panel-title">Feltöltött hírek (<span id="news-count">0</span>)</h2>
        </div>
        <div class="admin-news-list" id="admin-news-list">
            <p>Hírek betöltése...</p>
        </div>
    </section>
</main>

<!-- 1. Modal: Cím szerkesztése -->
<div class="modal-overlay" id="title-modal" role="dialog" aria-modal="true" aria-labelledby="title-modal-heading">
    <div class="modal-dialog sticker-card">
        <div class="modal-header">
            <h3 id="title-modal-heading">
                <span class="material-symbols-outlined">edit</span>
                Hír címének szerkesztése
            </h3>
            <button type="button" class="modal-close-btn js-close-title-modal" aria-label="Bezárás">
                <span class="material-symbols-outlined">close</span>
            </button>
        </div>
        <div class="modal-body">
            <form id="title-modal-form" class="admin-form">
                <div class="form-group">
                    <label class="form-label" for="modal-title-input">Hír címe <span class="form-required">*</span></label>
                    <input type="text" id="modal-title-input" class="form-input" placeholder="Írd be ide a hír címét..." required>
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn-tactile btn-outline js-close-title-modal">Mégse</button>
                    <button type="submit" class="btn-tactile btn-primary">
                        <span class="material-symbols-outlined">check</span>
                        <span>Alkalmazás</span>
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>

<!-- 2. Modal: WYSIWYG Szöveg szerkesztése (Bevezető / Részletes tartalom) -->
<div class="modal-overlay" id="text-modal" role="dialog" aria-modal="true" aria-labelledby="text-modal-heading">
    <div class="modal-dialog modal-dialog-wide sticker-card">
        <div class="modal-header">
            <h3 id="text-modal-heading">
                <span class="material-symbols-outlined">edit_note</span>
                <span id="text-modal-title-label">Szöveg szerkesztése</span>
            </h3>
            <button type="button" class="modal-close-btn js-close-text-modal" aria-label="Bezárás">
                <span class="material-symbols-outlined">close</span>
            </button>
        </div>
        <div class="modal-body">
            <div class="editor-box">
                <div class="editor-toolbar">
                    <select class="editor-tool-select js-format-select" data-target="modal-wysiwyg-editor" data-format="font" aria-label="Betűtípus" title="Betűtípus">
                        <option value="quicksand" selected>Quicksand (alap)</option>
                        <option value="roboto">Roboto</option>
                        <option value="merriweather">Merriweather (talpas)</option>
                        <option value="caveat">Caveat (kézírásos)</option>
                        <option value="mono">JetBrains Mono</option>
                    </select>
                    <select class="editor-tool-select js-format-select" data-target="modal-wysiwyg-editor" data-format="size" aria-label="Betűméret" title="Betűméret">
                        <option value="8">8 pt</option>
                        <option value="9">9 pt</option>
                        <option value="10">10 pt</option>
                        <option value="11">11 pt</option>
                        <option value="12" selected>12 pt</option>
                        <option value="14">14 pt</option>
                        <option value="16">16 pt</option>
                        <option value="18">18 pt</option>
                        <option value="20">20 pt</option>
                        <option value="22">22 pt</option>
                        <option value="24">24 pt</option>
                        <option value="26">26 pt</option>
                        <option value="28">28 pt</option>
                        <option value="36">36 pt</option>
                        <option value="48">48 pt</option>
                        <option value="72">72 pt</option>
                    </select>
                    <span class="editor-toolbar-sep" aria-hidden="true"></span>
                    <button type="button" class="editor-tool-btn js-format-btn" data-target="modal-wysiwyg-editor" data-format="bold" title="Félkövér">
                        <span class="material-symbols-outlined">format_bold</span>
                    </button>
                    <button type="button" class="editor-tool-btn js-format-btn" data-target="modal-wysiwyg-editor" data-format="italic" title="Dőlt">
                        <span class="material-symbols-outlined">format_italic</span>
                    </button>
                    <button type="button" class="editor-tool-btn js-format-btn" data-target="modal-wysiwyg-editor" data-format="underline" title="Aláhúzott">
                        <span class="material-symbols-outlined">format_underlined</span>
                    </button>
                    <button type="button" class="editor-tool-btn js-format-btn" data-target="modal-wysiwyg-editor" data-format="sub" title="Alsó index">
                        <span class="material-symbols-outlined">subscript</span>
                    </button>
                    <button type="button" class="editor-tool-btn js-format-btn" data-target="modal-wysiwyg-editor" data-format="sup" title="Felső index">
                        <span class="material-symbols-outlined">superscript</span>
                    </button>
                    <span class="editor-toolbar-sep" aria-hidden="true"></span>
                    <button type="button" class="editor-tool-btn js-format-btn" data-target="modal-wysiwyg-editor" data-format="bullet" title="Felsoroláspont">
                        <span class="material-symbols-outlined">format_list_bulleted</span>
                    </button>
                    <button type="button" class="editor-tool-btn js-format-btn" data-target="modal-wysiwyg-editor" data-format="numbered" title="Számozott lista">
                        <span class="material-symbols-outlined">format_list_numbered</span>
                    </button>
                    <span class="editor-toolbar-sep" aria-hidden="true"></span>
                    <button type="button" class="editor-tool-btn js-format-btn" data-target="modal-wysiwyg-editor" data-format="quote" title="Idézet">
                        <span class="material-symbols-outlined">format_quote</span>
                    </button>
                    <button type="button" class="editor-tool-btn js-format-btn" data-target="modal-wysiwyg-editor" data-format="link" title="Hivatkozás beszúrása">
                        <span class="material-symbols-outlined">link</span>
                    </button>
                </div>
                <div id="modal-wysiwyg-editor" class="wysiwyg-editor wysiwyg-details" contenteditable="true" role="textbox" aria-multiline="true" data-placeholder="Kezdj el gépelni..."></div>
            </div>
            <div class="modal-actions">
                <button type="button" class="btn-tactile btn-outline js-close-text-modal">Mégse</button>
                <button type="button" class="btn-tactile btn-primary" id="btn-save-text-modal">
                    <span class="material-symbols-outlined">check</span>
                    <span>Alkalmazás</span>
                </button>
            </div>
        </div>
    </div>
</div>

<!-- 3. Modal: Kép feltöltése / cseréje (borítóképhez és + további képekhez) -->
<div class="modal-overlay" id="image-modal" role="dialog" aria-modal="true" aria-labelledby="image-modal-heading">
    <div class="modal-dialog sticker-card">
        <div class="modal-header">
            <h3 id="image-modal-heading">
                <span class="material-symbols-outlined">add_photo_alternate</span>
                <span id="image-modal-title-label">Kép kiválasztása</span>
            </h3>
            <button type="button" class="modal-close-btn js-close-image-modal" aria-label="Bezárás">
                <span class="material-symbols-outlined">close</span>
            </button>
        </div>
        <div class="modal-body">
            <div class="admin-form">
                <div class="form-group">
                    <label class="form-label">Kép feltöltése a számítógépről</label>
                    <div class="upload-dropzone" id="upload-dropzone" tabindex="0" role="button" aria-label="Kép kiválasztása feltöltéshez">
                        <img src="" alt="Feltöltött kép előnézete" class="upload-preview-img" id="upload-preview-img">
                        <div class="upload-dropzone-content">
                            <span class="material-symbols-outlined upload-dropzone-icon">add_photo_alternate</span>
                            <span id="upload-dropzone-label">Kattints ide a kép kiválasztásához</span>
                            <span class="upload-dropzone-hint">Automatikusan optimalizáljuk (max. 1400 px, tanéves mappába mentve)</span>
                        </div>
                        <input type="file" id="news-image-file" class="hidden-file-input" accept="image/jpeg,image/png,image/webp">
                    </div>
                    <div class="upload-actions-row">
                        <button type="button" class="upload-clear-btn" id="btn-clear-upload">
                            <span class="material-symbols-outlined">delete_outline</span>
                            <span>Kiválasztott kép eltávolítása</span>
                        </button>
                    </div>
                </div>

                <div class="cover-link-section" id="cover-link-section">
                    <div class="cover-link-header">
                        <span class="material-symbols-outlined">picture_as_pdf</span>
                        <span>PDF csatolása a borítóképhez (opcionális)</span>
                    </div>
                    <p class="form-label-hint cover-link-desc">Ha PDF-et csatolsz, a képre kattintva az nyílik meg a nagyító helyett.</p>
                    <div class="pdf-upload-row">
                        <button type="button" class="btn-tactile btn-outline btn-sm-tactile" id="btn-cover-pdf-pick">
                            <span class="material-symbols-outlined">upload_file</span>
                            <span>PDF fájl kiválasztása</span>
                        </button>
                        <input type="file" id="cover-pdf-file" class="hidden-file-input" accept="application/pdf,.pdf">
                        <span class="pdf-file-pill" id="cover-pdf-status"></span>
                        <button type="button" class="upload-clear-btn" id="btn-clear-cover-link">
                            <span class="material-symbols-outlined">close</span>
                            <span>Eltávolítás</span>
                        </button>
                    </div>
                </div>

                <div class="modal-actions">
                    <button type="button" class="btn-tactile btn-outline js-close-image-modal">Mégse</button>
                    <button type="button" class="btn-tactile btn-primary" id="btn-save-image-modal">
                        <span class="material-symbols-outlined">check</span>
                        <span>Kép alkalmazása</span>
                    </button>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- 4. Modal: Hivatkozás Beszúrása (a szöveg modal fölött) -->
<div class="modal-overlay modal-layer-top" id="link-modal" role="dialog" aria-modal="true" aria-labelledby="link-modal-title">
    <div class="modal-dialog sticker-card">
        <div class="modal-header">
            <h3 id="link-modal-title">
                <span class="material-symbols-outlined">link</span>
                Hivatkozás beszúrása
            </h3>
            <button type="button" class="modal-close-btn js-close-link-modal" aria-label="Ablak bezárása">
                <span class="material-symbols-outlined">close</span>
            </button>
        </div>
        <div class="modal-body">
            <form id="link-modal-form" class="admin-form">
                <div class="form-group">
                    <label class="form-label" for="link-modal-text">Megjelenő szöveg</label>
                    <input type="text" id="link-modal-text" class="form-input" placeholder="pl. Részletes kiírás megtekintése" required>
                </div>
                <div class="form-group">
                    <label class="form-label" for="link-modal-url">Hivatkozás címe (URL) <span class="form-required">*</span></label>
                    <input type="url" id="link-modal-url" class="form-input" placeholder="https://..." required>
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn-tactile btn-outline js-close-link-modal">Mégse</button>
                    <button type="submit" class="btn-tactile btn-primary">
                        <span class="material-symbols-outlined">add_link</span>
                        <span>Beszúrás</span>
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>

<!-- 5. Modal: Élő Előnézet (valódi főoldali kártyaszélesség) -->
<div class="modal-overlay" id="preview-modal" role="dialog" aria-modal="true" aria-labelledby="preview-modal-title">
    <div class="modal-dialog modal-dialog-preview sticker-card">
        <div class="modal-header">
            <h3 id="preview-modal-title">
                <span class="material-symbols-outlined">visibility</span>
                Hír élő előnézete (főoldali méret)
            </h3>
            <button type="button" class="modal-close-btn js-close-preview" aria-label="Előnézet bezárása">
                <span class="material-symbols-outlined">close</span>
            </button>
        </div>
        <div class="modal-body preview-modal-stage" id="preview-modal-body"></div>
    </div>
</div>

<!-- 6. Modal: Törlés Megerősítése (natív confirm() helyett) -->
<div class="modal-overlay modal-layer-top" id="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="confirm-modal-title">
    <div class="modal-dialog sticker-card">
        <div class="modal-header">
            <h3 id="confirm-modal-title">
                <span class="material-symbols-outlined">delete_forever</span>
                Törlés megerősítése
            </h3>
            <button type="button" class="modal-close-btn js-close-confirm-modal" aria-label="Bezárás">
                <span class="material-symbols-outlined">close</span>
            </button>
        </div>
        <div class="modal-body">
            <p id="confirm-modal-message">Biztosan törölni szeretnéd ezt a hírt?</p>
            <div class="modal-actions">
                <button type="button" class="btn-tactile btn-outline js-close-confirm-modal">Mégse</button>
                <button type="button" class="btn-tactile btn-danger" id="btn-confirm-delete">
                    <span class="material-symbols-outlined">delete</span>
                    <span>Törlés</span>
                </button>
            </div>
        </div>
    </div>
</div>

<!-- 7. Modal: Hivatkozás / PDF Csatolmány hozzáadása (Részletes tartalom alá) -->
<div class="modal-overlay" id="attachment-modal" role="dialog" aria-modal="true" aria-labelledby="attachment-modal-title">
    <div class="modal-dialog sticker-card">
        <div class="modal-header">
            <h3 id="attachment-modal-title">
                <span class="material-symbols-outlined">attach_file</span>
                Hivatkozás vagy PDF csatolmány hozzáadása
            </h3>
            <button type="button" class="modal-close-btn js-close-attachment-modal" aria-label="Bezárás">
                <span class="material-symbols-outlined">close</span>
            </button>
        </div>
        <div class="modal-body">
            <form id="attachment-modal-form" class="admin-form">
                <div class="form-group">
                    <label class="form-label" for="attachment-label-input">Gomb / link felirata <span class="form-required">*</span></label>
                    <input type="text" id="attachment-label-input" class="form-input" placeholder="pl. Bővebben… vagy További fontos tudnivalók…" required>
                </div>

                <div class="form-group">
                    <label class="form-label">PDF fájl feltöltése a számítógépről</label>
                    <div class="pdf-upload-row">
                        <button type="button" class="btn-tactile btn-outline btn-sm-tactile" id="btn-attachment-pdf-pick">
                            <span class="material-symbols-outlined">picture_as_pdf</span>
                            <span>PDF fájl kiválasztása</span>
                        </button>
                        <input type="file" id="attachment-pdf-file" class="hidden-file-input" accept="application/pdf,.pdf">
                        <span class="pdf-file-pill" id="attachment-pdf-status"></span>
                        <button type="button" class="upload-clear-btn" id="btn-clear-attachment-pdf">
                            <span class="material-symbols-outlined">close</span>
                            <span>Eltávolítás</span>
                        </button>
                    </div>
                </div>

                <div class="form-group">
                    <label class="form-label" for="attachment-url-input">
                        Vagy webcím / belső oldal útvonala
                        <span class="form-label-hint">(ha PDF-et töltöttél fel, nem szükséges)</span>
                    </label>
                    <input type="text" id="attachment-url-input" class="form-input" placeholder="https://... vagy iskolank/alapitvanyunk.php">
                </div>

                <div class="form-group">
                    <label class="form-label" for="attachment-mode-select">Kattintás működése</label>
                    <select id="attachment-mode-select" class="form-select">
                        <option value="open">Megnyitás új lapon (PDF esetén azonnal megjelenik)</option>
                        <option value="download">Közvetlen letöltés a számítógépre</option>
                    </select>
                </div>

                <div class="modal-actions">
                    <button type="button" class="btn-tactile btn-outline js-close-attachment-modal">Mégse</button>
                    <button type="submit" class="btn-tactile btn-primary">
                        <span class="material-symbols-outlined">add</span>
                        <span>Hozzáadás a hírhez</span>
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>

<!-- 8. Modal: Nem mentett módosítások figyelmeztetése -->
<div class="modal-overlay modal-layer-top" id="unsaved-modal" role="dialog" aria-modal="true" aria-labelledby="unsaved-modal-title">
    <div class="modal-dialog sticker-card">
        <div class="modal-header">
            <h3 id="unsaved-modal-title">
                <span class="material-symbols-outlined">warning</span>
                Nem mentett módosítások
            </h3>
            <button type="button" class="modal-close-btn js-close-unsaved-modal" aria-label="Bezárás">
                <span class="material-symbols-outlined">close</span>
            </button>
        </div>
        <div class="modal-body">
            <p>A jelenleg szerkesztett hír még nincs elmentve. Ha most elhagyod az oldalt, a módosítások elvesznek.</p>
            <div class="modal-actions modal-actions-wrap">
                <button type="button" class="btn-tactile btn-outline js-close-unsaved-modal">Maradás</button>
                <button type="button" class="btn-tactile btn-danger" id="btn-unsaved-discard">
                    <span class="material-symbols-outlined">exit_to_app</span>
                    <span>Elvetés</span>
                </button>
                <button type="button" class="btn-tactile btn-primary" id="btn-unsaved-save-draft">
                    <span class="material-symbols-outlined">save</span>
                    <span>Mentés piszkozatként</span>
                </button>
            </div>
        </div>
    </div>
</div>

<script src="../assets/js/admin-news.js"></script>

<?php
include '../includes/admin-footer.php';
?>
