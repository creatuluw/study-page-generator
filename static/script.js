// Embedded data for Zuren en Basen - Scheikunde Mavo 4
const chaptersData = [
  {
    id: 1,
    title: "Algemene eigenschappen van zure oplossingen",
    subtitle: "Paragraaf 10.2",
    content: `
      <h4>Algemene eigenschappen van zuren</h4>
      <p>Zure oplossingen hebben een aantal kenmerkende eigenschappen die je kunt herkennen en meten.</p>

      <table>
        <thead><tr><th>Eigenschap</th><th>Uitleg</th></tr></thead>
        <tbody>
          <tr><td><strong>pH-waarde</strong></td><td>&lt; 7 (lager dan 7)</td></tr>
          <tr><td><strong>Smaak</strong></td><td>Zuur (niet proeven in het lab!)</td></tr>
          <tr><td><strong>Stroomgeleiding</strong></td><td>Ja, door vrij bewegende ionen</td></tr>
          <tr><td><strong>Reactie met metalen</strong></td><td>Reageert met onedele metalen → waterstofgas</td></tr>
          <tr><td><strong>Indicatoren</strong></td><td>Verkleurt lakmoespapier en andere indicatoren</td></tr>
        </tbody>
      </table>

      <h4>4 Bekende zuren en hun formules</h4>
      <table>
        <thead><tr><th>Naam zuur</th><th>Formule</th></tr></thead>
        <tbody>
          <tr><td><strong>Zoutzuur</strong></td><td>HCl(aq)</td></tr>
          <tr><td><strong>Zwavelzuur</strong></td><td>H₂SO₄(aq)</td></tr>
          <tr><td><strong>Salpeterzuur</strong></td><td>HNO₃(aq)</td></tr>
          <tr><td><strong>Fosforzuur</strong></td><td>H₃PO₄(aq)</td></tr>
        </tbody>
      </table>

      <blockquote>
        <p><strong>Onthoud:</strong> Alle zuren leveren H⁺-ionen in water!</p>
      </blockquote>
    `,
  },
  {
    id: 2,
    title: "Geleiding van elektrische stroom",
    subtitle: "Elektrolyten en ionen",
    content: `
      <h4>Waarom geleiden zure oplossingen stroom?</h4>
      <p>Zure oplossingen geleiden elektrische stroom omdat ze <strong>ionen</strong> bevatten die vrij kunnen bewegen in de oplossing.</p>

      <h4>Het oplossen van waterstofchloride</h4>
      <pre><code>HCl(g) + H₂O(l) → H₃O⁺(aq) + Cl⁻(aq)</code></pre>

      <p>Vereenvoudigd schrijven we:</p>
      <pre><code>HCl(g) → H⁺(aq) + Cl⁻(aq)</code></pre>

      <p>Deze ionen (H⁺ en Cl⁻) dragen de elektrische lading door de oplossing. Dit noemen we een <strong>elektrolyt</strong>.</p>

      <blockquote>
        <p><strong>Belangrijk:</strong> Zuiver water geleidt géén stroom, maar zure oplossingen wel!</p>
      </blockquote>
    `,
  },
  {
    id: 3,
    title: "Elektrolyse van zure oplossingen",
    subtitle: "Waterstofgas vorming",
    content: `
      <h4>Elektrolyse bij de negatieve elektrode</h4>
      <p>Bij elektrolyse van een zure oplossing ontstaat aan de <strong>negatieve elektrode (kathode)</strong> het gas <strong>waterstof (H₂)</strong>.</p>

      <pre><code>2H⁺(aq) + 2e⁻ → H₂(g)</code></pre>

      <h4>Reactie met metalen (etsen)</h4>
      <p>Bij het etsen reageert een zuur met een metaal. Hierbij ontstaat ook waterstofgas en een zoutoplossing.</p>

      <p>Voorbeeld met magnesium en zoutzuur:</p>
      <pre><code>Mg(s) + 2HCl(aq) → MgCl₂(aq) + H₂(g)</code></pre>

      <div class="warning-box">
        <p><strong>Let op:</strong> Bij elektrolyse en etsen ontstaat altijd waterstofgas (H₂), geen zuurstof!</p>
      </div>
    `,
  },
  {
    id: 4,
    title: "Oplosvergelijkingen van zuren",
    subtitle: "Reacties in water",
    content: `
      <h4>Het oplossen van zuren in water</h4>
      <p>Wanneer een zuur oplost in water, splitst het in ionen. Dit noemen we een <strong>oplosvergelijking</strong>.</p>

      <h4>Voorbeelden van oplosvergelijkingen</h4>
      <table>
        <thead><tr><th>Zuur</th><th>Oplosvergelijking</th></tr></thead>
        <tbody>
          <tr><td><strong>Waterstofchloride</strong></td><td>HCl(g) → H⁺(aq) + Cl⁻(aq)</td></tr>
          <tr><td><strong>Zwavelzuur</strong></td><td>H₂SO₄(l) → 2H⁺(aq) + SO₄²⁻(aq)</td></tr>
          <tr><td><strong>Salpeterzuur</strong></td><td>HNO₃(l) → H⁺(aq) + NO₃⁻(aq)</td></tr>
          <tr><td><strong>Fosforzuur</strong></td><td>H₃PO₄(s) → 3H⁺(aq) + PO₄³⁻(aq)</td></tr>
        </tbody>
      </table>

      <blockquote>
        <p><strong>Tip:</strong> Let op het aantal H⁺-ionen dat vrijkomt per molecuul!</p>
      </blockquote>
    `,
  },
  {
    id: 5,
    title: "Basen en basische oplossingen",
    subtitle: "Eigenschappen en formules",
    content: `
      <h4>Wat zijn basen?</h4>
      <p>Basen zijn deeltjes die <strong>H⁺-ionen kunnen opnemen</strong>. De bekendste base is OH⁻ (hydroxide).</p>

      <h4>4 Bekende basen</h4>
      <table>
        <thead><tr><th>Naam base</th><th>Formule</th><th>Oplossing</th></tr></thead>
        <tbody>
          <tr><td><strong>Natriumhydroxide</strong></td><td>NaOH(s)</td><td>Natronloog: Na⁺(aq) + OH⁻(aq)</td></tr>
          <tr><td><strong>Kaliumhydroxide</strong></td><td>KOH(s)</td><td>Kaliloog: K⁺(aq) + OH⁻(aq)</td></tr>
          <tr><td><strong>Calciumhydroxide</strong></td><td>Ca(OH)₂(s)</td><td>Kalkwater: Ca²⁺(aq) + 2OH⁻(aq)</td></tr>
          <tr><td><strong>Ammoniak</strong></td><td>NH₃(g)</td><td>Ammonia: NH₃(aq)</td></tr>
        </tbody>
      </table>

      <h4>Eigenschappen van basische oplossingen</h4>
      <ul>
        <li>pH hoger dan 7</li>
        <li>Zeepachtig gevoel</li>
        <li>Rood lakmoespapier wordt blauw</li>
        <li>Geleiden elektriciteit (door OH⁻ ionen)</li>
      </ul>

      <div class="warning-box">
        <p><strong>Let op:</strong> Ammoniak = NH₃(g) het gas, Ammonia = NH₃(aq) de oplossing in water!</p>
      </div>
    `,
  },
  {
    id: 6,
    title: "Zuur-base reacties",
    subtitle: "Neutralisatie",
    content: `
      <h4>Wat is neutralisatie?</h4>
      <p>Bij een zuur-base reactie reageert een zuur met een base. Hierbij ontstaan een <strong>zout</strong> en <strong>water</strong>.</p>

      <pre><code>Zuur + Base → Zout + Water</code></pre>

      <h4>De 4 belangrijkste zuur-base reacties</h4>

      <h5>1. Zuur + Hydroxide</h5>
      <pre><code>H⁺(aq) + OH⁻(aq) → H₂O(l)</code></pre>
      <p>Voorbeeld: HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)</p>

      <h5>2. Zuur + Oxide</h5>
      <pre><code>2H⁺(aq) + O²⁻(s) → H₂O(l)</code></pre>
      <p>Voorbeeld: FeO(s) + 2H⁺(aq) → Fe²⁺(aq) + H₂O(l)</p>

      <h5>3. Zuur + Carbonaat</h5>
      <pre><code>2H⁺(aq) + CO₃²⁻(s) → H₂O(l) + CO₂(g)</code></pre>
      <p>Voorbeeld: CaCO₃(s) + 2H⁺(aq) → H₂O(l) + CO₂(g) + Ca²⁺(aq)</p>

      <h5>4. Zuur + Ammoniak</h5>
      <pre><code>H⁺(aq) + NH₃(aq) → NH₄⁺(aq)</code></pre>

      <blockquote>
        <p><strong>LEER DEZE 4 REACTIES!</strong> Ze komen altijd terug op het proefwerk.</p>
      </blockquote>
    `,
  },
  {
    id: 7,
    title: "Indicatoren en pH-bepaling",
    subtitle: "Kleurveranderingen",
    content: `
      <h4>Wat zijn indicatoren?</h4>
      <p>Indicatoren zijn stoffen die bij verandering van zuurgraad (pH) van kleur veranderen.</p>

      <h4>Bekende indicatoren</h4>
      <table>
        <thead><tr><th>Indicator</th><th>Zuur</th><th>Neutraal</th><th>Base</th></tr></thead>
        <tbody>
          <tr><td><strong>Rodekoolsap</strong></td><td>Rood/roze</td><td>Paars</td><td>Blauw/groen/geel</td></tr>
          <tr><td><strong>Blauw lakmoespapier</strong></td><td>Wordt rood</td><td>Blijft blauw</td><td>Blijft blauw</td></tr>
          <tr><td><strong>Rood lakmoespapier</strong></td><td>Blijft rood</td><td>Blijft rood</td><td>Wordt blauw</td></tr>
          <tr><td><strong>Fenolftaleïne</strong></td><td>Kleurloos</td><td>Kleurloos</td><td>Roze/rood</td></tr>
          <tr><td><strong>Universeel indicatorpapier</strong></td><td>Rood/oranje</td><td>Groen</td><td>Blauw/paars</td></tr>
        </tbody>
      </table>

      <h4>Hoe gebruik je lakmoespapier?</h4>
      <table>
        <thead><tr><th>Rood lakmoes</th><th>Blauw lakmoes</th><th>Conclusie</th></tr></thead>
        <tbody>
          <tr><td>Blijft rood</td><td>Wordt rood</td><td><strong>Zuur</strong></td></tr>
          <tr><td>Blijft rood</td><td>Blijft blauw</td><td><strong>Neutraal</strong></td></tr>
          <tr><td>Wordt blauw</td><td>Blijft blauw</td><td><strong>Base</strong></td></tr>
        </tbody>
      </table>

      <blockquote>
        <p><strong>Ezelsbruggetje:</strong> "BlauwBlauw = Basisch" → Beide lakmoezen blauw = basisch!</p>
      </blockquote>
    `,
  },
  {
    id: 8,
    title: "Toepassingen en berekeningen",
    subtitle: "In het dagelijks leven",
    content: `
      <h4>Toepassingen van zuren</h4>
      <ul>
        <li><strong>Azijn:</strong> Ontkalken, schoonmaken (pH ≈ 4)</li>
        <li><strong>Citroenzuur:</strong> Reinigingstabletten voor kunstgebitten</li>
        <li><strong>Zoutzuur:</strong> Ontkalken, zwembaden (pH-verlaging)</li>
        <li><strong>Fosforzuur:</strong> Cola, roestverwijderaar</li>
      </ul>

      <h4>Toepassingen van basen</h4>
      <ul>
        <li><strong>Natronloog:</strong> Afvoerontstopper, zeepfabrikatie</li>
        <li><strong>Ammonia:</strong> Schoonmaakmiddel, kunstmest</li>
        <li><strong>Calciumcarbonaat (kalk):</strong> Maagtabletten (Rennie), bouwmaterialen</li>
      </ul>

      <h4>Titreren en berekenen</h4>
      <p>Bij titratie bepaal je de hoeveelheid zuur of base in een oplossing door te reageren met een oplossing van bekende concentratie.</p>

      <div class="tip-box">
        <p><strong>Tip:</strong> Gebruik altijd een indicator die duidelijk van kleur verandert bij het equivalentiepunt!</p>
      </div>

      <div class="warning-box">
        <p><strong>Veiligheid:</strong> Zuren en sterke basen kunnen brandwonden veroorzaken. Draag altijd beschermende bril en handschoenen!</p>
      </div>
    `,
  },
];

