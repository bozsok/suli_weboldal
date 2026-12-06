/**
 * Helyi Fejlesztői Kiszolgáló (server.js)
 * Nagykőrösi Petőfi Sándor Általános Iskola
 * 
 * Futtatás: node server.js
 * Cím: http://localhost:3000
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3001;
const ROOT_DIR = __dirname;

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.php': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
    '.ico': 'image/x-icon',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
    '.ttf': 'font/ttf',
    '.pdf': 'application/pdf'
};

/**
 * Megbízható PHP sablon renderelő helyi környezethez
 */
function renderPhpTemplate(filePath, scope = {}) {
    if (!fs.existsSync(filePath)) {
        console.error(`[404] Fájl nem található az include során: ${filePath}`);
        return `<!-- HIBA: Include nem található: ${path.basename(filePath)} -->`;
    }

    let code = fs.readFileSync(filePath, 'utf-8');
    const fileDir = path.dirname(filePath);

    // Feltételes page_css blokk kezelése
    code = code.replace(/<\?php\s+if\s*\(\s*isset\(\$page_css\)[\s\S]*?:\s*\?>([\s\S]*?)<\?php\s+endif;\s*\?>/g, (m, inner) => {
        return scope.page_css ? inner : '';
    });

    // Feltételes breadcrumb elem kezelése ($breadcrumb_current)
    code = code.replace(/<\?php\s+if\s*\(\s*!empty\(\$breadcrumb_current\)\s*\):\s*\?>([\s\S]*?)<\?php\s+endif;\s*\?>/g, (m, inner) => {
        return scope.breadcrumb_current ? inner : '';
    });

    // Feldolgozzuk a <?php ... ?> blokkokat
    const rendered = code.replace(/<\?php([\s\S]*?)\?>/g, (match, phpBlock) => {
        let blockOutput = '';

        // 1. Változó hozzárendelések: $nev = 'ertek'; (figyelve az if (!isset(...)) és === elkerülésére)
        const lines = phpBlock.split(/\r?\n/);
        let insideIssetGuard = false;
        let guardedVar = null;

        for (const rawLine of lines) {
            const line = rawLine.trim();
            const issetMatch = line.match(/^if\s*\(\s*!isset\(\s*\$([a-zA-Z0-9_]+)\s*\)\s*\)/);
            if (issetMatch) {
                insideIssetGuard = true;
                guardedVar = issetMatch[1];
                continue;
            }
            if (insideIssetGuard && line === '}') {
                insideIssetGuard = false;
                guardedVar = null;
                continue;
            }

            const assignMatch = line.match(/^\$([a-zA-Z0-9_]+)\s*=(?!=)\s*(?:'([^']*)'|"([^"]*)"|([^;]+));/);
            if (assignMatch) {
                const varName = assignMatch[1];
                if (insideIssetGuard && varName === guardedVar && scope[varName] !== undefined) {
                    continue;
                }
                let val = assignMatch[2] !== undefined ? assignMatch[2] : (assignMatch[3] !== undefined ? assignMatch[3] : assignMatch[4].trim());
                scope[varName] = val;
            }
        }

        // 2. Utasítások feldolgozása sorban (include és echo)
        const stmtRegex = /(include|require(?:_once)?)\s+['"]([^'"]+)['"]|echo\s+([^;]+);/g;
        let stmtMatch;
        while ((stmtMatch = stmtRegex.exec(phpBlock)) !== null) {
            if (stmtMatch[1]) {
                // Include / Require feldolgozása
                const includeRel = stmtMatch[2];
                const includeAbs = path.resolve(fileDir, includeRel);
                blockOutput += renderPhpTemplate(includeAbs, scope);
            } else if (stmtMatch[3]) {
                // Echo kiértékelése
                const expr = stmtMatch[3].trim();
                if (expr.includes("date('Y')") || expr.includes('date("Y")')) {
                    blockOutput += new Date().getFullYear();
                } else if (expr.includes('htmlspecialchars(')) {
                    const varMatch = expr.match(/\$([a-zA-Z0-9_]+)/);
                    if (varMatch) {
                        blockOutput += scope[varMatch[1]] || '';
                    }
                } else if (expr.includes('?')) {
                    // Ternáris kifejezés, pl. ($active_page === 'fooldal') ? 'active' : ''
                    const pageMatch = expr.match(/===?\s*['"]([^'"]+)['"]/);
                    if (pageMatch) {
                        if (scope.active_page === pageMatch[1]) {
                            blockOutput += 'active';
                        }
                    }
                } else if (expr.startsWith('$')) {
                    const varName = expr.substring(1);
                    blockOutput += scope[varName] !== undefined ? scope[varName] : '';
                }
            }
        }

        return blockOutput;
    });

    return rendered;
}

/**
 * Helyi Hírek API végpont (/api/news.php) – az éles PHP végpont pontos tükre
 */
function handleNewsApi(req, res, reqUrlObj) {
    const configPath = path.join(ROOT_DIR, 'data', 'config.json');
    if (!fs.existsSync(configPath)) {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'A konfigurációs fájl nem található.' }));
        return;
    }

    const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    const activeYear = config.activeSchoolYear || '2026-2027';
    let requestedYear = reqUrlObj.searchParams.get('year') || activeYear;
    if (!/^\d{4}-\d{4}$/.test(requestedYear)) {
        requestedYear = activeYear;
    }

    const newsDir = path.join(ROOT_DIR, 'data', 'news');
    if (!fs.existsSync(newsDir)) {
        fs.mkdirSync(newsDir, { recursive: true });
    }
    const newsFile = path.join(newsDir, `${requestedYear}.json`);
    if (!fs.existsSync(newsFile)) {
        fs.writeFileSync(newsFile, '[]', 'utf-8');
    }

    const sortNewsByDateDesc = (list) => {
        return [...list].sort((a, b) => {
            const dateA = a.publishDate || '';
            const dateB = b.publishDate || '';
            if (dateA !== dateB) return dateB.localeCompare(dateA);
            const createdA = a.createdAt || '';
            const createdB = b.createdAt || '';
            return createdB.localeCompare(createdA);
        });
    };

    const readList = () => {
        try {
            const parsed = JSON.parse(fs.readFileSync(newsFile, 'utf-8'));
            return Array.isArray(parsed) ? sortNewsByDateDesc(parsed) : [];
        } catch {
            return [];
        }
    };

    const writeList = (list) => {
        const sorted = sortNewsByDateDesc(list);
        fs.writeFileSync(newsFile, JSON.stringify(sorted, null, 4), 'utf-8');
        return sorted;
    };

    const saveBase64Image = (dataUrl) => {
        const match = dataUrl.match(/^data:image\/(jpeg|png|webp);base64,(.+)$/);
        if (!match) return null;
        const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
        const buffer = Buffer.from(match[2], 'base64');
        if (buffer.length > 5 * 1024 * 1024) return null;

        const uploadDir = path.join(ROOT_DIR, 'assets', 'images', 'uploads', requestedYear);
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }

        const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
        const rand = Math.random().toString(16).slice(2, 10);
        const filename = `${stamp}_${rand}.${ext}`;
        fs.writeFileSync(path.join(uploadDir, filename), buffer);
        return `assets/images/uploads/${requestedYear}/${filename}`;
    };

    const saveBase64Pdf = (dataUrl) => {
        const match = /^data:application\/pdf;base64,(.+)$/.exec(dataUrl);
        if (!match) return null;
        const buffer = Buffer.from(match[1], 'base64');
        if (buffer.length > 15 * 1024 * 1024) return null;

        const uploadDir = path.join(ROOT_DIR, 'assets', 'docs', requestedYear);
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }

        const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
        const rand = Math.random().toString(16).slice(2, 10);
        const filename = `doc_${stamp}_${rand}.pdf`;
        fs.writeFileSync(path.join(uploadDir, filename), buffer);
        return `assets/docs/${requestedYear}/${filename}`;
    };

    if (req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({
            schoolYear: requestedYear,
            config,
            news: readList()
        }));
        return;
    }

    if (req.method === 'POST') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
            if (body.length > 25 * 1024 * 1024) {
                req.destroy();
            }
        });
        req.on('end', () => {
            let payload;
            try {
                payload = JSON.parse(body);
            } catch {
                res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({ error: 'Érvénytelen JSON kérés.' }));
                return;
            }

            const action = payload.action || 'save';
            let list = readList();

            if (action === 'delete') {
                list = list.filter(item => item.id !== payload.id);
                writeList(list);
                res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({ ok: true, news: list }));
                return;
            }

            if (action === 'toggle_status') {
                list = list.map(item => {
                    if (item.id === payload.id) {
                        return { ...item, status: item.status === 'published' ? 'pending' : 'published' };
                    }
                    return item;
                });
                writeList(list);
                res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({ ok: true, news: list }));
                return;
            }

            const itemData = payload.item || {};
            const status = itemData.status === 'pending' ? 'pending' : 'published';
            let title = (itemData.title || '').trim();
            const summary = (itemData.summary || '').trim();
            if (status === 'published' && (!title || !summary)) {
                res.writeHead(422, { 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({ error: 'Közzétételhez a hír címe és rövid bevezetője kötelező.' }));
                return;
            }
            if (!title) {
                title = 'Névtelen piszkozat';
            }

            let imageValue = (itemData.image || '').trim();
            if (imageValue.startsWith('data:image/')) {
                const savedPath = saveBase64Image(imageValue);
                if (savedPath) imageValue = savedPath;
            }

            let imageLinkValue = (itemData.imageLink || '').trim();
            if (imageLinkValue.startsWith('data:application/pdf;base64,')) {
                const savedPdf = saveBase64Pdf(imageLinkValue);
                imageLinkValue = savedPdf || '';
            }

            const gallery = [];
            if (Array.isArray(itemData.gallery)) {
                for (const gImg of itemData.gallery) {
                    const gVal = String(gImg || '').trim();
                    if (!gVal) continue;
                    if (gVal.startsWith('data:image/')) {
                        const savedPath = saveBase64Image(gVal);
                        if (savedPath) gallery.push(savedPath);
                    } else {
                        gallery.push(gVal);
                    }
                }
            }

            const attachments = [];
            if (Array.isArray(itemData.attachments)) {
                for (const att of itemData.attachments) {
                    if (!att || typeof att !== 'object') continue;
                    const attLabel = String(att.label || '').trim();
                    let attUrl = String(att.url || '').trim();
                    if (!attLabel || !attUrl) continue;
                    if (attUrl.startsWith('data:application/pdf;base64,')) {
                        const savedPdf = saveBase64Pdf(attUrl);
                        if (!savedPdf) continue;
                        attUrl = savedPdf;
                    }
                    attachments.push({
                        label: attLabel,
                        url: attUrl,
                        mode: att.mode === 'download' ? 'download' : 'open',
                        isPdf: Boolean(att.isPdf ?? attUrl.toLowerCase().endsWith('.pdf'))
                    });
                }
            }

            const allowedTemplates = ['A', 'B', 'C', 'D', 'E'];
            const allowedAccents = ['primary', 'secondary', 'tertiary', 'alert', 'warning', 'creative'];
            const nowIso = new Date().toISOString();

            const record = {
                id: (itemData.id || '').trim() || `news-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
                template: allowedTemplates.includes(itemData.template) ? itemData.template : 'A',
                title,
                author: (itemData.author || 'Iskolavezetőség').trim(),
                category: (itemData.category || 'Iskolai esemény').trim(),
                avatarIcon: (itemData.avatarIcon || 'school').trim(),
                accent: allowedAccents.includes(itemData.accent) ? itemData.accent : 'primary',
                image: imageValue,
                imageLink: imageLinkValue,
                gallery,
                attachments,
                summary,
                details: (itemData.details || '').trim(),
                publishDate: (itemData.publishDate || nowIso.slice(0, 10)).trim(),
                status,
                createdAt: itemData.createdAt || nowIso
            };

            const existingIdx = list.findIndex(item => item.id === record.id);
            if (existingIdx >= 0) {
                list[existingIdx] = record;
            } else {
                list.unshift(record);
            }

            const sorted = writeList(list);
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({ ok: true, item: record, news: sorted }));
        });
        return;
    }

    res.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'Nem támogatott HTTP metódus.' }));
}

const server = http.createServer((req, res) => {
    const reqUrlObj = new URL(req.url, `http://localhost:${PORT}`);
    let reqUrl = decodeURI(reqUrlObj.pathname);
    if (reqUrl === '/') reqUrl = '/index.php';

    console.log(`[${req.method}] ${reqUrl}`);

    if (reqUrl === '/api/news.php') {
        handleNewsApi(req, res, reqUrlObj);
        return;
    }

    let filePath = path.join(ROOT_DIR, reqUrl);

    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        const phpIndex = path.join(filePath, 'index.php');
        const htmlIndex = path.join(filePath, 'index.html');
        if (fs.existsSync(phpIndex)) filePath = phpIndex;
        else if (fs.existsSync(htmlIndex)) filePath = htmlIndex;
    }

    if (!fs.existsSync(filePath)) {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`<h1>404 - A keresett oldal nem található</h1><p>${reqUrl}</p>`);
        return;
    }

    const ext = path.extname(filePath).toLowerCase();

    // PHP fájl esetén
    if (ext === '.php') {
        const renderedHtml = renderPhpTemplate(filePath);
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(renderedHtml);
        return;
    }

    // Statikus fájlok esetén
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('Hiba a fájl beolvasása közben.');
            return;
        }
        const headers = { 'Content-Type': contentType };
        if (ext === '.woff2' || ext === '.woff' || ext === '.ttf') {
            headers['Cache-Control'] = 'public, max-age=31536000, immutable';
        }
        res.writeHead(200, headers);
        res.end(data);
    });
});

server.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(` Petőfi Sándor Általános Iskola - Fejlesztői Szerver`);
    console.log(` Cím: http://localhost:${PORT}`);
    console.log(` Leállítás: Ctrl + C`);
    console.log(`=======================================================`);
});
