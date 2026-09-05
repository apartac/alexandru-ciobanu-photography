export interface SeedArticle {
  date: string; // ISO date
  category: string;
  title: string;
  excerpt: string;
  body: string[];
}

// Transcribed verbatim from Alexandru Ciobanu.dc.html (this.articles). RO only.
// No longer auto-seeded (index.ts) since Article.coverImage must be a real
// upload — kept here as reference copy for manually recreating these via
// /admin/journal.
export const articles: SeedArticle[] = [
  {
    date: "2025-04-09",
    category: "Fotograf nuntă Roman",
    title: "Top locații pentru ședințe foto în Roman și împrejurimi",
    excerpt:
      "Roman și împrejurimile sale oferă o varietate de locații ideale pentru realizarea unor ședințe foto memorabile.",
    body: [
      "Alegerea locației este una dintre primele decizii care schimbă complet felul în care arată o ședință foto. Roman și zona din jur au un avantaj rar: pe o rază de câțiva kilometri găsești deopotrivă arhitectură veche, maluri de râu, păduri dese și câmpuri deschise.",
      "Centrul vechi funcționează bine dimineața devreme, când străzile sunt goale și lumina cade lateral pe fațade. Pentru cadre mai intime, malul Moldovei oferă vegetație și apă în aceeași ramă, iar la apus lumina se răsfrânge frumos.",
      "Pădurile din împrejurimi sunt alegerea potrivită pentru cuplurile care vor ceva liniștit și puțin izolat. Vara lumina se filtrează prin frunziș și creează un contrast blând, care se potrivește foarte bine cu fotografia documentară.",
      "Recomandarea mea practică: alegeți două locații apropiate, nu cinci împrăștiate. Timpul petrecut în mașină se scade direct din timpul de fotografiat, iar cele mai bune cadre vin după primele douăzeci de minute, când oamenii se relaxează.",
    ],
  },
  {
    date: "2025-04-09",
    category: "Fotografie de botez",
    title: "Ghid complet pentru organizarea botezului în Bacău",
    excerpt:
      "De la pregătiri la fotografii memorabile — ce trebuie să știi când organizezi un botez.",
    body: [
      "Botezul are un ritm diferit de nuntă: totul se întâmplă mai repede, iar momentele importante durează câteva secunde. De aceea planificarea contează mai mult decât pare la prima vedere.",
      "Începeți cu biserica. Verificați ora exactă a slujbei și dacă preotul permite fotografierea în timpul ritualului. Unele biserici au restricții clare, iar asta schimbă complet felul în care se acoperă evenimentul.",
      "Pregătirile de acasă merită timp. Sunt momentele cele mai calde ale zilei, cu familia strânsă, și de obicei cele mai puțin fotografiate. Douăzeci de minute în plus acolo fac diferența în albumul final.",
      "La restaurant, cereți să fiți așezați aproape de o sursă de lumină naturală dacă evenimentul e în timpul zilei. Sălile întunecate cu lumini colorate sunt cea mai frecventă problemă tehnică a unui botez.",
    ],
  },
  {
    date: "2025-04-09",
    category: "Cununie civilă",
    title:
      "Fotograf cununie civilă Bacău: amintiri de neuitat pentru ziua ta specială",
    excerpt:
      "Cununia civilă este un moment unic și emoționant în viața unui cuplu. Este ziua în care vă angajați oficial.",
    body: [
      "Cununia civilă este adesea tratată ca formalitate, dar rămâne una dintre cele mai emoționante zile din viața unui cuplu. Este scurtă, concentrată și, tocmai de aceea, ușor de ratat fotografic.",
      "Ceremonia propriu-zisă durează de obicei sub zece minute. În acel interval se întâmplă semnarea, schimbul de verighete și primele felicitări. Un fotograf care cunoaște desfășurarea știe unde să stea încă de la început.",
      "După ceremonie urmează partea relaxată: ieșirea, îmbrățișările, poza de grup cu familia. Merită alocate treizeci de minute pentru o scurtă ședință foto în apropiere, cât timp emoția e încă proaspătă.",
      "Dacă cununia civilă are loc într-o zi separată de nuntă, o puteți trata ca pe un eveniment de sine stătător, cu propriile fotografii și propriul album.",
    ],
  },
  {
    date: "2025-04-09",
    category: "Sfaturi",
    title: "Ce stil de fotografie de nuntă ți se potrivește",
    excerpt: "Fiecare cuplu este diferit, la fel și felul în care își imaginează ziua nunții.",
    body: [
      "Alegerea stilului de fotografie care vi se potrivește este mai importantă decât alegerea echipamentului sau a numărului de fotografii livrate. Stilul decide cum va arăta ziua voastră peste zece ani.",
      "Fotografia documentară înseamnă intervenție minimă. Fotograful observă și fotografiază ce se întâmplă, fără să regizeze. Rezultatul e sincer și emoțional, dar mai puțin controlat.",
      "Fotografia editorială împrumută din modă: cadre construite, atenție la pozare și la lumină. Fotografiile arată impecabil, însă cer timp și disponibilitatea cuplului de a colabora.",
      "Cele mai multe nunți se fotografiază bine cu un amestec al celor două: documentar în timpul zilei, editorial în ședința de cuplu. Discutați asta cu fotograful înainte de a semna, nu în ziua nunții.",
    ],
  },
  {
    date: "2025-04-09",
    category: "Sfaturi",
    title: "Cum alegi fotograful perfect pentru nunta ta în Bacău",
    excerpt:
      "Câteva criterii practice care contează mai mult decât prețul sau numărul de fotografii promise.",
    body: [
      "Primul criteriu nu este prețul, ci consistența. Cereți să vedeți o nuntă întreagă, nu o selecție de cele mai bune zece cadre din cinci evenimente diferite. Un portofoliu bun arată la fel de bine de la primul cadru la ultimul.",
      "Al doilea criteriu este disponibilitatea la comunicare. Un fotograf care răspunde clar și repede înainte de contract va face la fel și în ziua nunții, când planificarea se schimbă din mers.",
      "Al treilea criteriu este potrivirea umană. Petreceți cu fotograful mai mult timp decât cu oricine altcineva în ziua nunții. Dacă vă simțiți incomod la prima întâlnire, se va vedea în fotografii.",
      "În final, citiți contractul. Termenul de livrare, numărul minim de fotografii și ce se întâmplă în caz de forță majoră sunt lucruri care trebuie scrise, nu promise verbal.",
    ],
  },
  {
    date: "2024-05-22",
    category: "Organizare",
    title: "Importanța orelor în pregătirile de nuntă",
    excerpt:
      "Un aspect adesea subestimat, dar esențial pentru ca ziua nunții să decurgă fără grabă.",
    body: [
      "Ziua nunții este un eveniment unic, plin de emoție și momente memorabile, dar pentru ca totul să decurgă perfect, organizarea trebuie să fie impecabilă. Programul orar este partea care se strică cel mai des.",
      "Regula pe care o repet fiecărui cuplu: adăugați treizeci de minute tampon după machiaj și coafură. Este întârzierea cea mai frecventă și singura care se propagă în tot restul zilei.",
      "Ședința foto de cuplu are nevoie de o oră, nu de douăzeci de minute între biserică și restaurant. Dacă lumina apusului cade în mijlocul cinei, merită să ieșiți zece minute din sală pentru câteva cadre.",
      "Ultimul sfat: stabiliți orele împreună cu fotograful, nu separat. El știe cât durează fiecare etapă și unde se pierde timpul, pentru că a văzut același tipar la sute de evenimente.",
    ],
  },
];