// Flashcards data for Zuren en Basen
const flashcardsData = [
  {
    chapter: "Algemene eigenschappen",
    question: "Noem 4 algemene eigenschappen van zure oplossingen.",
    answer:
      "1. pH lager dan 7\n2. Zure smaak\n3. Geleiden elektriciteit\n4. Reageren met metalen (ontstaat H₂-gas)\n5. Verkleuren indicatoren (blauw lakmoes → rood)",
  },
  {
    chapter: "Bekende zuren",
    question: "Wat is de formule van zoutzuur?",
    answer: "HCl(aq)",
  },
  {
    chapter: "Bekende zuren",
    question: "Wat is de formule van zwavelzuur?",
    answer: "H₂SO₄(aq)",
  },
  {
    chapter: "Bekende zuren",
    question: "Wat is de formule van salpeterzuur?",
    answer: "HNO₃(aq)",
  },
  {
    chapter: "Bekende zuren",
    question: "Wat is de formule van fosforzuur?",
    answer: "H₃PO₄(aq)",
  },
  {
    chapter: "Bekende zuren",
    question: "Welk ion leveren alle zuren in water?",
    answer: "H⁺-ionen (waterstof-ionen)",
  },
  {
    chapter: "Geleiding",
    question: "Waarom geleiden zure oplossingen elektrische stroom?",
    answer: "Omdat ze vrij bewegende ionen bevatten (H⁺ en negatieve ionen)",
  },
  {
    chapter: "Geleiding",
    question: "Geleider zuiver water elektrische stroom?",
    answer:
      "Nee, zuiver water geleidt géén stroom. Pas wanneer er ionen in zitten (zoals bij zuren) geleidt het.",
  },
  {
    chapter: "Elektrolyse",
    question:
      "Welk gas ontstaat bij elektrolyse van een zure oplossing aan de negatieve elektrode?",
    answer: "Waterstofgas (H₂)",
  },
  {
    chapter: "Elektrolyse",
    question:
      "Wat is de reactievergelijking voor het ontstaan van waterstofgas bij elektrolyse?",
    answer: "2H⁺(aq) + 2e⁻ → H₂(g)",
  },
  {
    chapter: "Etsen",
    question: "Wat gebeurt er bij etsen?",
    answer:
      "Een zuur reageert met een metaal. Hierbij ontstaan een zoutoplossing en waterstofgas.",
  },
  {
    chapter: "Etsen",
    question: "Schrijf de reactie van magnesium met zoutzuur.",
    answer: "Mg(s) + 2HCl(aq) → MgCl₂(aq) + H₂(g)",
  },
  {
    chapter: "Oplosvergelijking",
    question: "Schrijf de oplosvergelijking voor waterstofchloride in water.",
    answer: "HCl(g) → H⁺(aq) + Cl⁻(aq)",
  },
  {
    chapter: "Oplosvergelijking",
    question: "Schrijf de oplosvergelijking voor zwavelzuur in water.",
    answer: "H₂SO₄(l) → 2H⁺(aq) + SO₄²⁻(aq)",
  },
  {
    chapter: "Oplosvergelijking",
    question: "Schrijf de oplosvergelijking voor salpeterzuur in water.",
    answer: "HNO₃(l) → H⁺(aq) + NO₃⁻(aq)",
  },
  {
    chapter: "Oplosvergelijking",
    question: "Schrijf de oplosvergelijking voor fosforzuur in water.",
    answer: "H₃PO₄(s) → 3H⁺(aq) + PO₄³⁻(aq)",
  },
  {
    chapter: "Basen",
    question: "Wat is de formule van natronloog in water?",
    answer: "Na⁺(aq) + OH⁻(aq)",
  },
  {
    chapter: "Basen",
    question: "Wat is de formule van kaliloog in water?",
    answer: "K⁺(aq) + OH⁻(aq)",
  },
  {
    chapter: "Basen",
    question: "Wat is de formule van kalkwater in water?",
    answer: "Ca²⁺(aq) + 2OH⁻(aq)",
  },
  {
    chapter: "Basen",
    question: "Wat is de formule van ammonia?",
    answer: "NH₃(aq)",
  },
  {
    chapter: "Basen",
    question: "Wat is het verschil tussen ammoniak en ammonia?",
    answer:
      "Ammoniak = NH₃(g) het zuivere gas\nAmmonia = NH₃(aq) de oplossing in water",
  },
  {
    chapter: "pH-waarden",
    question: "Wat is de pH van een zure oplossing?",
    answer: "Lager dan 7 (pH < 7)",
  },
  {
    chapter: "pH-waarden",
    question: "Wat is de pH van een neutrale oplossing?",
    answer: "Precies 7",
  },
  {
    chapter: "pH-waarden",
    question: "Wat is de pH van een basische oplossing?",
    answer: "Hoger dan 7 (pH > 7)",
  },
  {
    chapter: "pH-waarden",
    question:
      "Wat gebeurt er met de pH als je een zure oplossing verdunt met water?",
    answer: "De pH wordt hoger (minder zuur, richting 7)",
  },
  {
    chapter: "pH-waarden",
    question:
      "Kan de pH van een zure oplossing hoger dan 7 worden door alleen water toe te voegen?",
    answer: "Nee, de pH komt nooit voorbij 7 door alleen te verdunnen!",
  },
  {
    chapter: "Indicatoren",
    question:
      "Hoe noem je stoffen die bij verandering van zuurgraad van kleur veranderen?",
    answer: "Indicatoren",
  },
  {
    chapter: "Indicatoren",
    question: "Wat gebeurt er met blauw lakmoespapier in een zure oplossing?",
    answer: "Het wordt rood",
  },
  {
    chapter: "Indicatoren",
    question:
      "Wat gebeurt er met rood lakmoespapier in een basische oplossing?",
    answer: "Het wordt blauw",
  },
  {
    chapter: "Indicatoren",
    question: "Welke indicator geeft de volledige pH-schaal weer?",
    answer: "Universeel indicatorpapier",
  },
  {
    chapter: "Indicatoren",
    question: "Welke kleur heeft rodekoolsap in een zure oplossing?",
    answer: "Rood of roze",
  },
  {
    chapter: "Indicatoren",
    question: "Welke kleur heeft fenolftaleïne in een basische oplossing?",
    answer: "Roze of paars",
  },
  {
    chapter: "Indicatoren",
    question: "Welke kleur heeft fenolftaleïne in een zure oplossing?",
    answer: "Kleurloos",
  },
  {
    chapter: "Indicatoren",
    question: "Beide lakmoezen blijven blauw. Wat is de conclusie?",
    answer: "De oplossing is neutraal",
  },
  {
    chapter: "Indicatoren",
    question:
      "Blauw lakmoes wordt rood, rood lakmoes blijft rood. Wat is de conclusie?",
    answer: "De oplossing is zuur",
  },
  {
    chapter: "Indicatoren",
    question:
      "Rood lakmoes wordt blauw, blauw lakmoes blijft blauw. Wat is de conclusie?",
    answer: "De oplossing is basisch",
  },
  {
    chapter: "Neutralisatie",
    question: "Wat ontstaat er bij een zuur-base reactie?",
    answer: "Een zout en water (soms ook CO₂-gas)",
  },
  {
    chapter: "Neutralisatie",
    question: "Wat is de algemene reactievergelijking voor neutralisatie?",
    answer: "Zuur + Base → Zout + Water",
  },
  {
    chapter: "Neutralisatie",
    question: "Schrijf de reactie: HCl + NaOH → ?",
    answer: "HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)",
  },
  {
    chapter: "Neutralisatie",
    question: "Schrijf de reactie: Zuur + Hydroxide",
    answer: "H⁺(aq) + OH⁻(aq) → H₂O(l)",
  },
  {
    chapter: "Neutralisatie",
    question: "Schrijf de reactie: Zuur + Carbonaat",
    answer: "2H⁺(aq) + CO₃²⁻(s) → H₂O(l) + CO₂(g)",
  },
  {
    chapter: "Neutralisatie",
    question: "Schrijf de reactie: Zuur + Ammoniak",
    answer: "H⁺(aq) + NH₃(aq) → NH₄⁺(aq)",
  },
  {
    chapter: "Ontzuren",
    question: "Hoe kun je een zure oplossing ontzuren?",
    answer:
      "Door een base toe te voegen (bijv. ammonia, kalkwater, of natronloog)",
  },
  {
    chapter: "Ontzuren",
    question:
      "Kan zowel zoutzuur als water toevoegen de pH van een basische oplossing verlagen?",
    answer:
      "Ja, beide werken:\n- Zoutzuur neutraliseert de base\n- Water verdunt de base",
  },
  {
    chapter: "Toepassingen",
    question: "Welk zuur zit in cola?",
    answer: "Fosforzuur (H₃PO₄)",
  },
  {
    chapter: "Toepassingen",
    question: "Welk zuur gebruik je om te ontkalken?",
    answer: "Azijnzuur (schoonmaakazijn) of citroenzuur",
  },
  {
    chapter: "Toepassingen",
    question: "Waar zit calciumcarbonaat in?",
    answer: "In kalk, krijt, maagtabletten (Rennie), eierschalen, en marmer",
  },
  {
    chapter: "Toepassingen",
    question:
      "Waarom waarschuwen zuren op de verpakking 'niet gebruiken op metalen'?",
    answer:
      "Omdat zuren reageren met metalen (etsen) en deze kunnen beschadigen",
  },
  {
    chapter: "Toepassingen",
    question: "Waarom helpt een maagtablet tegen maagzuur?",
    answer:
      "Een maagtablet bevat een base (calciumcarbonaat) die het overtollige maagzuur neutraliseert",
  },
  {
    chapter: "Toepassingen",
    question: "Welk zuur zorgt voor de zure smaak van rabarber?",
    answer: "Oxaalzuur",
  },
  {
    chapter: "Toepassingen",
    question: "Waar wordt natronloog voor gebruikt?",
    answer: "Als afvoerontstopper en in zeepfabrikatie",
  },
  {
    chapter: "Toepassingen",
    question: "Waar wordt ammonia voor gebruikt?",
    answer: "Als schoonmaakmiddel en in kunstmest",
  },
  {
    chapter: "Veiligheid",
    question:
      "Welke bescherming moet je dragen bij het werken met zuren en sterke basen?",
    answer: "Beschermende bril en handschoenen",
  },
  {
    chapter: "Berekenen",
    question: "Hoe bereken je de pH als je de concentratie H⁺ ionen weet?",
    answer: "pH = -log[H⁺]",
  },
  {
    chapter: "Titratie",
    question: "Wat is titratie?",
    answer:
      "Een methode om de hoeveelheid zuur of base in een oplossing te bepalen door te reageren met een oplossing van bekende concentratie",
  },
  {
    chapter: "Titratie",
    question: "Wat is het omslagpunt bij titratie?",
    answer:
      "Het punt waarop de indicator van kleur verandert, wat aangeeft dat de reactie compleet is",
  },
];

