# Projekt Kontextus (project-context.md)

## 1. Projekt Áttekintés
* **Projekt neve:** Nagykőrösi Petőfi Sándor Általános Iskola Weboldala
* **Cél:** Modern, letisztult, családbarát, akadálymentes és könnyen kezelhető intézményi honlap létrehozása az elavult honlap felváltására.
* **Célközönség:** Diákok, szülők/gondviselők, leendő elsősök szülei, iskolai pedagógusok és adminisztrátorok.

---

## 2. Technológiai Stack és Szabályok
* **Felépítés:** Minimális PHP (egyszerű HTML5 sablonok, amelyek a közös komponenseket – fejléc, navigáció, lábléc – PHP `include` segítségével illesztik be). Nem igényel programozási ismeretet a tartalomszerkesztés során.
* **Stíluskezelés:** 100%-ban tiszta, natív, külső CSS (Pure Vanilla CSS). Nincs Tailwind CDN, nincs fordítási lépés (nincs Vite, Node.js vagy SCSS).
* **CSS Architektúra:** Moduláris mappa- és fájlszerkezet (`variables.css`, `base.css`, `layout.css`, `components.css`, `pages/*.css`).
* **Sötét/Világos Mód:** Natív CSS Custom Properties (CSS-változók) használatával, `data-theme` vagy `.dark` osztálykapcsolással.
* **Kritikus szabályok:**
  * **Tilos az `!important` használata!**
  * **Tilos az inline CSS (`style="..."`) használata** a HTML/PHP sablonokban és a JS-ben (minden vizuális állapot külső CSS-osztályokkal és CSS-változókkal kezelendő).
  * **Tilos a hover méretnövekedés (`scale`) és Y irányú elmozdulás (`translateY`)** a kapszulákon, kártyákon, képeken és gombokon; helyette tiszta, jól látható szín- és keretváltást használunk.
  * **Tilos a böngészős `alert()`, `confirm()` és `prompt()` ablakok használata** – minden értesítéshez, megerősítéshez és bekéréshez kizárólag a projekt saját `.modal-overlay` ablakait használjuk.
  * **Magyar helyesírás:** Minden felületi szöveg és dokumentáció az MTA 12. kiadása (AkH. 12.) szerint készül.
  * Tilos fejből kódolni: forrás- és célfájlok friss beolvasása kötelező minden átültetés előtt.
  * Helyi futtató port: `3000` (`node server.js` vagy `php -S localhost:3000`).
  * Éles futtató környezet: Linux alapú PHP szerver.
  * Kis, atomáris, tesztelt lépésekben haladó fejlesztés.

---

## 3. Vizuális Arculat & Design Rendszer
* **Stílus:** *Petőfi Scholastic Tactile* (enyhén plasztikus, barátságos iskolai hangulat, kerekített kapszulák, 3D hatású nyomógombok, "sticker" jellegű kártyák).
* **Tipográfia:** Helyben tárolt variábilis `Quicksand` (`400–700`, `assets/fonts/`) alapbetűtípus és `Material Symbols Outlined` ikonok (a WYSIWYG hírszerkesztőben opcionálisan `Roboto`, `Merriweather`, `Caveat` és `JetBrains Mono` is választható).
* **Főbb színek (Material 3 Tokenek):**
  * **Elsődleges (Primary Gold):** `#705d00` / `#ffd93d` / konténerek: `#fce17e`
  * **Másodlagos (Secondary Blue):** `#016398` / `#75bffe`
  * **Harmadlagos (Tertiary Green):** `#324f00` / `#b3ed5d`
  * **Papírháttér (Surface / Background):** `#faf9f5` / `#f4f4f0` / kontraszt: `#1b1c1a`
* **Layout elrendezés (Desktop):**
  * Háromoszlopos elrendezés (max-width: 1920px).
  * Bal sáv (288px): Rögzített oldalsó navigáció + elérhetőségi kártya.
  * Középső sáv: Fő hírfolyam és események (önálló görgetés, felül rögzített 3 kapszulával).
  * Jobb sáv (288px): KRÉTA gyorsgomb, aktuális étlap és segédlinkek.

---

## 4. Oldaltérkép & Modulok
1. **Főoldal (`index.php`):**
   * Fejléc logóval, keresővel és bejelentkezés gombbal.
   * 3 rögzített felső kapszula (1. Teljes értékű naptár felugró ablakban / modalban importálási lehetőséggel, 2. Ebédmenü/Hír, 3. Ovis program).
   * Dinamikusan kibontható Facebook-szerű hírkártyák ("Esemény részletei" / "Kevesebb").
   * A hét kérdése interaktív kártya.
   * Jobb oldali KRÉTA gyorselérés.
2. **Iskolánk (`iskolank/`):**
   * `tortenetunk.php`: Múlt, hagyományok, értékek.
   * `alapitvanyunk.php`: Adó 1%, bankszámlaszám, célok.
   * `elerhetosegek.php`: Cím, telefon, közvetlen űrlap, térkép.
3. **Közösség (`kozosseg/`):**
   * `tanaraink.php`: Pedagógusok arcképcsarnoka és szakjai.
   * `tanuloink.php`: Évfolyamok és diákok bemutatása.
   * `osztalyaink.php`: Osztályok névsora, osztályfőnökök.
4. **Tudástár (`tudastar/`):**
   * `tanev-rendje.php`: Időpontok, szünetek, események.
   * `letoltesek.php`: Szabályzatok, nyomtatványok kereshető listája.
   * `tantargyak.php`: Tantárgyi követelmények, szakkörök.
5. **Galéria (`galeria/`):**
   * Évfolyam / tanév választó kártyák és részletes albumok.
6. **Adminisztrációs felület (`admin/`):**
   * Irányítópult és 3 oszlopos, élő sablonkártyás WYSIWYG hírkezelő (A–E sablonok, 6 kártyaszín, rugalmas képmagasság, borítóképhez és részletes tartalom alá csatolható PDF-ek az `assets/docs/<tanév>/` mappába, nem mentett módosítások védelme piszkozat-mentéssel, valódi méretű előnézet).

