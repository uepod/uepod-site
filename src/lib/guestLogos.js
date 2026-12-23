// Guest brand logos: white mono SVGs in /public/logos/guests/<slug>.svg.
// Sizes (px at 1x, row size) are optically normalized by visual weight. The rule:
//  - Measure each SVG's real ink (tight bounding box, aspect, ink coverage).
//  - Size every logo to the same weighted ink area: bounding area x coverage^0.45,
//    with wide wordmarks given slightly less area (they read bigger by length).
//  - Wordmarks are capped by width at 150px, so there are at least 20px of clear
//    space on each side in the 190px logo column (40px to the title column).
//  - Round or square emblems are capped by height (56-72px) and 84px wide, so
//    they never balloon the way a width match with a wordmark would.
//  - Two logos with tiny interior type (Smearcase, Maple Craft Foods) get a small
//    legibility bump.
//  - SVG viewBoxes are cropped to the ink, so the box size is the ink size.
// Sources are in data/guest-logos-manifest.csv,
// which also records each logo's source and whether it is official vector or traced.
// Generated from the uepod-logos pipeline; edit the manifest, not by hand.
// Exception: "9 Mini Interviews" has no single guest brand, so it uses the
// site's own Unit Economics globe (the mark from /logo-horizontal.svg).

export const GUEST_LOGOS = {
  "9-mini-interviews": {
    "brand": "Unit Economics",
    "w": 74.9,
    "h": 74.6,
    "src": "/logos/guests/unit-economics-globe.svg"
  },
  "wizard-wellness-lorne-lucree": {
    "brand": "Wizard Wellness",
    "w": 140.6,
    "h": 28.5
  },
  "listen-ellen-wilcox": {
    "brand": "Listen",
    "w": 150.0,
    "h": 27.9
  },
  "garnet-benjamin-laufer": {
    "brand": "Garnet",
    "w": 150.0,
    "h": 24.4
  },
  "lola-kelly-murphy": {
    "brand": "LOLA",
    "w": 150.0,
    "h": 37.5
  },
  "magic-milk-kevin-young": {
    "brand": "Magic Milk",
    "w": 109.9,
    "h": 43.1
  },
  "heiree-emily-willett": {
    "brand": "Heiree",
    "w": 148.9,
    "h": 40.6
  },
  "fruit-of-the-loom": {
    "brand": "Fruit of the Loom",
    "w": 84.0,
    "h": 54.4
  },
  "bark-bitter-nick-nemeth": {
    "brand": "Bark & Bitter",
    "w": 132.1,
    "h": 29.7
  },
  "blake-mycoskie": {
    "brand": "Blake Mycoskie",
    "w": 109.5,
    "h": 37.4
  },
  "the-hess-toy-truck": {
    "brand": "The Hess Toy Truck",
    "w": 119.1,
    "h": 31.4
  },
  "openhouse-chris-breen": {
    "brand": "Openhouse",
    "w": 150.0,
    "h": 17.4
  },
  "tuneshine-tobias-butler": {
    "brand": "Tuneshine",
    "w": 43.8,
    "h": 65.6
  },
  "easy-does-it-kellen-roland": {
    "brand": "Easy Does It",
    "w": 66.6,
    "h": 72.1
  },
  "smearcase-joe-rotondo": {
    "brand": "Smearcase",
    "w": 105.6,
    "h": 43.1
  },
  "maple-craft-foods-dave-ackert": {
    "brand": "Maple Craft Foods",
    "w": 72.7,
    "h": 75.3
  },
  "wa-chaa-anmao-sun": {
    "brand": "Wa-Chaa!",
    "w": 108.7,
    "h": 35.8
  },
  "ohme-han-yue": {
    "brand": "OHME!",
    "w": 109.7,
    "h": 35.9
  },
  "orita-mike-gutirrez": {
    "brand": "Orita",
    "w": 125.6,
    "h": 27.3
  },
  "fora-evan-frank": {
    "brand": "Fora",
    "w": 129.5,
    "h": 39.7
  },
  "running-wylder-katie-douglas": {
    "brand": "Running Wylder",
    "w": 150.0,
    "h": 22.5
  },
  "what-happened-to-jones-soda": {
    "brand": "Jones Soda",
    "w": 54.3,
    "h": 60.1
  },
  "pangram-max-spero": {
    "brand": "Pangram",
    "w": 150.0,
    "h": 30.8
  },
  "primis-imports-damian-primis": {
    "brand": "Primis Imports",
    "w": 85.3,
    "h": 44.3
  },
  "miracle-mama-whitney-rowell": {
    "brand": "Miracle Mama",
    "w": 98.2,
    "h": 40.1
  },
  "mikeys-pies-mikey-deegan": {
    "brand": "Mikey's Pies",
    "w": 81.8,
    "h": 38.9
  },
  "tofugo-caroline-dai": {
    "brand": "TofuGo",
    "w": 82.6,
    "h": 37.9
  },
  "matic-robots-mehul-nariyawala": {
    "brand": "Matic Robots",
    "w": 110.4,
    "h": 31.7
  },
  "yardsale-cristina-ashbaugh": {
    "brand": "Yardsale",
    "w": 114.6,
    "h": 45.1
  },
  "rite-of-way-alex-brands": {
    "brand": "Rite of Way",
    "w": 150.0,
    "h": 40.4
  },
  "great-circle-ventures-jacob-afriat": {
    "brand": "Great Circle Ventures",
    "w": 150.0,
    "h": 31.6
  },
  "springdale-ventures-dan-graham-mollye-santulli": {
    "brand": "Springdale Ventures",
    "w": 150.0,
    "h": 26.6
  },
  "alexandra-spitz-new-mom-school": {
    "brand": "New Mom School",
    "w": 73.0,
    "h": 60.5
  },
  "joy-supply-lindsay-leopold": {
    "brand": "Joy Supply",
    "w": 73.8,
    "h": 52.1
  },
  "caro-caroline-mckay": {
    "brand": "Caro",
    "w": 70.5,
    "h": 74.7
  },
  "noshi-for-kids-tomo-delaney": {
    "brand": "Noshi for Kids",
    "w": 69.7,
    "h": 54.4
  },
  "biche-alexandra-pauly": {
    "brand": "Biche",
    "w": 140.9,
    "h": 34.6
  },
  "brightland-aishwarya-iyer": {
    "brand": "Brightland",
    "w": 150.0,
    "h": 15.1
  },
  "mahsa-chai-mahsa-darabi": {
    "brand": "Mahsa Chai",
    "w": 123.6,
    "h": 39.5
  },
  "betty-jos-erin-forden-maddie-nehlen": {
    "brand": "Betty Jo's",
    "w": 125.5,
    "h": 38.4
  },
  "terra-kaffe-sahand-dilmaghani": {
    "brand": "Terra Kaffe",
    "w": 150.0,
    "h": 32.1
  },
  "jamies-farm-jamie-kim": {
    "brand": "Jamie's Farm",
    "w": 77.0,
    "h": 50.0
  },
  "pistakio-francine-voit-nicola-buffo": {
    "brand": "Pistakio",
    "w": 121.2,
    "h": 32.3
  },
  "rip-cold-brew-brendan-flannery": {
    "brand": "RIP Cold Brew",
    "w": 114.3,
    "h": 33.4
  },
  "yuzuco-basil-beshkov": {
    "brand": "YUZUCO",
    "w": 143.9,
    "h": 30.5
  },
  "noon-jane-wong": {
    "brand": "NOON",
    "w": 150.0,
    "h": 17.5
  },
  "gato-dates-gabriella-labi-tonya-reznikovich": {
    "brand": "Gato Dates",
    "w": 121.0,
    "h": 35.5
  },
  "courier-matt-sims": {
    "brand": "Courier",
    "w": 137.5,
    "h": 29.4
  },
  "esspo-katharine-leitch": {
    "brand": "Esspo",
    "w": 122.8,
    "h": 26.7
  },
  "cpgd-zoya-virani": {
    "brand": "CPGD",
    "w": 76.7,
    "h": 78.0
  },
  "lasso-clarke-pennington": {
    "brand": "Lasso",
    "w": 114.6,
    "h": 33.7
  },
  "yes-apples-tenley-fitzgerald": {
    "brand": "Yes! Apples",
    "w": 102.2,
    "h": 44.8
  },
  "seremoni-saif-khawaja": {
    "brand": "Seremoni",
    "w": 150.0,
    "h": 21.3
  },
  "fjord-gabe-turner": {
    "brand": "Fjord",
    "w": 115.2,
    "h": 30.9
  },
  "honey-dept-noah-phillips": {
    "brand": "Honey Dept.",
    "w": 131.9,
    "h": 31.2
  },
  "something-sweet-brittney-cook": {
    "brand": "Something Sweet",
    "w": 118.3,
    "h": 40.1
  },
  "sway-julia-marsh": {
    "brand": "Sway",
    "w": 122.1,
    "h": 37.3
  },
  "madre-shay-carrillo": {
    "brand": "MADRE",
    "w": 130.0,
    "h": 24.4
  },
  "laurels-coffee-isabel-washington": {
    "brand": "Laurel's Coffee",
    "w": 125.2,
    "h": 30.1
  },
  "loftie-matt-hassett": {
    "brand": "Loftie",
    "w": 127.3,
    "h": 37.2
  },
  "lotties-meats-chelsey-cassie-maschhoff": {
    "brand": "Lottie's Meats",
    "w": 110.5,
    "h": 38.1
  },
  "bytem-jack-davis-jacob-tubis": {
    "brand": "Byte'm",
    "w": 129.1,
    "h": 26.7
  },
  "armada-seamus-meniahane": {
    "brand": "Armada",
    "w": 140.4,
    "h": 36.3
  },
  "lil-tuffy": {
    "brand": "Lil Tuffy",
    "w": 77.5,
    "h": 77.5
  },
  "muttville-sherri-franklin": {
    "brand": "Muttville",
    "w": 150.0,
    "h": 18.6
  },
  "kelly-bennett": {
    "brand": "Kelly Bennett",
    "w": 150.0,
    "h": 22.3
  },
  "pickle-brian-mcmahon": {
    "brand": "Pickle",
    "w": 120.5,
    "h": 37.0
  },
  "hiya-adam-gillman": {
    "brand": "Hiya",
    "w": 90.1,
    "h": 46.4
  },
  "sourmilk-kiki-couchman-elan-halpern": {
    "brand": "Sourmilk",
    "w": 122.8,
    "h": 34.2
  },
  "light-joe-hollier": {
    "brand": "Light",
    "w": 101.1,
    "h": 48.9
  },
  "hotel-ceramics-sara-victorio": {
    "brand": "Hotel Ceramics",
    "w": 111.2,
    "h": 33.3
  },
  "felt-fat-nate-mell": {
    "brand": "Felt + Fat",
    "w": 150.0,
    "h": 33.0
  },
  "erstwhile-jared-klusner": {
    "brand": "Erstwhile",
    "w": 150.0,
    "h": 15.4
  },
  "one-trick-pony-lucy-dana": {
    "brand": "One Trick Pony",
    "w": 78.5,
    "h": 77.0
  },
  "gob-lauryn-menard": {
    "brand": "GOB",
    "w": 87.1,
    "h": 42.0
  },
  "jones-hilary-dubin-caroline-huber": {
    "brand": "Jones",
    "w": 83.4,
    "h": 56.1
  },
  "weast-coast-games-dan-cassaro-dan-christofferson-meg-yahashi": {
    "brand": "Young Jerks / Weastcoast",
    "w": 150.0,
    "h": 17.5
  },
  "nymzo-elliott-walker-tim-hucklesby": {
    "brand": "Nymzo",
    "w": 150.0,
    "h": 18.2
  },
  "stonemaier-games-jamey-stegmaier": {
    "brand": "Stonemaier Games",
    "w": 145.2,
    "h": 44.0
  },
  "almond-surfboards-dave-allee": {
    "brand": "Almond Surfboards",
    "w": 107.5,
    "h": 59.7
  },
  "bezi-ilay-karateke": {
    "brand": "Bezi",
    "w": 90.1,
    "h": 33.2
  },
  "currently-running-nash-howe": {
    "brand": "Currently Running",
    "w": 75.1,
    "h": 78.0
  },
  "rotten-michael-fisher": {
    "brand": "Rotten",
    "w": 104.5,
    "h": 36.6
  },
  "alecs-ice-cream-alec-jaffe": {
    "brand": "Alec's Ice Cream",
    "w": 105.5,
    "h": 40.6
  },
  "pf-candle-co-kristen-pumphrey-thomas-neuberger": {
    "brand": "PF Candle Co",
    "w": 150.0,
    "h": 15.1
  },
  "spring-mulberry-kathryn-shah": {
    "brand": "Spring & Mulberry",
    "w": 118.2,
    "h": 36.4
  },
  "talea-beer-co-tara-hankinson-and-leann-darland": {
    "brand": "Talea Beer Co",
    "w": 99.0,
    "h": 50.2
  },
  "le-puzz-alistair-matthews-and-michael-hunter": {
    "brand": "Le Puzz",
    "w": 150.0,
    "h": 20.0
  },
  "craighill-zach-fried": {
    "brand": "Craighill",
    "w": 128.8,
    "h": 37.3
  }
};

