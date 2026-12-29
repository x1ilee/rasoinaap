// Core Indian kitchen ingredient catalog, dish recipes, yield norms & sample rate presets.
// All rates are clearly marked as SAMPLE starting prices (₹) — users edit them to match their local mandi.

export const CATEGORIES = [
  { id: 'dairy', en: 'Dairy & Paneer', hi: 'डेयरी और पनीर' },
  { id: 'grains', en: 'Grains & Atta', hi: 'अनाज और आटा' },
  { id: 'dals', en: 'Dals & Pulses', hi: 'दाल और चना' },
  { id: 'veg', en: 'Fresh Vegetables', hi: 'ताज़ी सब्ज़ियाँ' },
  { id: 'oil', en: 'Oil & Ghee', hi: 'तेल और घी' },
  { id: 'spices', en: 'Spices, Sugar & Dry Fruits', hi: 'मसाले, चीनी और मेवे' },
  { id: 'drinks', en: 'Tea & Cold Beverages', hi: 'चाय और पेय पदार्थ' },
  { id: 'utilities', en: 'LPG Gas & Disposables', hi: 'गैस सिलेंडर और डिस्पोज़ेबल' },
];

// Units: kg, l (litre), pcs, cyl (19kg commercial cylinder), pkt
export const INGREDIENTS = {
  // Dairy
  paneer:     { cat: 'dairy', en: 'Paneer (Fresh)', hi: 'पनीर (ताज़ा)', unit: 'kg', checkable: true, rateT2: 360, rateMetro: 460 },
  milk:       { cat: 'dairy', en: 'Full Cream Milk', hi: 'फुल क्रीम दूध', unit: 'l', checkable: true, rateT2: 64, rateMetro: 72 },
  curd:       { cat: 'dairy', en: 'Curd / Dahi', hi: 'दही', unit: 'kg', checkable: false, rateT2: 75, rateMetro: 95 },
  khoya:      { cat: 'dairy', en: 'Khoya / Mawa', hi: 'खोया / मावा', unit: 'kg', checkable: false, rateT2: 380, rateMetro: 480 },
  cream:      { cat: 'dairy', en: 'Fresh Cream / Butter', hi: 'क्रीम / मक्खन', unit: 'kg', checkable: false, rateT2: 280, rateMetro: 360 },

  // Grains & Atta
  atta:       { cat: 'grains', en: 'Wheat Flour (Atta)', hi: 'गेहूँ का आटा', unit: 'kg', checkable: true, rateT2: 38, rateMetro: 46 },
  maida:      { cat: 'grains', en: 'Refined Flour (Maida)', hi: 'मैदा', unit: 'kg', checkable: false, rateT2: 42, rateMetro: 52 },
  besan:      { cat: 'grains', en: 'Besan (Gram Flour)', hi: 'बेसन', unit: 'kg', checkable: false, rateT2: 90, rateMetro: 110 },
  basmati:    { cat: 'grains', en: 'Basmati Rice', hi: 'बासमती चावल', unit: 'kg', checkable: true, rateT2: 95, rateMetro: 125 },
  rice_plain: { cat: 'grains', en: 'Steam / Ordinary Rice', hi: 'सादा चावल', unit: 'kg', checkable: false, rateT2: 52, rateMetro: 65 },
  suji:       { cat: 'grains', en: 'Suji (Semolina)', hi: 'सूजी', unit: 'kg', checkable: false, rateT2: 46, rateMetro: 58 },

  // Dals & Pulses
  toor_dal:   { cat: 'dals', en: 'Arhar / Toor Dal', hi: 'अरहर / तूर दाल', unit: 'kg', checkable: true, rateT2: 145, rateMetro: 170 },
  chana_dal:  { cat: 'dals', en: 'Chana Dal', hi: 'चना दाल', unit: 'kg', checkable: false, rateT2: 88, rateMetro: 105 },
  urad_whole: { cat: 'dals', en: 'Sabut Urad (Dal Makhani)', hi: 'साबुत उड़द (दाल मखनी)', unit: 'kg', checkable: false, rateT2: 130, rateMetro: 155 },
  rajma:      { cat: 'dals', en: 'Rajma (Red Kidney Beans)', hi: 'राजमा', unit: 'kg', checkable: false, rateT2: 140, rateMetro: 165 },
  chole:      { cat: 'dals', en: 'Kabuli Chana (Chole)', hi: 'काबुली चना (छोले)', unit: 'kg', checkable: false, rateT2: 135, rateMetro: 160 },
  moong_dal:  { cat: 'dals', en: 'Moong Dal (Yellow)', hi: 'मूंग दाल (पीली)', unit: 'kg', checkable: false, rateT2: 120, rateMetro: 142 },

  // Vegetables (onion & garlic auto-omitted in Jain mode)
  potato:     { cat: 'veg', en: 'Potatoes (Aloo)', hi: 'आलू', unit: 'kg', checkable: false, rateT2: 26, rateMetro: 35 },
  onion:      { cat: 'veg', en: 'Onions (Pyaz)', hi: 'प्याज़', unit: 'kg', checkable: false, allium: true, rateT2: 34, rateMetro: 45 },
  tomato:     { cat: 'veg', en: 'Tomatoes (Tamatar)', hi: 'टमाटर', unit: 'kg', checkable: false, rateT2: 36, rateMetro: 50 },
  peas:       { cat: 'veg', en: 'Green Peas (Matar)', hi: 'हरी मटर', unit: 'kg', checkable: false, rateT2: 80, rateMetro: 110 },
  cauliflower:{ cat: 'veg', en: 'Cauliflower (Gobhi)', hi: 'फूलगोभी', unit: 'kg', checkable: false, rateT2: 45, rateMetro: 60 },
  mix_veg:    { cat: 'veg', en: 'Seasonal Mix Veg (Carrot/Beans/Capsicum)', hi: 'मिक्स सब्ज़ी (गाजर/बीन्स/शिमला)', unit: 'kg', checkable: false, rateT2: 65, rateMetro: 90 },
  salad_veg:  { cat: 'veg', en: 'Salad (Cucumber/Carrot/Lemon)', hi: 'सलाद (खीरा/गाजर/नींबू)', unit: 'kg', checkable: false, rateT2: 50, rateMetro: 70 },
  ginger:     { cat: 'veg', en: 'Ginger (Adrak)', hi: 'अदरक', unit: 'kg', checkable: false, rateT2: 140, rateMetro: 190 },
  garlic:     { cat: 'veg', en: 'Garlic (Lahsun)', hi: 'लहसुन', unit: 'kg', checkable: false, allium: true, rateT2: 200, rateMetro: 260 },
  coriander:  { cat: 'veg', en: 'Green Coriander & Chillies', hi: 'हरा धनिया और हरी मिर्च', unit: 'kg', checkable: false, rateT2: 90, rateMetro: 130 },
  boondi:     { cat: 'veg', en: 'Raita Boondi', hi: 'रायता बूंदी', unit: 'kg', checkable: false, rateT2: 180, rateMetro: 220 },

  // Oil & Ghee
  refined_oil:{ cat: 'oil', en: 'Refined Cooking Oil', hi: 'रिफाइंड तेल', unit: 'l', checkable: true, rateT2: 145, rateMetro: 162 },
  desi_ghee:  { cat: 'oil', en: 'Desi Ghee', hi: 'देसी घी', unit: 'kg', checkable: true, rateT2: 620, rateMetro: 720 },

  // Spices, Sugar & Dry Fruits
  sugar:      { cat: 'spices', en: 'Sugar (Chini)', hi: 'चीनी', unit: 'kg', checkable: true, rateT2: 44, rateMetro: 48 },
  salt:       { cat: 'spices', en: 'Salt (Namak)', hi: 'नमक', unit: 'kg', checkable: false, rateT2: 26, rateMetro: 28 },
  turmeric:   { cat: 'spices', en: 'Turmeric Powder (Haldi)', hi: 'हल्दी पाउडर', unit: 'kg', checkable: false, rateT2: 220, rateMetro: 280 },
  chilli_pwd: { cat: 'spices', en: 'Red Chilli Powder (Lal Mirch)', hi: 'लाल मिर्च पाउडर', unit: 'kg', checkable: false, rateT2: 280, rateMetro: 350 },
  coriander_pwd:{ cat: 'spices', en: 'Coriander Powder (Dhaniya)', hi: 'धनिया पाउडर', unit: 'kg', checkable: false, rateT2: 210, rateMetro: 260 },
  garam_masala:{ cat: 'spices', en: 'Garam Masala & Whole Spices', hi: 'गरम मसाला और खड़े मसाले', unit: 'kg', checkable: false, rateT2: 680, rateMetro: 820 },
  jeera:      { cat: 'spices', en: 'Cumin Seeds (Jeera)', hi: 'जीरा', unit: 'kg', checkable: false, rateT2: 390, rateMetro: 460 },
  dry_fruits: { cat: 'spices', en: 'Dry Fruits (Cashew/Raisin/Almond)', hi: 'सूखे मेवे (काजू/किशमिश/बादाम)', unit: 'kg', checkable: true, rateT2: 880, rateMetro: 1050 },
  papad:      { cat: 'spices', en: 'Papad & Mixed Pickle', hi: 'पापड़ और अचार', unit: 'kg', checkable: false, rateT2: 220, rateMetro: 280 },

  // Drinks
  tea_leaves: { cat: 'drinks', en: 'Tea Leaves (Chai Patti)', hi: 'चाय पत्ती', unit: 'kg', checkable: false, rateT2: 340, rateMetro: 420 },
  sharbat:    { cat: 'drinks', en: 'Sharbat / Cold Drink Syrup', hi: 'शर्बत / कोल्ड ड्रिंक', unit: 'l', checkable: false, rateT2: 110, rateMetro: 135 },
  water_btl:  { cat: 'drinks', en: 'Water Bottles (500 ml / 250 ml)', hi: 'पानी की बोतल (500/250 मिली)', unit: 'pcs', checkable: false, rateT2: 8, rateMetro: 10 },

  // LPG & Disposables
  lpg_cyl:    { cat: 'utilities', en: 'Commercial LPG Cylinder (19 kg)', hi: 'कमर्शियल गैस सिलेंडर (19 किग्रा)', unit: 'cyl', checkable: true, rateT2: 1850, rateMetro: 1920 },
  plate:      { cat: 'utilities', en: 'Disposable Pattal / Plate', hi: 'पत्तल / डिस्पोज़ेबल प्लेट', unit: 'pcs', checkable: true, rateT2: 4.5, rateMetro: 6 },
  dona:       { cat: 'utilities', en: 'Disposable Dona / Bowl', hi: 'दोना / कटोरी', unit: 'pcs', checkable: false, rateT2: 1.5, rateMetro: 2 },
  cup:        { cat: 'utilities', en: 'Paper Cups (Tea/Water)', hi: 'पेपर कप (चाय/पानी)', unit: 'pcs', checkable: false, rateT2: 1.2, rateMetro: 1.6 },
  napkin:     { cat: 'utilities', en: 'Tissue Napkin (100-pc pack)', hi: 'टिशू नैपकिन (100 पीस पैक)', unit: 'pkt', checkable: false, rateT2: 35, rateMetro: 45 },
};

