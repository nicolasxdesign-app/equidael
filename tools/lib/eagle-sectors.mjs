// Which folder of Nicolas' Eagle library holds the examples for a kind of business (CLAUDE.md, "Inspiratie"): the
// table npm run inspiratie -- --zaak=<word> looks a client up in. Folder paths exactly as in Eagle, parts joined by
// "/". A folder that is still empty or thin is widened by the tool to its parent, then to RICH.
export const SECTORS = [
  { words: ['hotel', 'b&b', 'gastenkamer'], map: 'Industries/Hospitality/Hotels & B&B' },
  { words: ['restaurant', 'brasserie', 'bistro'], map: 'Industries/Hospitality/Restaurants' },
  { words: ['café', 'cafe', 'eetcafé', 'eetcafe', 'bar', 'koffiebar', 'wijnbar', 'brouwerij'], map: 'Industries/Hospitality/Cafés & Bars' },
  { words: ['frituur', 'takeaway', 'foodtruck', 'street food', 'burger', 'pizzeria', 'snackbar'], map: 'Industries/Hospitality/Takeaway & Street food' },
  { words: ['traiteur', 'catering', 'feestzaal', 'evenementenlocatie'], map: 'Industries/Hospitality/Catering & Events' },
  { words: ['slager', 'beenhouwer', 'vlees', 'versnijderij', 'slachterij', 'bakker', 'banketbakker', 'chocolatier'], map: 'Industries/Food & Retail/Butchers & Bakers' },
  { words: ['winkel', 'kleding', 'juwelier', 'woonwinkel', 'bloemist'], map: 'Industries/Food & Retail/Shops' },
  { words: ['hoevewinkel', 'kweker', 'markt', 'streekproducten', 'fruit', 'groenten', 'zaden', 'zaadhandel'], map: 'Industries/Food & Retail/Markets & Farms' },
  { words: ['aannemer', 'bouwbedrijf', 'bouw', 'renovatie', 'dakwerker'], map: 'Industries/Trades & Construction/Builders' },
  { words: ['loodgieter', 'elektricien', 'schrijnwerker', 'schilder', 'slotenmaker', 'vakman'], map: 'Industries/Trades & Construction/Craftsmen' },
  { words: ['hovenier', 'tuinaanleg', 'tuinonderhoud', 'tuin'], map: 'Industries/Trades & Construction/Gardens' },
  { words: ['garage', 'takeldienst', 'banden', 'autohandel', 'auto'], map: 'Industries/Automotive' },
  { words: ['apotheek'], map: 'Industries/Health & Care/Pharmacy' },
  { words: ['kinesist', 'tandarts', 'huisarts', 'kliniek', 'welzijn', 'zorg'], map: 'Industries/Health & Care/Physio & Clinics' },
  { words: ['dierenarts'], map: 'Industries/Health & Care/Vets' },
  { words: ['adviesbureau', 'consultancy', 'coach', 'hr'], map: 'Industries/Professional Services/Consultancy & Coaching' },
  { words: ['advocaat', 'advocaten', 'notaris', 'juridisch'], map: 'Industries/Professional Services/Legal & Notary' },
  { words: ['boekhouder', 'accountant', 'fiduciaire', 'verzekeringen', 'verzekeraar'], map: 'Industries/Professional Services/Accounting & Finance' },
  { words: ['marketingbureau', 'marketing', 'rekrutering', 'interim'], map: 'Industries/Professional Services/Marketing & Recruitment' },
  { words: ['vastgoed', 'makelaar', 'interieurarchitect', 'interieur', 'woninginrichting'], map: 'Industries/Real Estate & Interior' },
  { words: ['architect', 'studiebureau', 'projectontwikkelaar', 'ontwikkelaar', 'bouwpromotor', 'woonproject'], map: 'Industries/Architecture' },
  { words: ['fotograaf', 'videograaf', 'fotostudio'], map: 'Industries/Photography & Video' },
  { words: ['sportclub', 'sportcentrum', 'fitness', 'evenement', 'sport'], map: 'Industries/Sport & Leisure' },
  { words: ['reisbureau', 'camping', 'natuurgebied', 'toerisme', 'reis'], map: 'Industries/Travel & Nature' },
  { words: ['zonnepanelen', 'warmtepomp', 'energie', 'it-bedrijf', 'it', 'cybersecurity', 'software', 'softwareontwikkelaar', 'webontwikkelaar'], map: 'Industries/Energy & Tech' },
];

/** Folders with a rich finish, to fill up a sheet whose own sector has too few sites. */
export const RICH = ['Site types/Agency', 'Site types/Portfolio & Personal'];

/** Folders the tool never shows: Vexio's own work, and material that is no website. */
export const SKIP = ['Vexio work', 'Resources'];

/** The sector of a business by one of its words ('slager', 'eetcafé'): the longest matching word wins. */
export function sectorOf(business) {
  const text = business.toLowerCase();
  let best = null;
  for (const sector of SECTORS) {
    for (const word of sector.words) {
      // A long word anywhere ('zaadhandel' has 'handel'); a short one only as a word of its own ('it', 'hr', 'bar').
      const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const hit = word.length >= 5 ? text.includes(word) : new RegExp(`(^|[^a-zà-ÿ])${escaped}($|[^a-zà-ÿ])`, 'i').test(text);
      if (hit && (!best || word.length > best.word.length)) best = { ...sector, word };
    }
  }
  return best;
}
