/* ==========================================================================
   MADECAF Assistant — Lightweight Bilingual Origin & Technical Guide
   Instant local knowledge base (no API key exposed in browser).
   ========================================================================== */
(function () {
  'use strict';

  if (document.getElementById('mcAssistantRoot')) return;

  // Cloudflare Worker proxy URL (keeps GEMINI_API_KEY hidden on the server).
  // Automatically falls back to the built-in instant origin guide if unreachable.
  const API_ENDPOINT = window.MADECAF_ASSISTANT_ENDPOINT || 'https://madecaf-assistant.raonimanana-laurenn.workers.dev';
  const chatHistory = [];

  const isMalay = (text) => {
    const t = ` ${text.toLowerCase()} `;
    const msHints = [
      ' kopi ', ' apa ', ' bila ', ' di ', ' mana ', ' bagaimana ', ' berapa ', ' harga ',
      ' musim ', ' tuai ', ' menuai ', ' malaysia ', ' penghantaran ', ' sampel ', ' bijian ',
      ' sangai ', ' saya ', ' boleh ', ' ada ', ' tidak ', ' untuk ', ' dengan ', ' dan ',
      ' apakah ', ' bilakah ', ' bagaimanakah ', ' berapakah ', ' selamat ', ' hai ', ' terima kasih ',
      ' beza ', ' perbezaan ', ' basah ', ' kering ', ' madu ', ' kelembapan ', ' simpan '
    ];
    return msHints.some((w) => t.includes(w));
  };

  const isFrench = (text) => {
    const t = ` ${text.toLowerCase()} `;
    const frHints = [
      ' le ', ' la ', ' les ', ' des ', ' une ', ' est ', ' sont ', ' quel', ' quelle',
      ' comment', ' combien', ' recolte', ' récolte', ' periode', ' période', ' cafe', ' café',
      ' torref', ' torréf', ' humidi', ' livraison', ' echantillon', ' échantillon', ' prix',
      ' bonjour', ' salut', ' merci', ' pourquoi', ' difference', ' différence', ' entre ',
      ' stock', ' grain', ' origine', ' saison', ' variet', ' variét', ' naturel', ' lave', ' lavé',
      ' pays', ' delai', ' délai', ' paiement', ' document'
    ];
    return frHints.some((w) => t.includes(w)) || /[éèêàçôùî]/i.test(text);
  };

  const normalize = (s) =>
    s.toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const TOPICS = [
    {
      id: 'harvest',
      keys: ['harvest', 'season', 'period', 'when', 'month', 'picking', 'crop', 'recolte', 'saison', 'periode', 'quand', 'mois', 'cueillette', 'june', 'july', 'august', 'september', 'october', 'juin', 'juillet', 'aout', 'septembre', 'octobre'],
      weight: 3,
      en: {
        body: 'Main Robusta harvest in Madagascar runs from <strong>June to September/October</strong> (East Coast: June–Sept; Sambirano North-West: June–Oct). Export shipments from Toamasina typically peak between <strong>October and January</strong>.',
        link: { text: 'Explore Madagascar regions →', href: 'why-madagascar.html' }
      },
      fr: {
        body: 'La récolte principale du Robusta à Madagascar a lieu de <strong>juin à septembre/octobre</strong> (côte Est : juin–sept. ; Sambirano au Nord-Ouest : juin–oct.). Les expéditions depuis Toamasina culminent généralement d’<strong>octobre à janvier</strong>.',
        link: { text: 'Découvrir les régions →', href: 'why-madagascar.html' }
      }
    },
    {
      id: 'regions',
      keys: ['region', 'terroir', 'where', 'mananjary', 'sambirano', 'masomeloka', 'east coast', 'northwest', 'north west', 'altitude', 'elevation', 'climate', 'ou', 'climat', 'zone', 'cote est', 'nord ouest', 'origine'],
      weight: 2.5,
      en: {
        body: 'MADECAF focuses on three key Robusta origins: <strong>Mananjary</strong> (South-East Coast), <strong>Masomeloka</strong> (East Coast) and the <strong>Sambirano Valley</strong> (North-West). Low-altitude tropical microclimates and shade canopies shape their body and character.',
        link: { text: 'Why Madagascar? →', href: 'why-madagascar.html' }
      },
      fr: {
        body: 'MADECAF s’appuie sur trois zones clés du Robusta : <strong>Mananjary</strong> (côte Sud-Est), <strong>Masomeloka</strong> (côte Est) et la <strong>vallée du Sambirano</strong> (Nord-Ouest). Ces microclimats tropicaux de basse altitude sous ombrage façonnent leur corps et leur caractère.',
        link: { text: 'Why Madagascar? →', href: 'why-madagascar.html' }
      }
    },
    {
      id: 'history',
      keys: ['history', 'story', 'colonial', '1870', '1895', '1930', '1947', '1966', 'operation cafe', 'histoire', 'patrimoine', 'heritage'],
      weight: 2.5,
      en: {
        body: 'Coffee took root in Madagascar in the <strong>1870s</strong>. After leaf rust hit Arabica around 1900, farmers shifted to <strong>Robusta &amp; Kouilou</strong>. Exports surged in the 1930s (41,204 t in 1938) and peaked above 80,000 t produced annually in the 1970s after Operation Café.',
        link: { text: 'Read Madagascar’s Coffee Story →', href: 'journal-article.html' }
      },
      fr: {
        body: 'Le café s’est implanté à Madagascar dès les <strong>années 1870</strong>. Après la rouille des feuilles sur l’Arabica vers 1900, la filière s’est tournée vers le <strong>Robusta et le Kouilou</strong>. Les exportations ont atteint 41 204 t en 1938 et la production a dépassé 80 000 t/an dans les années 1970.',
        link: { text: 'Lire l’histoire du café →', href: 'journal-article.html' }
      }
    },
    {
      id: 'kouilou',
      keys: ['kouilou', 'canephora', 'variety', 'varieties', 'cultivar', 'species', 'variete', 'espece', 'rust', 'rouille'],
      weight: 2.8,
      en: {
        body: '<strong>Coffea canephora</strong> includes both Robusta and <strong>Kouilou</strong>, introduced in Madagascar in the early 1900s for strong disease resistance in humid coastal regions. It forms the backbone of Malagasy coffee heritage.',
        link: { text: 'Read the origin history →', href: 'journal-article.html' }
      },
      fr: {
        body: '<strong>Coffea canephora</strong> regroupe le Robusta et le <strong>Kouilou</strong>, introduits à Madagascar au début des années 1900 pour leur résistance aux maladies en climat côtier humide. Ils forment le socle du patrimoine caféier malgache.',
        link: { text: 'Lire l’histoire →', href: 'journal-article.html' }
      }
    },
    {
      id: 'robusta_vs_arabica',
      keys: ['arabica', 'difference', 'compare', 'caffeine', 'crema', 'acidity', 'body', 'cafeine', 'acidite', 'corps', 'bitter', 'amertume', 'why robusta', 'pourquoi robusta'],
      weight: 2.6,
      en: {
        body: 'Compared to Arabica, <strong>Robusta</strong> has roughly <strong>2× more caffeine</strong>, fuller body, lower acidity, thicker espresso crema and stronger resistance to heat and pests. In specialty roasting, well-sorted lots bring structure and cocoa/nutty depth.',
        link: { text: 'Explore our Robusta lots →', href: 'index.html#catalogue' }
      },
      fr: {
        body: 'Par rapport à l’Arabica, le <strong>Robusta</strong> contient environ <strong>2× plus de caféine</strong>, offre plus de corps, moins d’acidité et une crema plus dense en espresso. Bien trié, il apporte structure et notes cacao/noisette en torréfaction.',
        link: { text: 'Voir nos cafés →', href: 'index.html#catalogue' }
      }
    },
    {
      id: 'roasting',
      keys: ['roast', 'roasting', 'temperature', 'temp', 'crack', 'first crack', 'drop', 'charge', 'profile', 'torrefier', 'torrefaction', 'cuisson', 'profil', 'degaz', 'degas'],
      weight: 3,
      en: {
        body: '<strong>Robusta roasting basics:</strong> start with a moderate charge temperature, ease heat approaching first crack to prevent scorching, and aim for <strong>Medium to Medium-Dark</strong> for balanced espresso or blends. Allow <strong>7–14 days</strong> resting before pulling shots. Always run a sample roast first.',
        link: { text: 'Order a 1 kg or 5 kg sample →', href: 'index.html#catalogue' }
      },
      fr: {
        body: '<strong>Bases de torréfaction du Robusta :</strong> charge modérée, baisse progressive de chauffe avant le premier crack pour éviter l’amertume brûlée, et cuisson <strong>Medium à Medium-Dark</strong> pour l’espresso ou les blends. Laissez reposer <strong>7 à 14 jours</strong>. Testez toujours en torréfaction d’échantillon d’abord.',
        link: { text: 'Commander un échantillon →', href: 'index.html#catalogue' }
      }
    },
    {
      id: 'moisture_storage',
      keys: ['moisture', 'water activity', 'aw', 'humidity', 'storage', 'store', 'shelf life', 'grainpro', 'jute', 'bag', 'humidite', 'stockage', 'conserver', 'conservation', 'sac', 'activite eau'],
      weight: 3,
      en: {
        body: '<strong>Green coffee industry norms:</strong> target <strong>10–12% moisture</strong> and <strong>0.55–0.62 water activity</strong>. Store cool (18–22°C), dry and off the floor. MADECAF wholesale bags (60 kg) use <strong>GrainPro-lined jute</strong> to protect green bean stability during transit. <em>(Lot-specific specs are confirmed per order.)</em>',
        link: null
      },
      fr: {
        body: '<strong>Repères filière café vert :</strong> visez <strong>10–12 % d’humidité</strong> et une <strong>activité de l’eau de 0,55–0,62</strong>, stocké au frais (18–22 °C) et au sec. Les sacs de gros MADECAF (60 kg) sont en <strong>jute doublé GrainPro</strong>. <em>(Les valeurs exactes par lot sont confirmées à la commande.)</em>',
        link: null
      }
    },
    {
      id: 'natural',
      keys: ['natural', 'dry process', 'highland', 'naturel', 'voie seche', 'seche'],
      weight: 2.8,
      en: {
        body: '<strong>Natural (dry) process:</strong> whole cherries dry in the sun with the fruit intact before hulling. Often yields fuller body and fruity/earthy sweetness. Featured in <strong>Highland Robusta</strong>.',
        link: { text: 'View Highland Robusta →', href: 'product.html?id=p1' }
      },
      fr: {
        body: '<strong>Procédé Natural (voie sèche) :</strong> la cerise entière sèche avec sa pulpe avant déparchage, favorisant corps dense et rondeur fruitée/terreuse. C’est le procédé de <strong>Highland Robusta</strong>.',
        link: { text: 'Voir Highland Robusta →', href: 'product.html?id=p1' }
      }
    },
    {
      id: 'washed',
      keys: ['washed', 'wet process', 'select', 'lave', 'voie humide', 'fermentation'],
      weight: 2.8,
      en: {
        body: '<strong>Washed (wet) process:</strong> cherries are depulped, fermented, washed clean of mucilage, then dried. Tends to produce a cleaner, more balanced cup. Featured in <strong>Select Robusta</strong>.',
        link: { text: 'View Select Robusta →', href: 'product.html?id=p2' }
      },
      fr: {
        body: '<strong>Procédé Washed (voie humide) :</strong> cerises dépulpées, fermentées, lavées puis séchées. Donne une tasse plus propre et équilibrée. C’est le procédé de <strong>Select Robusta</strong>.',
        link: { text: 'Voir Select Robusta →', href: 'product.html?id=p2' }
      }
    },
    {
      id: 'honey',
      keys: ['honey', 'mucilage', 'pulped', 'signature', 'miel'],
      weight: 2.8,
      en: {
        body: '<strong>Honey process:</strong> outer skin is removed, leaving part of the sticky mucilage on the bean during drying. Balances sweetness, body and clarity. Featured in <strong>Signature Robusta</strong>.',
        link: { text: 'View Signature Robusta →', href: 'product.html?id=p3' }
      },
      fr: {
        body: '<strong>Procédé Honey :</strong> peau retirée, mais une partie du mucilage reste sur le grain au séchage. Équilibre douceur, corps et clarté. C’est le procédé de <strong>Signature Robusta</strong>.',
        link: { text: 'Voir Signature Robusta →', href: 'product.html?id=p3' }
      }
    },
    {
      id: 'processing',
      keys: ['process', 'processing', 'method', 'drying', 'ferment', 'procede', 'traitement', 'methode', 'sechage'],
      weight: 2.3,
      en: {
        body: 'We offer three processing methods: <strong>Natural</strong> (fuller, fruit-forward — Highland), <strong>Washed</strong> (cleaner, balanced — Select) and <strong>Honey</strong> (sweetness &amp; clarity — Signature). Processing shapes profile alongside origin and roasting.',
        link: { text: 'Read Processing Guide →', href: 'journal-processing.html' }
      },
      fr: {
        body: 'Nous proposons trois procédés : <strong>Natural</strong> (corsé, fruité — Highland), <strong>Washed</strong> (propre, équilibré — Select) et <strong>Honey</strong> (douceur et clarté — Signature).',
        link: { text: 'Lire le guide des procédés →', href: 'journal-processing.html' }
      }
    },
    {
      id: 'espresso_blends',
      keys: ['espresso', 'blend', 'ratio', 'percentage', 'latte', 'milk', 'filter', 'cupping', 'evaluation', 'melange', 'lait', 'filtre', 'degustation'],
      weight: 2.4,
      en: {
        body: 'Malagasy Robusta works well at <strong>10–40% in espresso blends</strong> for crema, sweetness and body (especially under milk), or as a standalone roast for bold profiles. Sample flights let you test exact ratios on your own grinder.',
        link: { text: 'Use Coffee Matchmaker →', href: 'index.html#embeddedMatchmaker' }
      },
      fr: {
        body: 'Le Robusta malgache s’intègre idéalement entre <strong>10 et 40 % en blend espresso</strong> pour la crema et le corps (surtout avec le lait), ou en single-origin corsé. Nos échantillons permettent de tester vos ratios.',
        link: { text: 'Ouvrir le Coffee Matchmaker →', href: 'index.html#embeddedMatchmaker' }
      }
    },
    {
      id: 'samples_moq',
      keys: ['sample', 'price', 'cost', 'rm', 'myr', 'moq', 'minimum', 'wholesale', 'bulk', 'order', 'format', '1kg', '5kg', '60kg', 'echantillon', 'prix', 'tarif', 'gros', 'commande', 'quantite'],
      weight: 2.6,
      en: {
        body: '<strong>Formats (indicative RM):</strong><br>• <strong>1 kg Sample:</strong> RM 80.00<br>• <strong>5 kg Pilot Order:</strong> RM 212.50<br>• <strong>Wholesale MOQ:</strong> 60 kg (1 jute bag, FOB Toamasina / CIF Port Klang by quote).',
        link: { text: 'Browse Coffee Collection →', href: 'index.html#catalogue' }
      },
      fr: {
        body: '<strong>Formats (prix indicatifs RM) :</strong><br>• <strong>Échantillon 1 kg :</strong> RM 80.00<br>• <strong>Lot pilote 5 kg :</strong> RM 212.50<br>• <strong>Gros (MOQ) :</strong> 60 kg (1 sac jute, devis FOB Toamasina / CIF Port Klang).',
        link: { text: 'Voir la collection →', href: 'index.html#catalogue' }
      }
    },
    {
      id: 'shipping_docs',
      keys: ['ship', 'shipping', 'delivery', 'transit', 'time', 'days', 'courier', 'freight', 'port klang', 'toamasina', 'document', 'certificate', 'phyto', 'phytosanitary', 'doa', 'customs', 'import', 'livraison', 'delai', 'transport', 'douane', 'certificat', 'jours'],
      weight: 2.6,
      en: {
        body: '<strong>Samples:</strong> 3–7 business days by air courier to Malaysia.<br><strong>Wholesale:</strong> 20–35 days sea freight (Toamasina → Port Klang).<br><strong>Docs:</strong> Phytosanitary Certificate &amp; Certificate of Origin (aligned with Malaysian DOA requirements).',
        link: { text: 'Full FAQ →', href: 'faq.html' }
      },
      fr: {
        body: '<strong>Échantillons :</strong> 3–7 jours ouvrés par fret aérien vers la Malaisie.<br><strong>Gros :</strong> 20–35 jours par mer (Toamasina → Port Klang).<br><strong>Documents :</strong> Certificat phytosanitaire &amp; Certificat d’origine (normes DOA Malaisie).',
        link: { text: 'Voir la FAQ →', href: 'faq.html' }
      }
    },
    {
      id: 'equipment',
      keys: ['equipment', 'roaster', 'grinder', 'machine', 'accessory', 'accessories', 'equipement', 'torrefacteur', 'moulin', 'accessoire'],
      weight: 2.5,
      en: {
        body: 'Explore our partner equipment categories: <strong>Sample Roasters</strong>, <strong>Commercial Grinders</strong> and <strong>Brewing &amp; Espresso Equipment</strong>.',
        link: { text: 'Open Equipment & Accessories →', href: 'equipment.html' }
      },
      fr: {
        body: 'Retrouvez nos équipements partenaires : <strong>torréfacteurs d’échantillons</strong>, <strong>moulins commerciaux</strong> et <strong>machines espresso &amp; extraction</strong>.',
        link: { text: 'Voir Equipment & Accessories →', href: 'equipment.html' }
      }
    },
    {
      id: 'payment_contact',
      keys: ['pay', 'payment', 'bank', 'transfer', 'lc', 'contact', 'whatsapp', 'phone', 'email', 'reach', 'talk', 'human', 'paiement', 'virement', 'banque', 'contacter', 'telephone', 'parler', 'matchmaker', 'brief'],
      weight: 2.4,
      en: {
        body: 'Payment terms (TT, LC or Malaysian business banking) are confirmed upon quote acceptance. For lot-specific specs or custom volumes, message us directly on WhatsApp (<strong>+60 11 6080 8293</strong>) or via the contact form.',
        link: { text: 'Go to Contact →', href: 'index.html#contact' }
      },
      fr: {
        body: 'Le paiement (TT, LC ou banque malaisienne) est confirmé à l’acceptation du devis. Pour des specs par lot ou des volumes spécifiques, écrivez-nous sur WhatsApp (<strong>+60 11 6080 8293</strong>) ou via le formulaire.',
        link: { text: 'Aller au contact →', href: 'index.html#contact' }
      }
    },
    {
      id: 'greeting',
      keys: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'bonjour', 'salut', 'bonsoir', 'coucou'],
      weight: 1.5,
      en: {
        body: 'Hello! Ask me about <strong>harvest seasons</strong>, <strong>Robusta processing</strong>, <strong>roasting &amp; storage</strong>, or <strong>samples &amp; shipping</strong>.',
        link: null
      },
      fr: {
        body: 'Bonjour ! Posez-moi une question sur les <strong>récoltes à Madagascar</strong>, les <strong>procédés</strong>, la <strong>torréfaction</strong>, le <strong>stockage</strong> ou les <strong>échantillons</strong>.',
        link: null
      }
    }
  ];

  const FALLBACK = {
    en: {
      body: 'I don’t have verified details for that specific question. Try asking about <em>harvest seasons, regions, Natural/Washed/Honey, roasting, storage</em> or <em>samples &amp; shipping</em> — or reach our team directly.',
      link: { text: 'Ask MADECAF on Contact →', href: 'index.html#contact' }
    },
    fr: {
      body: 'Je n’ai pas d’information vérifiée pour cette question précise. Essayez par exemple <em>récoltes, régions, Natural/Washed/Honey, torréfaction, stockage</em> ou <em>échantillons</em> — ou contactez notre équipe.',
      link: { text: 'Contacter MADECAF →', href: 'index.html#contact' }
    },
    ms: {
      body: 'Saya tiada maklumat yang disahkan buat masa ini untuk soalan tersebut. Cuba tanya tentang <em>musim tuai, kawasan, pemprosesan, sangai</em> atau <em>sampel &amp; penghantaran</em> — atau hubungi pasukan kami.',
      link: { text: 'Hubungi MADECAF →', href: 'index.html#contact' }
    }
  };

  const findAnswer = (rawQuery) => {
    const ms = isMalay(rawQuery);
    const fr = !ms && isFrench(rawQuery);
    const q = normalize(rawQuery);
    if (!q) return ms ? FALLBACK.ms : (fr ? FALLBACK.fr : FALLBACK.en);

    let bestTopic = null;
    let bestScore = 0;

    for (const topic of TOPICS) {
      let score = 0;
      for (const k of topic.keys) {
        const nk = normalize(k);
        if (nk.includes(' ')) {
          if (q.includes(nk)) score += topic.weight * 1.6;
        } else {
          const re = new RegExp(`\\b${nk}`, 'i');
          if (re.test(q)) score += topic.weight;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestTopic = topic;
      }
    }

    if (bestTopic && bestScore > 0) {
      return fr ? bestTopic.fr : bestTopic.en;
    }
    return ms ? FALLBACK.ms : (fr ? FALLBACK.fr : FALLBACK.en);
  };

  const BEAN_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="12" rx="6" ry="8.5" transform="rotate(-22 12 12)"></ellipse><path d="M9.5 6.2c1.8 3.2 1.8 8.2 4.4 11.4"></path></svg>`;

  // Build warm organic DOM widget
  const root = document.createElement('div');
  root.className = 'mc-assistant-root';
  root.id = 'mcAssistantRoot';
  root.innerHTML = `
    <div class="mc-assistant-panel" id="mcAssistantPanel" role="dialog" aria-label="MADECAF Assistant" aria-hidden="true">
      <div class="mc-assistant-header">
        <div class="mc-assistant-brand">
          <div class="mc-assistant-avatar" aria-hidden="true">
            ${BEAN_ICON}
            <span class="mc-assistant-status-dot"></span>
          </div>
          <div>
            <h2 class="mc-assistant-title">MADECAF Assistant</h2>
            <p class="mc-assistant-subtitle">Origin &amp; Coffee Guide</p>
          </div>
        </div>
        <button type="button" class="mc-assistant-close" id="mcAssistantClose" aria-label="Close assistant">&times;</button>
      </div>
      <div class="mc-assistant-messages" id="mcAssistantMessages" aria-live="polite">
        <div class="mc-msg-row">
          <span class="mc-msg-mini-avatar" aria-hidden="true">${BEAN_ICON}</span>
          <div class="mc-msg mc-msg-bot">
            <p>Ask me anything about Madagascar coffee, harvest, processing, roasting or sourcing — in English, Français or Bahasa Melayu.</p>
          </div>
        </div>
        <div class="mc-assistant-chips" id="mcAssistantChips">
          <button type="button" class="mc-chip" data-q="When is the harvest season in Madagascar?">Harvest seasons</button>
          <button type="button" class="mc-chip" data-q="Natural vs Washed vs Honey">Processing</button>
          <button type="button" class="mc-chip" data-q="Tips for roasting Robusta">Roasting</button>
          <button type="button" class="mc-chip" data-q="Berapa harga sampel 1kg dan MOQ?">Sampel (MY)</button>
        </div>
      </div>
      <div class="mc-assistant-composer">
        <form class="mc-assistant-form" id="mcAssistantForm">
          <input type="text" class="mc-assistant-input" id="mcAssistantInput" placeholder="Ask in EN, FR or BM..." autocomplete="off" aria-label="Ask MADECAF Assistant">
          <button type="submit" class="mc-assistant-send" aria-label="Send question">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </form>
        <p class="mc-assistant-langs">English &middot; Français &middot; Bahasa Melayu</p>
      </div>
    </div>
    <button type="button" class="mc-assistant-toggle" id="mcAssistantToggle" aria-expanded="false" aria-controls="mcAssistantPanel" aria-label="Open MADECAF Assistant" title="MADECAF Assistant">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <ellipse cx="11" cy="13" rx="6" ry="8" transform="rotate(-22 11 13)"></ellipse>
        <path d="M8.5 7.2c1.8 3.2 1.8 8.2 4.4 11.4"></path>
        <path d="M18.5 3.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" fill="currentColor" stroke="none"></path>
      </svg>
    </button>
  `;

  document.body.appendChild(root);

  const panel = document.getElementById('mcAssistantPanel');
  const toggle = document.getElementById('mcAssistantToggle');
  const closeBtn = document.getElementById('mcAssistantClose');
  const form = document.getElementById('mcAssistantForm');
  const input = document.getElementById('mcAssistantInput');
  const messages = document.getElementById('mcAssistantMessages');

  const setOpen = (open) => {
    panel.classList.toggle('is-open', open);
    panel.setAttribute('aria-hidden', open ? 'false' : 'true');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) setTimeout(() => input.focus(), 120);
  };

  const appendUser = (text) => {
    const row = document.createElement('div');
    row.className = 'mc-msg-row mc-msg-row-user';
    const el = document.createElement('div');
    el.className = 'mc-msg mc-msg-user';
    el.textContent = text;
    row.appendChild(el);
    messages.appendChild(row);
    messages.scrollTop = messages.scrollHeight;
  };

  const appendBot = (ans) => {
    const row = document.createElement('div');
    row.className = 'mc-msg-row';
    const av = document.createElement('span');
    av.className = 'mc-msg-mini-avatar';
    av.setAttribute('aria-hidden', 'true');
    av.innerHTML = BEAN_ICON;
    const el = document.createElement('div');
    el.className = 'mc-msg mc-msg-bot';
    el.innerHTML = `<p>${ans.body}</p>`;
    if (ans.link) {
      const a = document.createElement('a');
      a.className = 'mc-msg-link';
      a.href = ans.link.href;
      a.textContent = ans.link.text;
      el.appendChild(a);
    }
    row.append(av, el);
    messages.appendChild(row);
    messages.scrollTop = messages.scrollHeight;
  };

  const escapeHtml = (str) =>
    str.replace(/&/g, '&amp;')
       .replace(/</g, '&lt;')
       .replace(/>/g, '&gt;');

  const formatReply = (text) =>
    escapeHtml(text)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n+/g, '</p><p>');

  const appendTyping = () => {
    const row = document.createElement('div');
    row.className = 'mc-msg-row';
    const av = document.createElement('span');
    av.className = 'mc-msg-mini-avatar';
    av.setAttribute('aria-hidden', 'true');
    av.innerHTML = BEAN_ICON;
    const el = document.createElement('div');
    el.className = 'mc-msg mc-msg-bot mc-typing';
    el.innerHTML = '<span></span><span></span><span></span>';
    row.append(av, el);
    messages.appendChild(row);
    messages.scrollTop = messages.scrollHeight;
    return row;
  };

  const handleQuery = async (raw) => {
    const q = raw.trim();
    if (!q) return;
    appendUser(q);
    input.value = '';

    if (API_ENDPOINT) {
      const typing = appendTyping();
      try {
        const res = await fetch(API_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: q, history: chatHistory.slice(-6) })
        });
        const data = await res.json();
        typing.remove();
        if (res.ok && data && data.reply) {
          chatHistory.push({ role: 'user', text: q }, { role: 'model', text: data.reply });
          appendBot({ body: formatReply(data.reply), link: null });
          return;
        }
      } catch (err) {
        typing.remove();
      }
    }

    const answer = findAnswer(q);
    window.setTimeout(() => appendBot(answer), 160);
  };

  toggle.addEventListener('click', () => setOpen(!panel.classList.contains('is-open')));
  closeBtn.addEventListener('click', () => setOpen(false));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    handleQuery(input.value);
  });

  messages.addEventListener('click', (e) => {
    const chip = e.target.closest('.mc-chip');
    if (!chip) return;
    handleQuery(chip.getAttribute('data-q') || chip.textContent);
  });
})();