// Learning objectives extracted from content
const learningObjectives = [
  "Je kunt 4 algemene eigenschappen van zure oplossingen noemen",
  "Je kent 4 bekende zuren en hun formules",
  "Je kunt uitleggen waarom zure oplossingen stroom geleiden",
  "Je weet welk gas ontstaat bij elektrolyse van zure oplossingen",
  "Je kunt de oplosvergelijking voor waterstofchloride schrijven",
  "Je begrijpt wat er gebeurt bij etsen",
  "Je kent 4 basen en hun formules",
  "Je kunt een zuur-base reactie (neutralisatie) uitleggen en opschrijven",
  "Je weet hoe indicatoren werken en kunt ze herkennen",
  "Je kunt de pH van een oplossing bepalen met verschillende methoden",
];

// Site configuration data - all UI content
const siteConfig = {
  hero: {
    tag: "SCHEIKUNDE &middot; MAVO 4",
    title: "ZUREN<br /><span class='highlight'>&amp; BASEN</span>",
    subtitleHeading: "HOOFDSTUK 10 &mdash; PARAGRAAF 10.2",
    description:
      "Alles wat je moet weten over pH, indicatoren, zuren, basen, en neutralisatie. Compleet voorbereid op je proefwerk!",
    tags: [
      { text: "8 ONDERWERPEN", color: "cyan" },
      { text: "56 FLASHCARDS", color: "pink" },
      { text: "INTERACTIEF", color: "green" },
      { text: "MET OEFENEN", color: "orange" },
    ],
    actionCards: ["4 ZUREN + FORMULES", "4 BASISREACTIES"],
    ctaBanner:
      "pH &lt; 7 = ZUUR &bull; pH = 7 = NEUTRAAL &bull; pH &gt; 7 = BASISCH",
    primaryButton: {
      text: "START MET LEREN",
      href: "#studie",
    },
    secondaryButton: {
      text: "BEKIJK FLASHCARDS",
      onclick: "switchToFlashcards()",
    },
  },
  sectionHeader: {
    title: "STUDIE<br /><span class='highlight'>MATERIAAL</span>",
  },
  footer: {
    title: "SCHEIKUNDE &middot; ZUREN EN BASEN",
    text: "Hoofdstuk 10 &mdash; Mavo 4 &mdash; Mevrouw Hesse en meneer Van Dijk",
  },
  nav: {
    logo: "SCHEIKUNDE &middot; H10",
  },
  pageTitle: "SCHEIKUNDE &middot; H10 - Zuren &amp; Basen",
};

