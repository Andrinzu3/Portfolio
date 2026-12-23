<?php

// -> Inhalte der Seite "Über mich"
function get_ueber_mich_data(int $id): array
{
    $portraet = carbon_get_post_meta($id, 'portraet');
    return [
        'titel'     => get_the_title($id),
        'portraet'  => $portraet ? get_media_by_id($portraet, 'm') : null,
        'lead'      => carbon_get_post_meta($id, 'lead'),
        'text'      => carbon_get_post_meta($id, 'text'),
        'werdegang' => werdegang_sortieren(carbon_get_post_meta($id, 'werdegang') ?: []),
    ];
}

// -> Inhalte der Seite "Impressum & Datenschutz"
function get_impressum_data(int $id): array
{
    return [
        'titel'        => get_the_title($id),
        'adresse'      => carbon_get_post_meta($id, 'adresse'),
        'telefon'      => carbon_get_post_meta($id, 'telefon'),
        'urheberrecht' => carbon_get_post_meta($id, 'urheberrecht'),
        'stand'        => carbon_get_post_meta($id, 'stand'),
        'datenschutz'  => carbon_get_post_meta($id, 'datenschutz') ?: [],
    ];
}

// -> "Über mich" beim Filmstreifen auf der Startseite: Link zur Seite + Bild
//    (freigestelltes Porträt aus "Globales", sonst das Porträt der Seite "Über mich")
function get_ueber_mich_kurz(): array
{
    $ids = get_posts([
        'post_type'   => 'page',
        'numberposts' => 1,
        'meta_key'    => '_wp_page_template',
        'meta_value'  => 'template-ueber-mich.php',
        'fields'      => 'ids',
    ]);
    if (!$ids) {
        return ['url' => '', 'bild' => null];
    }
    $bild = carbon_get_theme_option('ich_bild') ?: carbon_get_post_meta($ids[0], 'portraet');
    return [
        'url'  => get_permalink($ids[0]),
        'bild' => $bild ? get_media_by_id($bild, 's') : null, // 600 px reicht (wird max. 240 px hoch angezeigt)
    ];
}

// -> Zeitangabe wie "08.2022-07.2023", "2023" oder "seit 09.2024" lesen.
//    Gibt Beginn und Ende als Zahl (Jahr * 12 + Monat) und eine einheitliche Schreibweise zurück.
function werdegang_zeit(string $zeit): array
{
    $text = trim($zeit);
    preg_match_all('~(?:(\d{1,2})\s*[./]\s*)?(\d{4})~u', $text, $treffer, PREG_SET_ORDER);
    $laufend = (bool) preg_match('~heute|aktuell|laufend|jetzt|^\s*(seit|ab)\b~iu', $text);
    if (!$treffer) {
        return ['von' => 0, 'bis' => 0, 'text' => $text]; // nicht lesbar -> kommt ans Ende
    }
    $zahl = function (array $t, int $ohne_monat): int {
        $monat = (int) ($t[1] ?? 0);
        return (int) $t[2] * 12 + ($monat >= 1 && $monat <= 12 ? $monat : $ohne_monat);
    };
    $schoen = fn(array $t): string => !empty($t[1]) ? sprintf('%02d.%s', $t[1], $t[2]) : $t[2];
    $erstes = $treffer[0];
    $letztes = $treffer[count($treffer) - 1];

    if ($laufend) {
        $text = $schoen($erstes) . '–heute';
    } elseif (count($treffer) === 2) {
        $text = $schoen($erstes) . '–' . $schoen($letztes);
    }
    return [
        'von'  => $zahl($erstes, 1),
        'bis'  => $laufend ? PHP_INT_MAX : $zahl($letztes, 12),
        'text' => $text,
    ];
}

// -> Stationen sortieren: Laufendes zuerst, dann nach Ende, bei gleichem Ende nach Beginn (neuste zuoberst)
function werdegang_sortieren(array $stationen): array
{
    $stationen = array_map(function ($s) {
        $s['_zeit'] = werdegang_zeit((string) ($s['zeit'] ?? ''));
        $s['zeit'] = $s['_zeit']['text'];
        return $s;
    }, $stationen);
    usort($stationen, fn($a, $b) => [$b['_zeit']['bis'], $b['_zeit']['von']] <=> [$a['_zeit']['bis'], $a['_zeit']['von']]);
    return array_map(function ($s) {
        unset($s['_zeit']);
        return $s;
    }, $stationen);
}

// -> Beim Speichern auch im Backend sortieren, damit die Liste dort gleich aussieht wie auf der Website
add_action('carbon_fields_post_meta_container_saved', function ($post_id) {
    if (get_page_template_slug($post_id) !== 'template-ueber-mich.php') {
        return;
    }
    $vorher = carbon_get_post_meta($post_id, 'werdegang') ?: [];
    $nachher = werdegang_sortieren($vorher);
    if ($nachher !== $vorher) {
        carbon_set_post_meta($post_id, 'werdegang', $nachher);
    }
});