export const COURSE_GROUPS = [
  { id: 'breads', en: 'Breads (Roti / Poori)', hi: 'रोटी / पूरी' },
  { id: 'rice',   en: 'Rice & Pulao', hi: 'चावल और पुलाव' },
  { id: 'dal',    en: 'Dal & Chana', hi: 'दाल और चना' },
  { id: 'sabzi',  en: 'Sabzi & Curries', hi: 'सब्ज़ी' },
  { id: 'sides',  en: 'Raita & Sides', hi: 'रायता और सलाद' },
  { id: 'sweets', en: 'Sweets / Halwa', hi: 'मिठाई / हलवा' },
  { id: 'drinks', en: 'Tea, Drinks & Plates', hi: 'चाय, पानी और पत्तल' },
];

// Quantities are RAW ingredient per 1 adult guest (in ingredient's native unit).
// Medium-aware entries use `fat_fry` or `fat_cook` so oil/ghee/mix selector maps them cleanly!
export const DISHES = [
  // Breads
  {
    id: 'poori', course: 'breads', en: 'Poori (Bhandara Style)', hi: 'पूरी (भंडारा स्टाइल)',
    season: 'fried', gasWeight: 1.0,
    items: { atta: 0.105, fat_fry: 0.032, salt: 0.002 }
  },
  {
    id: 'tawa_roti', course: 'breads', en: 'Tawa Roti / Phulka', hi: 'तवा रोटी / फुल्का',
    season: 'neutral', gasWeight: 0.9,
    items: { atta: 0.095, desi_ghee: 0.004, salt: 0.0015 }
  },
  {
    id: 'naan', course: 'breads', en: 'Tandoori Roti / Naan', hi: 'तंदूरी रोटी / नान',
    season: 'neutral', gasWeight: 1.0,
    items: { maida: 0.065, atta: 0.035, curd: 0.008, cream: 0.004, sugar: 0.002, salt: 0.0015 }
  },
  {
    id: 'kachori', course: 'breads', en: 'Khasta Kachori', hi: 'खस्ता कचौड़ी',
    season: 'fried', gasWeight: 1.1,
    items: { maida: 0.085, moong_dal: 0.018, fat_fry: 0.036, garam_masala: 0.0012, salt: 0.002 }
  },

  // Rice
  {
    id: 'jeera_rice', course: 'rice', en: 'Jeera Rice', hi: 'जीरा राइस',
    season: 'neutral', gasWeight: 0.7,
    items: { basmati: 0.075, fat_cook: 0.006, jeera: 0.0015, salt: 0.0015, coriander: 0.002 }
  },
  {
    id: 'matar_pulao', course: 'rice', en: 'Matar Pulao', hi: 'मटर पुलाव',
    season: 'neutral', gasWeight: 0.8,
    items: { basmati: 0.078, peas: 0.025, fat_cook: 0.008, jeera: 0.0012, garam_masala: 0.001, salt: 0.0018 }
  },
  {
    id: 'veg_biryani', course: 'rice', en: 'Veg Biryani', hi: 'वेज बिरयानी',
    season: 'neutral', gasWeight: 1.0,
    items: { basmati: 0.09, mix_veg: 0.045, curd: 0.025, onion: 0.022, fat_cook: 0.012, garam_masala: 0.0025, chilli_pwd: 0.001, salt: 0.002 }
  },
  {
    id: 'plain_rice', course: 'rice', en: 'Plain Steam Rice', hi: 'सादा उबला चावल',
    season: 'neutral', gasWeight: 0.6,
    items: { rice_plain: 0.075, salt: 0.0008 }
  },

  // Dal
  {
    id: 'arhar_dal', course: 'dal', en: 'Arhar / Toor Dal Tadka', hi: 'अरहर / तूर दाल तड़का',
    season: 'neutral', gasWeight: 0.8,
    items: { toor_dal: 0.036, tomato: 0.018, onion: 0.014, fat_cook: 0.007, turmeric: 0.001, chilli_pwd: 0.001, jeera: 0.001, salt: 0.002, coriander: 0.002, ginger: 0.001, garlic: 0.0012 }
  },
  {
    id: 'chana_dal', course: 'dal', en: 'Chana Dal (Bhandara Style)', hi: 'चना दाल (भंडारा स्टाइल)',
    season: 'neutral', gasWeight: 0.85,
    items: { chana_dal: 0.04, tomato: 0.02, fat_cook: 0.008, turmeric: 0.0012, coriander_pwd: 0.002, chilli_pwd: 0.0012, garam_masala: 0.0008, jeera: 0.001, salt: 0.002, ginger: 0.0015 }
  },
  {
    id: 'dal_makhani', course: 'dal', en: 'Dal Makhani', hi: 'दाल मखनी',
    season: 'rich', gasWeight: 1.3,
    items: { urad_whole: 0.034, rajma: 0.008, tomato: 0.028, cream: 0.018, desi_ghee: 0.01, ginger: 0.002, garlic: 0.0015, chilli_pwd: 0.0012, garam_masala: 0.001, salt: 0.0022 }
  },

  // Sabzi
  {
    id: 'paneer_sabzi', course: 'sabzi', en: 'Shahi / Matar Paneer', hi: 'शाही / मटर पनीर',
    season: 'rich', gasWeight: 1.1,
    items: { paneer: 0.065, peas: 0.025, tomato: 0.035, onion: 0.025, cream: 0.012, dry_fruits: 0.007, fat_cook: 0.012, turmeric: 0.001, chilli_pwd: 0.0014, coriander_pwd: 0.0025, garam_masala: 0.0012, salt: 0.002, ginger: 0.002, garlic: 0.0015 }
  },
  {
    id: 'aloo_tamatar', course: 'sabzi', en: 'Aloo Tamatar (Bhandara)', hi: 'आलू टमाटर (भंडारा)',
    season: 'neutral', gasWeight: 0.9,
    items: { potato: 0.115, tomato: 0.04, fat_cook: 0.009, turmeric: 0.0015, chilli_pwd: 0.0018, coriander_pwd: 0.0035, garam_masala: 0.001, jeera: 0.0012, salt: 0.0025, ginger: 0.002, coriander: 0.003 }
  },
  {
    id: 'mix_veg', course: 'sabzi', en: 'Seasonal Mix Veg', hi: 'मिक्स वेज सब्ज़ी',
    season: 'neutral', gasWeight: 0.95,
    items: { mix_veg: 0.075, potato: 0.03, peas: 0.015, tomato: 0.02, onion: 0.016, fat_cook: 0.01, turmeric: 0.001, chilli_pwd: 0.0012, coriander_pwd: 0.0025, garam_masala: 0.001, salt: 0.002 }
  },
  {
    id: 'chole', course: 'sabzi', en: 'Chole Masala', hi: 'छोले मसाला',
    season: 'neutral', gasWeight: 1.1,
    items: { chole: 0.045, tomato: 0.032, onion: 0.024, fat_cook: 0.01, coriander_pwd: 0.003, chilli_pwd: 0.0015, garam_masala: 0.0018, turmeric: 0.0008, salt: 0.0022, ginger: 0.002, garlic: 0.0015 }
  },
  {
    id: 'aloo_gobhi', course: 'sabzi', en: 'Aloo Gobhi Dry', hi: 'आलू गोभी सूखी',
    season: 'neutral', gasWeight: 0.85,
    items: { cauliflower: 0.075, potato: 0.045, tomato: 0.018, fat_cook: 0.012, turmeric: 0.0012, chilli_pwd: 0.0012, coriander_pwd: 0.0025, garam_masala: 0.0008, salt: 0.002, ginger: 0.0015 }
  },
  {
    id: 'kadhi', course: 'sabzi', en: 'Kadhi Pakora', hi: 'कढ़ी पकौड़ा',
    season: 'neutral', gasWeight: 1.0,
    items: { curd: 0.06, besan: 0.026, fat_fry: 0.012, turmeric: 0.0012, chilli_pwd: 0.0012, jeera: 0.001, salt: 0.002, coriander: 0.002 }
  },

  // Sides
  {
    id: 'boondi_raita', course: 'sides', en: 'Boondi Raita', hi: 'बूंदी रायता',
    season: 'cool', gasWeight: 0.05,
    items: { curd: 0.06, boondi: 0.012, salt: 0.001, jeera: 0.0008, chilli_pwd: 0.0004 }
  },
  {
    id: 'salad', course: 'sides', en: 'Green Salad & Lemon', hi: 'हरा सलाद और नींबू',
    season: 'cool', gasWeight: 0.0,
    items: { salad_veg: 0.045, salt: 0.0004 }
  },
  {
    id: 'papad_achar', course: 'sides', en: 'Papad & Pickle', hi: 'पापड़ और अचार',
    season: 'neutral', gasWeight: 0.1,
    items: { papad: 0.014 }
  },

  // Sweets
  {
    id: 'suji_halwa', course: 'sweets', en: 'Suji Halwa (Prasad/Feast)', hi: 'सूजी हलवा (प्रसाद/भंडारा)',
    season: 'sweet', gasWeight: 0.7,
    items: { suji: 0.03, sugar: 0.035, fat_sweet: 0.025, dry_fruits: 0.004 }
  },
  {
    id: 'moong_halwa', course: 'sweets', en: 'Moong Dal Halwa', hi: 'मूंग दाल हलवा',
    season: 'sweet', gasWeight: 1.2,
    items: { moong_dal: 0.026, sugar: 0.032, desi_ghee: 0.026, milk: 0.04, dry_fruits: 0.006 }
  },
  {
    id: 'gulab_jamun', course: 'sweets', en: 'Gulab Jamun (2 pcs/head)', hi: 'गुलाब जामुन (2 पीस/व्यक्ति)',
    season: 'sweet', gasWeight: 0.9,
    items: { khoya: 0.032, maida: 0.008, sugar: 0.04, fat_fry: 0.015 }
  },
  {
    id: 'rasgulla', course: 'sweets', en: 'Rasgulla (2 pcs/head)', hi: 'रसगुल्ला (2 पीस/व्यक्ति)',
    season: 'cool', gasWeight: 0.8,
    items: { milk: 0.12, sugar: 0.045 }
  },
  {
    id: 'kheer', course: 'sweets', en: 'Rice Kheer', hi: 'चावल की खीर',
    season: 'sweet', gasWeight: 0.9,
    items: { milk: 0.18, rice_plain: 0.015, sugar: 0.022, dry_fruits: 0.004 }
  },

  // Drinks & Disposables
  {
    id: 'chai', course: 'drinks', en: 'Masala Chai', hi: 'मसाला चाय',
    season: 'warm_drink', gasWeight: 0.45,
    items: { milk: 0.065, sugar: 0.012, tea_leaves: 0.003, ginger: 0.001, cup: 1.05 }
  },
  {
    id: 'sharbat', course: 'drinks', en: 'Sharbat / Cold Drink', hi: 'शर्बत / कोल्ड ड्रिंक',
    season: 'cool', gasWeight: 0.0,
    items: { sharbat: 0.04, sugar: 0.012, cup: 1.05 }
  },
  {
    id: 'water_bottles', course: 'drinks', en: 'Packaged Water Bottles', hi: 'पानी की बोतल',
    season: 'cool', gasWeight: 0.0,
    items: { water_btl: 1.1 }
  },
  {
    id: 'disposables', course: 'drinks', en: 'Pattal / Plates, Dona & Napkins', hi: 'पत्तल / प्लेट, दोना और नैपकिन',
    season: 'neutral', gasWeight: 0.0,
    items: { plate: 1.05, dona: 2.2, napkin: 0.025 }
  },
];