// Render site content from siteConfig
function renderHeroContent() {
  const heroTag = document.querySelector(".hero .tag");
  if (heroTag) heroTag.innerHTML = siteConfig.hero.tag;

  const heroTitle = document.querySelector(".hero-title");
  if (heroTitle) heroTitle.innerHTML = siteConfig.hero.title;

  const heroSubtitleHeading = document.querySelector(".hero-subtitle h2");
  if (heroSubtitleHeading)
    heroSubtitleHeading.innerHTML = siteConfig.hero.subtitleHeading;

  const heroDescription = document.querySelector(".hero-subtitle p");
  if (heroDescription) heroDescription.innerHTML = siteConfig.hero.description;

  // Render hero tags
  const heroTagsContainer = document.querySelector(".hero-tags");
  if (heroTagsContainer) {
    heroTagsContainer.innerHTML = siteConfig.hero.tags
      .map((tag) => `<span class="hero-tag ${tag.color}">${tag.text}</span>`)
      .join("");
  }

  // Render action cards
  const actionCardsContainer = document.querySelector(
    ".hero-actions .action-cards",
  );
  if (actionCardsContainer) {
    actionCardsContainer.innerHTML = siteConfig.hero.actionCards
      .map((text) => `<div class="action-card">${text}</div>`)
      .join("");
  }

  // Render CTA banner
  const ctaBanner = document.querySelector(".cta-banner");
  if (ctaBanner) ctaBanner.innerHTML = siteConfig.hero.ctaBanner;

  // Render primary button
  const primaryBtn = document.querySelector(".btn-primary");
  if (primaryBtn) {
    primaryBtn.href = siteConfig.hero.primaryButton.href;
    const svg = primaryBtn.querySelector("svg");
    primaryBtn.innerHTML = "";
    if (svg) primaryBtn.appendChild(svg);
    primaryBtn.innerHTML += ` ${siteConfig.hero.primaryButton.text}`;
  }

  // Render secondary button
  const secondaryBtn = document.querySelector(".btn-secondary");
  if (secondaryBtn) {
    secondaryBtn.innerHTML = siteConfig.hero.secondaryButton.text;
    if (siteConfig.hero.secondaryButton.onclick) {
      secondaryBtn.setAttribute(
        "onclick",
        siteConfig.hero.secondaryButton.onclick,
      );
    }
  }
}

