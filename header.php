<!DOCTYPE html>
<html lang="<?php bloginfo('language') ?>">
<head>
    <meta charset="<?php bloginfo('charset') ?>">
    <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
    <meta name="theme-color" content="#12100E">
    <title><?php bloginfo('name') ?></title>
    <script>
        // -> Intro nur beim ersten Besuch oder beim Neuladen zeigen, nicht beim Navigieren innerhalb der Seite.
        //    Wer so weit unten neu lädt, dass der obere Teil nicht mehr sichtbar ist, sieht kein Intro.
        try {
            var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
            var isReload = nav ? nav.type === 'reload' : false;
            var warUnten = isReload && parseFloat(sessionStorage.getItem('az-scroll') || '0') > window.innerHeight * 0.9;
            if ((sessionStorage.getItem('az-intro') && !isReload) || warUnten) {
                document.documentElement.classList.add('intro-seen');
            } else {
                // -> Header ist während dem Intro versteckt (Sicherheit: nach 5s sowieso wieder da)
                document.documentElement.classList.add('intro-running');
                if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                    document.documentElement.classList.add('intro-logo');
                }
                setTimeout(function () { document.documentElement.classList.remove('intro-running'); document.documentElement.classList.add('intro-play', 'intro-split'); }, 5000);
            }
            sessionStorage.setItem('az-intro', '1');
            // -> Beim Verlassen/Neuladen merken, wie weit unten man war
            window.addEventListener('pagehide', function () {
                try { sessionStorage.setItem('az-scroll', String(window.scrollY)); } catch (e) {}
            });
        } catch (e) {}
    </script>
    <script>
        // -> Smartphone: Höhe einmal messen und festhalten. Sonst ändern sich alle Höhen mitten im Scrollen,
        //    sobald der Browser (z. B. Firefox) seine Leisten ein- oder ausblendet, und die Seite springt.
        (function () {
            if (!window.matchMedia('(hover: none)').matches) return;
            var html = document.documentElement;
            var breite = 0;
            html.classList.add('ist-touch');
            function messen() {
                if (Math.abs(window.innerWidth - breite) < 60 || window.innerHeight < 200) return; // nur beim Drehen neu messen
                breite = window.innerWidth;
                html.style.setProperty('--vh', window.innerHeight / 100 + 'px');
            }
            messen();
            window.addEventListener('resize', messen);
        })();
    </script>
    <script>
        // -> Übergang "Nächstes Projekt": nur nach einem Klick auf diesen Link (main.js merkt ihn sich in "az-weiter"),
        //    bei allen anderen Links wechselt die Seite ganz normal.
        (function () {
            var weiter = false;
            try { weiter = sessionStorage.getItem('az-weiter') === '1'; sessionStorage.removeItem('az-weiter'); } catch (e) {}
            if (weiter) document.documentElement.classList.add('kommt-weiter');
            window.addEventListener('pageswap', function (e) {
                var merker = false;
                try { merker = sessionStorage.getItem('az-weiter') === '1'; } catch (err) {}
                if (!e.viewTransition) return;
                if (merker) document.documentElement.classList.add('geht-uebergang'); // Namen für die alte Seite (main.css)
                else e.viewTransition.skipTransition();
            });
            window.addEventListener('pagereveal', function (e) {
                if (!e.viewTransition) return;
                var html = document.documentElement;
                html.classList.add('mit-uebergang');
                // Bricht der Browser den Übergang ab, läuft stattdessen die einfache Variante (main.css)
                e.viewTransition.ready.catch(function () { html.classList.remove('mit-uebergang'); });
            });
        })();
    </script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700&family=Montserrat:wght@600;700;800&display=swap">
    <link rel="stylesheet" href="<?= get_template_directory_uri() ?>/frontend/styles/main.css?v=<?= filemtime(get_template_directory() . '/frontend/styles/main.css') ?>">
    <?php if (is_singular('projekt')) : // Projektseite erst zeigen, wenn main.js alles hingelegt hat (sonst springt der Footer beim Übergang) ?>
        <script src="<?= get_template_directory_uri() ?>/frontend/scripts/main.js?v=<?= filemtime(get_template_directory() . '/frontend/scripts/main.js') ?>" type="module" blocking="render"></script>
    <?php endif; ?>
    <?php wp_head(); ?>
</head>
<body <?php body_class(); ?> style="--accent: <?= esc_attr(get_page_accent()) ?>">