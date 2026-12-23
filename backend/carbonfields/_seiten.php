<?php
use Carbon_Fields\Container;
use Carbon_Fields\Field;

// -> Felder für die Seite mit dem Template "Über mich"
Container::make('post_meta', 'Über mich')
    ->where('post_template', '=', 'template-ueber-mich.php')
    ->add_fields([
        Field::make('image', 'portraet', 'Porträt'),
        Field::make('textarea', 'lead', 'Einleitung (gross)')
            ->set_rows(3),
        Field::make('textarea', 'text', 'Text')
            ->set_rows(5),
        Field::make('complex', 'werdegang', 'Werdegang')
            ->set_help_text('Die Reihenfolge ist egal: Beim Speichern wird automatisch nach Datum sortiert, das Neuste zuoberst. Zum Bearbeiten auf eine Station klicken.')
            ->set_layout('grid')
            ->set_collapsed(true)
            ->setup_labels(['plural_name' => 'Stationen', 'singular_name' => 'Station'])
            ->add_fields([
                Field::make('text', 'zeit', 'Zeit')
                    ->set_attribute('placeholder', '09.2024–heute')
                    ->set_help_text('Monat.Jahr, z. B. 09.2024–heute oder 08.2022–07.2023')
                    ->set_width(50),
                Field::make('select', 'art', 'Art')
                    ->set_options([
                        ''              => 'Bitte wählen',
                        'Beruf'         => 'Beruf',
                        'Praktikum'     => 'Praktikum',
                        'Studium'       => 'Studium',
                        'Ausbildung'    => 'Ausbildung',
                        'Weiterbildung' => 'Weiterbildung',
                        'Schule'        => 'Schule',
                        'Dienst'        => 'Dienst (Militär, Zivildienst)',
                        'Reise'         => 'Reise',
                    ])
                    ->set_help_text('Steht auf der Website neben der Zeit.')
                    ->set_width(50),
                Field::make('text', 'titel', 'Titel')
                    ->set_attribute('placeholder', 'Ausbildung oder Stelle')
                    ->set_width(60),
                Field::make('text', 'ort', 'Ort / Firma')
                    ->set_attribute('placeholder', 'Schule oder Firma')
                    ->set_width(40),
            ])
            ->set_header_template('<%- zeit || "Neue Station" %><% if (art) { %>  ·  <%- art %><% } %><% if (titel) { %>  ·  <%- titel %><% } %><% if (ort) { %>  ·  <%- ort %><% } %>'),
    ]);

// -> Felder für die Seite mit dem Template "Impressum"
Container::make('post_meta', 'Impressum & Datenschutz')
    ->where('post_template', '=', 'template-impressum.php')
    ->add_fields([
        Field::make('textarea', 'adresse', 'Adresse')
            ->set_rows(4)
            ->set_help_text('Eine Zeile pro Zeile, z. B. Name, Strasse, PLZ Ort, Land'),
        Field::make('text', 'telefon', 'Telefon (optional)'),
        Field::make('textarea', 'urheberrecht', 'Urheberrecht')
            ->set_rows(3)
            ->set_default_value('Alle Fotos, Videos und Texte auf dieser Website stammen, sofern nicht anders angegeben, von Andrin Zünd. Eine Verwendung ist nur mit vorheriger Zustimmung erlaubt.'),
        Field::make('text', 'stand', 'Datenschutz – Stand')
            ->set_help_text('z. B. Oktober 2026'),
        Field::make('complex', 'datenschutz', 'Datenschutz – Abschnitte')
            ->set_layout('tabbed-vertical')
            ->add_fields([
                Field::make('text', 'titel', 'Titel'),
                Field::make('textarea', 'text', 'Text')->set_rows(4),
            ])
            ->set_header_template('<%- titel %>'),
    ]);