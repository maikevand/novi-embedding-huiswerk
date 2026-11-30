import { tool } from "ai";
import { z } from "zod";
import { zoekOpBetekenis } from '@/lib/vacature/cruds';
import OpgeslagenResultaten from '@/app/components/OpgeslagenResultaten';
// Les 13: tool die op betekenis zoekt in de opgeslagen vacatures.

// TODO: maak met tool() een tool zoekOpgeslagenVacatures met:
//   - een description die het verschil duidelijk maakt met zoekVacatures (nieuwe vacatures via de externe API)
//   - een inputSchema met een zoekvraag en een filter dat null mag zijn, zoals niveau
//   - een execute-functie die zoekOpBetekenis() uit src/lib/vacature/cruds.ts aanroept
// Deze tool haalt alleen iets op en heeft dus geen goedkeuring nodig.

const zoekOpgeslagenVacatures = tool({
    description: 'Zoek op betekenis in de vacatures die de gebruiker eerder opsloeg. Gebruik deze tool altijd als de gebruiker naar opgeslagen vacatures vraagt.',
    inputSchema: z.object({
        zoekvraag: z.string().describe('De zoekvraag die de gebruiker heeft ingevoerd.'),
        niveau: z.enum(['junior', 'medior', 'senior', 'onbekend']).nullable().describe('Niveau om op te filteren, of null als de gebruiker geen niveau heeft ingevoerd.'),
    }),
    execute: async ({ zoekvraag, niveau }) =>
        zoekOpBetekenis(zoekvraag, niveau),
});

export { zoekOpgeslagenVacatures };
