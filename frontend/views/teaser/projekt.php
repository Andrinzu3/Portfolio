<?php
// -> Kleines Bild unter "Weitere Projekte" auf der Startseite. Klick führt zum Projekt.
//    Der Titel erscheint am Computer, wenn man mit der Maus darauf geht.
$p = $args['data'];
?>
<a class="teaser" href="<?= esc_url($p['url']) ?>" aria-label="<?= esc_attr($p['titel']) ?>" style="--accent: <?= esc_attr($p['farbe']) ?>">
    <?php if ($p['cover_klein']) : ?>
        <img class="teaser__img" src="<?= esc_url($p['cover_klein']['src']) ?>" alt="" loading="lazy" decoding="async">
    <?php endif; ?>
    <span class="teaser__title br<?= $p['cover_klein'] ? '' : ' teaser__title--immer' ?>"><?= esc_html($p['titel']) ?></span>
</a>
