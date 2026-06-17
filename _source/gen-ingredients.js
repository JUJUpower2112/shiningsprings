// Generates 24 ingredient detail pages into ../ingredients/
const fs = require("fs");
const path = require("path");

const esc = (s) => String(s).replace(/&/g, "&amp;");

// {slug,name,latin,cat,sub,img,intro,benefits:[[label,text]...]}
const data = [
  {
    slug:"lions-mane", name:"Lion's Mane", latin:"Hericium erinaceus", cat:"fungi",
    sub:"Cognitive Support", img:"lions-mane-mushroom-brain-health-focus-shining-springs.jpg",
    intro:`This cascading, white "pom-pom" mushroom has been treasured in East Asian medicine as a brain tonic, once used by Buddhist monks to sharpen focus. Modern research is exploring why it earned that reputation.`,
    benefits:[
      [`Cognitive support`,`Contains hericenones and erinacines, compounds shown in studies to stimulate Nerve Growth Factor (NGF), supporting the growth and maintenance of neurons.`],
      [`Memory & focus`,`Researched for its potential to support neuroplasticity, learning, and mental clarity.`],
      [`Mood & nervous system`,`Early studies point to calming, mood-supporting effects.`],
    ],
  },
  {
    slug:"chaga", name:"Chaga", latin:"Inonotus obliquus", cat:"fungi",
    sub:"Antioxidant Support", img:"chaga-mushroom-antioxidant-adaptogen-shining-springs.jpg",
    intro:`Chaga is a slow-growing fungus that lives on birch trees in cold northern regions, prized for centuries in Eastern European folk medicine. Beneath its charcoal-like exterior sits a wealth of plant compounds that make it one of nature's most antioxidant-dense foods.`,
    benefits:[
      [`Antioxidant powerhouse`,`Rich in polyphenols, triterpenoids, and melanin that help neutralise free radicals and reduce oxidative stress on the body's cells.`],
      [`Immune balance`,`Contains beta-glucans and polysaccharides shown to help modulate the immune system.`],
      [`Whole-body support`,`Studied for anti-inflammatory effects and its traditional role in supporting heart and metabolic health.`],
    ],
  },
  {
    slug:"reishi", name:"Reishi", latin:"Ganoderma lucidum", cat:"fungi",
    sub:"Sleep & Stress Balance", img:"reishi-mushroom-calming-immune-tonic-spiritual-fungi-shining-springs.jpg",
    intro:`Known as the "mushroom of immortality," reishi was once reserved for emperors. This woody, bitter fungus is one of the most revered adaptogens, valued for helping the body find calm.`,
    benefits:[
      [`Stress & relaxation`,`An adaptogen rich in triterpenes that may help lower cortisol and ease the body's stress response.`],
      [`Better sleep`,`Compounds shown to interact gently with GABA pathways, supporting longer, more restful sleep.`],
      [`Immune support`,`Beta-glucans help modulate immune function and reduce inflammation.`],
    ],
  },
  {
    slug:"cordyceps", name:"Cordyceps", latin:"Cordyceps militaris", cat:"fungi",
    sub:"Energy Booster", img:"cordyceps_mushroom_sining_springs.jpg",
    intro:`A high-altitude fungus used in traditional Eastern medicine to combat fatigue and build stamina, cordyceps has become a favourite of endurance athletes seeking a clean, stimulant-free lift.`,
    benefits:[
      [`Energy & endurance`,`Linked to increased production of ATP, the body's primary cellular energy currency.`],
      [`Oxygen efficiency`,`Human trials show it can improve VO₂ max, helping the body use oxygen more efficiently during exercise.`],
      [`Stamina without the crash`,`Provides a steady lift rather than the jitters of caffeine, supporting performance and recovery.`],
    ],
  },
  {
    slug:"shiitake", name:"Shiitake", latin:"Lentinula edodes", cat:"fungi",
    sub:"Immunity & Heart Health", img:"shiitake-mushroom-immunity-longevity-shining-springs.jpg",
    intro:`One of the world's most popular mushrooms, shiitake has been used in East Asian medicine for over a thousand years as an "elixir of life," combining rich umami flavour with genuine functional benefits.`,
    benefits:[
      [`Heart health`,`Contains eritadenine and fibre, studied for their role in supporting healthy cholesterol levels.`],
      [`Immune support`,`Lentinan, a beta-glucan, activates immune cells to strengthen the body's defences.`],
      [`Nutrient-rich`,`Provides B vitamins, copper, and antioxidants like ergothioneine.`],
    ],
  },
  {
    slug:"maitake", name:"Maitake", latin:"Grifola frondosa", cat:"fungi",
    sub:"Digestive Support", img:"maitake-mushrooms-immunity-balance-shining-springs.jpg",
    intro:`Called "hen of the woods," maitake grows in dramatic, feathered clusters at the base of trees. A culinary delicacy in Japan, it has long been used to support metabolic balance.`,
    benefits:[
      [`Digestive support`,`A good source of dietary fibre that nourishes a healthy gut.`],
      [`Blood sugar balance`,`Beta-glucans may support insulin sensitivity and help maintain healthy blood sugar levels.`],
      [`Immune modulation`,`Polysaccharides stimulate key immune cells, supporting the body's natural defences.`],
    ],
  },
  {
    slug:"turkey-tail", name:"Turkey Tail", latin:"Trametes versicolor", cat:"fungi",
    sub:"Gut & Immune Balance", img:"turkey-tail-mushrooms-immune-microbiome-support-shining-springs.jpg",
    intro:`Named for its colourful, fan-like bands, turkey tail is one of the most researched medicinal mushrooms, with a growing body of human evidence behind its effects on the gut.`,
    benefits:[
      [`Gut balance`,`Acts as a prebiotic — a clinical trial showed its PSP compound encourages beneficial bacteria like Bifidobacterium and Lactobacillus.`],
      [`Immune support`,`Protein-bound polysaccharides (PSK and PSP) help modulate immune response.`],
      [`Gut-immune connection`,`By feeding a healthy microbiome, it supports both digestion and resilience.`],
    ],
  },
  {
    slug:"agaricus-blazei", name:"Agaricus Blazei", latin:"Agaricus blazei Murill", cat:"fungi",
    sub:"Immune Modulation", img:"agaricus-blazei-mushrooms-immune-support-shining-springs.jpg",
    intro:`Originating in the Brazilian rainforest, where it's known as the "Sun Mushroom," Agaricus blazei is one of the richest natural sources of immune-supporting beta-glucans.`,
    benefits:[
      [`Immune modulation`,`Exceptionally high in beta-1,3/1,6-glucans that stimulate immune cells such as NK cells, macrophages, and dendritic cells.`],
      [`Balanced response`,`Acts as a biological response modifier, helping regulate rather than simply over-stimulate immunity.`],
      [`Antioxidant content`,`Provides ergosterol and ergothioneine to help protect cells from oxidative damage.`],
    ],
  },
  {
    slug:"lucuma", name:"Lucuma", latin:"Pouteria lucuma", cat:"superfood",
    sub:"Anti-Aging Properties", img:"lucuma-fruit-natural-sweetener-immune-boosting-superfood-shining-springs.jpg",
    intro:`Often called "the gold of the Incas," lucuma is a sweet Andean fruit with a maple-caramel flavour. Naturally low on the glycemic index, it delivers nutrients alongside its gentle sweetness.`,
    benefits:[
      [`Anti-aging antioxidants`,`Rich in polyphenols, carotenoids, and flavonoids that help combat the oxidative stress behind skin aging.`],
      [`Skin support`,`Beta-carotene, vitamin C, and zinc support collagen and cell renewal.`],
      [`Gentle sweetness`,`A fibre-rich, low-GI natural sweetener with B vitamins and minerals.`],
    ],
  },
  {
    slug:"maca", name:"Maca", latin:"Lepidium meyenii", cat:"superfood",
    sub:"Libido & Fertility", img:"maca-root-adaptogen-energy-hormone-balance-shining-springs.jpg",
    intro:`A hardy root grown over 4,000 metres up in the Peruvian Andes, maca has been used for centuries as a fertility aid and energiser, earning a reputation as a natural tonic for vitality.`,
    benefits:[
      [`Libido & sexual wellbeing`,`Studies suggest it may improve sexual desire and function in both men and women.`],
      [`Fertility support`,`Traditionally used to enhance fertility, with research into its effects on reproductive health.`],
      [`Energy & resilience`,`An adaptogen valued for combating fatigue and supporting stamina.`],
    ],
  },
  {
    slug:"raw-cacao", name:"Raw Cacao", latin:"Theobroma cacao", cat:"superfood",
    sub:"Cardiovascular System Support", img:"raw-cacao-beans-powder-antioxidant-superfood-mood-boosting-shining-springs.jpg",
    intro:`Unroasted cacao is one of the planet's richest sources of flavanols — the plant compounds that give dark chocolate its cardiovascular reputation, here preserved in their natural form.`,
    benefits:[
      [`Cardiovascular support`,`Flavanols help boost nitric oxide, relaxing and widening blood vessels to support healthy blood flow.`],
      [`Blood pressure`,`Studies link cocoa flavanol intake to lower blood pressure and improved vascular function.`],
      [`Mineral-rich`,`A natural source of magnesium, supporting heart rhythm and relaxation.`],
    ],
  },
  {
    slug:"cinnamon", name:"Cinnamon", latin:"Cinnamomum verum", cat:"superfood",
    sub:"Anti-Inflammatory", img:"ceylon-cinnamon-true-cinnamon-antioxidant-spice-shining-springs.jpg",
    intro:`True "Ceylon" cinnamon, made from the inner bark of the Cinnamomum verum tree, ranks among the most antioxidant-rich spices in the world — far more than just a warming flavour.`,
    benefits:[
      [`Anti-inflammatory`,`Its active compound cinnamaldehyde helps calm inflammatory pathways in the body.`],
      [`Antioxidant protection`,`Loaded with polyphenols that neutralise free radicals.`],
      [`Blood sugar balance`,`Research suggests it may improve insulin sensitivity and support healthy glucose levels.`],
    ],
  },
  {
    slug:"ashwagandha", name:"Ashwagandha", latin:"Withania somnifera", cat:"superfood",
    sub:"Cognitive Function", img:"ashwagandha-root-adaptogen-shining-springs.jpg",
    intro:`A cornerstone of Ayurvedic medicine for thousands of years, ashwagandha is the best-studied adaptogen for stress — a herb that helps the body and mind stay steady under pressure.`,
    benefits:[
      [`Cognitive function`,`Clinical studies show improvements in memory, attention, and information-processing speed.`],
      [`Stress & cortisol`,`Consistently shown to reduce cortisol levels and ease feelings of stress and anxiety.`],
      [`Sleep & wellbeing`,`Supports better sleep quality and overall mental clarity.`],
    ],
  },
  {
    slug:"brahmi", name:"Brahmi", latin:"Bacopa monnieri", cat:"superfood",
    sub:"Antioxidant", img:"brahmi-plant-memory-tonic-ayurvedic-herb-focus-shining-springs.jpg",
    intro:`Classified in Ayurveda as a medhya rasayana — a rejuvenator for the mind — brahmi is a creeping marsh herb prized as a calming cognitive enhancer.`,
    benefits:[
      [`Antioxidant protection`,`Its active bacosides act as potent antioxidants, shielding neurons from free-radical damage.`],
      [`Memory & learning`,`Human trials show improvements in memory acquisition, recall, and learning.`],
      [`Calm focus`,`Supports cognition while easing anxiety, making it a gentle, non-stimulating brain tonic.`],
    ],
  },
  {
    slug:"ginseng", name:"Ginseng", latin:"Panax ginseng", cat:"superfood",
    sub:"Anti-Inflammatory", img:"ginseng-root-energy-adaptogen-focus-traditional-medicine-shining-springs.jpg",
    intro:`Whose name means "heals all" in Greek, Korean ginseng has been a premier tonic herb in Asia for thousands of years, used to replenish vital energy and support resilience.`,
    benefits:[
      [`Anti-inflammatory`,`Its ginsenosides are shown to reduce pro-inflammatory cytokines and calm inflammatory pathways.`],
      [`Antioxidant defence`,`Helps protect cells against oxidative stress.`],
      [`Energy & immunity`,`Traditionally used to ease fatigue, boost vitality, and support immune function.`],
    ],
  },
  {
    slug:"chicory", name:"Chicory", latin:"Cichorium intybus", cat:"superfood",
    sub:"Prebiotic & Immune Support", img:"chicory-root-digestive-support-caffeine-free-prebiotic-shining-springs.jpg",
    intro:`A roadside plant in the dandelion family with a 2,000-year history as food and medicine, chicory root is one of the richest natural sources of the prebiotic fibre inulin.`,
    benefits:[
      [`Prebiotic fibre`,`Its inulin feeds beneficial gut bacteria like Bifidobacteria, supporting a balanced microbiome.`],
      [`Immune support`,`A healthy gut underpins immunity; fermentation of inulin produces short-chain fatty acids that help regulate immune response.`],
      [`Digestive comfort`,`Supports regularity and gut-barrier health.`],
    ],
  },
  {
    slug:"carob", name:"Carob", latin:"Ceratonia siliqua", cat:"superfood",
    sub:"Caffeine-Free Antioxidant", img:"carob-pods-natural-sweetener-caffeine-free-cacao-alternative-shining-springs.jpg",
    intro:`A naturally sweet Mediterranean pod, carob is a caffeine-free alternative to cocoa with a mild, chocolate-like flavour and an impressive nutritional profile.`,
    benefits:[
      [`Caffeine-free antioxidant`,`Rich in polyphenols and tannins that fight oxidative stress — with no caffeine or theobromine.`],
      [`Digestive support`,`High in dietary fibre to aid digestion and promote fullness.`],
      [`Heart-friendly`,`Studied for its role in supporting healthy cholesterol and blood sugar levels.`],
    ],
  },
  {
    slug:"cayenne", name:"Cayenne", latin:"Capsicum annuum", cat:"superfood",
    sub:"Circulation & Metabolism", img:"cayenne-pepper-powder-spice-shining-springs.jpg",
    intro:`The fiery red pepper has been used medicinally for thousands of years. Its heat comes from capsaicin, the compound responsible for most of its circulation- and metabolism-boosting effects.`,
    benefits:[
      [`Circulation`,`Capsaicin promotes vasodilation — the widening of blood vessels — to support healthy blood flow.`],
      [`Metabolism`,`May modestly raise thermogenesis, the body's heat-and-energy production process.`],
      [`Appetite & digestion`,`Studied for supporting satiety and healthy digestion.`],
    ],
  },
  {
    slug:"spirulina", name:"Spirulina", latin:"Arthrospira platensis", cat:"superfood",
    sub:"Protein & Detox Support", img:"spirulina-blue-green-algae-superfood-shining-springs.jpg",
    intro:`This blue-green microalga is among the most protein-dense foods on Earth and a true nutritional powerhouse, used as a superfood supplement worldwide.`,
    benefits:[
      [`Plant protein`,`Roughly 60–70% protein by dry weight, containing all nine essential amino acids.`],
      [`Detox & antioxidants`,`Phycocyanin — its blue pigment — is a powerful antioxidant, while its chlorophyll supports natural detoxification.`],
      [`Immune support`,`Contains compounds shown to help activate immune cells and reduce inflammation.`],
    ],
  },
  {
    slug:"chlorella", name:"Chlorella", latin:"Chlorella vulgaris", cat:"superfood",
    sub:"Detox & Immune Boost", img:"chlorella-green-algae-superfood-detox-immune-boost-shining-springs.jpg",
    intro:`A single-celled green freshwater algae, chlorella holds the highest chlorophyll concentration of any known plant — the source of much of its detoxifying reputation.`,
    benefits:[
      [`Detox support`,`Its cell wall can bind to heavy metals like lead, mercury, and cadmium, helping escort them out of the body.`],
      [`Immune boost`,`Studied for enhancing immune-cell activity and antibody production.`],
      [`Nutrient-dense`,`Provides protein, chlorophyll, antioxidants, and the unique Chlorella Growth Factor (CGF).`],
    ],
  },
  {
    slug:"baobab", name:"Baobab", latin:"Adansonia digitata", cat:"superfood",
    sub:"Vitamin C & Gut Health", img:"baobab-fruit-superfood-vitamin-c-african-tree-shining-springs.jpg",
    intro:`The fruit of Africa's iconic "Tree of Life," baobab dries naturally on the branch into a tangy, citrus-flavoured powder packed with vitamin C and fibre.`,
    benefits:[
      [`Vitamin C`,`Contains up to six times the vitamin C of oranges, supporting immunity and collagen production.`],
      [`Gut health`,`Its soluble fibre acts as a prebiotic, feeding beneficial gut bacteria and supporting digestion.`],
      [`Antioxidant-rich`,`High in polyphenols that help protect cells from oxidative stress.`],
    ],
  },
  {
    slug:"hemp-protein", name:"Hemp Protein", latin:"Cannabis sativa", cat:"superfood",
    sub:"Plant-based Protein & Omega-3s", img:"hemp-seeds-protein-rich-superfood-shining-spring.jpg",
    intro:`Cold-pressed from hemp seeds, this plant protein is one of the most nutritionally complete and easily digestible options available — and one of the few that delivers healthy fats and fibre too.`,
    benefits:[
      [`Complete protein`,`Contains all nine essential amino acids, built around the highly digestible protein edestin.`],
      [`Omega fatty acids`,`Offers a favourable 3:1 ratio of omega-6 to omega-3, supporting heart and joint health.`],
      [`Fibre-rich`,`Unusually high in fibre for a protein powder, supporting digestion.`],
    ],
  },
  {
    slug:"pumpkin-seed-protein", name:"Pumpkin Seed Protein", latin:"Cucurbita pepo", cat:"superfood",
    sub:"Protein & Mineral Support", img:"pumpkin-seeds-protein-zinc-magnesium-vegan-superfood-shining-springs.jpg",
    intro:`Made from ground pumpkin seeds (pepitas), this protein is a mineral-dense, plant-based option with a smooth, earthy character and a complete amino acid profile.`,
    benefits:[
      [`Quality protein`,`A complete protein source, rich in arginine, glutamic acid, and tryptophan.`],
      [`Mineral support`,`An excellent source of magnesium, zinc, and iron — key for immunity, energy, and bone health.`],
      [`Easy on digestion`,`Naturally rich in fibre and free from common allergens like dairy.`],
    ],
  },
  {
    slug:"turmeric", name:"Turmeric", latin:"Curcuma longa", cat:"superfood",
    sub:"Anti-Inflammatory & Joint Health", img:"turmeric-root-organic-shining-springs.jpg",
    intro:`The golden spice behind curry, turmeric has been used in Indian medicine for millennia. Its prized compound, curcumin, is a powerful natural anti-inflammatory.`,
    benefits:[
      [`Anti-inflammatory`,`Curcumin inhibits inflammatory enzymes like COX-2, helping calm inflammation throughout the body.`],
      [`Joint health`,`Trials show curcumin can relieve osteoarthritis pain and stiffness — in some studies comparably to NSAIDs, with fewer side effects.`],
      [`Antioxidant action`,`Helps protect cells against oxidative damage.`],
    ],
  },
];