function renderSectionHeader() {
  const sectionTitle = document.querySelector(".section-title");
  if (sectionTitle) sectionTitle.innerHTML = siteConfig.sectionHeader.title;
}

function renderFooter() {
  const footerTitle = document.querySelector("footer h2");
  if (footerTitle) footerTitle.innerHTML = siteConfig.footer.title;

  const footerText = document.querySelector(".footer-text");
  if (footerText) footerText.innerHTML = siteConfig.footer.text;
}

function renderNav() {
  const navLogo = document.querySelector("nav .logo");
  if (navLogo) navLogo.innerHTML = siteConfig.nav.logo;

  document.title = siteConfig.pageTitle;
}

function updateFlashcardTotal() {
  const flashcardTotal = document.getElementById("flashcardTotal");
  if (flashcardTotal) flashcardTotal.textContent = flashcardsData.length;
}

// Initialize state
let currentFlashcardIndex = 0;
let learnedFlashcards = new Set();
let isCardFlipped = false;
let shuffledFlashcards = [...flashcardsData];

document.addEventListener("DOMContentLoaded", async () => {
  // Data is already loaded
  renderNav();
  renderHeroContent();
  renderSectionHeader();
  renderFooter();
  updateFlashcardTotal();
  renderChapterCards();
  updateFlashcardDisplay();
  setupScrollAnimations();
});

