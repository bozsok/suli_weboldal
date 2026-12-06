# Változási Napló (CHANGELOG.md)

Minden lényeges módosítás, új funkció és javítás ebben a dokumentumban kerül rögzítésre a **Nagykőrösi Petőfi Sándor Általános Iskola** weboldalának fejlesztése során.

A projekt a [Semantic Versioning](https://semver.org/lang/hu/) irányelveit követi.

---

## [0.3.1] - 2026-12-06

### Főoldali gyors-szerkesztő ceruza gomb és dinamikus Breadcrumb

#### Hozzáadva (Added)
* **Főoldali gyors-szerkesztő ceruza gomb (`assets/js/main.js`, `assets/css/components.css`):**
  * Bejelentkezett admin munkamenet esetén minden főoldali hírkártya jobb felső sarkában megjelenik egy kerek szerkesztő ceruza ikon (`.admin-quick-edit-btn`), amely közvetlenül az adott hír szerkesztésére (`admin/fooldal.php?edit=<id>`) navigál. A nem bejelentkezett látogatók számára láthatatlan.
* **Automatikus hírbetöltés és dinamikus Breadcrumb (`includes/admin-header.php`, `assets/js/admin-news.js`):**
  * Az `?edit=<id>` URL-paraméter alapján a hírszerkesztő automatikusan betölti az adott hírt az élő sablonkártyába.
  * A breadcrumb útvonaljelző dinamikusan kiegészül a szerkesztett hír címével (`Weboldal › Admin irányítópult › Főoldal – Friss Hírek › Szerkesztés: [Hír címe]`), és az *Új hír* vagy a *Főoldal – Friss Hírek* morzsa megnyomásakor visszaáll az alapállapotra.

---

## [0.3.0] - 2026-12-06

### Adminisztrációs rendszer, Élő Sablonkártyás WYSIWYG Hírszerkesztő, Központi Lightbox és Helyi Betűtípus-előtöltés

#### Hozzáadva (Added)
* **Tanévenkénti JSON-alapú adattárolás & API (`data/config.json`, `data/news/2026-2027.json`, `api/news.php`, `server.js`):**
  * Adatbázis nélküli, tanévenként bontott hírkezelés és feltöltött képek tanévenkénti mappaszervezése (`assets/images/uploads/<tanév>/`).
  * Valódi mentés, szerkesztés, törlés és jóváhagyási státusz váltás (*Közzétéve* / *Jóváhagyásra vár*) az `/api/news.php` végponton keresztül helyi és éles Linux PHP környezetben egyaránt.
* **Adminisztrációs felületek (`admin/login.php`, `admin/index.php`, `admin/fooldal.php`, `includes/admin-header.php`, `includes/admin-footer.php`, `assets/css/pages/admin.css`, `assets/js/admin-news.js`):**
  * **Bejelentkező oldal (`admin/login.php`) és munkamenet-kezelés (`sessionStorage`):** A munkamenet a kijelentkezésig vagy a böngészőablak bezárásáig aktív marad.
  * **Admin irányítópult (`admin/index.php`):** 5 területválasztó kártya (*Főoldal*, *Iskolánk*, *Közösség*, *Tudástár*, *Galéria*) és közös **breadcrumb (útvonaljelző)** sáv.
  * **Megmaradó Breadcrumb sáv a nyilvános weboldalon (`#public-admin-bar`):** Bejelentkezett adminnál a főoldalon is látható marad az útvonaljelző (a *Weboldal* az első aktív morzsa), a fejléc gombja pedig *Admin felület*-re vált.
  * **3 oszlopos, teljes képernyős Főoldal hírszerkesztő (`admin/fooldal.php`):**
    1. *Bal oszlop:* 5 vizuális elrendezési sablon (**„A”** kép felül, **„B”** kép jobbra, **„C”** kép balra, **„D”** kép alul, **„E”** csak szöveg).
    2. *Középső oszlop:* Kompakt, egy képernyőn átlátható **Élő sablonkártya** (`#live-canvas`), amelynek elemeire (Cím, Rövid bevezető, Részletes tartalom, Borítókép, `+ Kép hozzáadása`) kattintva tiszta szerkesztő modalok nyílnak meg (*Mégse / Alkalmazás* gombokkal).
    3. *Jobb oszlop:* Publikálás beállításai (tanév, munkaközösség, kategória, keretszín, dátum, jóváhagyási állapot).
  * **Valódi, valós idejű WYSIWYG szerkesztő (`#text-modal`):** 5 webes Google Fonts betűtípus (*Quicksand, Roboto, Merriweather, Caveat, JetBrains Mono*), teljes Word-szabványos `pt` betűméret-lista (`8–72 pt`), félkövér, dőlt, aláhúzott, alsó/felső index, listák, idézet és modalos hivatkozás beszúrása (`#link-modal`), beépített XSS-szűrővel (`sanitizeRichHtml`).
  * **Automatikus képméret-optimalizálás és többképes galéria:** Feltöltéskor max. 1400px-es tömörített JPG mentés, az URL mező automatikus inaktiválása feltöltött képnél, valamint további képek hozzáadása a *Részletes tartalom* alá.
* **Központi, bárhol használható Lightbox Galéria-megtekintő (`includes/footer.php`, `assets/css/components.css`, `assets/js/main.js`):**
  * Teljes képernyős (20px margós) nagyított képnézegető nyilas és billentyűzetes (`←` / `→` / `ESC`) lapozással és képszámlálóval.
* **Helyben tárolt `Quicksand` betűtípus (`assets/fonts/quicksand-latin*.woff2`):**
  * `<link rel="preload">` előtöltés, `display=fallback` / `display=block` beállítás és `Cache-Control: immutable` fejléc a betűtípus-villanás (FOUT) megszüntetésére.
* **`.gitignore` kiegészítése:** `assets/images/uploads/*` figyelmen kívül hagyása (`.gitkeep` kivételével), hogy a teszt- és felhasználói képek ne kerüljenek a Git-tárolóba.

#### Módosítva (Changed)
* **Főoldal (`index.php`, `assets/js/main.js`, `assets/css/components.css`):** A hírfolyam dinamikusan töltődik az `/api/news.php` végpontról, támogatva mind az 5 (**A–E**) sablont, a WYSIWYG formázásokat és a *Részletes tartalomban* nyíló többképes galériát Lightboxszal.
* **Admin fejléc (`includes/admin-header.php`):** A felesleges „Weboldal megtekintése” gomb eltávolítása; a nyilvános felületre a breadcrumb *Weboldal* morzsájával lehet kilépni.

#### Javítva (Fixed)
* **Szövegszerkesztő fókuszkeret (`assets/css/pages/admin.css`):** A levágódó belső `textarea` fókuszkeret helyett a teljes külső `.editor-box:focus-within` kap körbefutó kék keretet.
* **Előnézet modal („Esemény részletei” gomb):** Az előnézetben is működő `.js-expand-card` lenyitás és becsukás, a további képekkel a részletes tartalom alatt.

---

## [0.2.0] - 2026-12-06

### Reszponzivitás, Kapszulák finomhangolása, „Vissza a tetejére” gomb és Inline CSS teljes kivezetése

#### Hozzáadva (Added)
* **Teljes körű reszponzív kialakítás (`assets/css/layout.css`, `assets/css/components.css`, `assets/js/main.js`):**
  * Rugalmas oldalsó margók (`clamp(16px, 3vw, 64px)`) és töréspontok (`1360px`, `1180px`, `960px`, `768px`, `640px`).
  * **1180px alatt:** a jobb oldali gyorselérési kártyák 2 oszlopos rácsként a fő tartalom alá rendeződnek, így tableten és mobilon is elérhetők maradnak.
  * **960px alatt:** működő, balról becsúszó mobil fiókmenü (drawer) háttérsötétítéssel (`#mobile-nav-backdrop`), ESC és háttérre kattintásos bezárással.
  * **768px alatt:** a felső 3 kapszula 1 oszlopos elrendezésre vált, és ekkor oldódik fel a ragadósságuk (`position: static`), hogy mobilon ne takarják ki a képernyőt; 960px és 769px között továbbra is ragadósak maradnak.
* **„Vissza az oldal tetejére” gomb (`includes/footer.php`, `assets/css/components.css`, `assets/js/main.js`):**
  * 300px lefelé görgetés után megjelenő, a *Petőfi Scholastic Tactile* stílushoz illeszkedő kerek gomb a jobb alsó sarokban, amely sima görgetéssel (`smooth`) az oldal tetejére visz.
* **Tiszta CSS-osztályok az inline stílusok kiváltására:** `.is-scrolled`, `body.is-scroll-locked`, `.icon-filled`, `.news-feed-header`, `.news-card-doc`, `.calendar-events-box`, `.modal-actions` stb.

#### Módosítva (Changed)
* **Középső 3 kapszula (`index.php`, `assets/css/components.css`):**
  * Kompaktabb méretezés (`padding: 14px 16px`, 42px-es ikon) és garantáltan 2 soros, sortörésmentes elrendezés (`white-space: nowrap; text-overflow: ellipsis`).
  * Ragadós (sticky) pozícióban 16px eltartás a fejléc aljától (`top: calc(var(--header-height) + 16px)`).
  * Áttetsző hátterek helyett tömör, nem átlátszó színek világos módban (`#dff5bc` és `#e0edf6`) és sötét módban (`#273813`, `#304716`, `#162d40`) egyaránt.
* **Jobb oldali kapszulák (`assets/css/components.css`):**
  * Kompaktabb méretezés és garantáltan 1 soros szövegmegjelenítés sortörés nélkül.
  * Szövegvastagság visszaállítása félkövérről (`700`) normál súlyra (`500`).
* **Bal oldali navigáció (`assets/css/layout.css`):**
  * Menütérközök csökkentése (`gap: 4px`, `padding: 12px 20px`) a feszesebb megjelenésért.
* **Kapszula hover állapotok (`assets/css/components.css`):**
  * Jól látható, tiszta háttér- és keretszín-váltás világos és sötét módban egyaránt, méretnövekedés és elmozdulás nélkül.

#### Javítva (Fixed)
* **Aktív „Főoldal” menüpont kijelölése (`server.js`):** A helyi PHP-sablon renderelő korábban a `===` összehasonlítást értékadásnak értelmezte, ezért elmaradt az `active` osztály. Javítva az `if (!isset(...))` őrökkel együtt.
* **Naptár modal megnyitás/bezárás elugrása (`assets/js/main.js`, `assets/css/layout.css`):** Görgetősáv-szélesség kompenzáció (`--scrollbar-width`) a `body.is-scroll-locked` osztállyal és a 250 ms-os bezárási animáció utáni visszaállítással, így sem nyitáskor, sem bezáráskor nem ugrik el sem a háttér, sem a modal ablaka.
* **Fejléc „Bejelentkezés” gomb (`includes/header.php`, `assets/css/layout.css`):** Hibás inline `@media` stílus lecserélése tiszta `.header-login-btn` osztályra.

#### Eltávolítva (Removed)
* **Összes inline `style="..."` attribútum** a PHP sablonokból (`index.php`, `includes/header.php`, `includes/footer.php`) és a JS-ből (`.app-header` és `body` közvetlen `.style.` módosításai).
* **Összes hover méretnövekedés (`scale`)** a kapszulákról, hírkártyákról, képekről és a modal bezáró gombjáról.
* **Összes Y irányú hover elmozdulás (`translateY`)** a teljes projekt CSS-fájljaiból (`.btn-tactile`, `.scroll-top-btn`, `.sidebar-contact-card`, `.footer-link-pill`).
* A felesleges `(Naptár)` szöveg az 1. felső kapszulából.

---

## [0.1.0] - 2026-11-04

### Kezdeti architektúra & Főoldal átültetése Tailwindről tiszta CSS-re

A projekt első mérföldköveként a `Source` mappában lévő Tailwind CDN-alapú prototípusok helyett felépítettük a tiszta, modularizált külső CSS-rendszert és a „minimális PHP” komponens-szerkezetet.

#### Hozzáadva (Added)
* **Projekt dokumentáció ([project-context.md](project-context.md)):** A projekt átfogó kontextusa, szabályrendszere, technológiai döntései és Zsuzsi 2026.09.13-i tervezési észrevételei.
* **Tiszta külső CSS-architektúra (`assets/css/`):**
  * `variables.css`: Material 3 design tokenek, színek, Quicksand tipográfia és a forrásfájl extend konfigurációjának megfelelő ultra-kerekítések (`--radius-xl: 3rem` / `48px`). Teljes és kifinomult **Világos és Sötét mód (Dark Mode)** támogatás natív CSS-változókkal.
  * `base.css`: Tiszta CSS-reset, tipográfiai alapok, akadálymentes fókuszállapotok és barátságos papír háttértextúra.
  * `layout.css`: Rögzített felső fejléc (TopAppBar), 3 oszlopos asztali elrendezés (max-width: 1920px), rögzített oldalsávok és teljes szélességű lábléc.
  * `components.css`: 3D plasztikus gombok (`.btn-tactile`), matrica jellegű kártyák (`.sticker-card`), hírkártyák, eseménynaptár modal ablak, felugró dialógusok és animációk.
* **Újrafelhasználható sablonok („minimális PHP” architektúra az `includes/` mappában):**
  * `header.php`: Rögzített fejléc keresővel, téma kapcsolóval, iskola logóval és beágyazott betűtípusokkal.
  * `sidebar.php`: Bal oldali vertikális navigáció (Főoldal, Iskolánk, Közösség, Tudástár, Galéria) és az Elérhetőség kártya, amely közvetlenül az Elérhetőségek oldalra mutat.
  * `quick-links.php`: Jobb oldali sáv a 4 kiemelt widgettel (KRÉTA bejelentkezés, GDPR tájékoztató, Felvételi körzeteink, Határtalanul!) és a lebegő illusztrációval.
  * `footer.php`: Iskolai lábléc kapcsolat adatokkal, közösségi média hivatkozásokkal és a beágyazott eseménynaptár modallal.
* **Főoldal ([index.php](index.php)):**
  * Szélesebb, kényelmesen gördülő középső hírfolyam.
  * 3 felső rögzített kapszula a forrás szerinti színekkel és lekerekítéssel:
    1. *Papírgyűjtés* (kattintásra megnyitja a Naptár modalt, Zsuzsi 4. pontja).
    2. *Mai Ebédmenü* (kiemelt sárgászöld kapszula).
    3. *Ovis program: Ismerkedj velünk keddenként* (kék kapszula, Zsuzsi 5. pontja).
  * Hírek feltöltővel megjelölve (*Iskolavezetőség*, *Természettudományi Munkaközösség*, Zsuzsi 7. pontja).
  * Facebook-szerű hírkártya kibontás: „Esemény részletei” gombra a teljes tartalom megjelenik, a gomb átvált „Kevesebb”-re (Zsuzsi 8. pontja).
  * „A hét kérdése” interaktív blokk.
* **Interaktivitás ([assets/js/main.js](assets/js/main.js)):**
  * Téma váltása (Sötét / Világos) memóriával (`localStorage`).
  * Naptár modal kezelése (ESC gombra és háttérre kattintásra is záródik).
  * Hírkártyák dinamikus kibontása és becsukása.
* **Fejlesztői környezet ([server.js](server.js)):**
  * Beépített Node.js-alapú helyi fejlesztői kiszolgáló a 3000-es porton (`http://localhost:3000`), amely feloldja a PHP include hívásokat helyi teszteléshez külső szerverprogram telepítése nélkül.

#### Javítva (Fixed)
* **Sötét mód felülete:** Megszüntettük a sötét hátteren durva smirglipapírként ható fehér szemcsés textúrát; helyette selymes, meleg sötét grafit felületet kapott az oldal.
* **Felső kapszulák rögzítése:** Megszüntettük a kapszulák körüli idegen fekete háttérdobozt (`background: transparent`).
* **Lekerekítések (Border Radius):** A forráskód Tailwind-konfigurációjának (`xl: 3rem`) pontos feltárása után a korábbi 16–24px-es szögletes formák helyett minden érintett elem megkapta a prototípus szerinti gyönyörű, 48px-es (`3rem`) ultra-kerekítést.
* **Bal oldali navigáció hover animációja:** Töröltük a nem odaillő oldalirányú elcsúszást (`translateX(4px)`). Helyette a menüpont a helyén marad, a háttér és a szöveg finoman átszíneződik, a mellette lévő ikon pedig 10%-kal diszkréten megnagyobbodik (`scale(1.1)`).
* **Jobb oldali modulok:** Visszaállítottuk a forrásfájlban szereplő pontos tartalmakat, ikonokat és a 4 különböző szegélyszínt.

#### Eltávolítva (Removed)
* A `cdn.tailwindcss.com` külső szkript és a beágyazott Tailwind konfigurációk teljes elhagyása.
* A főoldal alján lévő felesleges „Üzenet” és „Médiatár” gombok eltávolítása Zsuzsi 12. pontja alapján.
* A félreértést okozó `index.html` tesztfájl törlése, biztosítva a kizárólagos és tiszta PHP architektúrát.