const navHtml = `
  <header class="site-header">
    <div class="wrap header-inner">
      <a href="../index.html" class="brand" aria-label="Shining Springs home">
        <img src="../photos/shining-springs-logo_circle.png" alt="Shining Springs logo">
        <span class="brand-name">Shining Springs</span>
      </a>
      <nav class="nav" aria-label="Primary">
        <a href="../index.html">Home</a>
        <a href="https://shining-springs.com/collections/mushroom-drinks" target="_blank" rel="noopener">Shop</a>
        <div class="has-menu">
          <button class="menu-trigger" aria-haspopup="true">Wisdom Roots
            <svg class="caret" width="10" height="6" viewBox="0 0 10 6" fill="none"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
          </button>
          <div class="submenu">
            <a href="../index.html#superfoods">Our Superfoods</a>
            <a href="../index.html#fungi">The Fungi Collection</a>
            <a href="../index.html#products">Rooted Practices</a>
            <a href="../recipes.html">Recipes</a>
          </div>
        </div>
        <a href="https://shining-springs.com/pages/contact" target="_blank" rel="noopener">Contact</a>
        <a class="btn btn--clay nav-cta" href="https://shining-springs.com/collections/all" target="_blank" rel="noopener">Shop</a>
      </nav>
      <button class="nav-toggle" aria-label="Toggle menu" aria-expanded="false"><span></span><span></span><span></span></button>
    </div>
  </header>
  <div class="nav-backdrop"></div>`;