function renderChapterCards() {
  const grid = document.getElementById("chaptersGrid");
  grid.innerHTML = chaptersData
    .map(
      (chapter) => `
                <div class="chapter-card reveal" data-chapter="${chapter.id}" onclick="openChapter(${chapter.id})">
                    <h3>${chapter.title}</h3>
                    <p>${chapter.subtitle}</p>
                </div>
            `,
    )
    .join("");
}

function openChapter(id) {
  const chapter = chaptersData.find((c) => c.id === id);
  if (!chapter) return;

  document.getElementById("chaptersGrid").style.display = "none";
  document.getElementById("singleChapterView").style.display = "block";

  document.getElementById("chapterContent").innerHTML = `
        <div class="chapter-header">
            <div class="chapter-icon">
                <span style="font-weight: 900; font-size: 20px;">${chapter.id}</span>
            </div>
            <div>
                <h2>${chapter.title}</h2>
                <p class="subtitle">${chapter.subtitle}</p>
            </div>
        </div>
        <div class="prose">
            ${chapter.content}
        </div>
    `;
}

function backToGrid() {
  document.getElementById("singleChapterView").style.display = "none";
  document.getElementById("chaptersGrid").style.display = "grid";
}

function switchToChapters() {
  document
    .querySelectorAll(".tab-btn")
    .forEach((btn) => btn.classList.remove("active"));
  document.querySelector(".tab-btn").classList.add("active");
  document.getElementById("chaptersView").style.display = "block";
  document.getElementById("flashcardsView").style.display = "none";
  document.getElementById("studie").scrollIntoView({ behavior: "smooth" });
}

