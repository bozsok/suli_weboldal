# Változási Napló (CHANGELOG.md)

Minden lényeges módosítás, új funkció és javítás ebben a dokumentumban kerül rögzítésre a **Nagykőrösi Petőfi Sándor Általános Iskola** weboldalának fejlesztése során.

A projekt a [Semantic Versioning](https://semver.org/lang/hu/) irányelveit követi.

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

