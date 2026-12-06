/**
 * Főoldali Hírszerkesztő – Élő Sablonkártya & Modalok (assets/js/admin-news.js)
 * Nagykőrösi Petőfi Sándor Általános Iskola
 * Tiszta Vanilla JS – 0 inline CSS, valódi WYSIWYG, A/B/C/D/E sablonok, többképes galéria
 */

document.addEventListener('DOMContentLoaded', () => {
    const API_URL = '../api/news.php';

    const form = document.getElementById('news-editor-form');
    const liveCanvas = document.getElementById('live-canvas');
    if (!form || !liveCanvas) return;

    const yearSelect = document.getElementById('news-school-year');
    const authorSelect = document.getElementById('news-author');
    const categoryInput = document.getElementById('news-category');
    const accentSelect = document.getElementById('news-accent');
    const dateInput = document.getElementById('news-publish-date');
    const statusSelect = document.getElementById('news-status');

    const btnReset = document.getElementById('btn-reset-form');
    const btnPreview = document.getElementById('btn-preview-news');
    const btnPublish = document.getElementById('btn-publish-news');
    const btnPublishLabel = document.getElementById('btn-publish-label');
    const editorHeading = document.getElementById('editor-heading');

    const toastEl = document.getElementById('admin-toast');
    const toastIcon = document.getElementById('admin-toast-icon');
    const toastText = document.getElementById('admin-toast-text');

    const listContainer = document.getElementById('admin-news-list');
    const countSpan = document.getElementById('news-count');

    // Modalok
    const titleModal = document.getElementById('title-modal');
    const titleModalForm = document.getElementById('title-modal-form');
    const modalTitleInput = document.getElementById('modal-title-input');

    const textModal = document.getElementById('text-modal');
    const textModalTitleLabel = document.getElementById('text-modal-title-label');
    const modalWysiwyg = document.getElementById('modal-wysiwyg-editor');
    const btnSaveTextModal = document.getElementById('btn-save-text-modal');

    const imageModal = document.getElementById('image-modal');
    const imageModalTitleLabel = document.getElementById('image-modal-title-label');
    const dropzone = document.getElementById('upload-dropzone');
    const previewImg = document.getElementById('upload-preview-img');
    const dropzoneLabel = document.getElementById('upload-dropzone-label');
    const imageFileInput = document.getElementById('news-image-file');
    const btnClearUpload = document.getElementById('btn-clear-upload');
    const btnSaveImageModal = document.getElementById('btn-save-image-modal');
    const coverLinkSection = document.getElementById('cover-link-section');
    const btnCoverPdfPick = document.getElementById('btn-cover-pdf-pick');
    const coverPdfFileInput = document.getElementById('cover-pdf-file');
    const coverPdfStatus = document.getElementById('cover-pdf-status');
    const btnClearCoverLink = document.getElementById('btn-clear-cover-link');

    const linkModal = document.getElementById('link-modal');
    const linkModalForm = document.getElementById('link-modal-form');
    const linkTextInput = document.getElementById('link-modal-text');
    const linkUrlInput = document.getElementById('link-modal-url');

    const previewModal = document.getElementById('preview-modal');
    const previewBody = document.getElementById('preview-modal-body');

    const confirmModal = document.getElementById('confirm-modal');
    const confirmModalMessage = document.getElementById('confirm-modal-message');
    const btnConfirmDelete = document.getElementById('btn-confirm-delete');
    let pendingDeleteId = null;

    const attachmentModal = document.getElementById('attachment-modal');
    const attachmentModalForm = document.getElementById('attachment-modal-form');
    const attachmentLabelInput = document.getElementById('attachment-label-input');
    const btnAttachmentPdfPick = document.getElementById('btn-attachment-pdf-pick');
    const attachmentPdfFileInput = document.getElementById('attachment-pdf-file');
    const attachmentPdfStatus = document.getElementById('attachment-pdf-status');
    const btnClearAttachmentPdf = document.getElementById('btn-clear-attachment-pdf');
    const attachmentUrlInput = document.getElementById('attachment-url-input');
    const attachmentModeSelect = document.getElementById('attachment-mode-select');

    const unsavedModal = document.getElementById('unsaved-modal');
    const btnUnsavedDiscard = document.getElementById('btn-unsaved-discard');
    const btnUnsavedSaveDraft = document.getElementById('btn-unsaved-save-draft');

    // Szerkesztői állapot (State)
    let currentNewsList = [];
    let activeTextField = 'summary'; // 'summary' | 'details'
    let activeImageTarget = 'cover'; // 'cover' | 'gallery'
    let pendingBase64Image = '';
    let pendingCoverPdfDataUrl = '';
    let pendingAttachmentPdfDataUrl = '';
    let savedWysiwygRange = null;
    let activeLinkRange = null;
    let isDirty = false;
    let pendingNavigationAction = null;

    let draft = createEmptyDraft();

    function createEmptyDraft() {
        return {
            id: '',
            template: 'A',
            title: '',
            author: 'Iskolavezetőség',
            category: 'Iskolai esemény',
            avatarIcon: 'school',
            accent: 'primary',
            image: '',
            imageLink: '',
            gallery: [],
            attachments: [],
            summary: '',
            details: '',
            publishDate: new Date().toISOString().slice(0, 10),
            status: 'published',
            createdAt: ''
        };
    }

    function markDirty() {
        isDirty = true;
    }

    function readPdfFileAsDataUrl(file) {
        return new Promise((resolve, reject) => {
            if (!file) return reject(new Error('Nincs kiválasztott fájl.'));
            const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
            if (!isPdf) return reject(new Error('Csak PDF (.pdf) fájl tölthető fel.'));
            if (file.size > 15 * 1024 * 1024) return reject(new Error('A PDF fájl mérete legfeljebb 15 MB lehet.'));
            const reader = new FileReader();
            reader.onerror = () => reject(new Error('Nem sikerült beolvasni a PDF fájlt.'));
            reader.onload = () => resolve(String(reader.result || ''));
            reader.readAsDataURL(file);
        });
    }

    dateInput.value = draft.publishDate;

    // -------------------------------------------------------------
    // Segédfüggvények
    // -------------------------------------------------------------
    function showToast(message, isError = false) {
        toastText.textContent = message;
        toastIcon.textContent = isError ? 'error' : 'check_circle';
        toastEl.classList.toggle('is-error', isError);
        toastEl.classList.add('is-visible');
        setTimeout(() => {
            toastEl.classList.remove('is-visible');
        }, 4000);
    }

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function resolveImagePath(src) {
        if (!src) return '';
        if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('data:') || src.startsWith('../')) {
            return src;
        }
        return '../' + src;
    }

    function getAvatarIconForAuthor(author) {
        if (author.includes('Természettudományi')) return 'science';
        if (author.includes('Sport') || author.includes('sport')) return 'sports_soccer';
        if (author.includes('Művészeti')) return 'palette';
        if (author.includes('Humán')) return 'menu_book';
        if (author.includes('Idegen nyelvi') || author.includes('Idegen Nyelvi')) return 'translate';
        if (author.includes('Diákönkormányzat')) return 'groups';
        if (author.includes('Szülői')) return 'diversity_3';
        return 'school';
    }

    const SUPPORTED_PT_SIZES = [8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72];

    function nearestSupportedPt(pt) {
        let best = SUPPORTED_PT_SIZES[0];
        let minDiff = Math.abs(pt - best);
        for (const s of SUPPORTED_PT_SIZES) {
            const diff = Math.abs(pt - s);
            if (diff < minDiff) {
                minDiff = diff;
                best = s;
            }
        }
        return best;
    }

    function parseInlineFontSizeToPt(inlineStyle) {
        if (!inlineStyle) return null;
        const match = inlineStyle.match(/font-size\s*:\s*([0-9]+(?:\.[0-9]+)?)\s*(pt|px|em|rem|%)/i);
        if (!match) return null;
        const val = parseFloat(match[1]);
        const unit = match[2].toLowerCase();
        if (!Number.isFinite(val) || val <= 0) return null;

        let pt = null;
        if (unit === 'pt') pt = val;
        else if (unit === 'px') pt = val * 0.75;
        else if (unit === 'em' || unit === 'rem') pt = val * 12;
        else if (unit === '%') pt = (val / 100) * 12;

        return pt !== null ? nearestSupportedPt(pt) : null;
    }

    function sanitizeRichHtml(raw) {
        const str = String(raw || '').replace(/<!--[\s\S]*?-->/g, '').trim();
        if (!str) return '';
        if (!/<[a-z][\s\S]*>/i.test(str)) {
            return escapeHtml(str).replace(/\r?\n/g, '<br>');
        }

        const allowedTags = new Set([
            'B', 'STRONG', 'I', 'EM', 'U', 'SUB', 'SUP',
            'UL', 'OL', 'LI', 'P', 'DIV', 'BR', 'BLOCKQUOTE', 'A', 'SPAN'
        ]);
        const allowedClassRegex = /^(rt-pt-(8|9|10|11|12|14|16|18|20|22|24|26|28|36|48|72)|rt-font-(roboto|merriweather|caveat|mono))$/;

        const tpl = document.createElement('template');
        tpl.innerHTML = str;

        function cleanNode(node) {
            for (const child of Array.from(node.childNodes)) {
                if (child.nodeType === Node.COMMENT_NODE) {
                    child.remove();
                    continue;
                }
                if (child.nodeType === Node.ELEMENT_NODE) {
                    const tag = child.tagName.toUpperCase();
                    const inlineStyle = child.getAttribute('style') || '';

                    // Google Docs és külső szerkesztők hamis <b style="font-weight:normal"> burkolójának kibontása
                    if ((tag === 'B' || tag === 'STRONG') && /font-weight\s*:\s*(normal|400|500)\b/i.test(inlineStyle)) {
                        cleanNode(child);
                        while (child.firstChild) {
                            node.insertBefore(child.firstChild, child);
                        }
                        child.remove();
                        continue;
                    }

                    if (!allowedTags.has(tag)) {
                        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'META' || tag === 'LINK') {
                            child.remove();
                        } else {
                            cleanNode(child);
                            while (child.firstChild) {
                                node.insertBefore(child.firstChild, child);
                            }
                            child.remove();
                        }
                        continue;
                    }

                    // Vágólapról érkező inline formázás (pl. Word / Google Docs span) átalakítása tiszta HTML tagekre
                    const isBoldSpan = tag === 'SPAN' && /font-weight\s*:\s*(bold|700|800|900)\b/i.test(inlineStyle);
                    const isItalicSpan = tag === 'SPAN' && /font-style\s*:\s*italic\b/i.test(inlineStyle);
                    const isUnderlineSpan = tag === 'SPAN' && /text-decoration[^;]*underline\b/i.test(inlineStyle);
                    const detectedPt = parseInlineFontSizeToPt(inlineStyle);

                    for (const attr of Array.from(child.attributes)) {
                        const name = attr.name.toLowerCase();
                        if (tag === 'A' && name === 'href') {
                            if (!/^https?:\/\//i.test(attr.value.trim())) {
                                child.removeAttribute('href');
                            }
                        } else if (tag === 'SPAN' && name === 'class') {
                            const safe = attr.value.split(/\s+/).filter(c => allowedClassRegex.test(c));
                            if (safe.length > 0) child.setAttribute('class', safe.join(' '));
                            else child.removeAttribute('class');
                        } else {
                            child.removeAttribute(attr.name);
                        }
                    }

                    // Vágólapról kiolvasott betűméret alkalmazása tiszta .rt-pt-* osztállyal
                    if (detectedPt && detectedPt !== 12) {
                        if (tag === 'SPAN') {
                            const existing = (child.getAttribute('class') || '').split(/\s+/).filter(c => c && !c.startsWith('rt-pt-'));
                            existing.push(`rt-pt-${detectedPt}`);
                            child.setAttribute('class', existing.join(' '));
                        }
                    }

                    if (tag === 'A' && child.hasAttribute('href')) {
                        child.setAttribute('target', '_blank');
                        child.setAttribute('rel', 'noopener noreferrer');
                    }
                    cleanNode(child);

                    if (detectedPt && detectedPt !== 12 && tag !== 'SPAN' && child.childNodes.length > 0) {
                        const hasDirectSizeSpan = child.childNodes.length === 1
                            && child.firstChild.nodeType === Node.ELEMENT_NODE
                            && child.firstChild.tagName.toUpperCase() === 'SPAN'
                            && /\brt-pt-\d+\b/.test(child.firstChild.getAttribute('class') || '');
                        if (!hasDirectSizeSpan) {
                            const sizeSpan = document.createElement('span');
                            sizeSpan.className = `rt-pt-${detectedPt}`;
                            while (child.firstChild) sizeSpan.appendChild(child.firstChild);
                            child.appendChild(sizeSpan);
                        }
                    }

                    if (tag === 'SPAN' && (isBoldSpan || isItalicSpan || isUnderlineSpan)) {
                        let inner = document.createDocumentFragment();
                        while (child.firstChild) inner.appendChild(child.firstChild);
                        if (isUnderlineSpan) {
                            const u = document.createElement('u');
                            u.appendChild(inner);
                            inner = u;
                        }
                        if (isItalicSpan) {
                            const i = document.createElement('i');
                            i.appendChild(inner);
                            inner = i;
                        }
                        if (isBoldSpan) {
                            const b = document.createElement('b');
                            b.appendChild(inner);
                            inner = b;
                        }
                        if (child.hasAttribute('class')) {
                            child.appendChild(inner);
                        } else {
                            node.insertBefore(inner, child);
                            child.remove();
                        }
                    } else if (tag === 'SPAN' && !child.hasAttribute('class')) {
                        while (child.firstChild) {
                            node.insertBefore(child.firstChild, child);
                        }
                        child.remove();
                    }
                }
            }
        }

        cleanNode(tpl.content);
        const wrap = document.createElement('div');
        wrap.appendChild(tpl.content.cloneNode(true));
        return wrap.innerHTML.trim();
    }

    function getEditorHtml(editorEl) {
        if (!editorEl) return '';
        const textOnly = (editorEl.textContent || '').replace(/\u200B/g, '').trim();
        if (!textOnly) return '';
        return sanitizeRichHtml(editorEl.innerHTML);
    }

    function lockScroll() {
        if (document.body.classList.contains('is-scroll-locked')) return;
        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
        document.documentElement.style.setProperty('--scrollbar-width', `${scrollbarWidth}px`);
        document.body.classList.add('is-scroll-locked');
    }

    function unlockScrollIfNoModal() {
        const anyOpen = document.querySelector('.modal-overlay.active');
        if (!anyOpen) {
            document.body.classList.remove('is-scroll-locked');
            document.documentElement.style.removeProperty('--scrollbar-width');
        }
    }

    function openOverlay(modalEl) {
        if (!modalEl) return;
        lockScroll();
        modalEl.classList.add('active');
    }

    function closeOverlay(modalEl) {
        if (!modalEl || !modalEl.classList.contains('active')) return;
        modalEl.classList.remove('active');
        setTimeout(unlockScrollIfNoModal, 250);
    }

    // -------------------------------------------------------------
    // 1. Élő Sablonkártya Renderelése (#live-canvas)
    // -------------------------------------------------------------
    function syncMetaToDraft() {
        const checkedTpl = form.querySelector('input[name="template"]:checked');
        draft.template = checkedTpl ? checkedTpl.value : 'A';
        draft.author = authorSelect.value;
        draft.avatarIcon = getAvatarIconForAuthor(draft.author);
        draft.category = categoryInput.value.trim() || 'Iskolai esemény';
        draft.accent = accentSelect.value;
        draft.publishDate = dateInput.value || new Date().toISOString().slice(0, 10);
        draft.status = statusSelect.value;
    }

    function buildEditableMediaBlock(isSplit) {
        const imgSrc = resolveImagePath(draft.image);
        const boxClass = isSplit ? 'news-card-split-media canvas-media-box' : 'news-card-media canvas-media-box';

        if (imgSrc) {
            const hasCoverLink = Boolean(draft.imageLink);
            const isPdfLink = hasCoverLink && (draft.imageLink.startsWith('data:application/pdf') || draft.imageLink.toLowerCase().endsWith('.pdf'));
            const linkBadgeHtml = hasCoverLink ? `
                <span class="canvas-cover-link-badge">
                    <span class="material-symbols-outlined">${isPdfLink ? 'picture_as_pdf' : 'open_in_new'}</span>
                    <span>${isPdfLink ? 'Kattintásra PDF nyílik meg' : 'Kattintásra hivatkozás nyílik meg'}</span>
                </span>
            ` : '';

            return `
                <div class="${boxClass} js-open-image-modal" data-image-target="cover" role="button" tabindex="0" title="Kattints a borítókép cseréjéhez">
                    <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(draft.title || 'Borítókép')}">
                    ${linkBadgeHtml}
                    <span class="canvas-media-overlay">
                        <span class="material-symbols-outlined">photo_camera</span>
                        <span>Borítókép cseréje</span>
                    </span>
                </div>
            `;
        }

        return `
            <div class="${boxClass} canvas-media-empty js-open-image-modal" data-image-target="cover" role="button" tabindex="0">
                <span class="material-symbols-outlined">add_photo_alternate</span>
                <strong>Kattints ide a borítókép kiválasztásához</strong>
                <span>(Max. 1400 px, automatikusan optimalizálva)</span>
            </div>
        `;
    }

    function buildEditableTextStack() {
        const titleContent = draft.title
            ? `<h3 class="news-card-title">${escapeHtml(draft.title)}</h3>`
            : `<h3 class="news-card-title canvas-placeholder-text">Kattints ide a hír címének megadásához...</h3>`;

        const summaryContent = draft.summary
            ? `<div class="news-card-text">${sanitizeRichHtml(draft.summary)}</div>`
            : `<div class="news-card-text canvas-placeholder-text">Kattints ide a rövid bevezető megírásához...</div>`;

        const detailsContent = draft.details
            ? `<div class="news-card-text">${sanitizeRichHtml(draft.details)}</div>`
            : `<div class="news-card-text canvas-placeholder-text">Kattints ide a részletes tartalomhoz (az „Esemény részletei” gombra nyílik ki)...</div>`;

        const galleryItemsHtml = draft.gallery.map((gSrc, idx) => `
            <div class="canvas-gallery-item">
                <img src="${escapeHtml(resolveImagePath(gSrc))}" alt="További kép ${idx + 1}">
                <button type="button" class="canvas-gallery-remove js-remove-gallery-img" data-idx="${idx}" title="Kép eltávolítása" aria-label="Kép eltávolítása">
                    <span class="material-symbols-outlined">close</span>
                </button>
            </div>
        `).join('');

        const attachmentItemsHtml = (Array.isArray(draft.attachments) ? draft.attachments : []).map((att, idx) => `
            <span class="canvas-attachment-chip">
                <span class="material-symbols-outlined">${att.isPdf ? 'picture_as_pdf' : (att.mode === 'download' ? 'download' : 'open_in_new')}</span>
                <span>${escapeHtml(att.label)}</span>
                <button type="button" class="canvas-attachment-remove js-remove-attachment" data-idx="${idx}" title="Csatolmány eltávolítása" aria-label="Csatolmány eltávolítása">
                    <span class="material-symbols-outlined">close</span>
                </button>
            </span>
        `).join('');

        return `
            <div class="canvas-stack">
                <div class="canvas-editable js-open-title-modal" role="button" tabindex="0">
                    <span class="canvas-editable-tag"><span class="material-symbols-outlined">edit</span> Cím szerkesztése</span>
                    ${titleContent}
                </div>

                <div class="canvas-editable js-open-text-modal" data-field="summary" role="button" tabindex="0">
                    <span class="canvas-editable-tag"><span class="material-symbols-outlined">short_text</span> Rövid bevezető</span>
                    ${summaryContent}
                </div>

                <div class="canvas-editable js-open-text-modal" data-field="details" role="button" tabindex="0">
                    <span class="canvas-editable-tag"><span class="material-symbols-outlined">article</span> Részletes tartalom</span>
                    ${detailsContent}
                </div>

                <div class="canvas-attachments-bar">
                    <span class="canvas-editable-tag"><span class="material-symbols-outlined">attach_file</span> Hivatkozások és PDF csatolmányok (${(draft.attachments || []).length})</span>
                    <div class="canvas-attachments-list">
                        ${attachmentItemsHtml}
                        <button type="button" class="canvas-add-attachment-btn js-open-attachment-modal">
                            <span class="material-symbols-outlined">add_link</span>
                            <span>Hivatkozás / PDF hozzáadása</span>
                        </button>
                    </div>
                </div>

                <div class="canvas-gallery-section">
                    <span class="canvas-editable-tag"><span class="material-symbols-outlined">photo_library</span> További képek (${draft.gallery.length})</span>
                    <div class="canvas-gallery-grid">
                        ${galleryItemsHtml}
                        <button type="button" class="canvas-add-photo-btn js-open-image-modal" data-image-target="gallery">
                            <span class="material-symbols-outlined">add</span>
                            <span>Kép hozzáadása</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    function renderLiveCanvas() {
        syncMetaToDraft();
        const accentClass = draft.accent && draft.accent !== 'primary' ? `border-${draft.accent}` : '';
        const starClass = `star-${draft.accent || 'primary'}`;
        const avatarClass = draft.accent === 'secondary' ? 'avatar-tertiary' : '';

        const headerHtml = `
            <div class="news-card-header">
                <div class="news-card-avatar ${avatarClass}">
                    <span class="material-symbols-outlined">${escapeHtml(draft.avatarIcon)}</span>
                </div>
                <div>
                    <div class="news-card-author">${escapeHtml(draft.author)}</div>
                    <div class="news-card-meta">${escapeHtml(draft.publishDate)} • ${escapeHtml(draft.category)}</div>
                </div>
            </div>
        `;

        const textStack = buildEditableTextStack();
        let innerHtml = '';

        if (draft.template === 'E') {
            innerHtml = `<div class="news-card-body">${textStack}</div>`;
        } else if (draft.template === 'D') {
            innerHtml = `<div class="news-card-body">${textStack}</div>${buildEditableMediaBlock(false)}`;
        } else if (draft.template === 'B' || draft.template === 'C') {
            const splitClass = draft.template === 'C' ? 'news-card-split split-left-img' : 'news-card-split';
            const mediaHtml = buildEditableMediaBlock(true);
            const bodyHtml = `<div class="news-card-split-body">${textStack}</div>`;
            innerHtml = `<div class="${splitClass}">${draft.template === 'C' ? mediaHtml + bodyHtml : bodyHtml + mediaHtml}</div>`;
        } else {
            innerHtml = `${buildEditableMediaBlock(false)}<div class="news-card-body">${textStack}</div>`;
        }

        liveCanvas.innerHTML = `
            <article class="news-card ${accentClass} sticker-card">
                <span class="material-symbols-outlined sticker-badge-star ${starClass}">star</span>
                ${headerHtml}
                ${innerHtml}
            </article>
        `;
    }

    // Kattintás kezelése az élő sablonkártyán (eseménydelegálással)
    liveCanvas.addEventListener('click', (e) => {
        const removeAttBtn = e.target.closest('.js-remove-attachment');
        if (removeAttBtn) {
            e.stopPropagation();
            const idx = Number(removeAttBtn.dataset.idx);
            if (!Number.isNaN(idx)) {
                draft.attachments.splice(idx, 1);
                markDirty();
                renderLiveCanvas();
            }
            return;
        }

        const addAttBtn = e.target.closest('.js-open-attachment-modal');
        if (addAttBtn) {
            e.stopPropagation();
            openAttachmentModal();
            return;
        }

        const removeBtn = e.target.closest('.js-remove-gallery-img');
        if (removeBtn) {
            e.stopPropagation();
            const idx = Number(removeBtn.dataset.idx);
            if (!Number.isNaN(idx)) {
                draft.gallery.splice(idx, 1);
                markDirty();
                renderLiveCanvas();
            }
            return;
        }

        const titleTrigger = e.target.closest('.js-open-title-modal');
        if (titleTrigger) {
            openTitleModal();
            return;
        }

        const textTrigger = e.target.closest('.js-open-text-modal');
        if (textTrigger) {
            openTextModal(textTrigger.dataset.field || 'summary');
            return;
        }

        const imgTrigger = e.target.closest('.js-open-image-modal');
        if (imgTrigger) {
            openImageModal(imgTrigger.dataset.imageTarget || 'cover');
        }
    });

    // Sablon és meta mezők változása azonnal frissíti az élő kártyát
    form.querySelectorAll('input[name="template"]').forEach(r => {
        r.addEventListener('change', () => {
            markDirty();
            renderLiveCanvas();
        });
    });
    [authorSelect, categoryInput, accentSelect, dateInput, statusSelect].forEach(el => {
        el.addEventListener('input', () => {
            markDirty();
            renderLiveCanvas();
        });
        el.addEventListener('change', () => {
            markDirty();
            renderLiveCanvas();
        });
    });

    // -------------------------------------------------------------
    // 2. Cím Modal
    // -------------------------------------------------------------
    function openTitleModal() {
        modalTitleInput.value = draft.title || '';
        openOverlay(titleModal);
        setTimeout(() => modalTitleInput.focus(), 50);
    }

    function saveAndCloseTitleModal() {
        const nextTitle = modalTitleInput.value.trim();
        if (nextTitle !== draft.title) markDirty();
        draft.title = nextTitle;
        renderLiveCanvas();
        closeOverlay(titleModal);
    }

    titleModalForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveAndCloseTitleModal();
    });
    document.querySelectorAll('.js-close-title-modal').forEach(btn => {
        btn.addEventListener('click', () => closeOverlay(titleModal));
    });
    titleModal.addEventListener('click', (e) => {
        if (e.target === titleModal) saveAndCloseTitleModal();
    });

    // -------------------------------------------------------------
    // 3. WYSIWYG Szöveg Modal (Bevezető & Részletes tartalom)
    // -------------------------------------------------------------
    function saveWysiwygRange() {
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0 && modalWysiwyg.contains(sel.anchorNode)) {
            savedWysiwygRange = sel.getRangeAt(0).cloneRange();
        }
    }

    function restoreWysiwygRange() {
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0 && modalWysiwyg.contains(sel.anchorNode)) {
            return sel.getRangeAt(0);
        }
        modalWysiwyg.focus();
        if (savedWysiwygRange && modalWysiwyg.contains(savedWysiwygRange.commonAncestorContainer)) {
            sel.removeAllRanges();
            sel.addRange(savedWysiwygRange);
            return savedWysiwygRange;
        }
        return null;
    }

    function isSelectionInsideTags(tagNames) {
        const sel = window.getSelection();
        if (!sel || sel.rangeCount === 0) return false;
        let node = sel.anchorNode;
        while (node && node !== modalWysiwyg) {
            if (node.nodeType === Node.ELEMENT_NODE && tagNames.includes(node.tagName.toUpperCase())) {
                return true;
            }
            node = node.parentNode;
        }
        return false;
    }

    const fontSelectEl = document.querySelector('.js-format-select[data-format="font"]');
    const sizeSelectEl = document.querySelector('.js-format-select[data-format="size"]');

    function findAncestorClassMatch(regex) {
        const sel = window.getSelection();
        if (!sel || sel.rangeCount === 0) return null;
        let node = sel.anchorNode;
        while (node && node !== modalWysiwyg) {
            if (node.nodeType === Node.ELEMENT_NODE) {
                const cls = node.getAttribute('class') || '';
                const m = cls.match(regex);
                if (m) return m[1];
            }
            node = node.parentNode;
        }
        return null;
    }

    function updateToolbarSelectStates(selectionInEditor) {
        if (!selectionInEditor) {
            if (fontSelectEl) fontSelectEl.value = 'quicksand';
            if (sizeSelectEl) sizeSelectEl.value = '12';
            return;
        }
        if (fontSelectEl) {
            const matchedFont = findAncestorClassMatch(/\brt-font-(roboto|merriweather|caveat|mono)\b/);
            fontSelectEl.value = matchedFont || 'quicksand';
        }
        if (sizeSelectEl) {
            const matchedPt = findAncestorClassMatch(/\brt-pt-(\d+)\b/);
            if (matchedPt) {
                sizeSelectEl.value = matchedPt;
            } else {
                const sel = window.getSelection();
                const anchorEl = sel && sel.anchorNode
                    ? (sel.anchorNode.nodeType === Node.ELEMENT_NODE ? sel.anchorNode : sel.anchorNode.parentElement)
                    : modalWysiwyg;
                const px = anchorEl ? parseFloat(window.getComputedStyle(anchorEl).fontSize) : 16;
                const pt = Number.isFinite(px) && px > 0 ? nearestSupportedPt(px * 0.75) : 12;
                sizeSelectEl.value = String(pt);
            }
        }
    }

    function updateToolbarActiveStates(allowEmptyCommandState = false) {
        if (!textModal.classList.contains('active')) return;
        const sel = window.getSelection();
        const selectionInEditor = !!(sel && sel.rangeCount > 0 && modalWysiwyg.contains(sel.anchorNode));
        const isEditorEmpty = (modalWysiwyg.textContent || '').trim() === '';

        updateToolbarSelectStates(selectionInEditor && !isEditorEmpty);

        const commandMap = {
            bold: { cmd: 'bold', tags: ['B', 'STRONG'] },
            italic: { cmd: 'italic', tags: ['I', 'EM'] },
            underline: { cmd: 'underline', tags: ['U'] },
            sub: { cmd: 'subscript', tags: ['SUB'] },
            sup: { cmd: 'superscript', tags: ['SUP'] },
            bullet: { cmd: 'insertUnorderedList', tags: ['UL'] },
            numbered: { cmd: 'insertOrderedList', tags: ['OL'] }
        };

        document.querySelectorAll('.js-format-btn').forEach(btn => {
            const cfg = commandMap[btn.dataset.format];
            if (!cfg) return;
            if (!selectionInEditor) {
                btn.classList.remove('is-active');
                return;
            }
            if (isEditorEmpty && !allowEmptyCommandState) {
                btn.classList.remove('is-active');
                return;
            }
            let active = isSelectionInsideTags(cfg.tags);
            if (!active) {
                try {
                    active = document.queryCommandState(cfg.cmd);
                } catch {
                    active = false;
                }
            }
            btn.classList.toggle('is-active', active);
        });
    }

    ['keyup', 'mouseup', 'input'].forEach(evt => {
        modalWysiwyg.addEventListener(evt, () => {
            if ((modalWysiwyg.textContent || '').trim() === '' && modalWysiwyg.innerHTML === '<br>') {
                modalWysiwyg.innerHTML = '';
            }
            saveWysiwygRange();
            updateToolbarActiveStates(false);
        });
    });

    document.addEventListener('selectionchange', () => {
        if (!textModal.classList.contains('active')) return;
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0 && modalWysiwyg.contains(sel.anchorNode)) {
            saveWysiwygRange();
            updateToolbarActiveStates(false);
        }
    });

    function openTextModal(field) {
        activeTextField = field === 'details' ? 'details' : 'summary';
        textModalTitleLabel.textContent = activeTextField === 'details'
            ? 'Részletes tartalom szerkesztése'
            : 'Rövid bevezető szerkesztése';
        modalWysiwyg.innerHTML = sanitizeRichHtml(draft[activeTextField] || '');
        savedWysiwygRange = null;
        document.querySelectorAll('.js-format-btn').forEach(btn => btn.classList.remove('is-active'));
        if (fontSelectEl) fontSelectEl.value = 'quicksand';
        if (sizeSelectEl) sizeSelectEl.value = '12';
        openOverlay(textModal);
        setTimeout(() => {
            modalWysiwyg.focus();
            updateToolbarActiveStates(false);
        }, 50);
    }

    function saveAndCloseTextModal() {
        const nextHtml = getEditorHtml(modalWysiwyg);
        if (nextHtml !== draft[activeTextField]) markDirty();
        draft[activeTextField] = nextHtml;
        renderLiveCanvas();
        closeOverlay(textModal);
    }

    btnSaveTextModal.addEventListener('click', saveAndCloseTextModal);
    document.querySelectorAll('.js-close-text-modal').forEach(btn => {
        btn.addEventListener('click', () => closeOverlay(textModal));
    });
    textModal.addEventListener('click', (e) => {
        if (e.target === textModal) saveAndCloseTextModal();
    });

    function wrapSelectionWithSpan(className) {
        const range = restoreWysiwygRange();
        if (!range || range.collapsed) return;
        const span = document.createElement('span');
        span.className = className;
        span.appendChild(range.extractContents());
        range.insertNode(span);
        const sel = window.getSelection();
        const newRange = document.createRange();
        newRange.selectNodeContents(span);
        sel.removeAllRanges();
        sel.addRange(newRange);
        saveWysiwygRange();
    }

    modalWysiwyg.addEventListener('paste', (e) => {
        e.preventDefault();
        const clipboard = e.clipboardData || window.clipboardData;
        if (!clipboard) return;
        const html = clipboard.getData('text/html');
        const text = clipboard.getData('text/plain');
        const cleanHtml = html
            ? sanitizeRichHtml(html)
            : escapeHtml(text).replace(/\r?\n/g, '<br>');
        if (cleanHtml) {
            document.execCommand('insertHTML', false, cleanHtml);
        }
        saveWysiwygRange();
        updateToolbarActiveStates();
    });

    function expandCollapsedSelectionToWord() {
        const sel = window.getSelection();
        if (!sel || sel.rangeCount === 0) return;
        const range = sel.getRangeAt(0);
        if (!range.collapsed) return;
        if (range.startContainer.nodeType !== Node.TEXT_NODE) return;

        const text = range.startContainer.textContent || '';
        const pos = range.startOffset;
        const wordChar = /[\p{L}\p{N}_]/u;

        // Csak akkor jelöljük ki automatikusan a szót, ha a kurzor ténylegesen egy szó belsejében áll
        if (pos === 0 || pos >= text.length) return;
        if (!wordChar.test(text[pos - 1]) || !wordChar.test(text[pos])) return;

        let start = pos;
        let end = pos;
        while (start > 0 && wordChar.test(text[start - 1])) start--;
        while (end < text.length && wordChar.test(text[end])) end++;

        const wordRange = document.createRange();
        wordRange.setStart(range.startContainer, start);
        wordRange.setEnd(range.startContainer, end);
        sel.removeAllRanges();
        sel.addRange(wordRange);
    }

    document.querySelectorAll('.js-format-btn').forEach(btn => {
        btn.addEventListener('mousedown', (e) => e.preventDefault());
        btn.addEventListener('click', () => {
            const type = btn.dataset.format;
            restoreWysiwygRange();
            try {
                document.execCommand('styleWithCSS', false, false);
            } catch {
                // Nem minden böngészőben szükséges
            }

            if (type === 'bold' || type === 'italic' || type === 'underline') {
                expandCollapsedSelectionToWord();
            }

            if (type === 'bold') document.execCommand('bold', false, null);
            else if (type === 'italic') document.execCommand('italic', false, null);
            else if (type === 'underline') document.execCommand('underline', false, null);
            else if (type === 'sub') document.execCommand('subscript', false, null);
            else if (type === 'sup') document.execCommand('superscript', false, null);
            else if (type === 'bullet') document.execCommand('insertUnorderedList', false, null);
            else if (type === 'numbered') document.execCommand('insertOrderedList', false, null);
            else if (type === 'quote') document.execCommand('formatBlock', false, 'blockquote');
            else if (type === 'link') {
                const range = restoreWysiwygRange();
                openLinkModal(range ? range.cloneRange() : null, range ? range.toString() : '');
                return;
            }
            saveWysiwygRange();
            updateToolbarActiveStates(true);
        });
    });

    document.querySelectorAll('.js-format-select').forEach(select => {
        select.addEventListener('mousedown', saveWysiwygRange);
        select.addEventListener('change', () => {
            const val = select.value;
            if (!val) return;
            const type = select.dataset.format;
            restoreWysiwygRange();
            expandCollapsedSelectionToWord();

            if (type === 'size') {
                wrapSelectionWithSpan(`rt-pt-${val}`);
            } else if (type === 'font') {
                if (val === 'quicksand') {
                    const sel = window.getSelection();
                    let node = sel && sel.rangeCount > 0 ? sel.anchorNode : null;
                    while (node && node !== modalWysiwyg) {
                        if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'SPAN') {
                            const kept = (node.getAttribute('class') || '')
                                .split(/\s+/)
                                .filter(c => c && !c.startsWith('rt-font-'));
                            if (kept.length > 0) node.setAttribute('class', kept.join(' '));
                            else node.removeAttribute('class');
                        }
                        node = node.parentNode;
                    }
                } else {
                    wrapSelectionWithSpan(`rt-font-${val}`);
                }
            }
            saveWysiwygRange();
            updateToolbarActiveStates(true);
        });
    });

    // -------------------------------------------------------------
    // 4. Hivatkozás Modal (a szöveg modal fölött)
    // -------------------------------------------------------------
    function openLinkModal(range, selectedText) {
        activeLinkRange = range;
        linkTextInput.value = selectedText || '';
        linkUrlInput.value = 'https://';
        openOverlay(linkModal);
        setTimeout(() => {
            if (linkTextInput.value) {
                linkUrlInput.focus();
                linkUrlInput.select();
            } else {
                linkTextInput.focus();
            }
        }, 50);
    }

    function closeLinkModal() {
        closeOverlay(linkModal);
    }

    linkModalForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = linkTextInput.value.trim() || 'Hivatkozás';
        const url = linkUrlInput.value.trim();
        if (!/^https?:\/\//i.test(url)) return;

        closeLinkModal();
        modalWysiwyg.focus();

        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
        anchor.textContent = text;

        if (activeLinkRange && modalWysiwyg.contains(activeLinkRange.commonAncestorContainer)) {
            activeLinkRange.deleteContents();
            activeLinkRange.insertNode(anchor);
            const sel = window.getSelection();
            const after = document.createRange();
            after.setStartAfter(anchor);
            after.collapse(true);
            sel.removeAllRanges();
            sel.addRange(after);
        } else {
            modalWysiwyg.appendChild(anchor);
        }
        saveWysiwygRange();
        activeLinkRange = null;
    });

    document.querySelectorAll('.js-close-link-modal').forEach(btn => btn.addEventListener('click', closeLinkModal));
    linkModal.addEventListener('click', (e) => {
        if (e.target === linkModal) closeLinkModal();
    });

    // -------------------------------------------------------------
    // 5. Képfeltöltő Modal (Borítókép & + További képek)
    // -------------------------------------------------------------
    function setImageClearVisible(isVisible) {
        btnClearUpload.classList.toggle('is-visible', Boolean(isVisible));
    }

    function updateImageModalPreview(src, labelText) {
        if (src) {
            previewImg.src = resolveImagePath(src);
            previewImg.classList.add('has-image');
            dropzoneLabel.textContent = labelText || 'Kép kiválasztva (kattints a cseréhez)';
        } else {
            previewImg.removeAttribute('src');
            previewImg.classList.remove('has-image');
            dropzoneLabel.textContent = 'Kattints ide a kép kiválasztásához';
        }
    }

    function optimizeImageFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(new Error('Nem sikerült beolvasni a képet.'));
            reader.onload = () => {
                const img = new Image();
                img.onerror = () => reject(new Error('Érvénytelen képfájl.'));
                img.onload = () => {
                    const maxDim = 1400;
                    let width = img.width;
                    let height = img.height;
                    if (width > maxDim || height > maxDim) {
                        if (width >= height) {
                            height = Math.round((height * maxDim) / width);
                            width = maxDim;
                        } else {
                            width = Math.round((width * maxDim) / height);
                            height = maxDim;
                        }
                    }
                    const canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;
                    canvas.getContext('2d').drawImage(img, 0, 0, width, height);
                    resolve(canvas.toDataURL('image/jpeg', 0.82));
                };
                img.src = reader.result;
            };
            reader.readAsDataURL(file);
        });
    }

    function setCoverLinkUi(pdfLabel) {
        if (coverPdfStatus) {
            coverPdfStatus.textContent = pdfLabel || '';
            coverPdfStatus.classList.toggle('is-visible', Boolean(pdfLabel));
        }
        if (btnClearCoverLink) {
            btnClearCoverLink.classList.toggle('is-visible', Boolean(pdfLabel));
        }
    }

    function openImageModal(target) {
        activeImageTarget = target === 'gallery' ? 'gallery' : 'cover';
        imageModalTitleLabel.textContent = activeImageTarget === 'gallery'
            ? 'További kép hozzáadása'
            : 'Borítókép kiválasztása';
        pendingBase64Image = '';
        pendingCoverPdfDataUrl = '';
        imageFileInput.value = '';
        if (coverPdfFileInput) coverPdfFileInput.value = '';

        if (coverLinkSection) {
            coverLinkSection.classList.toggle('is-hidden', activeImageTarget !== 'cover');
        }

        if (activeImageTarget === 'cover') {
            pendingBase64Image = draft.image || '';
            setImageClearVisible(Boolean(pendingBase64Image));
            updateImageModalPreview(pendingBase64Image);

            pendingCoverPdfDataUrl = draft.imageLink || '';
            if (pendingCoverPdfDataUrl) {
                const label = pendingCoverPdfDataUrl.startsWith('data:')
                    ? 'PDF kiválasztva'
                    : `PDF: ${pendingCoverPdfDataUrl.split('/').pop()}`;
                setCoverLinkUi(label);
            } else {
                setCoverLinkUi('');
            }
        } else {
            setImageClearVisible(false);
            updateImageModalPreview('');
        }

        openOverlay(imageModal);
    }

    if (btnCoverPdfPick && coverPdfFileInput) {
        btnCoverPdfPick.addEventListener('click', () => coverPdfFileInput.click());
        coverPdfFileInput.addEventListener('change', async () => {
            const file = coverPdfFileInput.files && coverPdfFileInput.files[0];
            if (!file) return;
            try {
                pendingCoverPdfDataUrl = await readPdfFileAsDataUrl(file);
                setCoverLinkUi(`PDF: ${file.name}`);
            } catch (err) {
                showToast(err.message || 'Hiba a PDF beolvasása közben.', true);
            }
        });
    }

    if (btnClearCoverLink) {
        btnClearCoverLink.addEventListener('click', () => {
            pendingCoverPdfDataUrl = '';
            if (coverPdfFileInput) coverPdfFileInput.value = '';
            setCoverLinkUi('');
        });
    }

    dropzone.addEventListener('click', () => imageFileInput.click());
    dropzone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            imageFileInput.click();
        }
    });

    imageFileInput.addEventListener('change', async () => {
        const file = imageFileInput.files && imageFileInput.files[0];
        if (!file) return;
        try {
            const dataUrl = await optimizeImageFile(file);
            pendingBase64Image = dataUrl;
            setImageClearVisible(true);
            updateImageModalPreview(dataUrl, `Optimalizálva: ${file.name}`);
        } catch (err) {
            showToast(err.message || 'Hiba a kép feldolgozása közben.', true);
        }
    });

    btnClearUpload.addEventListener('click', () => {
        pendingBase64Image = '';
        imageFileInput.value = '';
        setImageClearVisible(false);
        updateImageModalPreview('');
    });

    btnSaveImageModal.addEventListener('click', () => {
        const chosen = pendingBase64Image;
        if (activeImageTarget === 'gallery') {
            if (chosen) {
                draft.gallery.push(chosen);
                markDirty();
                showToast('További kép hozzáadva a hírhez!');
            }
        } else {
            draft.image = chosen;
            draft.imageLink = pendingCoverPdfDataUrl;
            markDirty();
        }
        renderLiveCanvas();
        closeOverlay(imageModal);
    });

    // -------------------------------------------------------------
    // 5/B. Hivatkozás / PDF Csatolmány Modal (Részletes tartalom alá)
    // -------------------------------------------------------------
    function setAttachmentPdfUi(pdfLabel) {
        if (attachmentPdfStatus) {
            attachmentPdfStatus.textContent = pdfLabel || '';
            attachmentPdfStatus.classList.toggle('is-visible', Boolean(pdfLabel));
        }
        if (btnClearAttachmentPdf) {
            btnClearAttachmentPdf.classList.toggle('is-visible', Boolean(pdfLabel));
        }
        if (attachmentUrlInput) {
            attachmentUrlInput.disabled = Boolean(pdfLabel);
            if (pdfLabel) attachmentUrlInput.value = '';
        }
    }

    function openAttachmentModal() {
        pendingAttachmentPdfDataUrl = '';
        if (attachmentLabelInput) attachmentLabelInput.value = '';
        if (attachmentUrlInput) attachmentUrlInput.value = '';
        if (attachmentPdfFileInput) attachmentPdfFileInput.value = '';
        if (attachmentModeSelect) attachmentModeSelect.value = 'open';
        setAttachmentPdfUi('');
        openOverlay(attachmentModal);
        setTimeout(() => {
            if (attachmentLabelInput) attachmentLabelInput.focus();
        }, 50);
    }

    if (btnAttachmentPdfPick && attachmentPdfFileInput) {
        btnAttachmentPdfPick.addEventListener('click', () => attachmentPdfFileInput.click());
        attachmentPdfFileInput.addEventListener('change', async () => {
            const file = attachmentPdfFileInput.files && attachmentPdfFileInput.files[0];
            if (!file) return;
            try {
                pendingAttachmentPdfDataUrl = await readPdfFileAsDataUrl(file);
                setAttachmentPdfUi(`PDF: ${file.name}`);
                if (attachmentLabelInput && !attachmentLabelInput.value.trim()) {
                    attachmentLabelInput.value = file.name.replace(/\.pdf$/i, '');
                }
            } catch (err) {
                showToast(err.message || 'Hiba a PDF beolvasása közben.', true);
            }
        });
    }

    if (btnClearAttachmentPdf) {
        btnClearAttachmentPdf.addEventListener('click', () => {
            pendingAttachmentPdfDataUrl = '';
            if (attachmentPdfFileInput) attachmentPdfFileInput.value = '';
            setAttachmentPdfUi('');
        });
    }

    if (attachmentModalForm) {
        attachmentModalForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const label = (attachmentLabelInput.value || '').trim();
            const url = pendingAttachmentPdfDataUrl || (attachmentUrlInput.value || '').trim();
            if (!label || !url) {
                showToast('Add meg a feliratot, és válassz PDF fájlt vagy adj meg egy webcímet!', true);
                return;
            }
            const isPdf = Boolean(pendingAttachmentPdfDataUrl) || url.toLowerCase().endsWith('.pdf');
            draft.attachments.push({
                label,
                url,
                mode: attachmentModeSelect && attachmentModeSelect.value === 'download' ? 'download' : 'open',
                isPdf
            });
            markDirty();
            renderLiveCanvas();
            closeOverlay(attachmentModal);
            showToast('Hivatkozás / csatolmány hozzáadva!');
        });
    }

    document.querySelectorAll('.js-close-attachment-modal').forEach(btn => {
        btn.addEventListener('click', () => closeOverlay(attachmentModal));
    });
    if (attachmentModal) {
        attachmentModal.addEventListener('click', (e) => {
            if (e.target === attachmentModal) closeOverlay(attachmentModal);
        });
    }

    document.querySelectorAll('.js-close-image-modal').forEach(btn => {
        btn.addEventListener('click', () => closeOverlay(imageModal));
    });
    imageModal.addEventListener('click', (e) => {
        if (e.target === imageModal) closeOverlay(imageModal);
    });

    // -------------------------------------------------------------
    // 6. Élő Előnézet Modal
    // -------------------------------------------------------------
    function renderPreviewCard(item) {
        const accentClass = item.accent && item.accent !== 'primary' ? `border-${item.accent}` : '';
        const starClass = `star-${item.accent || 'primary'}`;
        const avatarClass = item.accent === 'secondary' ? 'avatar-tertiary' : '';
        const btnClass = item.accent === 'tertiary' ? 'btn-tertiary' : 'btn-secondary';
        const imgSrc = resolveImagePath(item.image);
        const galleryList = Array.isArray(item.gallery) ? item.gallery.filter(Boolean) : [];
        const attachmentsList = Array.isArray(item.attachments) ? item.attachments.filter(a => a && a.label && a.url) : [];

        const headerHtml = `
            <div class="news-card-header">
                <div class="news-card-avatar ${avatarClass}">
                    <span class="material-symbols-outlined">${escapeHtml(item.avatarIcon || 'school')}</span>
                </div>
                <div>
                    <div class="news-card-author">${escapeHtml(item.author)}</div>
                    <div class="news-card-meta">${escapeHtml(item.publishDate)} • ${escapeHtml(item.category)}</div>
                </div>
            </div>
        `;

        const galleryHtml = galleryList.length > 0 ? `
            <div class="news-card-gallery">
                ${galleryList.map(g => `<div class="news-card-gallery-thumb"><img src="${escapeHtml(resolveImagePath(g))}" alt=""></div>`).join('')}
            </div>
        ` : '';

        const attachmentsHtml = attachmentsList.length > 0 ? `
            <div class="news-card-attachments">
                ${attachmentsList.map(att => {
                    const href = resolveImagePath(att.url);
                    const icon = att.isPdf ? 'picture_as_pdf' : (att.mode === 'download' ? 'download' : 'open_in_new');
                    const downloadAttr = att.mode === 'download' ? ' download' : ' target="_blank" rel="noopener noreferrer"';
                    return `<a href="${escapeHtml(href)}" class="news-attachment-btn"${downloadAttr}><span class="material-symbols-outlined">${icon}</span><span>${escapeHtml(att.label)}</span></a>`;
                }).join('')}
            </div>
        ` : '';

        const hasExtra = Boolean(item.details || galleryList.length > 0);
        const extraHtml = hasExtra ? `
            <div class="news-card-extra">
                ${item.details ? `<div class="news-card-text">${sanitizeRichHtml(item.details)}</div>` : ''}
                ${galleryHtml}
                ${attachmentsHtml}
            </div>
            <button type="button" class="btn-tactile ${btnClass} js-expand-card news-card-action">
                <span class="btn-label">Esemény részletei</span>
                <span class="material-symbols-outlined">arrow_forward</span>
            </button>
        ` : attachmentsHtml;

        const textHtml = `
            <h3 class="news-card-title">${escapeHtml(item.title || 'Cím nélküli hír')}</h3>
            <div class="news-card-text">${sanitizeRichHtml(item.summary || 'Rövid bevezető helye...')}</div>
            ${extraHtml}
        `;

        const hasCoverLink = Boolean(item.imageLink);
        const isCoverPdf = hasCoverLink && (item.imageLink.startsWith('data:application/pdf') || item.imageLink.toLowerCase().endsWith('.pdf'));
        const coverBadge = hasCoverLink ? `
            <span class="news-media-link-badge">
                <span class="material-symbols-outlined">${isCoverPdf ? 'picture_as_pdf' : 'open_in_new'}</span>
                <span>${isCoverPdf ? 'PDF megnyitása' : 'Megnyitás'}</span>
            </span>
        ` : '';

        const renderMediaBox = (cls) => {
            if (!imgSrc) return '';
            if (hasCoverLink) {
                return `<a href="${escapeHtml(resolveImagePath(item.imageLink))}" target="_blank" rel="noopener noreferrer" class="${cls} is-clickable has-link"><img src="${escapeHtml(imgSrc)}" alt="">${coverBadge}</a>`;
            }
            return `<div class="${cls}"><img src="${escapeHtml(imgSrc)}" alt=""></div>`;
        };

        if (item.template === 'E') {
            return `<article class="news-card ${accentClass} sticker-card"><span class="material-symbols-outlined sticker-badge-star ${starClass}">star</span>${headerHtml}<div class="news-card-body">${textHtml}</div></article>`;
        }
        if (item.template === 'D') {
            return `<article class="news-card ${accentClass} sticker-card"><span class="material-symbols-outlined sticker-badge-star ${starClass}">star</span>${headerHtml}<div class="news-card-body">${textHtml}</div>${renderMediaBox('news-card-media')}</article>`;
        }
        if ((item.template === 'B' || item.template === 'C') && imgSrc) {
            const splitClass = item.template === 'C' ? 'news-card-split split-left-img' : 'news-card-split';
            const mediaBlock = renderMediaBox('news-card-split-media');
            const bodyBlock = `<div class="news-card-split-body">${textHtml}</div>`;
            return `<article class="news-card ${accentClass} sticker-card"><span class="material-symbols-outlined sticker-badge-star ${starClass}">star</span>${headerHtml}<div class="${splitClass}">${item.template === 'C' ? mediaBlock + bodyBlock : bodyBlock + mediaBlock}</div></article>`;
        }
        return `<article class="news-card ${accentClass} sticker-card"><span class="material-symbols-outlined sticker-badge-star ${starClass}">star</span>${headerHtml}${renderMediaBox('news-card-media')}<div class="news-card-body">${textHtml}</div></article>`;
    }

    btnPreview.addEventListener('click', () => {
        syncMetaToDraft();
        previewBody.innerHTML = renderPreviewCard(draft);
        const expandBtn = previewBody.querySelector('.js-expand-card');
        if (expandBtn) {
            expandBtn.addEventListener('click', () => {
                const card = expandBtn.closest('.news-card');
                const extra = card ? card.querySelector('.news-card-extra') : null;
                if (!extra) return;
                const expanded = extra.classList.toggle('is-expanded');
                const label = expandBtn.querySelector('.btn-label');
                const icon = expandBtn.querySelector('.material-symbols-outlined');
                if (label) label.textContent = expanded ? 'Kevesebb' : 'Esemény részletei';
                if (icon) icon.textContent = expanded ? 'expand_less' : 'arrow_forward';
            });
        }
        openOverlay(previewModal);
    });
    document.querySelectorAll('.js-close-preview').forEach(btn => {
        btn.addEventListener('click', () => closeOverlay(previewModal));
    });
    previewModal.addEventListener('click', (e) => {
        if (e.target === previewModal) closeOverlay(previewModal);
    });

    // ESC zárás (mindig a legfelső nyitott modalt zárja be)
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (unsavedModal && unsavedModal.classList.contains('active')) closeOverlay(unsavedModal);
        else if (confirmModal && confirmModal.classList.contains('active')) closeOverlay(confirmModal);
        else if (linkModal.classList.contains('active')) closeLinkModal();
        else if (attachmentModal && attachmentModal.classList.contains('active')) closeOverlay(attachmentModal);
        else if (textModal.classList.contains('active')) saveAndCloseTextModal();
        else if (titleModal.classList.contains('active')) saveAndCloseTitleModal();
        else if (imageModal.classList.contains('active')) closeOverlay(imageModal);
        else if (previewModal.classList.contains('active')) closeOverlay(previewModal);
    });

    // -------------------------------------------------------------
    // 6/B. Nem mentett módosítások védelme (breadcrumb, fejléc, bezárás)
    // -------------------------------------------------------------
    function guardUnsavedChanges(proceedFn) {
        if (!isDirty) {
            proceedFn();
            return;
        }
        pendingNavigationAction = proceedFn;
        openOverlay(unsavedModal);
    }

    if (btnUnsavedDiscard) {
        btnUnsavedDiscard.addEventListener('click', () => {
            const action = pendingNavigationAction;
            pendingNavigationAction = null;
            isDirty = false;
            closeOverlay(unsavedModal);
            if (typeof action === 'function') action();
        });
    }

    if (btnUnsavedSaveDraft) {
        btnUnsavedSaveDraft.addEventListener('click', async () => {
            syncMetaToDraft();
            const draftPayload = { ...draft, status: 'pending' };
            const ok = await sendApiAction(
                { action: 'save', item: draftPayload },
                'Piszkozatként elmentve!'
            );
            if (ok) {
                const action = pendingNavigationAction;
                pendingNavigationAction = null;
                isDirty = false;
                closeOverlay(unsavedModal);
                if (typeof action === 'function') action();
            }
        });
    }

    document.querySelectorAll('.js-close-unsaved-modal').forEach(btn => {
        btn.addEventListener('click', () => {
            pendingNavigationAction = null;
            closeOverlay(unsavedModal);
        });
    });

    if (unsavedModal) {
        unsavedModal.addEventListener('click', (e) => {
            if (e.target === unsavedModal) {
                pendingNavigationAction = null;
                closeOverlay(unsavedModal);
            }
        });
    }

    document.addEventListener('click', (e) => {
        const navLink = e.target.closest('#admin-breadcrumb a, .app-header a');
        if (!navLink || navLink.id === 'bc-reset-link') return;
        const href = navLink.getAttribute('href');
        if (!href || href.startsWith('#')) return;
        if (!isDirty) return;
        e.preventDefault();
        guardUnsavedChanges(() => {
            window.location.href = href;
        });
    });

    window.addEventListener('beforeunload', (e) => {
        if (!isDirty) return;
        e.preventDefault();
        e.returnValue = '';
    });

    // -------------------------------------------------------------
    // 7. Mentés, Szerkesztés, Törlés, Lista (API) & Dinamikus Breadcrumb
    // -------------------------------------------------------------
    const breadcrumbNav = document.getElementById('admin-breadcrumb');
    let initialEditHandled = false;

    function updateBreadcrumb(editingTitle) {
        if (!breadcrumbNav) return;
        const baseMarkup = `
            <a href="../index.php" class="admin-breadcrumb-link">
                <span class="material-symbols-outlined">home</span>
                <span>Weboldal</span>
            </a>
            <span class="material-symbols-outlined admin-breadcrumb-sep">chevron_right</span>
            <a href="index.php" class="admin-breadcrumb-link">
                <span>Adminisztrációs irányítópult</span>
            </a>
            <span class="material-symbols-outlined admin-breadcrumb-sep">chevron_right</span>
        `;

        if (editingTitle) {
            const shortTitle = editingTitle.length > 42 ? editingTitle.slice(0, 42) + '…' : editingTitle;
            breadcrumbNav.innerHTML = baseMarkup + `
                <a href="fooldal.php" class="admin-breadcrumb-link" id="bc-reset-link">
                    <span>Főoldal – Friss hírek</span>
                </a>
                <span class="material-symbols-outlined admin-breadcrumb-sep">chevron_right</span>
                <span class="admin-breadcrumb-current">Szerkesztés: ${escapeHtml(shortTitle)}</span>
            `;
            const bcReset = document.getElementById('bc-reset-link');
            if (bcReset) {
                bcReset.addEventListener('click', (e) => {
                    e.preventDefault();
                    guardUnsavedChanges(() => resetEditor());
                });
            }
        } else {
            breadcrumbNav.innerHTML = baseMarkup + `
                <span class="admin-breadcrumb-current">Főoldal – Friss hírek szerkesztése</span>
            `;
        }
    }

    function resetEditor() {
        draft = createEmptyDraft();
        isDirty = false;
        const radioA = form.querySelector('input[name="template"][value="A"]');
        if (radioA) radioA.checked = true;
        authorSelect.value = draft.author;
        categoryInput.value = draft.category;
        accentSelect.value = draft.accent;
        dateInput.value = draft.publishDate;
        statusSelect.value = draft.status;
        editorHeading.textContent = 'Főoldal – Friss hírek szerkesztése';
        btnPublishLabel.textContent = 'Hír közzététele';
        updateBreadcrumb('');
        if (window.location.search.includes('edit=')) {
            window.history.replaceState({}, '', 'fooldal.php');
        }
        renderLiveCanvas();
    }

    function loadItemIntoEditor(item) {
        draft = {
            id: item.id || '',
            template: item.template || 'A',
            title: item.title || '',
            author: item.author || 'Iskolavezetőség',
            category: item.category || 'Iskolai esemény',
            avatarIcon: item.avatarIcon || 'school',
            accent: item.accent || 'primary',
            image: item.image || '',
            imageLink: item.imageLink || '',
            gallery: Array.isArray(item.gallery) ? [...item.gallery] : [],
            attachments: Array.isArray(item.attachments) ? item.attachments.map(a => ({ ...a })) : [],
            summary: item.summary || '',
            details: item.details || '',
            publishDate: item.publishDate || new Date().toISOString().slice(0, 10),
            status: item.status || 'published',
            createdAt: item.createdAt || ''
        };
        isDirty = false;
        const radio = form.querySelector(`input[name="template"][value="${draft.template}"]`);
        if (radio) radio.checked = true;
        authorSelect.value = draft.author;
        categoryInput.value = draft.category;
        accentSelect.value = draft.accent;
        dateInput.value = draft.publishDate;
        statusSelect.value = draft.status;
        editorHeading.textContent = `Hír szerkesztése: ${draft.title}`;
        btnPublishLabel.textContent = 'Módosítások mentése';
        updateBreadcrumb(draft.title);
        window.history.replaceState({}, '', `fooldal.php?edit=${encodeURIComponent(draft.id)}`);
        renderLiveCanvas();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function renderNewsList() {
        countSpan.textContent = String(currentNewsList.length);
        if (currentNewsList.length === 0) {
            listContainer.innerHTML = '<p>Ebben a tanévben még nincs feltöltött hír.</p>';
            return;
        }

        listContainer.innerHTML = currentNewsList.map(item => {
            const isPublished = item.status === 'published';
            const statusClass = isPublished ? 'status-published' : 'status-pending';
            const statusLabel = isPublished ? 'Közzétéve' : 'Jóváhagyásra vár';
            const toggleLabel = isPublished ? 'Visszavonás' : 'Jóváhagyás';
            const thumbSrc = resolveImagePath(item.image);
            const extraCount = Array.isArray(item.gallery) ? item.gallery.length : 0;

            return `
                <div class="admin-news-row" data-id="${escapeHtml(item.id)}">
                    <div class="admin-news-row-main">
                        ${thumbSrc ? `<img src="${escapeHtml(thumbSrc)}" alt="" class="admin-news-thumb">` : '<div class="admin-news-thumb"></div>'}
                        <div class="admin-news-row-info">
                            <div class="admin-news-row-title">${escapeHtml(item.title)}</div>
                            <div class="admin-news-row-meta">
                                <span class="status-pill ${statusClass}">${statusLabel}</span>
                                <span>Sablon: „${escapeHtml(item.template || 'A')}”</span>
                                ${extraCount > 0 ? `<span>+${extraCount} kép</span>` : ''}
                                <span>${escapeHtml(item.author)}</span>
                                <span>${escapeHtml(item.publishDate)}</span>
                            </div>
                        </div>
                    </div>
                    <div class="admin-news-row-actions">
                        <button type="button" class="btn-tactile btn-outline btn-small js-edit-item" data-id="${escapeHtml(item.id)}">
                            <span class="material-symbols-outlined">edit</span>
                            <span>Szerkesztés</span>
                        </button>
                        <button type="button" class="btn-tactile btn-container btn-small js-toggle-item" data-id="${escapeHtml(item.id)}">
                            <span class="material-symbols-outlined">${isPublished ? 'unpublished' : 'check_circle'}</span>
                            <span>${toggleLabel}</span>
                        </button>
                        <button type="button" class="btn-tactile btn-danger btn-small js-delete-item" data-id="${escapeHtml(item.id)}">
                            <span class="material-symbols-outlined">delete</span>
                            <span>Törlés</span>
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        listContainer.querySelectorAll('.js-edit-item').forEach(btn => {
            btn.addEventListener('click', () => {
                const found = currentNewsList.find(n => n.id === btn.dataset.id);
                if (found) loadItemIntoEditor(found);
            });
        });

        listContainer.querySelectorAll('.js-toggle-item').forEach(btn => {
            btn.addEventListener('click', async () => {
                await sendApiAction({ action: 'toggle_status', id: btn.dataset.id }, 'A hír állapota frissült!');
            });
        });

        listContainer.querySelectorAll('.js-delete-item').forEach(btn => {
            btn.addEventListener('click', () => {
                const found = currentNewsList.find(n => n.id === btn.dataset.id);
                pendingDeleteId = btn.dataset.id;
                if (confirmModalMessage) {
                    confirmModalMessage.textContent = found
                        ? `Biztosan törölni szeretnéd a(z) „${found.title}” című hírt?`
                        : 'Biztosan törölni szeretnéd ezt a hírt?';
                }
                openOverlay(confirmModal);
            });
        });
    }

    async function fetchNews() {
        const year = yearSelect.value;
        try {
            const res = await fetch(`${API_URL}?year=${encodeURIComponent(year)}`);
            const data = await res.json();
            currentNewsList = Array.isArray(data.news) ? data.news : [];
            renderNewsList();

            if (!initialEditHandled) {
                initialEditHandled = true;
                const editId = new URLSearchParams(window.location.search).get('edit');
                if (editId) {
                    const target = currentNewsList.find(n => n.id === editId);
                    if (target) loadItemIntoEditor(target);
                }
            }
        } catch {
            listContainer.innerHTML = '<p>Nem sikerült betölteni a híreket.</p>';
        }
    }

    async function sendApiAction(payload, successMsg) {
        const year = yearSelect.value;
        try {
            const res = await fetch(`${API_URL}?year=${encodeURIComponent(year)}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (!res.ok) {
                showToast(data.error || 'Hiba történt a mentés során.', true);
                return false;
            }
            currentNewsList = Array.isArray(data.news) ? data.news : [];
            renderNewsList();

            if (!initialEditHandled) {
                initialEditHandled = true;
                const editId = new URLSearchParams(window.location.search).get('edit');
                if (editId) {
                    const target = currentNewsList.find(n => n.id === editId);
                    if (target) loadItemIntoEditor(target);
                }
            }
            showToast(successMsg);
            return true;
        } catch {
            showToast('Hálózati hiba történt a mentés közben.', true);
            return false;
        }
    }

    btnPublish.addEventListener('click', async () => {
        syncMetaToDraft();
        if (!draft.title || !draft.summary) {
            showToast('Kérlek, add meg a hír címét és a rövid bevezetőt a kártyára kattintva!', true);
            return;
        }
        const ok = await sendApiAction(
            { action: 'save', item: draft },
            draft.id ? 'A hír módosításai elmentve!' : 'Az új hír sikeresen elmentve!'
        );
        if (ok) resetEditor();
    });

    btnReset.addEventListener('click', () => {
        guardUnsavedChanges(() => {
            resetEditor();
            showToast('Új hír létrehozása mód aktív.');
        });
    });

    if (btnConfirmDelete) {
        btnConfirmDelete.addEventListener('click', async () => {
            if (!pendingDeleteId) return;
            const idToDelete = pendingDeleteId;
            pendingDeleteId = null;
            closeOverlay(confirmModal);
            await sendApiAction({ action: 'delete', id: idToDelete }, 'A hír törölve lett.');
            if (draft.id === idToDelete) resetEditor();
        });
    }

    document.querySelectorAll('.js-close-confirm-modal').forEach(btn => {
        btn.addEventListener('click', () => {
            pendingDeleteId = null;
            closeOverlay(confirmModal);
        });
    });

    if (confirmModal) {
        confirmModal.addEventListener('click', (e) => {
            if (e.target === confirmModal) {
                pendingDeleteId = null;
                closeOverlay(confirmModal);
            }
        });
    }

    yearSelect.addEventListener('change', fetchNews);

    // Kezdeti renderelés
    renderLiveCanvas();
    fetchNews();
});
