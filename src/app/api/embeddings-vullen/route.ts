// Les 13: tijdelijke Route Handler die embeddings berekent voor vacatures die al waren opgeslagen.
// Open /api/embeddings-vullen in de browser zodra je hem hebt gebouwd.
import { connection } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { embeddingTekst, maakEmbeddings } from '@/lib/vacature/embedding';

export async function GET() {
    await connection();

    // Alleen lokaal te gebruiken, niet in productie
    if (process.env.NODE_ENV !== 'development') {
        return new Response('Niet beschikbaar', { status: 404 });
    }

    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.from('vacatures')
    // .select('*')
    .select('id, functietitel, niveau, vaardigheden')
    .is('embedding', null);
    if (error) throw error;
    const vacatures = data;
    const teksten = vacatures.map(vacature => embeddingTekst(vacature));
    const embeddings = await maakEmbeddings(teksten);
    for (let i = 0; i < vacatures.length; i++) {
        const vacature = vacatures[i];
        const embedding = embeddings[i];
        const { error: updateError } = await supabase.from('vacatures').update({ embedding: JSON.stringify(embedding) }).eq('id', vacature.id);
        if (updateError) throw updateError;
    }   
    return Response.json({ aantal: vacatures.length, melding: 'Embeddings zijn bijgewerkt.' }, { status: 200 });

    // TODO: haal alle vacatures op die nog geen embedding hebben, bijvoorbeeld met .is('embedding', null)
    // TODO: maak met embedMany() in één keer de embeddings van hun embeddingTekst()
    // TODO: sla elke embedding op bij de juiste vacature, met .update() en .eq('id', ...)
    // TODO: geef terug hoeveel vacatures er zijn bijgewerkt
}
