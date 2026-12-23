<?php

// -> IDs aller Projekte, sortiert nach Projektdatum (neuestes zuerst)
function get_projekt_ids(): array
{
    $ids = get_posts([
        'post_type'   => 'projekt',
        'numberposts' => -1,
        'orderby'     => 'date',
        'order'       => 'DESC',
        'fields'      => 'ids',
    ]);
    usort($ids, fn($a, $b) => strcmp(get_projekt_datum($b), get_projekt_datum($a)));
    return $ids;
}

// -> Startseite: drei Projekte gross mit Scroll-Effekt, der Rest im Raster.
//    Auswahl und Reihenfolge kommen aus "Globales", freie Plätze füllen die neuesten Projekte.
function get_startseite_projekte(int $anzahl = 3): array
{
    static $cache = [];
    if (isset($cache[$anzahl])) {
        return $cache[$anzahl];
    }
    $ids = get_projekt_ids();
    $auswahl = array_map(fn($a) => (int) ($a['id'] ?? 0), (array) carbon_get_theme_option('startseite_projekte'));
    $gross = array_values(array_unique(array_intersect($auswahl, $ids))); // nur veröffentlichte Projekte
    $rest = array_values(array_diff($ids, $gross));
    while (count($gross) < $anzahl && $rest) {
        $gross[] = array_shift($rest);
    }
    return $cache[$anzahl] = [
        'gross' => $gross,
        'rest'  => $rest,
    ];
}

// -> Akzentfarbe eines Projekts, automatisch verteilt (orange, blau, grün, orange ...).
//    Die drei grossen Projekte haben immer drei verschiedene Farben. Die übrigen werden vom
//    ältesten zum neuesten durchgezählt, so ändert ein neues Projekt die Farben der anderen möglichst nicht.
function get_projekt_farbe(int $id): string
{
    $farben = array_values(get_akzentfarben());
    $projekte = get_startseite_projekte();
    $platz = array_search($id, $projekte['gross'], true);
    if ($platz === false) {
        $platz = array_search($id, array_reverse($projekte['rest']), true);
    }
    return $farben[(int) $platz % count($farben)];
}

// -> Projektdatum als "JJJJ-MM-TT" (Fallback: altes Feld "Jahr", sonst Veröffentlichungsdatum)
function get_projekt_datum(int $id): string
{
    $datum = get_post_meta($id, '_datum', true);
    if ($datum) {
        return $datum;
    }
    $jahr = get_post_meta($id, '_jahr', true);
    if ($jahr) {
        return $jahr . '-01-01';
    }
    return get_the_date('Y-m-d', $id);
}

// -> Alle Daten eines Projekts für das Frontend
function get_projekt_data(int $id): array
{
    $terms = get_the_terms($id, 'projekt_kategorie');
    $kategorie = ($terms && !is_wp_error($terms)) ? $terms[0]->name : '';

    $cover_id = carbon_get_post_meta($id, 'cover');
    $video_url = carbon_get_post_meta($id, 'video_url');
    $clip_id = (int) carbon_get_post_meta($id, 'clip');

    $galerie = [];
    foreach ((array) carbon_get_post_meta($id, 'galerie') as $item) {
        $bild_id = (int) ($item['bild'] ?? 0);
        $bild = $bild_id ? (wp_get_attachment_image_src($bild_id, 'large') ?: wp_get_attachment_image_src($bild_id, 'full')) : false;
        if ($bild) {
            $galerie[] = [
                'src' => $bild[0],
                'verhaeltnis' => ($bild[1] && $bild[2]) ? $bild[1] / $bild[2] : 1.5, // Breite durch Höhe
                'alt' => get_post_meta($bild_id, '_wp_attachment_image_alt', true) ?: '',
            ];
        }
    }

    // -> Schritte für "Entstehung": nur vollständige (Bild und Titel oder Text)
    $entstehung = [];
    foreach ((array) carbon_get_post_meta($id, 'entstehung') as $schritt) {
        $bild_id = (int) ($schritt['bild'] ?? 0);
        $titel = trim($schritt['titel'] ?? '');
        $text = trim($schritt['text'] ?? '');
        if ($bild_id && ($titel || $text)) {
            $entstehung[] = ['bild' => get_media_by_id($bild_id, 'l'), 'titel' => $titel, 'text' => $text];
        }
    }

    return [
        'id'               => $id,
        'titel'            => get_the_title($id),
        'url'              => get_permalink($id),
        'kategorie'        => $kategorie,
        'jahr'             => substr(get_projekt_datum($id), 0, 4),
        'rolle'            => carbon_get_post_meta($id, 'rolle'),
        'kontext'          => carbon_get_post_meta($id, 'kontext'),
        'lead'             => carbon_get_post_meta($id, 'beschreibung_lead'),
        'beschreibung'     => wpautop(carbon_get_post_meta($id, 'beschreibung') ?: ''),
        'video'            => $video_url ? get_video_embed($video_url) : '',
        'cover'            => $cover_id ? get_media_by_id($cover_id, 'l') : null,
        'cover_klein'      => $cover_id ? get_media_by_id($cover_id, 's') : get_video_thumbnail($video_url),
        'clip'             => $clip_id ? (wp_get_attachment_url($clip_id) ?: '') : '',
        'format'           => carbon_get_post_meta($id, 'format'),
        'galerie'          => $galerie,
        'entstehung'       => $entstehung,
        'farbe'            => get_projekt_farbe($id),
    ];
}

