<?php
$p = $args['data'];
$next = get_next_projekt($p['id']);
$lang = count($p['entstehung']) > 1; // unter dem ersten Teil kommt noch mehr
$poster = $p['cover'] ?: $p['cover_klein'];
// -> Je länger der Titel des nächsten Projekts (oder sein längstes Wort), desto kleiner die Schrift
$titel_klasse = '';
if ($next) {
    $klartext = html_entity_decode($next['titel'], ENT_QUOTES, 'UTF-8'); // &amp; usw. als ein Zeichen zählen
    $zeichen = mb_strlen($klartext);
    $wort = max(array_map('mb_strlen', preg_split('/[\s\-–]+/u', $klartext) ?: ['']));
    if ($zeichen > 32 || $wort > 16) {
        $titel_klasse = ' ist-lang';
    } elseif ($zeichen > 16 || $wort > 11) {
        $titel_klasse = ' ist-mittel';
    }
}
$infos = array_filter([
    'Kategorie'   => $p['kategorie'],
    'Jahr'        => $p['jahr'],
    'Meine Rolle' => $p['rolle'],
    'Kontext'     => $p['kontext'],
    'Format'      => $p['format'],
]);
?>
<section class="page-intro">
    <a class="back-link br" href="<?= esc_url(home_url('/#projekte')) ?>">Alle Projekte</a>
    <h1 class="projekt-title"><span class="br"><?= esc_html($p['titel']) ?></span></h1>
</section>
 
<?php if ($infos) : ?>
    <div class="infobar">
        <div class="infobar__inhalt"><?php // eigener Kasten, damit beim Übergang die Linien stehen bleiben ?>
            <?php foreach ($infos as $label => $wert) : ?>
                <div class="info">
                    <span class="info__label"><?= esc_html($label) ?></span>
                    <span class="info__value br"><?= esc_html($wert) ?></span>
                </div>
            <?php endforeach; ?>
        </div>
    </div>
<?php endif; ?>
 
<section class="projekt-body">
    <div class="projekt-media">
        <?php if ($p['video']) : ?>
            <div class="projekt-media__video"<?php if ($poster) : ?> style="background-image: url('<?= esc_url($poster['src']) ?>')"<?php endif; ?>><?= $p['video'] ?></div>
        <?php elseif ($p['cover']) : ?>
            <img class="projekt-media__img" src="<?= esc_url($p['cover']['src']) ?>" alt="<?= esc_attr($p['cover']['alt']) ?>">
        <?php endif; ?>
    </div>
 
    <div class="projekt-rechts">
        <?php if ($p['lead'] || trim(strip_tags($p['beschreibung']))) : ?>
            <div class="projekt-text">
                <h2 class="label">Über das Projekt</h2>
                <?php if ($p['lead']) : ?><p class="lead"><?= esc_html($p['lead']) ?></p><?php endif; ?>
                <div class="richtext"><?= wp_kses_post($p['beschreibung']) ?></div>
            </div>
        <?php endif; ?>
        <div class="projekt-unten">
            <?php if ($p['galerie']) : // Computer: klein neben "Nächstes Projekt", mit der Maus darauf werden sie gross ?>
                <div class="galerie<?= count($p['galerie']) > 6 ? ' galerie--viele' : '' ?>" data-galerie>
                    <?php foreach (array_chunk($p['galerie'], 2) as $paar) : // Smartphone: immer zwei nebeneinander ?>
                        <div class="galerie__paar">
                            <?php foreach ($paar as $g) :
                                // Extreme Formate am Smartphone leicht begrenzen, damit das andere Bild nicht winzig wird
                                $r = round(max(0.66, min(1.8, $g['verhaeltnis'])), 3); ?>
                                <figure class="galerie__item" tabindex="0" style="--r: <?= esc_attr($r) ?>">
                                    <img src="<?= esc_url($g['src']) ?>" alt="<?= esc_attr($g['alt']) ?>" decoding="async">
                                </figure>
                            <?php endforeach; ?>
                        </div>
                    <?php endforeach; ?>
                </div>
            <?php endif; ?>
            <?php if ($next) : // unten rechts, auf Höhe der Bildunterkante ?>
                <a class="weiter-rechts<?= $lang ? ' weiter-rechts--lang' : '' ?>" data-weiter data-bild="<?= esc_url($next['bild']) ?>" href="<?= esc_url($next['url']) ?>">
                    <span class="label">Nächstes Projekt</span>
                    <span class="weiter-rechts__titel br<?= $titel_klasse ?>"><?= esc_html($next['titel']) ?></span>
                </a>
            <?php endif; ?>
        </div>
    </div>
</section>
 
<?php if (count($p['entstehung']) > 1) : ?>
    <?php get_template_part('frontend/views/layout/entstehung', null, ['schritte' => $p['entstehung']]) ?>
<?php endif; ?>
 
<?php if ($next && $lang) : // unten nur auf langen Seiten nochmals ?>
    <a class="next-projekt" data-weiter data-bild="<?= esc_url($next['bild']) ?>" href="<?= esc_url($next['url']) ?>">
        <span class="label">Nächstes Projekt</span>
        <span class="next-projekt__title"><span class="br"><?= esc_html($next['titel']) ?></span></span>
    </a>
<?php endif; ?>
