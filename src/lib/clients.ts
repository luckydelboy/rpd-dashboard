export interface ClientConfig {
  id: string;
  name: string;
  slug: string;
  slackChannels: {
    internal: string;
    clientFacing: string;
  };
  products: {
    name: string;
    description: string;
    keyFeatures: string[];
  }[];
  winningAds: string;
  voc: string;
  teamContext: string;
}

export const clients: Record<string, ClientConfig> = {
  "native-pet": {
    id: "native-pet",
    name: "Native Pet",
    slug: "native-pet",
    slackChannels: {
      internal: "C09HBSWJYFJ",
      clientFacing: "C09G3EKKG5V",
    },
    products: [
      {
        name: "GutWell Clean Breath",
        description: "Dental/breath supplement targeting gut bacteria with triple-biotic blend (pre + pro + postbiotics)",
        keyFeatures: [
          "Triple-biotic blend targets bacteria at the SOURCE (gut, not teeth)",
          "Scoop on food once daily",
          "Only supplement that addresses gut-to-breath mechanism",
          "No competitor links bad breath to organ damage",
        ],
      },
      {
        name: "The Daily (11-in-1)",
        description: "All-in-one daily supplement — probiotics, omega-3s, collagen, pumpkin, zinc, beta carotene",
        keyFeatures: [
          "11-in-1 replaces multiple supplements",
          "80% saw skin + coat improvement",
          "86% reported improved quality of life",
          "Gut-to-skin mechanism is competitive whitespace",
        ],
      },
      {
        name: "Allergy Chews",
        description: "Allergy & immune support with colostrum + probiotics",
        keyFeatures: [
          "Colostrum + probiotic dual mechanism",
          "Addresses immune response + gut barrier",
          "Visible results in 2-3 weeks (tear stains, paw licking)",
        ],
      },
      {
        name: "GutWell Itchy Skin",
        description: "Triple-biotic for skin issues — targets gut inflammation causing skin problems",
        keyFeatures: [
          "Triple-biotic targets gut inflammation",
          "Gut-to-skin mechanism (no competitor connects this)",
          "Alternative to $1,200-2,400/yr Apoquel",
        ],
      },
    ],
    winningAds: `Top performer: "torch-your-dental-chews" — 0.67x ROAS, 33% thumbstop rate. Comparison/invalidation approach creates curiosity gap ("Wait, why DON'T dental chews work?"). Classic Soph 4 positioning. Black Friday statics dominate (6 of 7 top performers are statics). Statics + clean product imagery outperform complex creative. Formats in pipeline: Villain vs Hero VSL, organic images, thermal images, guarantee ads, timeline ad, 5 Mistakes About Bad Breath.`,
    voc: `PRIMARY VOC — Bad Breath:
- "I've tried dental chews, water additives, brushing — nothing works. His breath could clear a room." (60%+ of reviews)
- "dumpster breath" (most common slang)
- "My dachshund had the WORSE breath ever but now no more stinky breath — I thought it wasn't going to work because I had tried everything"
- "Night and day difference with just one meal"
- "Not only is his breath better but his energy levels improved! He seems much much happier!"

PRIMARY VOC — Skin/Coat:
- "people think I'm neglecting her"
- "strangers stare at him at the park"
- "I've spent hundreds and nothing works"
- "One woman actually pulled her kid away like my dog was contagious"
- "My dog had issues with hair thinning on his stomach, and the supplement did wonders for his coat"
- "Since starting the product, no skin irritations, no need for Benadryl, and no open wounds"

KEY INSIGHT: 80% of dogs have dental disease by age 3. NO competitor links bad breath to organ damage (bacteria enters bloodstream, attacks heart/kidneys/liver). Market at Sophistication Level 4: need new mechanism (gut-to-breath), not just product claims.

COMPETITOR WEAKNESSES:
- Greenies: blockage risk ($7K emergency vet bills), dogs "mow through" without chewing
- PetLab Co: diarrhea and bloody stools, unresponsive customer service
- Zesty Paws: inconsistent results, declining quality perception
- Dental chews generally: $30/mo to scrub surface teeth, don't address gut bacteria
- Vet dental cleaning: $500-3,000 per session`,
    teamContext: `Strategist: Lina (wrote the Organ Damage brief and Luna's Glow Up brief). Creators: Natalie (UGC — Horrible Breath, 5 Mistakes), Gabriella (UGC + Founder Mashup). Alan doing editing/production. Ollie on design. NP is "anti-AI" for content BUT new CMO is "down for AI brainrot video vibes." Statics dominate account (6/7 top performers).`,
  },
  "tao-clean": {
    id: "tao-clean",
    name: "TAO Clean",
    slug: "tao-clean",
    slackChannels: {
      internal: "C0984LB6K47",
      clientFacing: "C098H989KE1",
    },
    products: [
      {
        name: "UMMA Sonic Diamond Brush",
        description: "Premium sonic toothbrush with UV-C sanitizing base, 40,000 strokes/min, whitening brush heads 25% smaller for better reach",
        keyFeatures: [
          "40,000 sonic vibrations per minute",
          "UV-C sanitizing base (kills 99.9% bacteria)",
          "Whitening brush heads 25% smaller than competitors",
          "Premium positioning vs drugstore electric toothbrushes",
        ],
      },
    ],
    winningAds: `Winning scripts: "18-12 Whitening vs TAO" (neighbor Sarah story — "husband's a dentist" reveal, "before I even get into the science" cadence, "linked below so you don't grab a knock off" CTA). "Don't Do This Do That aimed at men" (dental hygienist in car post-shift, targets men 50+, dual CTA for men + women who'll buy for them, "men over 50 have the least awareness", "toilet germs", "won't shut up about his teeth"). Loss aversion headlines winning on Wuffes — could apply to TAO. Key patterns: professional authority in casual setting, neighbor/friend story vehicles, product reveal delayed to ~22s.`,
    voc: `- "My drugstore one only does 7,000 vibrations... apparently it's not enough"
- "You're brushing with toilet germs" (UV-C sanitization angle)
- "First time using it, my teeth felt SMOOOOTH" (sensory proof)
- "My neighbor Sarah... she's got perfect teeth at 60"
- "Won't shut up about his teeth" (social proof from partner)
- Women 50+ primary buyer, men 50+ secondary (often bought as gift)
- Key enemy: drugstore electric toothbrushes (7,000 vs 40,000 vibrations)
- Price anchor: professional whitening ($500+) vs TAO brush`,
    teamContext: `TAO Clean is a more mature account with proven winners. Focus on iterating winning scripts into new angles/formats. Key formats that work: yapper UGC talking head, neighbor story vehicle, professional authority (dental hygienist, dentist's wife). Dual CTA strategy (target buyer + gift buyer) has shown signal.`,
  },
};

export function getClient(slug: string): ClientConfig | undefined {
  return clients[slug];
}

export function getAllClients(): ClientConfig[] {
  return Object.values(clients);
}