// -> Eingebettetes Video (wird 1 Tag zwischengespeichert, sonst fragt jede Seite zuerst bei YouTube/Vimeo nach)
function get_video_embed(string $url): string
{
    $cache_key = 'video_embed_' . md5($url);
    $html = get_transient($cache_key);
    if (!$html) {
        $html = wp_oembed_get($url) ?: '';
        if ($html) {
            set_transient($cache_key, $html, DAY_IN_SECONDS);
        }
    }
    return $html;
}

// -> Vorschaubild eines YouTube- oder Vimeo-Videos (wird 1 Woche zwischengespeichert)
function get_video_thumbnail(?string $url): ?array
{
    if (!$url) {
        return null;
    }
    $cache_key = 'video_thumb_' . md5($url);
    $src = get_transient($cache_key);

    if ($src === false) {
        $src = '';
        // YouTube: Bild in hoher Auflösung direkt über die Video-ID
        if (preg_match('~(?:youtu\.be/|v=|embed/|shorts/)([A-Za-z0-9_-]{11})~', $url, $m)) {
            $src = 'https://i.ytimg.com/vi/' . $m[1] . '/maxresdefault.jpg';
            $check = wp_remote_head($src);
            if (is_wp_error($check) || wp_remote_retrieve_response_code($check) !== 200) {
                $src = 'https://i.ytimg.com/vi/' . $m[1] . '/hqdefault.jpg';
            }
        } else {
            // Vimeo & andere: über oEmbed
            $data = _wp_oembed_get_object()->get_data($url, ['width' => 1280]);
            if ($data && !empty($data->thumbnail_url)) {
                $src = $data->thumbnail_url;
            }
        }
        set_transient($cache_key, $src, WEEK_IN_SECONDS);
    }

    return $src ? ['src' => $src, 'alt' => '', 'type' => 'image'] : null;
}

// -> Nächstes Projekt (nach dem letzten kommt wieder das erste)
function get_next_projekt(int $id): ?array
{
    $ids = get_projekt_ids();
    if (count($ids) < 2) {
        return null;
    }
    $index = array_search($id, $ids, true);
    $next = $ids[($index === false ? 0 : $index + 1) % count($ids)];
    $cover_id = carbon_get_post_meta($next, 'cover');
    $bild = $cover_id ? get_media_by_id($cover_id, 'l') : get_video_thumbnail(carbon_get_post_meta($next, 'video_url'));
    return [
        'titel' => get_the_title($next),
        'url'   => get_permalink($next),
        'bild'  => $bild['src'] ?? '', // wird vorgeladen, damit der Übergang sofort klappt
    ];
}