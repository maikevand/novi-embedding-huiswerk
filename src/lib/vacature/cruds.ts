// Toegevoegd: aparte functie in src/lib die een gecontroleerde vacature opslaat, zoals saveChat() bij de chatgeschiedenis
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { Vacature } from '@/lib/vacature/schema';
import { embeddingTekst, maakEmbedding } from '@/lib/vacature/embedding';

export async function saveVacature(vacature: Vacature, tekst: string) {
    const supabase = createSupabaseServerClient();

    // TODO (Les 13): maak hier met maakEmbedding() een embedding van embeddingTekst(vacature)
    const embedding = await maakEmbedding(embeddingTekst(vacature));

    // camelCase uit het schema wordt hier omgezet naar snake_case in de database
    const { error } = await supabase
        .from('vacatures')
        .insert({
            functietitel: vacature.functietitel,
            bedrijf: vacature.bedrijf,
            niveau: vacature.niveau,
            salaris_min: vacature.salarisMin,
            salaris_max: vacature.salarisMax,
            vaardigheden: vacature.vaardigheden,
            remote: vacature.remote,
            tekst,
            embedding: JSON.stringify(embedding),
            // TODO (Les 13): sla de embedding op in de kolom embedding. In de gegenereerde types is dat een string: gebruik JSON.stringify(embedding)
        });

    if (error) throw error;
}

// TODO (Les 13): maak een functie zoekOpBetekenis(zoekvraag, niveau) die een embedding maakt van de zoekvraag
//                en met supabase.rpc() je SQL-functie aanroept, met een drempelwaarde en een maximum
export async function zoekOpBetekenis(zoekvraag: string, niveau: string | null) {
    const supabase = createSupabaseServerClient();
    const embedding = await maakEmbedding(zoekvraag);
    console.log('Zoekvraag:', zoekvraag, 'Niveau:', niveau);
    const { data, error } = await supabase.rpc('match_vacatures', {
        query_embedding: JSON.stringify(embedding),
        match_threshold: 0.4,
        match_count: 5,
        filter_niveau: niveau ?? undefined,
    });
    if (error) throw error;
    console.log('Zoekresultaten:', data);
    return data;
}

export async function getOpgeslagenVacatures() {
    const supabase = createSupabaseServerClient();

    const { data, error } = await supabase.from('vacatures').select('*');
    if (error) throw error;
    return data;
}

// TODO (Les 13): maak een functie die je opgeslagen vacatures ophaalt voor de pagina /opgeslagen

// TODO (Les 13): maak een functie die met supabase.rpc() de vergelijkbare vacatures bij een vacature-id ophaalt

export async function getVergelijkbareVacatures(vacatureId: string) {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.rpc('vergelijkbare_vacatures', {
        bron_vacature_id: vacatureId,
        match_count: 5,
        match_threshold: 0.7,
    });
    if (error) throw error;
    return data;
}
