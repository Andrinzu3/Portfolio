<?php
// -> Scrollytelling auf der Projektseite: Bild bleibt stehen, Texte ziehen vorbei.
//    Ohne JavaScript oder bei "Bewegung reduzieren" stehen Bild und Text Schritt für Schritt untereinander.
$schritte = $args['schritte'];
$anzahl = count($schritte);
?>
<section class="entstehung" data-entstehung>
    <h2 class="section-title">So ist es entstanden</h2>
    <div class="entstehung__spalten">
        <div class="entstehung__buehne" data-entstehung-buehne aria-hidden="true"></div>
        <ol class="entstehung__schritte">
            <?php foreach ($schritte as $i => $s) : ?>
                <li class="entstehung__schritt" data-schritt>
                    <img class="entstehung__bild" src="<?= esc_url($s['bild']['src']) ?>" alt="<?= esc_attr($s['bild']['alt']) ?>" loading="lazy" decoding="async">
                    <div class="entstehung__text">
                        <span class="label"><?= ($i + 1) . '/' . $anzahl ?></span>
                        <?php if ($s['titel']) : ?><h3 class="entstehung__titel"><?= esc_html($s['titel']) ?></h3><?php endif; ?>
                        <?php if ($s['text']) : ?><p class="body-text"><?= nl2br(esc_html($s['text'])) ?></p><?php endif; ?>
                    </div>
                </li>
            <?php endforeach; ?>
        </ol>
    </div>
</section>
