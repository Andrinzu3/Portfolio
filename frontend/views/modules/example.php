<?php
$data = $args['data'];
?>

<section data-module="example">
    <img class="image" src="<?= esc_url($data['image']['src']) ?>" alt="<?= esc_attr($data['image']['alt']) ?>">
    <h1 class="title"><?= esc_html($data['title']) ?></h1>
</section>
