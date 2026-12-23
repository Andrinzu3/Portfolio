// ==========================================================
// Portfolio Andrin Zünd – Interaktionen
// ==========================================================

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// -> Intro: Ringe breiten sich hinter dem AZ-Logo aus wie bei einem Tropfen im Wasser.
//    Danach fliegen A und Z auseinander und werden zum Namen.
function initIntro() {
    const root = document.documentElement;
    const hero = document.querySelector('[data-hero]');
    const dauer = 1500; // ms, so lange steht das Logo in der Mitte (Aufprall nach 30 %)

    const finish = () => {
        root.classList.remove('intro-running');
        root.classList.add('intro-split'); // Logo geht auseinander -> Name
    };

    if (!hero || root.classList.contains('intro-seen') || reduceMotion) {
        finish();
        return;
    }

    root.style.setProperty('--intro-dauer', dauer + 'ms');
    root.classList.add('intro-play'); // Logo wächst, Ringe starten
    requestAnimationFrame(() => {
        ringeZentrieren();
        if (root.classList.contains('ist-touch')) ringeZeichnen();
    });
    setTimeout(finish, dauer);
}

// -> Smartphone: Ringe als echte Kreise auf eine Leinwand zeichnen. Die CSS-Variante (main.css) wächst dort
//    in ganzen Pixeln und sieht eckig aus. Tempo, Farben und Grösse sind gleich wie am Computer.
function ringeZeichnen() {
    const flaeche = document.querySelector('.intro-ringe');
    const mitte = flaeche && flaeche.querySelector('.hero__ringe');
    if (!mitte) return;
    const ringe = [...mitte.querySelectorAll('.ring')].map((r) => ({
        start: 150 + (parseFloat(r.style.getPropertyValue('--start')) || 0) * 1000,
        farbe: getComputedStyle(r).borderTopColor,
    }));
    const b = flaeche.clientWidth;
    const h = flaeche.clientHeight;
    const x = mitte.offsetLeft;
    const y = mitte.offsetTop;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const leinwand = document.createElement('canvas');
    leinwand.width = Math.round(b * dpr);
    leinwand.height = Math.round(h * dpr);
    leinwand.className = 'ringe-leinwand';
    const stift = leinwand.getContext('2d');
    if (!stift) return;
    flaeche.appendChild(leinwand);
    mitte.style.display = 'none';

    const DAUER = 2800;
    const radius = Math.max(window.innerWidth, window.innerHeight) * 0.8;
    // Gleiche Kurve wie in main.css: cubic-bezier(.1, .7, .3, 1)
    const kurve = (t) => {
        if (t <= 0) return 0;
        if (t >= 1) return 1;
        const wert = (u, p1, p2) => 3 * (1 - u) * (1 - u) * u * p1 + 3 * (1 - u) * u * u * p2 + u * u * u;
        let von = 0;
        let bis = 1;
        for (let i = 0; i < 20; i++) {
            const u = (von + bis) / 2;
            if (wert(u, 0.1, 0.3) < t) von = u;
            else bis = u;
        }
        return wert((von + bis) / 2, 0.7, 1);
    };
    const ende = Math.max(...ringe.map((r) => r.start)) + DAUER;
    let t0 = null;
    const schritt = (jetzt) => {
        if (t0 === null) t0 = jetzt;
        const zeit = jetzt - t0;
        stift.setTransform(dpr, 0, 0, dpr, 0, 0);
        stift.clearRect(0, 0, b, h);
        stift.lineWidth = 1.5;
        ringe.forEach((r) => {
            const t = (zeit - r.start) / DAUER;
            if (t <= 0 || t >= 1) return;
            const k = kurve(t);
            stift.globalAlpha = 0.7 * (1 - k);
            stift.strokeStyle = r.farbe;
            stift.beginPath();
            stift.arc(x, y, Math.max(0.1, radius * k), 0, Math.PI * 2);
            stift.stroke();
        });
        if (zeit < ende) requestAnimationFrame(schritt);
        else leinwand.remove();
    };
    requestAnimationFrame(schritt);
}

// -> Ringe genau in die Mitte des AZ-Logos setzen
function ringeZentrieren() {
    const flaeche = document.querySelector('.intro-ringe');
    const ringe = flaeche && flaeche.querySelector('.hero__ringe');
    const teile = [...document.querySelectorAll('.wordmark .wm-a, .wordmark .wm-logo-z')];
    if (!ringe || !teile.length) return;
    const r = teile.map((t) => t.getBoundingClientRect());
    const links = Math.min(...r.map((x) => x.left));
    const rechts = Math.max(...r.map((x) => x.right));
    const oben = Math.min(...r.map((x) => x.top));
    const unten = Math.max(...r.map((x) => x.bottom));
    const m = flaeche.getBoundingClientRect();
    ringe.style.left = (links + rechts) / 2 - m.left + 'px';
    ringe.style.top = (oben + unten) / 2 - m.top + 'px';
}

// -> Scroll: Name wird grösser und verblasst
function initScrollName() {
    const name = document.querySelector('[data-scroll-name]');
    if (!name || reduceMotion) return;

    let ticking = false;
    const update = () => {
        const y = window.scrollY;
        const p = Math.min(1, y / 700);
        name.style.transform = `scale(${1 + p * 0.25})`;
        name.style.opacity = String(Math.max(0, 1 - y / 600));
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(update);
            ticking = true;
        }
    }, { passive: true });
    update();
}