function switchToFlashcards() {
  document
    .querySelectorAll(".tab-btn")
    .forEach((btn) => btn.classList.remove("active"));
  document.querySelectorAll(".tab-btn")[1].classList.add("active");
  document.getElementById("chaptersView").style.display = "none";
  document.getElementById("flashcardsView").style.display = "block";
  document.getElementById("studie").scrollIntoView({ behavior: "smooth" });
}

function updateFlashcardDisplay() {
  const card = shuffledFlashcards[currentFlashcardIndex];
  if (!card) return;

  document.getElementById("flashcardCategory").textContent = card.chapter;
  document.getElementById("flashcardQuestion").textContent = card.question;
  document.getElementById("flashcardAnswer").textContent = card.answer;
  document.getElementById("flashcardIndex").textContent =
    currentFlashcardIndex + 1;
  document.getElementById("flashcardTotal").textContent =
    shuffledFlashcards.length;
  document.getElementById("learnedCount").textContent = learnedFlashcards.size;

  document.getElementById("flashcard").classList.remove("flipped");
  isCardFlipped = false;
}

function flipCard() {
  const flashcard = document.getElementById("flashcard");
  isCardFlipped = !isCardFlipped;
  flashcard.classList.toggle("flipped", isCardFlipped);
}

function nextFlashcard() {
  if (currentFlashcardIndex < shuffledFlashcards.length - 1) {
    currentFlashcardIndex++;
    updateFlashcardDisplay();
  }
}

