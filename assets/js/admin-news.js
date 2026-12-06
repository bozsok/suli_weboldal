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
    const imageUrlInput = document.getElementById('news-image-url');
    const btnClearUpload = document.getElementById('btn-clear-upload');
    const btnSaveImageModal = document.getElementById('btn-save-image-modal');
    const defaultUrlPlaceholder = imageUrlInput.placeholder;

    const linkModal = document.getElementById('link-modal');
    const linkModalForm = document.getElementById('link-modal-form');
    const linkTextInput = document.getElementById('link-modal-text');
    const linkUrlInput = document.getElementById('link-modal-url');

    const previewModal = document.getElementById('preview-modal');
    const previewBody = document.getElementById('preview-modal-body');

    // Szerkesztői állapot (State)
    let currentNewsList = [];
    let activeTextField = 'summary'; // 'summary' | 'details'
    let activeImageTarget = 'cover'; // 'cover' | 'gallery'
    let pendingBase64Image = '';
    let savedWysiwygRange = null;
    let activeLinkRange = null;

    let draft = createEmptyDraft();

    function createEmptyDraft() {
        return {
            id: '',
            template: 'A',
            title: '',
            author: 'Iskolavezetőség',
            category: 'Iskolai Esemény',
            avatarIcon: 'school',
            accent: 'primary',
            image: '',
            gallery: [],
            summary: '',
            details: '',
            publishDate: new Date().toISOString().slice(0, 10),
            status: 'published',
            createdAt: ''
        };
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
        if (author.includes('Sport')) return 'sports_soccer';
        if (author.includes('Humán')) return 'menu_book';
        if (author.includes('Idegen Nyelvi')) return 'translate';
        if (author.includes('Diákönkormányzat')) return 'groups';
        if (author.includes('Szülői')) return 'diversity_3';
        return 'school';
    }

    function sanitizeRichHtml(raw) {
        const str = String(raw || '').trim();
        if (!str) return '';
        if (!/<[a-z][\s\S]*>/i.test(str)) {
            return escapeHtml(str).replace(/\n/g, '<br>');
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
                if (child.nodeType === Node.ELEMENT_NODE) {
                    const tag = child.tagName.toUpperCase();
                    if (!allowedTags.has(tag)) {
                        if (tag === 'SCRIPT' || tag === 'STYLE') {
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
                    if (tag === 'A' && child.hasAttribute('href')) {
                        child.setAttribute('target', '_blank');
                        child.setAttribute('rel', 'noopener noreferrer');
                    }
                    cleanNode(child);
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
        draft.category = categoryInput.value.trim() || 'Iskolai Esemény';
        draft.accent = accentSelect.value;
        draft.publishDate = dateInput.value || new Date().toISOString().slice(0, 10);
        draft.status = statusSelect.value;
    }

    function buildEditableMediaBlock(isSplit) {
        const imgSrc = resolveImagePath(draft.image);
        const boxClass = isSplit ? 'news-card-split-media canvas-media-box' : 'news-card-media canvas-media-box';

        if (imgSrc) {
            return `
                <div class="${boxClass} js-open-image-modal" data-image-target="cover" role="button" tabindex="0" title="Kattints a borítókép cseréjéhez">
                    <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(draft.title || 'Borítókép')}">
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
                <span>(Max. 1400px, automatikusan optimalizálva)</span>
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
        const accentClass = draft.accent === 'secondary' ? 'border-secondary' : (draft.accent === 'tertiary' ? 'border-tertiary' : '');
        const starClass = draft.accent === 'secondary' ? 'star-secondary' : 'star-primary';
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
        const removeBtn = e.target.closest('.js-remove-gallery-img');
        if (removeBtn) {
            e.stopPropagation();
            const idx = Number(removeBtn.dataset.idx);
            if (!Number.isNaN(idx)) {
                draft.gallery.splice(idx, 1);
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
        r.addEventListener('change', renderLiveCanvas);
    });
    [authorSelect, categoryInput, accentSelect, dateInput, statusSelect].forEach(el => {
        el.addEventListener('input', renderLiveCanvas);
        el.addEventListener('change', renderLiveCanvas);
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
        draft.title = modalTitleInput.value.trim();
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
        modalWysiwyg.focus();
        if (savedWysiwygRange && modalWysiwyg.contains(savedWysiwygRange.commonAncestorContainer)) {
            const sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(savedWysiwygRange);
            return savedWysiwygRange;
        }
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0 && modalWysiwyg.contains(sel.anchorNode)) {
            return sel.getRangeAt(0);
        }
        return null;
    }

    ['keyup', 'mouseup', 'input'].forEach(evt => {
        modalWysiwyg.addEventListener(evt, () => {
            if ((modalWysiwyg.textContent || '').trim() === '' && modalWysiwyg.innerHTML === '<br>') {
                modalWysiwyg.innerHTML = '';
            }
            saveWysiwygRange();
        });
    });

    function openTextModal(field) {
        activeTextField = field === 'details' ? 'details' : 'summary';
        textModalTitleLabel.textContent = activeTextField === 'details'
            ? 'Részletes tartalom szerkesztése'
            : 'Rövid bevezető szerkesztése';
        modalWysiwyg.innerHTML = sanitizeRichHtml(draft[activeTextField] || '');
        savedWysiwygRange = null;
        openOverlay(textModal);
        setTimeout(() => modalWysiwyg.focus(), 50);
    }

    function saveAndCloseTextModal() {
        draft[activeTextField] = getEditorHtml(modalWysiwyg);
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

    document.querySelectorAll('.js-format-btn').forEach(btn => {
        btn.addEventListener('mousedown', (e) => e.preventDefault());
        btn.addEventListener('click', () => {
            const type = btn.dataset.format;
            restoreWysiwygRange();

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
        });
    });

    document.querySelectorAll('.js-format-select').forEach(select => {
        select.addEventListener('mousedown', saveWysiwygRange);
        select.addEventListener('change', () => {
            const val = select.value;
            if (!val) return;
            const type = select.dataset.format;
            if (type === 'size') {
                wrapSelectionWithSpan(`rt-pt-${val}`);
            } else if (type === 'font') {
                if (val === 'quicksand') {
                    restoreWysiwygRange();
                    document.execCommand('removeFormat', false, null);
                } else {
                    wrapSelectionWithSpan(`rt-font-${val}`);
                }
            }
            select.value = '';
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
    function setImageUrlDisabled(isDisabled) {
        imageUrlInput.disabled = isDisabled;
        imageUrlInput.placeholder = isDisabled
            ? 'Helyi kép feltöltve – ez a mező nem szükséges'
            : defaultUrlPlaceholder;
        btnClearUpload.classList.toggle('is-visible', isDisabled);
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

    function openImageModal(target) {
        activeImageTarget = target === 'gallery' ? 'gallery' : 'cover';
        imageModalTitleLabel.textContent = activeImageTarget === 'gallery'
            ? 'További kép hozzáadása'
            : 'Borítókép kiválasztása';
        pendingBase64Image = '';
        imageFileInput.value = '';
        setImageUrlDisabled(false);

        if (activeImageTarget === 'cover') {
            imageUrlInput.value = draft.image && !draft.image.startsWith('data:') ? draft.image : '';
            if (draft.image && draft.image.startsWith('data:')) {
                pendingBase64Image = draft.image;
                setImageUrlDisabled(true);
            }
            updateImageModalPreview(draft.image || '');
        } else {
            imageUrlInput.value = '';
            updateImageModalPreview('');
        }

        openOverlay(imageModal);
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
            imageUrlInput.value = '';
            setImageUrlDisabled(true);
            updateImageModalPreview(dataUrl, `Optimalizálva: ${file.name}`);
        } catch (err) {
            showToast(err.message || 'Hiba a kép feldolgozása közben.', true);
        }
    });

    btnClearUpload.addEventListener('click', () => {
        pendingBase64Image = '';
        imageFileInput.value = '';
        setImageUrlDisabled(false);
        updateImageModalPreview(imageUrlInput.value.trim());
    });

    imageUrlInput.addEventListener('input', () => {
        pendingBase64Image = '';
        setImageUrlDisabled(false);
        updateImageModalPreview(imageUrlInput.value.trim());
    });

    btnSaveImageModal.addEventListener('click', () => {
        const chosen = pendingBase64Image || imageUrlInput.value.trim();
        if (activeImageTarget === 'gallery') {
            if (chosen) {
                draft.gallery.push(chosen);
                showToast('További kép hozzáadva a hírhez!');
            }
        } else {
            draft.image = chosen;
        }
        renderLiveCanvas();
        closeOverlay(imageModal);
    });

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
        const accentClass = item.accent === 'secondary' ? 'border-secondary' : (item.accent === 'tertiary' ? 'border-tertiary' : '');
        const starClass = item.accent === 'secondary' ? 'star-secondary' : 'star-primary';
        const avatarClass = item.accent === 'secondary' ? 'avatar-tertiary' : '';
        const btnClass = item.accent === 'tertiary' ? 'btn-tertiary' : 'btn-secondary';
        const imgSrc = resolveImagePath(item.image);
        const galleryList = Array.isArray(item.gallery) ? item.gallery.filter(Boolean) : [];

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

        const hasExtra = Boolean(item.details || galleryList.length > 0);
        const extraHtml = hasExtra ? `
            <div class="news-card-extra">
                ${item.details ? `<div class="news-card-text">${sanitizeRichHtml(item.details)}</div>` : ''}
                ${galleryHtml}
            </div>
            <button type="button" class="btn-tactile ${btnClass} js-expand-card news-card-action">
                <span class="btn-label">Esemény részletei</span>
                <span class="material-symbols-outlined">arrow_forward</span>
            </button>
        ` : '';

        const textHtml = `
            <h3 class="news-card-title">${escapeHtml(item.title || 'Cím nélküli hír')}</h3>
            <div class="news-card-text">${sanitizeRichHtml(item.summary || 'Rövid bevezető helye...')}</div>
            ${extraHtml}
        `;

        if (item.template === 'E') {
            return `<article class="news-card ${accentClass} sticker-card"><span class="material-symbols-outlined sticker-badge-star ${starClass}">star</span>${headerHtml}<div class="news-card-body">${textHtml}</div></article>`;
        }
        if (item.template === 'D') {
            return `<article class="news-card ${accentClass} sticker-card"><span class="material-symbols-outlined sticker-badge-star ${starClass}">star</span>${headerHtml}<div class="news-card-body">${textHtml}</div>${imgSrc ? `<div class="news-card-media"><img src="${escapeHtml(imgSrc)}" alt=""></div>` : ''}</article>`;
        }
        if ((item.template === 'B' || item.template === 'C') && imgSrc) {
            const splitClass = item.template === 'C' ? 'news-card-split split-left-img' : 'news-card-split';
            const mediaBlock = `<div class="news-card-split-media"><img src="${escapeHtml(imgSrc)}" alt=""></div>`;
            const bodyBlock = `<div class="news-card-split-body">${textHtml}</div>`;
            return `<article class="news-card ${accentClass} sticker-card"><span class="material-symbols-outlined sticker-badge-star ${starClass}">star</span>${headerHtml}<div class="${splitClass}">${item.template === 'C' ? mediaBlock + bodyBlock : bodyBlock + mediaBlock}</div></article>`;
        }
        return `<article class="news-card ${accentClass} sticker-card"><span class="material-symbols-outlined sticker-badge-star ${starClass}">star</span>${headerHtml}${imgSrc ? `<div class="news-card-media"><img src="${escapeHtml(imgSrc)}" alt=""></div>` : ''}<div class="news-card-body">${textHtml}</div></article>`;
    }

    btnPreview.addEventListener('click', () => {
        syncMetaToDraft();
        previewBody.innerHTML = renderPreviewCard(draft);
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
        if (linkModal.classList.contains('active')) closeLinkModal();
        else if (textModal.classList.contains('active')) saveAndCloseTextModal();
        else if (titleModal.classList.contains('active')) saveAndCloseTitleModal();
        else if (imageModal.classList.contains('active')) closeOverlay(imageModal);
        else if (previewModal.classList.contains('active')) closeOverlay(previewModal);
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
                <span>Admin irányítópult</span>
            </a>
            <span class="material-symbols-outlined admin-breadcrumb-sep">chevron_right</span>
        `;

        if (editingTitle) {
            const shortTitle = editingTitle.length > 42 ? editingTitle.slice(0, 42) + '…' : editingTitle;
            breadcrumbNav.innerHTML = baseMarkup + `
                <a href="fooldal.php" class="admin-breadcrumb-link" id="bc-reset-link">
                    <span>Főoldal – Friss Hírek</span>
                </a>
                <span class="material-symbols-outlined admin-breadcrumb-sep">chevron_right</span>
                <span class="admin-breadcrumb-current">Szerkesztés: ${escapeHtml(shortTitle)}</span>
            `;
            const bcReset = document.getElementById('bc-reset-link');
            if (bcReset) {
                bcReset.addEventListener('click', (e) => {
                    e.preventDefault();
                    resetEditor();
                });
            }
        } else {
            breadcrumbNav.innerHTML = baseMarkup + `
                <span class="admin-breadcrumb-current">Főoldal – Friss Hírek szerkesztése</span>
            `;
        }
    }

    function resetEditor() {
        draft = createEmptyDraft();
        const radioA = form.querySelector('input[name="template"][value="A"]');
        if (radioA) radioA.checked = true;
        authorSelect.value = draft.author;
        categoryInput.value = draft.category;
        accentSelect.value = draft.accent;
        dateInput.value = draft.publishDate;
        statusSelect.value = draft.status;
        editorHeading.textContent = 'Főoldal – Friss Hírek szerkesztése';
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
            category: item.category || 'Iskolai Esemény',
            avatarIcon: item.avatarIcon || 'school',
            accent: item.accent || 'primary',
            image: item.image || '',
            gallery: Array.isArray(item.gallery) ? [...item.gallery] : [],
            summary: item.summary || '',
            details: item.details || '',
            publishDate: item.publishDate || new Date().toISOString().slice(0, 10),
            status: item.status || 'published',
            createdAt: item.createdAt || ''
        };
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
            btn.addEventListener('click', async () => {
                if (!confirm('Biztosan törölni szeretnéd ezt a hírt?')) return;
                await sendApiAction({ action: 'delete', id: btn.dataset.id }, 'A hír törölve lett.');
                if (draft.id === btn.dataset.id) resetEditor();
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
        resetEditor();
        showToast('Új hír létrehozása mód aktív.');
    });

    yearSelect.addEventListener('change', fetchNews);

    // Kezdeti renderelés
    renderLiveCanvas();
    fetchNews();
});
