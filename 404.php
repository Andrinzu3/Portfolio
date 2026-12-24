<?php get_header() ?>
<?php get_template_part('frontend/views/layout/header') ?>
<section class="page-intro">
    <h1 class="page-title">Seite nicht gefunden</h1>
</section>
<section class="split">
    <a class="info__value br" href="<?= esc_url(home_url('/')) ?>">Zur Startseite</a>
</section>
<?php get_template_part('frontend/views/layout/footer') ?>
<?php get_footer() ?>