// Homepage carousel: 12 ranked picks with an alternate after every 2nd.
// Gob, Hiya, Sourmilk, Brightland, Yardsale, then the rest (Josh). Almond is back off the carousel, as originally.
export const MARQUEE_SLUGS = [
  "gob-lauryn-menard",
  "hiya-adam-gillman",
  "sourmilk-kiki-couchman-elan-halpern",
  "brightland-aishwarya-iyer",
  "yardsale-cristina-ashbaugh",
  "light-joe-hollier",
  "le-puzz-alistair-matthews-and-michael-hunter",
  "fora-evan-frank",
  "erstwhile-jared-klusner",
  "stonemaier-games-jamey-stegmaier",
  "pf-candle-co-kristen-pumphrey-thomas-neuberger",
  "felt-fat-nate-mell",
  "matic-robots-mehul-nariyawala",
  "great-circle-ventures-jacob-afriat",
  "alecs-ice-cream-alec-jaffe",
  "springdale-ventures-dan-graham-mollye-santulli",
  "loftie-matt-hassett",
  "terra-kaffe-sahand-dilmaghani",
  "sway-julia-marsh",
  "pangram-max-spero",
  "talea-beer-co-tara-hankinson-and-leann-darland",
  "craighill-zach-fried",
];

// Carousel sizes (px at 1x desktop), same optical rule as the rows but with a wider
// width cap (215) since the carousel has no title column to crowd.
export const MARQUEE_SIZES = {
  "gob-lauryn-menard": [97.4, 46.9],
  "hiya-adam-gillman": [100.8, 51.8],
  "sourmilk-kiki-couchman-elan-halpern": [137.3, 38.3],
  "brightland-aishwarya-iyer": [215.0, 21.6],
  "yardsale-cristina-ashbaugh": [128.2, 50.5],
  "light-joe-hollier": [113.0, 54.7],
  "le-puzz-alistair-matthews-and-michael-hunter": [190.4, 25.3],
  "fora-evan-frank": [144.8, 44.4],
  "erstwhile-jared-klusner": [215.0, 22.1],
  "stonemaier-games-jamey-stegmaier": [162.3, 49.1],
  "pf-candle-co-kristen-pumphrey-thomas-neuberger": [215.0, 21.6],
  "felt-fat-nate-mell": [176.6, 38.9],
  "matic-robots-mehul-nariyawala": [123.5, 35.5],
  "great-circle-ventures-jacob-afriat": [176.3, 37.1],
  "alecs-ice-cream-alec-jaffe": [117.9, 45.4],
  "springdale-ventures-dan-graham-mollye-santulli": [208.0, 36.9],
  "loftie-matt-hassett": [142.4, 41.6],
  "terra-kaffe-sahand-dilmaghani": [186.4, 39.9],
  "sway-julia-marsh": [136.5, 41.7],
  "pangram-max-spero": [180.7, 37.2],
  "talea-beer-co-tara-hankinson-and-leann-darland": [110.7, 56.1],
  "craighill-zach-fried": [144.0, 41.7]
};

// Per-logo optical boost in the carousel only (thin outline badges read small).
export const MARQUEE_BOOST = {};

export function guestLogo(slug) {
  const logo = GUEST_LOGOS[slug];
  if (!logo) return null;
  return { ...logo, slug, src: logo.src || `/logos/guests/${slug}.svg` };
}

// Scale a logo to a target factor, capping its width.
export function logoSize(logo, scale, maxWidth) {
  let w = logo.w * scale;
  let h = logo.h * scale;
  if (maxWidth && w > maxWidth) {
    h = (h * maxWidth) / w;
    w = maxWidth;
  }
  return { width: Math.round(w), height: Math.round(h) };
}