const footerHtml = `
  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid">
        <div class="footer-brand">
          <img src="../photos/shining-springs-logo_circle.png" alt="Shining Springs">
          <p>Adaptogenic mushrooms combined with nutrient-dense superfoods — synergistic blends drawn from nature and backed by experience.</p>
          <div class="socials">
            <a href="https://www.facebook.com/profile.php?id=61556979042916" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 20 20"><path d="M18 10.049C18 5.603 14.419 2 10 2s-8 3.603-8 8.049C2 14.067 4.925 17.396 8.75 18v-5.624H6.719v-2.328h2.03V8.275c0-2.017 1.195-3.132 3.023-3.132.874 0 1.79.158 1.79.158v1.98h-1.009c-.994 0-1.303.621-1.303 1.258v1.51h2.219l-.355 2.326H11.25V18c3.825-.604 6.75-3.933 6.75-7.951"/></svg></a>
            <a href="https://www.instagram.com/shiningsprings" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 20 20"><path fill-rule="evenodd" d="M13.23 3.492c-.84-.037-1.096-.046-3.23-.046-2.144 0-2.39.01-3.238.055-.776.027-1.195.164-1.487.273a2.4 2.4 0 0 0-.912.593 2.5 2.5 0 0 0-.602.922c-.11.282-.238.702-.274 1.486-.046.84-.046 1.095-.046 3.23s.01 2.39.046 3.229c.004.51.097 1.016.274 1.495.145.365.319.639.602.913.282.282.538.456.92.602.474.176.974.268 1.479.273.848.046 1.103.046 3.238.046s2.39-.01 3.23-.046c.784-.036 1.203-.164 1.486-.273.374-.146.648-.329.921-.602.283-.283.447-.548.602-.922.177-.476.27-.979.274-1.486.037-.84.046-1.095.046-3.23s-.01-2.39-.055-3.229c-.027-.784-.164-1.204-.274-1.495a2.4 2.4 0 0 0-.593-.913 2.6 2.6 0 0 0-.92-.602c-.284-.11-.703-.237-1.488-.273ZM6.697 2.05c.857-.036 1.131-.045 3.302-.045a63 63 0 0 1 3.302.045c.664.014 1.321.14 1.943.374a4 4 0 0 1 1.414.922c.41.397.728.88.93 1.414.23.622.354 1.279.365 1.942C18 7.56 18 7.824 18 10.005c0 2.17-.01 2.444-.046 3.292-.036.858-.173 1.442-.374 1.943-.2.53-.474.976-.92 1.423a3.9 3.9 0 0 1-1.415.922c-.51.191-1.095.337-1.943.374-.857.036-1.122.045-3.302.045-2.171 0-2.445-.009-3.302-.055-.849-.027-1.432-.164-1.943-.364a4.15 4.15 0 0 1-1.414-.922 4.1 4.1 0 0 1-.93-1.423c-.183-.51-.329-1.085-.365-1.943C2.009 12.45 2 12.167 2 10.004c0-2.161 0-2.435.055-3.302.027-.848.164-1.432.365-1.942a4.4 4.4 0 0 1 .92-1.414 4.2 4.2 0 0 1 1.415-.93c.51-.183 1.094-.33 1.943-.366Zm.427 4.806a4.105 4.105 0 1 1 5.805 5.805 4.105 4.105 0 0 1-5.805-5.805m1.882 5.371a2.668 2.668 0 1 0 2.042-4.93 2.668 2.668 0 0 0-2.042 4.93m5.922-5.942a.958.958 0 1 1-1.355-1.355.958.958 0 0 1 1.355 1.355" clip-rule="evenodd"/></svg></a>
          </div>
        </div>
        <div class="footer-col">
          <h4>Explore</h4>
          <a href="../index.html">Home</a>
          <a href="../index.html#products">Our Blends</a>
          <a href="../index.html#fungi">The Fungi Collection</a>
          <a href="../index.html#superfoods">Our Superfoods</a>
        </div>
        <div class="footer-col">
          <h4>More</h4>
          <a href="../recipes.html">Recipes</a>
          <a href="https://shining-springs.com/pages/contact" target="_blank" rel="noopener">Contact</a>
          <a href="https://shining-springs.com/collections/all" target="_blank" rel="noopener">Subscribe to our emails</a>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© <span data-year>2026</span> Shining Springs</span>
        <span>Cyprus | EUR €</span>
      </div>
    </div>
  </footer>`;