// -> Scrollytelling: die Bühne bleibt stehen. Das erste Bild kommt klein von unten und wird gross,
//    danach blenden die Bilder ineinander über, während die Texte nach oben scrollen.
//    Das letzte Bild wird wieder kleiner und scrollt nach oben weg.
// -> Alle weiteren Bilder auf einer Seite: probiert Anordnungen durch (nebeneinander, übereinander, gemischt) und nimmt die,
//    die den Platz am besten füllt, ohne dass einzelne Bilder winzig werden. Die Reihenfolge bleibt.
//    Gibt zurück, wie viele Pixel über den Bildern frei bleiben.
function sammlungAnordnen(kasten, hoehe) {
    const LUECKE = 12;   // Abstand zwischen den Bildern
    const UNTEN = 28;    // Abstand zum unteren Fensterrand
    const SCHNITT = 1.1; // so viel darf höchstens abgeschnitten werden, damit es besser aufgeht (1 = nichts)
    const bilder = [...kasten.querySelectorAll('.sammlung__bild')];
    const seite = parseFloat(getComputedStyle(kasten).getPropertyValue('--pad')) || 40;
    const B = kasten.offsetWidth - 2 * seite;
    const H = hoehe - UNTEN;
    if (!bilder.length || B <= 0 || H <= 0) return 0;

    // Eine Anordnung ist ein Baum: { r: Breite durch Höhe, a, b, neben }, Blätter haben ein Bild
    const paar = (a, b, neben) => ({ a, b, neben, r: neben ? a.r + b.r : 1 / (1 / a.r + 1 / b.r) });
    const blaetter = bilder.map((bild) => ({ bild, r: Math.max(0.3, Math.min(4, parseFloat(bild.dataset.r) || 1.5)) }));
    let auswahl = [];
    if (blaetter.length <= 7) {
        const merken = new Map();
        const alle = (i, j) => {
            if (j - i === 1) return [blaetter[i]];
            const name = i + '-' + j;
            if (!merken.has(name)) {
                const liste = [];
                for (let m = i + 1; m < j; m++) {
                    alle(i, m).forEach((a) => alle(m, j).forEach((b) => liste.push(paar(a, b, true), paar(a, b, false))));
                }
                merken.set(name, liste);
            }
            return merken.get(name);
        };
        auswahl = alle(0, blaetter.length);
    } else {
        // Viele Bilder: gleichmässige Reihen
        for (let reihen = 1; reihen <= blaetter.length; reihen++) {
            const zeilen = [];
            for (let k = 0; k < reihen; k++) {
                const teil = blaetter.slice(Math.round((k * blaetter.length) / reihen), Math.round(((k + 1) * blaetter.length) / reihen));
                zeilen.push(teil.reduce((a, b) => paar(a, b, true)));
            }
            auswahl.push(zeilen.reduce((a, b) => paar(a, b, false)));
        }
    }
    const kleinstes = (k, flaeche) => (k.bild ? flaeche : Math.min(
        kleinstes(k.a, flaeche * (k.neben ? k.a.r / k.r : k.r / k.a.r)),
        kleinstes(k.b, flaeche * (k.neben ? k.b.r / k.r : k.r / k.b.r)),
    ));
    let beste = null;
    let bestePunkte = -1;
    auswahl.forEach((k) => {
        const fuellt = Math.min(k.r / (B / H), B / H / k.r);
        const punkte = Math.min(1, fuellt * SCHNITT) * Math.pow(kleinstes(k, 1) * blaetter.length, 0.35);
        if (punkte > bestePunkte) { bestePunkte = punkte; beste = k; }
    });

    // Grösse der ganzen Gruppe: so gross wie möglich, das Format darf leicht abweichen
    const r = Math.max(beste.r / SCHNITT, Math.min(beste.r * SCHNITT, B / H));
    const b = Math.min(B, H * r);
    const h = b / r;
    const oben = (H - h) / 2;
    const legen = (k, x, y, bk, hk) => {
        if (k.bild) {
            Object.assign(k.bild.style, { left: x.toFixed(1) + 'px', top: y.toFixed(1) + 'px', width: bk.toFixed(1) + 'px', height: hk.toFixed(1) + 'px' });
        } else if (k.neben) {
            const links = ((bk - LUECKE) * k.a.r) / k.r;
            legen(k.a, x, y, links, hk);
            legen(k.b, x + links + LUECKE, y, bk - LUECKE - links, hk);
        } else {
            const erste = ((hk - LUECKE) * k.r) / k.a.r;
            legen(k.a, x, y, bk, erste);
            legen(k.b, x, y + erste + LUECKE, bk, hk - LUECKE - erste);
        }
    };
    legen(beste, seite + (B - b) / 2, oben, b, h);
    return oben;
}

// -> Projektseite am Computer: Der Footer gehört zur Projektseite und steht bei jedem Projekt an derselben Stelle im Fenster,
//    egal wie lang der Text ist und ob es weitere Bilder gibt. In schmalen Fenstern steht er wie sonst ganz am Schluss.
function initProjektFooter() {
    const platz = () => (window.innerHeight <= 800 ? 36 : 60); // Pixel unter dem Footer, dort schaut das erste weitere Bild herein
    const seite = document.querySelector('.projekt-seite');
    const footer = document.querySelector('.site-footer');
    if (!seite || !footer || reduceMotion) return;
    const main = document.querySelector('.site-main');
    const kopfzeile = document.querySelector('.site-header');
    const breit = window.matchMedia('(min-width: 901px)');
    const setzen = () => {
        if (!breit.matches) {
            if (footer.parentElement === seite) main.after(footer);
            seite.classList.remove('mit-footer');
            seite.style.minHeight = '';
            seite.style.paddingBottom = '';
            return;
        }
        if (footer.parentElement !== seite) seite.appendChild(footer);
        seite.classList.add('mit-footer');
        const hoehe = window.innerHeight - kopfzeile.offsetHeight;
        const inhalt = footer.previousElementSibling.getBoundingClientRect().bottom - seite.getBoundingClientRect().top + footer.offsetHeight;
        seite.style.minHeight = hoehe + 'px';
        seite.style.paddingBottom = Math.max(0, Math.min(platz(), Math.floor(hoehe - inhalt))) + 'px'; // bei langem Text weniger
    };
    setzen();
    window.addEventListener('resize', setzen);
    if ('ResizeObserver' in window) new ResizeObserver(setzen).observe(footer.previousElementSibling); // z. B. wenn die Schrift geladen ist
}

function initScrolly() {
    if (reduceMotion) return; // dann stehen die Projekte und Bilder einfach untereinander
    document.querySelectorAll('[data-scrolly]').forEach((el) => {
        if (!el.hasAttribute('data-nur-bilder')) { scrollyStarten(el, false); return; }
        // Weitere Bilder auf der Projektseite: nur am Computer
        const breit = window.matchMedia('(min-width: 901px)');
        const los = () => { if (breit.matches) { breit.removeEventListener('change', los); scrollyStarten(el, true); } };
        breit.addEventListener('change', los);
        los();
    });
}

