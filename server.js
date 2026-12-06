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

const PORT = 3000;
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
    '.ico': 'image/x-icon',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
    '.ttf': 'font/ttf'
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

const server = http.createServer((req, res) => {
    let reqUrl = decodeURI(req.url.split('?')[0]);
    if (reqUrl === '/') reqUrl = '/index.php';

    console.log(`[${req.method}] ${reqUrl}`);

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
        res.writeHead(200, { 'Content-Type': contentType });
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