function prevFlashcard() {
  if (currentFlashcardIndex > 0) {
    currentFlashcardIndex--;
    updateFlashcardDisplay();
  }
}

function markAsLearned() {
  learnedFlashcards.add(currentFlashcardIndex);
  updateFlashcardDisplay();
  if (currentFlashcardIndex < shuffledFlashcards.length - 1) {
    setTimeout(() => {
      currentFlashcardIndex++;
      updateFlashcardDisplay();
    }, 300);
  }
}

function shuffleFlashcards() {
  shuffledFlashcards = [...flashcardsData].sort(() => Math.random() - 0.5);
  currentFlashcardIndex = 0;
  learnedFlashcards.clear();
  updateFlashcardDisplay();
}

function resetFlashcards() {
  shuffledFlashcards = [...flashcardsData];
  currentFlashcardIndex = 0;
  learnedFlashcards.clear();
  updateFlashcardDisplay();
}

function setupScrollAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    },
    { threshold: 0.1 },
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Show/hide scroll-to-top button based on scroll position
window.addEventListener("scroll", () => {
  const button = document.querySelector(".scroll-to-top-btn");
  if (button) {
    if (window.scrollY > 300) {
      button.classList.add("visible");
    } else {
      button.classList.remove("visible");
    }
  }
});