const outDir = path.join(__dirname, "..", "ingredients");
fs.mkdirSync(outDir, { recursive: true });

data.forEach((it) => {
  const isFungi = it.cat === "fungi";
  const backHref = isFungi ? "../index.html#fungi" : "../index.html#superfoods";
  const backLabel = isFungi ? "The Fungi Collection" : "Our Superfoods";
  const typeLabel = isFungi ? "Adaptogenic Mushroom" : "Superfood";

  const benefitCards = it.benefits
    .map(([label, text], i) =>
      `<div class="benefit-card" data-reveal data-reveal-delay="${i + 1}"><span class="benefit-no">0${i + 1}</span><h3>${esc(label)}</h3><p>${esc(text)}</p></div>`
    )
    .join("\n        ");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(it.name)} — Shining Springs</title>
  <meta name="description" content="${esc(it.name)} — ${esc(it.sub)}. Part of the Shining Springs adaptogenic mushroom and superfood collection.">
  <link rel="icon" href="../photos/shining-springs-logo_circle.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../styles.css">
</head>
<body class="ingredient-page">
${navHtml}

  <a href="${backHref}" class="back-link">&larr; ${backLabel}</a>

  <section class="ing-hero">
    <div class="ing-hero-media"><img src="../photos/${it.img}" alt="${esc(it.name)}"></div>
    <div class="wrap ing-hero-content">
      <span class="chip">${esc(it.sub)}</span>
      <h1>${esc(it.name)}</h1>
      <p class="latin">${esc(it.latin)}</p>
    </div>
  </section>

  <section class="section">
    <div class="wrap ing-body">
      <p class="ing-lead" data-reveal>${esc(it.intro)}</p>

      <h2 data-reveal>Benefits for the body</h2>
      <div class="benefit-grid">
        ${benefitCards}
      </div>

      <p class="center" style="margin-top:2.5rem" data-reveal>
        <a class="btn" href="../index.html#products">Explore our blends <span class="arrow">→</span></a>
      </p>
    </div>
  </section>

${footerHtml}

  <script src="../script.js"></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(outDir, it.slug + ".html"), html, "utf8");
});

console.log("Generated " + data.length + " ingredient pages in /ingredients");
