<?php
// -> Scrollytelling: die grossen Projekte der Startseite.
//    Ohne JavaScript oder bei "Bewegung reduzieren" stehen sie einfach untereinander.
$ids = $args['ids'];
$anzahl = count($ids);
?>
<div class="scrolly" data-scrolly>
    <div class="scrolly__buehne">
        <?php foreach ($ids as $i => $id) :
            $p = get_projekt_data($id);
            $bild = $p['cover'] ?: $p['cover_klein'];
            // Smartphone: winzige Version (20 px) als weicher Hintergrund, gross gezogen wird sie von selbst unscharf
            $cover_id = (int) carbon_get_post_meta($id, 'cover');
            $hinten = $cover_id ? wp_get_attachment_image_url($cover_id, 'preload') : '';
            $info = implode(' · ', array_filter([$p['kategorie'], $p['jahr'], $p['rolle']]));
            ?>
            <a class="scrolly__szene" data-szene href="<?= esc_url($p['url']) ?>" style="--accent: <?= esc_attr($p['farbe']) ?>">
                <?php if ($hinten) : ?>
                    <img class="scrolly__hinten" src="<?= esc_url($hinten) ?>" alt="" aria-hidden="true" loading="lazy" decoding="async">
                <?php endif; ?>
                <?php if ($bild) : ?>
                    <img class="scrolly__bild" src="<?= esc_url($bild['src']) ?>" alt="" decoding="async">
                <?php endif; ?>
                <span class="scrolly__nummer br" aria-hidden="true"><?= sprintf('%02d/%02d', $i + 1, $anzahl) ?></span>
                <span class="scrolly__text">
                    <span class="scrolly__titel br"><?= esc_html($p['titel']) ?></span>
                    <?php if ($info) : ?><span class="scrolly__info"><?= esc_html($info) ?></span><?php endif; ?>
                    <span class="scrolly__link br">Projekt ansehen</span>
                </span>
            </a>
        <?php endforeach; ?>
    </div>
</div>
