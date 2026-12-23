<?php
use Carbon_Fields\Container;
use Carbon_Fields\Field;

// -> Inhaltsfelder für einzelne Projekte
Container::make('post_meta', 'Projektdetails')
    ->where('post_type', '=', 'projekt')
    ->add_fields([
        Field::make('image', 'cover', 'Titelbild')
            ->set_help_text('Erscheint in der Projektübersicht und auf der Projektseite (falls kein Video). Bei Video-Projekten optional – sonst wird das Vorschaubild des Videos verwendet.'),
        Field::make('file', 'clip', 'Vorschau-Clip (optional)')
            ->set_type(['video'])
            ->set_help_text('Läuft beim grossen Auftritt auf der Startseite. MP4 (H.264), ohne Ton, ca. 5 Sekunden, 1280 × 720 px, unter 3 MB.'),
        Field::make('date', 'datum', 'Datum')
            ->set_input_format('d.m.Y', 'd.m.Y')
            ->set_storage_format('Y-m-d')
            ->set_help_text('Bestimmt die Reihenfolge (neuestes zuerst). Auf der Website steht nur das Jahr.')
            ->set_width(25),
        Field::make('text', 'rolle', 'Meine Rolle')
            ->set_help_text('z. B. Kamera, Schnitt')
            ->set_width(25),
        Field::make('text', 'kontext', 'Kontext')
            ->set_help_text('z. B. Schulprojekt, Auftrag')
            ->set_width(25),
        Field::make('text', 'beschreibung_lead', 'Über das Projekt – Einleitung')
            ->set_help_text('Ein Satz, gross dargestellt: Worum geht es?'),
        Field::make('rich_text', 'beschreibung', 'Über das Projekt – Text'),
        Field::make('text', 'video_url', 'Video-Link')
            ->set_attribute('type', 'url')
            ->set_help_text('YouTube- oder Vimeo-Link (optional). Ersetzt oben das Titelbild.'),
        Field::make('text', 'format', 'Format · Länge')
            ->set_help_text('z. B. 4K · 3:20 min (optional). Steht oben neben Jahr, Rolle und Kontext.'),
        Field::make('complex', 'entstehung', 'Entstehung (Scrollytelling, optional)')
            ->set_help_text('Zeigt, wie das Projekt entstanden ist: Das Bild bleibt stehen, die Texte ziehen vorbei. Erscheint ab zwei Schritten.<br>'
                . 'z. B. Storyboard, Set, Rohmaterial, fertiger Film. Pro Schritt <strong>eine Aussage</strong>, ein bis drei Sätze. Bilder am besten alle im gleichen Format (16:9 oder 3:2).')
            ->set_layout('tabbed-vertical')
            ->setup_labels(['plural_name' => 'Schritte', 'singular_name' => 'Schritt'])
            ->add_fields([
                Field::make('image', 'bild', 'Bild')->set_width(30),
                Field::make('text', 'titel', 'Titel')->set_width(70),
                Field::make('textarea', 'text', 'Text')->set_rows(3),
            ])
            ->set_header_template('<%- titel %>'),
        Field::make('complex', 'galerie', 'Weitere Bilder')
            ->set_help_text('Erscheinen klein neben „Nächstes Projekt“ und werden gross, wenn man mit der Maus darauf geht. Am besten 3 bis 6 Bilder.')
            ->set_layout('grid')
            ->setup_labels(['plural_name' => 'Bilder', 'singular_name' => 'Bild'])
            ->add_fields([
                Field::make('image', 'bild', 'Bild'),
            ]),
    ]);