function scrollyStarten(el, nurBilder) {

    // -> Hier lässt sich das Gefühl einstellen. Wege in % der Bildschirmhöhe (grösser = langsamer):
    const KLEIN = 0.92;       // so klein ist das erste Bild beim Kommen und das letzte beim Gehen
    const TEXT = nurBilder ? 0 : 35; // Bild ist da, Text kommt herein
    const RUHE = 45;          // hier läuft alles nur ganz langsam weiter (Lesezeit)
    const RUHE_ERSTES = nurBilder ? 45 : 65; // dasselbe beim ersten (stärksten) Projekt
    const UEBERGANG = 80;     // Wechsel zum nächsten Projekt: Text scrollt weg, Bild blendet über
    const LANGSAM = 0.22;     // Tempo in der Ruhe (0 = steht still, 1 = kein Abbremsen)
    const BREMSWEG = 0.35;    // so weich hält die Bühne an und fährt wieder los (Anteil der Bildhöhe)
    const GLATT = 120;        // Glättung in Millisekunden (grösser = weicher, aber träger)

    const buehne = el.querySelector('.scrolly__buehne');
    const kopfzeile = document.querySelector('.site-header');
    const seitenfarbe = document.body.style.getPropertyValue('--accent');
    const szenen = [...el.querySelectorAll('[data-szene]')].map((link) => ({
        link,
        bild: link.querySelector('.scrolly__bild'),
        clip: link.querySelector('video'),
        medien: [...link.querySelectorAll('.scrolly__bild, video')],
        text: link.querySelector('.scrolly__text'),
        farbe: link.style.getPropertyValue('--accent') || seitenfarbe,
        sichtbar: null,
    }));
    const n = szenen.length;
    const START = 20; // kurzes Stück, in dem das erste Bild fertig gross wird (am Ende dasselbe umgekehrt)
    // Ablauf: wo jedes Projekt anfängt und wo es wieder zu gehen beginnt
    let w = START;
    szenen.forEach((s, k) => {
        s.von = w;
        s.geht = w + TEXT + (k === 0 ? RUHE_ERSTES : RUHE);
        s.mitte = (w + TEXT + s.geht) / 2; // hier ist der Text am langsamsten
        w = s.geht + UEBERGANG;
    });
    const laenge = szenen[n - 1].geht + START;
    const klemmen = (x) => Math.max(0, Math.min(1, x));
    const weich = (x) => { const k = klemmen(x); return k * k * (3 - 2 * k); };

    // Weicher Halt: statt abrupt von vollem Tempo auf null über den Bremsweg auslaufen.
    // d = Abstand bis zum Haltepunkt in px, Ergebnis = zusätzliche Verschiebung in px
    const auslaufen = (d) => {
        const b = BREMSWEG * hoehe;
        return Math.abs(d) >= b ? 0 : ((d + b) * (d + b)) / (4 * b) - Math.max(0, d);
    };

    const seite = nurBilder ? el.parentElement.querySelector('.projekt-seite') : null;
    const ausklang = nurBilder ? el.parentElement.querySelector('.projekt-ausklang') : null;
    let kopf = 0;
    let hoehe = 1;
    let strecke = 1;
    let aktiv = -1;
    let farbe = seitenfarbe;
    let ort = null; // geglättete Position
    let laeuft = false;
    let zuletzt = 0;

    let zoom = 1.08;
    const messen = () => {
        zoom = window.innerWidth <= 700 ? 1 : 1.08; // Smartphone: ganzes Bild zeigen, nichts abschneiden
        kopf = kopfzeile ? kopfzeile.offsetHeight : 0;
        el.style.setProperty('--kopf', kopf + 'px');
        hoehe = buehne.offsetHeight;
        strecke = el.offsetHeight - hoehe;
        if (!seite) return;
        // Das erste Bild schaut unten herein, so weit unter dem Footer Platz ist (siehe initProjektFooter)
        const schaut = Math.max(0, (parseFloat(seite.style.paddingBottom) || 0) - 8);
        const frei = sammlungAnordnen(buehne.querySelector('.sammlung'), hoehe);
        if (pfeil) { // Mitte der Seite, direkt unter dem Footer
            pfeil.style.top = frei * KLEIN + (hoehe * (1 - KLEIN)) / 2 + 'px';
            pfeil.classList.toggle('ist-gross', schaut > 40);
        }
        el.style.marginTop = -Math.round(schaut + frei * KLEIN + (hoehe * (1 - KLEIN)) / 2) + 'px'; // die Bilder sind am Anfang kleiner, darum etwas mehr
        ausklang.style.height = seite.offsetHeight + 'px'; // Platz, an dem die Projektseite nach den Bildern wieder steht
    };

    const clipLaden = (v) => {
        if (!v || v.src) return;
        v.muted = true;
        v.preload = 'auto';
        v.src = v.dataset.src;
        v.addEventListener('playing', () => v.classList.add('laeuft'));
    };

    const zeichnen = (pos, imBild, oben) => {
        let vorne = 0;
        while (vorne < n - 1 && pos >= szenen[vorne + 1].von) vorne++;
        const u = vorne < n - 1 ? klemmen((pos - szenen[vorne].geht) / UEBERGANG) : 0; // Übergang 0 bis 1
        const i = u < 0.5 ? vorne : vorne + 1; // welches Projekt gerade zählt (Farbe, Klick)

        szenen.forEach((s, k) => {
            const geht = k === vorne;
            const sichtbar = geht || (k === vorne + 1 && u > 0);
            if (sichtbar !== s.sichtbar) {
                s.sichtbar = sichtbar;
                s.link.classList.toggle('zu-sehen', sichtbar);
                if (!sichtbar) s.link.style.opacity = '';
            }
            if (!sichtbar) return;

            // Grösse: nur das erste Bild wächst beim Kommen, nur das letzte schrumpft beim Gehen
            const inHoehen = (x) => ((x / laenge) * strecke) / hoehe; // Scrollweg in Bildhöhen
            let g = 1; // 0 = klein, 1 = gross
            if (k === 0 && pos < START) g = weich((inHoehen(pos) + 0.4) / (0.4 + inHoehen(START)));
            if (k === n - 1 && pos > s.geht) g = 1 - weich(inHoehen(pos - s.geht) / (0.4 + inHoehen(START)));
            let y = 0;
            if (k === 0) y += auslaufen(oben - kopf);
            if (k === n - 1) y -= auslaufen(kopf - oben - strecke);
            s.link.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${(KLEIN + (1 - KLEIN) * g).toFixed(4)})`;

            // Das Bild gleitet im Rahmen immer ganz leicht weiter, darum steht nie alles still
            const von = s.von - UEBERGANG;
            const fahrt = klemmen((pos - von) / (s.geht + UEBERGANG - von)); // 0 bis 1
            s.medien.forEach((m) => { m.style.transform = `translate3d(0, ${((0.5 - fahrt) * 6).toFixed(3)}%, 0) scale(${zoom})`; });

            // Überblenden: das alte Bild liegt oben und wird durchsichtig, das neue ist schon darunter
            s.link.style.opacity = geht ? (1 - weich((u - 0.2) / 0.6)).toFixed(3) : '1';

            if (!s.text) return;
            // Text: kommt von unten, wird immer langsamer, kriecht in der Ruhe weiter und beschleunigt wieder
            const anfang = k === 0 ? s.von : s.von - UEBERGANG * 0.2;
            const halb = pos < s.mitte ? s.mitte - anfang : s.geht + UEBERGANG - s.mitte;
            const x = Math.max(-1, Math.min(1, (pos - s.mitte) / halb)); // -1 = unten, 0 = Mitte, 1 = oben weg
            const lauf = LANGSAM * x + (1 - LANGSAM) * x * x * x;
            s.text.style.opacity = (weich((x + 1) / 0.6) * (k === n - 1 ? 1 : 1 - weich((x - 0.35) / 0.5))).toFixed(3);
            // Das letzte Projekt behält seinen Text und geht mit dem Bild zusammen weg
            const ty = k === n - 1 && x > 0 ? LANGSAM * x : lauf;
            s.text.style.transform = `translate3d(0, ${(-ty * halb * 0.0055 * hoehe).toFixed(1)}px, 0)`;
        });

        if (i !== aktiv) {
            aktiv = i;
            szenen.forEach((s, k) => s.link.classList.toggle('ist-dran', k === i));
        }
        szenen.forEach((s, k) => {
            if (!s.clip) return;
            if (imBild && Math.abs(k - i) <= 1) clipLaden(s.clip);
            const soll = imBild && s.sichtbar && (k > 0 || pos >= START - 10);
            if (soll && s.clip.paused) s.clip.play().catch(() => {});
            if (!soll && !s.clip.paused) s.clip.pause();
        });

        // Logo und Navigation nehmen die Farbe des Projekts an
        const neu = imBild ? szenen[i].farbe : seitenfarbe;
        if (neu !== farbe) {
            farbe = neu;
            document.body.style.setProperty('--accent', neu);
        }
    };

    // Weitere Bilder werden beim Hereinkommen wie an einer Schnur nachgezogen: Das erste ist voraus, jedes weitere folgt
    // etwas später und träger und blendet dabei ein. Sind alle beisammen, bleiben sie zusammen und gehen auch gemeinsam weg.
    const VERSATZ = 0.6; // so weit hinkt das letzte Bild am Anfang nach (Anteil der Bildhöhe, grösser = stärker)
    const ZUG = 260;     // so viel träger als das Scrollen ist das letzte Bild (Millisekunden, grösser = stärker)
    const sammlung = nurBilder ? [...el.querySelectorAll('.sammlung__bild')].map((bild) => ({ bild, ort: null })) : [];
    const pfeil = nurBilder ? el.querySelector('.sammlung__pfeil') : null;
    const nachziehen = (pos, dt) => {
        if (pfeil) pfeil.style.opacity = Math.max(0, 1 - window.scrollY / 160).toFixed(2); // verschwindet beim Scrollen
        const letztes = sammlung.length - 1;
        let ruhig = true;
        sammlung.forEach((b, i) => {
            if (i === 0) return; // geht direkt mit dem Scrollen mit
            const spaet = i / letztes; // 0 = erstes Bild, 1 = letztes
            b.ort = b.ort === null ? pos : b.ort + (pos - b.ort) * (1 - Math.exp(-dt / (60 + ZUG * spaet)));
            if (Math.abs(pos - b.ort) < 0.05) b.ort = pos; else ruhig = false;
            const herein = 1 + ((b.ort / laenge) * strecke) / hoehe; // 0 = kommt unten herein, 1 = steht unter dem Menü
            const da = weich((herein - spaet * 0.35) / 0.85);        // 0 = noch hinten, 1 = am Platz
            b.bild.style.transform = `translate3d(0, ${(spaet * VERSATZ * (1 - da) * hoehe).toFixed(1)}px, 0)`;
            b.bild.style.opacity = weich((herein - spaet * 0.35) / 0.6).toFixed(3);
        });
        return ruhig;
    };

    // Position läuft dem Scrollen ganz leicht nach -> keine Sprünge beim Mausrad
    const schritt = (jetzt) => {
        if (strecke <= 0) { laeuft = false; return; } // gerade ausgeblendet (schmales Fenster)
        const r = el.getBoundingClientRect();
        const ziel = ((kopf - r.top) / strecke) * laenge;
        const dt = Math.min(50, jetzt - zuletzt);
        zuletzt = jetzt;
        if (ort === null || Math.abs(ziel - ort) > 250) ort = ziel; // grosser Sprung (z. B. Menü): direkt hin
        else ort += (ziel - ort) * (1 - Math.exp(-dt / GLATT));
        const fertig = Math.abs(ziel - ort) < 0.05;
        if (fertig) ort = ziel;
        if (seite && !el.parentElement.classList.contains('geht-weg')) {
            // Mitten in den Bildern (die Projektseite ist dann nicht zu sehen) wechselt sie von oben nach unten.
            // So kommt nach dem letzten Bild wieder dieselbe Seite, ohne dass es sie doppelt gibt.
            const unten = r.top + r.height / 2 < window.innerHeight / 2;
            seite.style.transform = unten ? `translateY(${el.offsetTop + el.offsetHeight}px)` : '';
        }
        const ruhig = nachziehen(ort, dt);
        zeichnen(ort, r.top < window.innerHeight / 2 && r.bottom > window.innerHeight / 2, r.top);
        laeuft = !fertig || !ruhig;
        if (laeuft) requestAnimationFrame(schritt);
    };
    const anstossen = () => {
        if (laeuft) return;
        laeuft = true;
        zuletzt = performance.now();
        requestAnimationFrame(schritt);
    };

    el.style.setProperty('--strecke', laenge);
    el.classList.add('scrolly--aktiv');
    if (nurBilder) el.parentElement.classList.add('ist-aktiv');
    szenen.forEach((s, k) => { s.link.style.zIndex = n - k; }); // früheres Projekt liegt über dem nächsten
    messen();
    anstossen();
    window.addEventListener('scroll', anstossen, { passive: true });
    window.addEventListener('resize', () => { messen(); anstossen(); });

    // Bilder schon vorbereiten, bevor sie gebraucht werden -> kein Hänger beim ersten Erscheinen
    nachDemLaden(() => el.querySelectorAll('.scrolly__bild, .sammlung__bild').forEach((b) => {
        b.loading = 'eager';
        if (b.decode) b.decode().catch(() => {});
    }));

    if (nurBilder) {
        // Die Seite kann später noch höher werden (Schrift geladen usw.)
        if ('ResizeObserver' in window) new ResizeObserver(() => { messen(); anstossen(); }).observe(seite);
        // Zeigt ohne Worte, dass es weitergeht: Das erste Bild kommt unten herein und hebt sich ab und zu leicht
        if (window.scrollY < 10) {
            const herein = buehne.animate(
                [{ transform: 'translateY(110px)' }, { transform: 'none' }],
                { duration: 900, delay: 900, easing: 'cubic-bezier(.15, .7, .2, 1)', fill: 'backwards' },
            );
            const heben = buehne.animate(
                [
                    { transform: 'none', easing: 'cubic-bezier(.3, 0, .3, 1)' },
                    { transform: 'translateY(-16px)', offset: 0.13, easing: 'cubic-bezier(.4, 0, .3, 1)' },
                    { transform: 'none', offset: 0.3 },
                    { transform: 'none' },
                ],
                { duration: 4200, delay: 3200, iterations: Infinity },
            );
            const aufhoeren = () => {
                if (window.scrollY < 10) return;
                window.removeEventListener('scroll', aufhoeren);
                const jetzt = getComputedStyle(buehne).transform;
                herein.cancel();
                heben.cancel();
                if (jetzt !== 'none') buehne.animate([{ transform: jetzt }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
            };
            window.addEventListener('scroll', aufhoeren, { passive: true });
        }
        // Klick auf "Weitere Bilder" oder auf das hereinschauende Bild: zum ersten Bild scrollen
        const link = seite.querySelector('[data-bilder-link]');
        el.addEventListener('click', () => { if (link && el.getBoundingClientRect().top > window.innerHeight / 2) link.click(); });
        if (link) link.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - kopf + (szenen[0].mitte / laenge) * strecke, behavior: 'smooth' });
        });
        return;
    }

    // Tastatur: mit Tab zu einem Projekt springen -> an die passende Stelle scrollen
    szenen.forEach((s, k) => s.link.addEventListener('focus', () => {
        if (k === aktiv) return;
        window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - kopf + (s.mitte / laenge) * strecke });
    }));
}

// -> Projektseite "So ist es entstanden": Bild klebt, jeder Textschritt blendet sein Bild ein
function initEntstehung(bereich = document) {
    const el = bereich.querySelector('[data-entstehung]');
    if (!el || reduceMotion) return; // dann stehen Bild und Text Schritt für Schritt untereinander
    const buehne = el.querySelector('[data-entstehung-buehne]');
    const schritte = [...el.querySelectorAll('[data-schritt]')];
    const kopfzeile = document.querySelector('.site-header');
    const bilder = schritte.map((s) => {
        const b = new Image();
        b.alt = '';
        b.decoding = 'async';
        b.src = s.querySelector('img').src;
        buehne.appendChild(b);
        return b;
    });
    let aktiv = -1;
    let ticking = false;

    const messen = () => el.style.setProperty('--kopf', (kopfzeile ? kopfzeile.offsetHeight : 0) + 'px');
    const update = () => {
        ticking = false;
        // Lesemarke: Mitte der Fläche, in der die Texte stehen (Handy: unter dem Bild)
        const b = buehne.getBoundingClientRect();
        const nebeneinander = schritte[0].getBoundingClientRect().left >= b.right;
        const oben = nebeneinander ? 0 : Math.max(0, b.bottom);
        const marke = (oben + window.innerHeight) / 2;
        let i = 0;
        schritte.forEach((s, k) => { if (s.getBoundingClientRect().top <= marke) i = k; });
        if (i === aktiv) return;
        aktiv = i;
        schritte.forEach((s, k) => s.classList.toggle('ist-dran', k === i));
        bilder.forEach((x, k) => x.classList.toggle('ist-da', k === i));
    };
    const anfragen = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
    };

    el.classList.add('entstehung--aktiv');
    messen();
    update();
    window.addEventListener('scroll', anfragen, { passive: true });
    window.addEventListener('resize', () => { messen(); anfragen(); });
}

// -> Smartphone/Tablet: nach dem letzten Bild einfach weiterscrollen, dann kommt das nächste Projekt von unten.
//    Dafür wird seine Seite im Hintergrund geholt und unten angehängt. Klappt das nicht, bleibt der normale Link.
//    Nach dem letzten Projekt beginnt es wieder von vorne. Den Footer erreicht man über "Kontakt" im Menü.
function initEndlos() {
    const main = document.querySelector('.site-main');
    const footer = document.querySelector('.site-footer');
    const ersterLink = document.querySelector('[data-weiter]');
    if (!main || !footer || !ersterLink || !document.querySelector('.projekt-body')) return;
    const schmal = window.matchMedia('(max-width: 900px)');

    const startFarbe = document.body.style.getPropertyValue('--accent');
    [...main.children].forEach((el) => el.style.setProperty('--accent', startFarbe)); // behält seine Farbe
    const projekte = [{ el: null, url: window.location.href, titel: document.title, farbe: startFarbe }];
    const seiten = new Map(); // schon geholte Seiten, damit beim zweiten Durchgang nichts neu geladen wird
    main.classList.add('endlos');
    let naechste = ersterLink.href;
    let laedt = false;
    let fertig = false;
    let gesperrt = window.location.hash === '#kontakt';
    let gesperrtSeit = performance.now();
    let aktiv = 0;
    let ticking = false;

    const hereinfahren = 'IntersectionObserver' in window && !reduceMotion
        ? new IntersectionObserver((e) => e.forEach((x) => {
            if (!x.isIntersecting) return;
            hereinfahren.unobserve(x.target);
            x.target.classList.add('ist-da');
        }), { rootMargin: '0px 0px -8% 0px' })
        : null;

    const anhaengen = async () => {
        laedt = true;
        try {
            if (!seiten.has(naechste)) {
                const antwort = await fetch(naechste, { credentials: 'same-origin' });
                if (!antwort.ok) throw new Error(antwort.status);
                seiten.set(naechste, await antwort.text());
            }
            const doc = new DOMParser().parseFromString(seiten.get(naechste), 'text/html');
            const inhalt = doc.querySelector('.site-main');
            if (!inhalt || !inhalt.querySelector('.projekt-body')) throw new Error('kein Projekt');

            const artikel = document.createElement('article');
            artikel.className = 'projekt-folge';
            const farbe = doc.body.style.getPropertyValue('--accent');
            artikel.style.setProperty('--accent', farbe);
            inhalt.querySelectorAll('.galerie img, iframe').forEach((x) => { x.loading = 'lazy'; });
            artikel.append(...[...inhalt.childNodes].map((k) => document.importNode(k, true)));
            if (hereinfahren) {
                artikel.querySelectorAll('.projekt-title, .infobar__inhalt, .projekt-media, .projekt-text, .galerie__item').forEach((x) => {
                    x.classList.add('von-unten');
                    hereinfahren.observe(x);
                });
            }
            main.appendChild(artikel);
            initEntstehung(artikel);
            projekte.push({ el: artikel, url: naechste, titel: doc.title, farbe });
            const link = artikel.querySelector('[data-weiter]');
            naechste = link ? link.href : '';
            fertig = !naechste;
        } catch (e) {
            fertig = true;
            main.classList.remove('endlos'); // normaler Link ist wieder sichtbar
        }
        laedt = false;
        anfragen();
    };

    // Weit entfernte Projekte leeren (Platz bleibt frei), sonst wird das Handy beim endlosen Scrollen langsam
    const aufraeumen = (vh) => {
        projekte.forEach((p) => {
            if (!p.el) return;
            const r = p.el.getBoundingClientRect();
            const weit = r.bottom < -4 * vh || r.top > 5 * vh;
            if (weit && !p.lager) {
                p.el.style.height = r.height + 'px';
                p.el.style.boxSizing = 'border-box';
                p.lager = document.createDocumentFragment();
                p.lager.append(...p.el.childNodes);
            } else if (!weit && p.lager) {
                p.el.append(p.lager);
                p.lager = null;
                p.el.style.height = '';
            }
        });
    };

    const update = () => {
        ticking = false;
        if (!schmal.matches) return;
        const vh = window.innerHeight;
        aufraeumen(vh);
        // Welches Projekt ist gerade zu sehen? Adresse, Logo und Menü passen sich an
        let i = 0;
        projekte.forEach((p, k) => { if (p.el && p.el.getBoundingClientRect().top <= vh * 0.4) i = k; });
        if (i !== aktiv) {
            aktiv = i;
            document.body.style.setProperty('--accent', projekte[i].farbe);
        }
        const f = footer.getBoundingClientRect().top;
        if (gesperrt && f > vh + 200 && performance.now() - gesperrtSeit > 1500) gesperrt = false;
        if (!laedt && !fertig && !gesperrt && f < vh * 2.5) anhaengen();
    };
    const anfragen = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
    };

    document.addEventListener('click', (e) => {
        const a = e.target.closest && e.target.closest('a');
        if (a && a.hash === '#kontakt') { gesperrt = true; gesperrtSeit = performance.now(); }
    }, true);
    // Adresse erst beim Verlassen der Seite anpassen: Beim Scrollen würde der Browser sonst jedes Mal
    // seine Adressleiste einblenden und alles verschieben. So führt "Zurück" trotzdem zum richtigen Projekt.
    window.addEventListener('pagehide', () => {
        if (!aktiv) return;
        try {
            window.history.scrollRestoration = 'manual';
            window.history.replaceState(null, '', projekte[aktiv].url);
        } catch (e) {}
    });
    footer.addEventListener('focusin', () => { gesperrt = true; gesperrtSeit = performance.now(); }); // Tastatur, Vorlesefunktion
    window.addEventListener('scroll', anfragen, { passive: true });
    window.addEventListener('resize', anfragen);
    nachDemLaden(anfragen);
}

// -> "Nächstes Projekt": nach oben gleiten, dann blendet die Seite ins nächste Projekt über (Übergang: main.css)
function initWeiter() {
    const links = [...document.querySelectorAll('[data-weiter]')]; // rechts beim Text, auf langen Seiten auch unten
    if (!links.length) return;
    const { href } = links[0];
    const bild = (links.find((l) => l.dataset.bild) || links[0]).dataset.bild;

    // Nächste Seite und ihr Bild vorladen, sobald diese Seite fertig ist
    nachDemLaden(() => {
        const l = document.createElement('link');
        l.rel = 'prefetch';
        l.href = href;
        document.head.appendChild(l);
        if (bild) new Image().src = bild;
    });
    if (reduceMotion) return; // dann ganz normal zur nächsten Seite

    let unterwegs = false;
    links.forEach((link) => link.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; // neuer Tab usw.
        e.preventDefault();
        if (unterwegs) return;
        unterwegs = true;
        // Nach den weiteren Bildern: gleiche Ansicht wie ganz oben, also ohne Rückweg durch alle Bilder dorthin
        const ablauf = document.querySelector('.projekt-ablauf.ist-aktiv');
        if (ablauf && window.innerWidth > 900) {
            const seite = ablauf.querySelector('.projekt-seite');
            if (seite.style.transform) {
                const bilder = ablauf.querySelector('.scrolly--bilder');
                const extra = bilder.offsetTop + bilder.offsetHeight;
                ablauf.classList.add('geht-weg'); // Bilder ausblenden, sonst sieht man sie kurz nochmals
                seite.style.transform = '';
                window.scrollTo({ top: Math.max(0, window.scrollY - extra), behavior: 'instant' });
            }
        }
        const start = window.scrollY;
        const dauer = start < 5 || window.innerWidth <= 900 ? 0 : Math.min(650, 300 + start * 0.15);
        const t0 = performance.now();
        const los = () => {
            try { sessionStorage.setItem('az-weiter', '1'); } catch (err) {}
            if ('onpagereveal' in window) {
                // Texte schon jetzt einzeln anmelden (main.css), sonst nehmen manche Browser sie doppelt auf
                document.documentElement.classList.add('geht-uebergang');
                requestAnimationFrame(() => requestAnimationFrame(() => { window.location.href = href; }));
            } else {
                document.documentElement.classList.add('geht-weiter');
                setTimeout(() => { window.location.href = href; }, 380);
            }
        };
        const schritt = (jetzt) => {
            const p = dauer ? Math.min(1, (jetzt - t0) / dauer) : 1;
            const k = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
            if (dauer) window.scrollTo({ top: start * (1 - k), behavior: 'instant' });
            if (p < 1) requestAnimationFrame(schritt);
            else los();
        };
        requestAnimationFrame(schritt);
    }));
    // Mit "Zurück" wieder auf dieser Seite: alles wieder normal anzeigen
    window.addEventListener('pageshow', (e) => {
        if (!e.persisted) return;
        unterwegs = false;
        document.querySelectorAll('.geht-weg').forEach((x) => x.classList.remove('geht-weg'));
        document.documentElement.classList.remove('geht-weiter', 'kommt-weiter', 'geht-uebergang', 'mit-uebergang');
    });
}

// -> Filmstreifen-Clips
//    Computer: Clip läuft nur, solange die Maus auf dem Bild ist.
//    Smartphone: Streifen läuft von selbst, lässt sich mit dem Finger schieben,
//    Antippen lässt ihn weiterlaufen. Nur das Bild in der Mitte ist ein echtes Video.
function initFilmstreifen() {
    const streifen = document.querySelector('.filmstreifen--clips');
    if (!streifen) return;
    const band = streifen.querySelector('.filmstreifen__band');
    const spur = streifen.querySelector('.filmstreifen__spur');
    const bilder = [...streifen.querySelectorAll('.filmstreifen__bild')];
    const videos = bilder.map((b) => b.querySelector('video'));
    const hatMaus = window.matchMedia('(hover: hover)').matches;
    videos.forEach((v) => v.pause());
    if (reduceMotion) return;

    const play = (v) => v.play().catch(() => {});

    // Computer mit Maus: Vorschaubilder erst nach dem Laden der Seite holen (Seite ist so schneller fertig)
       if (hatMaus) {
        nachDemLaden(() => videos.forEach((v) => {
            v.addEventListener('loadedmetadata', () => abdecken(v));
            v.preload = 'metadata';
            v.load();
        }));
        window.addEventListener('resize', () => videos.forEach(abdecken));
        bilder.forEach((bild, i) => {
            bild.addEventListener('mouseenter', () => play(videos[i]));
            bild.addEventListener('mouseleave', () => videos[i].pause());
        });
        return;
    }

    // Smartphone / Tablet: nur EIN echtes Video (in der Mitte). Die anderen Bilder werden
    // zu Standbildern (<canvas>), sobald ihr erstes Bild bereitsteht – vorher bleibt das Video sichtbar.
    streifen.classList.add('filmstreifen--touch');
    const dauer = parseFloat(band.style.animationDuration) || 40; // Sekunden für eine Runde
    const srcs = videos.map((v) => v.getAttribute('src'));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    // Grösse eines Filmbilds erst beim Zeichnen messen (dann ist das Layout sicher fertig)
    const bildGroesse = () => {
        const cs = getComputedStyle(bilder[0]);
        const breiteInnen = bilder[0].clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        return [Math.round(breiteInnen * dpr), Math.round(bilder[0].clientHeight * dpr)];
    };
    const elemente = [...videos]; // was gerade in jedem Bild steckt (Video oder Standbild)

    // Standbild für einen Clip erstellen und überall einsetzen, wo dieser Clip vorkommt
    const fertig = new Set(); // Clips, die schon ein Standbild haben
    const standbild = (video, src) => {
        if (fertig.has(src) || video.readyState < 2 || !video.videoWidth) return;
        const [w, h] = bildGroesse();
        if (!w || !h) return;
        const vorlage = standbildMalen(video, w, h);
        if (!vorlage) return; // Bild war noch nicht bereit -> später nochmals
        fertig.add(src);
        srcs.forEach((s, i) => {
            if (s !== src) return;
            const c = document.createElement('canvas');
            c.width = w;
            c.height = h;
            c.getContext('2d').drawImage(vorlage, 0, 0);
            elemente[i].replaceWith(c);
            elemente[i] = c;
            bilder[i].classList.add('standbild');
        });
    };

    // Jeden Clip einmal kurz laden, um sein erstes Bild zu holen
    const lader = document.createElement('video');
    Object.assign(lader, { muted: true, playsInline: true, preload: 'auto' });
    lader.setAttribute('muted', '');
    lader.setAttribute('playsinline', '');
    lader.className = 'filmstreifen__lader';
    streifen.appendChild(lader);
    const offen = [...new Set(srcs)];
    const naechsterLaden = () => {
        const src = offen.shift();
        if (!src) { lader.remove(); return; }
        let erledigt = false;
        const weiter = () => {
            if (erledigt) return;
            erledigt = true;
            clearTimeout(notfall);
            standbild(lader, src);
            // Browser erlaubt kein automatisches Abspielen? -> wenigstens das erste Bild zeigen
            if (!fertig.has(src)) videos.forEach((v, k) => { if (srcs[k] === src) { v.preload = 'metadata'; v.load(); } });
            lader.pause();
            naechsterLaden();
        };
        const notfall = setTimeout(weiter, 3000); // falls ein Clip nicht lädt: nicht hängen bleiben
        lader.src = src;
        bildBereit(lader, weiter);
        lader.play().catch(() => {});
    };
    nachDemLaden(naechsterLaden); // Standbilder erst holen, wenn die Seite fertig geladen ist

    // Das eine Video, das in der Mitte spielt. Es läuft unsichtbar hinter dem Streifen, gezeigt wird nur
    // sein Bild auf einer Leinwand (<canvas>). So kann der Browser kein Pause-Symbol darüberlegen.
    const spieler = document.createElement('video');
    Object.assign(spieler, { muted: true, loop: true, playsInline: true, disablePictureInPicture: true, disableRemotePlayback: true });
    spieler.setAttribute('muted', '');
    spieler.setAttribute('playsinline', '');
    spieler.setAttribute('aria-hidden', 'true');
    spieler.className = 'filmstreifen__lader';
    streifen.appendChild(spieler);
    const leinwand = document.createElement('canvas');
    leinwand.className = 'filmstreifen__spieler';
    const stift = leinwand.getContext('2d');
    let bereit = false;
    const bildZeichnen = () => {
        const vw = spieler.videoWidth;
        const vh = spieler.videoHeight;
        if (!bereit || spieler.readyState < 2 || !vw || !leinwand.width) return;
        const m = Math.max(leinwand.width / vw, leinwand.height / vh); // wie object-fit: cover
        const bw = leinwand.width / m;
        const bh = leinwand.height / m;
        stift.drawImage(spieler, (vw - bw) / 2, (vh - bh) / 2, bw, bh, 0, 0, leinwand.width, leinwand.height);
    };
    let aktiv = -1;
    const zeigen = (i) => {
        if (i === aktiv) {
            bildZeichnen();
            return;
        }
        if (aktiv > -1) bilder[aktiv].classList.remove('spielt');
        aktiv = i;
        bereit = false;
        bilder[i].classList.add('spielt');
        leinwand.classList.remove('bereit'); // erst einblenden, wenn ein Bild da ist
        const [w, h] = bildGroesse();
        if (w && h && (leinwand.width !== w || leinwand.height !== h)) {
            leinwand.width = w;
            leinwand.height = h;
        }
        bilder[i].appendChild(leinwand);
        const src = srcs[i];
        if (spieler.getAttribute('src') !== src) spieler.src = src;
        bildBereit(spieler, () => {
            if (spieler.getAttribute('src') !== src || aktiv !== i) return;
            bereit = true;
            bildZeichnen();
            leinwand.classList.add('bereit');
            standbild(spieler, src); // falls der Lader es nicht geschafft hat
        });
        play(spieler);
    };

    let breite = spur.offsetWidth;
    let bildBreite = bilder[0].offsetWidth;
    let x = 0;
    let laeuft = true;
    let ziehen = null; // { startX, startPos, bewegt }
    let sichtbar = false;
    let zuletzt = performance.now();

    const setzen = () => {
        x = ((x % breite) - breite) % breite; // nahtlos im Kreis
        band.style.transform = `translate3d(${x}px, 0, 0)`;
    };
    // Es spielt das Bild in der Mitte der freien Fläche rechts vom Porträt (das Porträt steht vor dem Streifen)
    const ich = document.querySelector('.filmstreifen__ich');
    let spielpunkt = window.innerWidth / 2;
    const spielpunktMessen = () => {
        const rand = ich ? ich.querySelector('img, span').getBoundingClientRect().right : 0;
        spielpunkt = rand > 0 ? (rand + window.innerWidth) / 2 : window.innerWidth / 2;
    };
    spielpunktMessen();
    const ichBild = ich && ich.querySelector('img');
    if (ichBild && !ichBild.complete) ichBild.addEventListener('load', spielpunktMessen, { once: true });
    const mitte = () => Math.floor((spielpunkt - x) / bildBreite) % bilder.length;

    const schritt = (jetzt) => {
        if (!sichtbar) return;
        const dt = Math.min(0.1, (jetzt - zuletzt) / 1000);
        zuletzt = jetzt;
        if (laeuft && !ziehen) {
            x -= (breite / dauer) * dt;
            setzen();
        }
        zeigen(mitte());
        requestAnimationFrame(schritt);
    };

    // Finger: schieben = anhalten und selbst bewegen, antippen = weiterlaufen
    streifen.addEventListener('pointerdown', (e) => {
        ziehen = { startX: e.clientX, startPos: x, bewegt: false };
    });
    streifen.addEventListener('pointermove', (e) => {
        if (!ziehen) return;
        const dx = e.clientX - ziehen.startX;
        if (Math.abs(dx) > 8) {
            ziehen.bewegt = true;
            laeuft = false;
            angehaltenBei = window.scrollY;
        }
        if (ziehen.bewegt) {
            x = ziehen.startPos + dx;
            setzen();
        }
    });
    streifen.addEventListener('pointerup', () => {
        if (ziehen && !ziehen.bewegt) laeuft = true; // angetippt -> läuft weiter
        ziehen = null;
    });
    streifen.addEventListener('pointercancel', () => { ziehen = null; }); // senkrecht gescrollt

    // Irgendwo anders hintippen -> Streifen läuft weiter (nicht beim Scrollen)
    let tippStart = null;
    document.addEventListener('pointerdown', (e) => {
        tippStart = streifen.contains(e.target) ? null : { x: e.clientX, y: e.clientY };
    });
    document.addEventListener('pointerup', (e) => {
        if (tippStart && Math.hypot(e.clientX - tippStart.x, e.clientY - tippStart.y) < 10) laeuft = true;
        tippStart = null;
    });
    document.addEventListener('pointercancel', () => { tippStart = null; });

    // Seite rauf- oder runterscrollen -> Streifen läuft auch weiter
    let angehaltenBei = 0;
    window.addEventListener('scroll', () => {
        if (!laeuft && !ziehen && Math.abs(window.scrollY - angehaltenBei) > 30) laeuft = true;
    }, { passive: true });

    window.addEventListener('resize', () => {
        breite = spur.offsetWidth;
        bildBreite = bilder[0].offsetWidth;
        spielpunktMessen();
    });

    new IntersectionObserver(([entry]) => {
        sichtbar = entry.isIntersecting;
        if (sichtbar) {
            zuletzt = performance.now();
            if (aktiv > -1) play(spieler); // nach dem Wegscrollen weiterspielen
            requestAnimationFrame(schritt);
        } else {
            spieler.pause();
        }
    }).observe(streifen);
}

// -> Video füllt sein Filmbild ganz aus, ohne verzerrt zu werden (Ränder werden abgeschnitten).
//    Wie object-fit: cover, aber von Hand gerechnet, weil das in Safari nicht immer greift.
function abdecken(video) {
    const box = video.parentElement;
    if (!video.videoWidth || !box) return;
    const cs = getComputedStyle(box);
    const bw = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const bh = box.clientHeight;
    const s = Math.max(bw / video.videoWidth, bh / video.videoHeight);
    Object.assign(video.style, {
        position: 'absolute',
        top: '50%',
        left: '50%',
        width: Math.ceil(video.videoWidth * s) + 'px',
        height: Math.ceil(video.videoHeight * s) + 'px',
        maxWidth: 'none',
        transform: 'translate(-50%, -50%)',
    });
}

// -> Etwas erst ausführen, wenn die Seite fertig geladen ist (Ladebalken voll)
function nachDemLaden(fn) {
    if (document.readyState === 'complete') fn();
    else window.addEventListener('load', fn, { once: true });
}

// -> Handy: "Über mich" mit Porträt erst beim Runterscrollen einblenden (beim Intro noch nicht sichtbar)
function initUeberMich() {
    const ich = document.querySelector('.filmstreifen__ich');
    if (!ich) return;
    const zeigen = () => {
        if (window.scrollY > 40) {
            ich.classList.add('ist-sichtbar');
            window.removeEventListener('scroll', zeigen);
        }
    };
    window.addEventListener('scroll', zeigen, { passive: true });
    zeigen();
}

// -> Aktuelles Bild eines Clips als schwarz-weisses Standbild (gleicher Look wie per CSS)
function standbildMalen(video, w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    // wie object-fit: cover
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const s = Math.max(w / vw, h / vh);
    const sw = w / s;
    const sh = h / s;
    ctx.drawImage(video, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, w, h);
    try {
        // leer gezeichnet (iPhone liefert manchmal noch kein Bild)? -> abbrechen
        const d = ctx.getImageData(0, 0, w, h).data;
        let sichtbar = false;
        for (let i = 3; i < d.length; i += 400) if (d[i] > 0) { sichtbar = true; break; }
        if (!sichtbar) return null;
    } catch (e) {
        // Pixel nicht lesbar -> einfach weitermachen
    }
    ctx.globalCompositeOperation = 'saturation'; // schwarz-weiss
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    return c;
}

// -> Ruft "fertig" auf, sobald das Video wirklich ein Bild gezeichnet hat (wichtig fürs iPhone)
function bildBereit(video, fertig) {
    if ('requestVideoFrameCallback' in video) {
        video.requestVideoFrameCallback(() => fertig());
        return;
    }
    const pruefen = () => {
        if (video.currentTime > 0 && video.readyState >= 2) {
            video.removeEventListener('timeupdate', pruefen);
            fertig();
        }
    };
    video.addEventListener('timeupdate', pruefen);
}

initIntro();
initScrollName();
initFilmstreifen();
initUeberMich();
initProjektFooter();
initScrolly();
initEntstehung();
initEndlos();
initWeiter();