// Clearly labelled SAMPLE event presets (shown with "Sample / नमूना" badge).
export const EVENT_PRESETS = [
  {
    id: 'bhandara_200',
    sample: true,
    enTitle: 'Bhandara / Langar (200 guests)',
    hiTitle: 'भंडारा / लंगर (200 लोग)',
    enSub: 'Pangat · Poori, Aloo-Tamatar, Chana Dal, Suji Halwa',
    hiSub: 'पंगत · पूरी, आलू-टमाटर, चना दाल, सूजी हलवा',
    eventType: 'bhandara',
    adults: 180,
    kids: 35,
    serving: 'pangat',
    season: 'winter',
    medium: 'mix',
    bufferPct: 10,
    jain: true,
    dishes: ['poori', 'aloo_tamatar', 'chana_dal', 'suji_halwa', 'water_bottles', 'disposables'],
  },
  {
    id: 'shaadi_350',
    sample: true,
    enTitle: 'Shaadi Dinner (350 guests)',
    hiTitle: 'शादी डिनर (350 लोग)',
    enSub: 'Buffet · Paneer, Mix Veg, Dal Makhani, Pulao, Naan, Gulab Jamun',
    hiSub: 'बुफ़े · पनीर, मिक्स वेज, दाल मखनी, पुलाव, नान, गुलाब जामुन',
    eventType: 'shaadi',
    adults: 300,
    kids: 60,
    serving: 'buffet',
    season: 'winter',
    medium: 'mix',
    bufferPct: 15,
    jain: false,
    dishes: ['naan', 'poori', 'matar_pulao', 'dal_makhani', 'paneer_sabzi', 'mix_veg', 'boondi_raita', 'salad', 'papad_achar', 'gulab_jamun', 'chai', 'water_bottles', 'disposables'],
  },
  {
    id: 'grihapravesh_60',
    sample: true,
    enTitle: 'Griha Pravesh / Puja (60 guests)',
    hiTitle: 'गृह प्रवेश / पूजा (60 लोग)',
    enSub: 'Pangat · Poori, Jeera Rice, Arhar Dal, Paneer, Kheer',
    hiSub: 'पंगत · पूरी, जीरा राइस, अरहर दाल, पनीर, खीर',
    eventType: 'puja',
    adults: 50,
    kids: 15,
    serving: 'pangat',
    season: 'summer',
    medium: 'ghee',
    bufferPct: 10,
    jain: true,
    dishes: ['poori', 'jeera_rice', 'arhar_dal', 'paneer_sabzi', 'boondi_raita', 'kheer', 'water_bottles', 'disposables'],
  },
];

// Clearly labelled SAMPLE over-quoted halwai parcha for demonstrating the checker for a ~200-guest bhandara / dinner.
export const SAMPLE_HALWAI_QUOTE_FACTOR = {
  paneer: 1.55,      // 55% over-quoted — red flag
  desi_ghee: 1.48,   // 48% over-quoted — red flag
  refined_oil: 1.25, // 25% slightly high
  sugar: 1.05,       // normal
  basmati: 1.40,     // 40% over-quoted
  atta: 1.02,        // normal
  dry_fruits: 1.70,  // 70% over-quoted
  lpg_cyl: 1.50,     // high
  plate: 1.08,       // normal
};

export function getDefaultRates(preset = 'tier2') {
  const rates = {};
  for (const [id, info] of Object.entries(INGREDIENTS)) {
    rates[id] = preset === 'metro' ? info.rateMetro : info.rateT2;
  }
  return rates;
}
