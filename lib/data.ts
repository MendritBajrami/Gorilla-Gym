export const business = {
  name: "Gorilla Gym", handle: "@gorillagym.fk", location: "Fushë Kosovë, Kosovo", area: 880,
  phone: "+383 49 457 680", whatsapp: "https://wa.me/38349457680", instagram: "https://www.instagram.com/gorillagym.fk/",
  hours: { weekdays: "06:00–23:00", sunday: null },
  shakeOffer: "Pi 7 Protein Shake, Merre 1 Falas",
  prices: {
    women: [{ days: 1, price: 5 }, { days: 7, price: 15 }, { days: 14, price: 20 }, { days: 30, price: 25 }, { days: 90, price: 65 }, { days: 180, price: 120 }, { days: 365, price: 210 }],
    men: [{ days: 1, price: 7 }, { days: 7, price: 15 }, { days: 14, price: 20 }, { days: 30, price: 30 }, { days: 90, price: 75 }, { days: 180, price: 140 }, { days: 365, price: 240 }]
  },
  supplements: [
    { name: "Whey Protein 100%", size: "2 kg", price: 54, type: "protein", sq: "Proteinë hirre për rikuperim dhe rritje muskulore.", en: "Whey protein for recovery and muscle growth." },
    { name: "Creatine Monohydrate", size: "300 g", price: 24, type: "creatine", sq: "Kreatinë monohidrat për forcë dhe performancë.", en: "Creatine monohydrate for strength and performance." },
    { name: "Pre-Workout Charge", size: "300 g", price: 29, type: "preworkout", sq: "Përgatitje para stërvitjes me shije frutash.", en: "Fruit-flavoured pre-workout formula." },
    { name: "Whey Isolate", size: "900 g", price: 39, type: "isolate", sq: "Izolat i proteinës së hirrës për rutinën tënde ditore.", en: "Whey protein isolate for your daily routine." },
    { name: "BCAA 2:1:1", size: "400 g", price: 26, type: "bcaa", sq: "Pije pluhur me aminoacide esenciale.", en: "Powder drink with essential amino acids." },
    { name: "Omega 3", size: "90 kapsula", price: 18, type: "omega", sq: "Kapsula të vajit të peshkut për përdorim ditor.", en: "Fish oil softgels for everyday use." },
    { name: "Daily Vitamins", size: "60 tableta", price: 16, type: "vitamins", sq: "Kompleks vitaminash për rutinën e përditshme.", en: "A vitamin complex for your daily routine." },
    { name: "Shaker Steel", size: "750 ml", price: 12, type: "shaker", sq: "Shishe për përzierjen e pijeve proteinike.", en: "Bottle for mixing your protein drinks." }
  ],
  machinery: [
    { name: "Leg Press", sq: "Shtypje këmbësh", category: "Këmbë", categoryEn: "Legs", image: "/images/gym-training.jpg" },
    { name: "Hack Squat", sq: "Hack squat", category: "Këmbë", categoryEn: "Legs", image: "/images/gym-weights.jpg" },
    { name: "Leg Extension", sq: "Zgjatje këmbësh", category: "Këmbë", categoryEn: "Legs", image: "/images/gym-training.jpg" },
    { name: "Seated Leg Curl", sq: "Përthyerje këmbësh ulur", category: "Këmbë", categoryEn: "Legs", image: "/images/gym-weights.jpg" },
    { name: "Chest Press", sq: "Shtypje gjoksi", category: "Gjoks", categoryEn: "Chest", image: "/images/gym-training.jpg" },
    { name: "Pec Deck", sq: "Pec deck", category: "Gjoks", categoryEn: "Chest", image: "/images/gym-weights.jpg" },
    { name: "Lat Pulldown", sq: "Tërheqje lat", category: "Shpinë", categoryEn: "Back", image: "/images/gym-training.jpg" },
    { name: "Seated Row", sq: "Tërheqje ulur", category: "Shpinë", categoryEn: "Back", image: "/images/gym-weights.jpg" },
    { name: "Shoulder Press", sq: "Shtypje shpatullash", category: "Shpatulla", categoryEn: "Shoulders", image: "/images/gym-training.jpg" },
    { name: "Cable Crossover", sq: "Kabllo crossover", category: "Kabllo", categoryEn: "Cable", image: "/images/gym-hero.jpg" },
    { name: "Smith Machine", sq: "Makina Smith", category: "Forcë", categoryEn: "Strength", image: "/images/gym-weights.jpg" },
    { name: "Adjustable Bench", sq: "Bankë e rregullueshme", category: "Pesha të lira", categoryEn: "Free weights", image: "/images/gym-hero.jpg" },
    { name: "Dumbbell Rack", sq: "Raft me pesha dore", category: "Pesha të lira", categoryEn: "Free weights", image: "/images/gym-weights.jpg" },
    { name: "Treadmill", sq: "Shirit vrapimi", category: "Kardio", categoryEn: "Cardio", image: "/images/gym-cardio.jpg" },
    { name: "Elliptical Trainer", sq: "Eliptike", category: "Kardio", categoryEn: "Cardio", image: "/images/gym-cardio.jpg" },
    { name: "Stationary Bike", sq: "Biçikletë statike", category: "Kardio", categoryEn: "Cardio", image: "/images/gym-cardio.jpg" }
  ],
  faq: [
    { qSq: "A jeni hapur të dielën?", aSq: "Jo, palestra është e mbyllur të dielave.", qEn: "Are you open on Sundays?", aEn: "No, the gym is closed on Sundays." },
    { qSq: "Sa kushton bileta ditore?", aSq: "Bileta ditore kushton 5€ për femra dhe 7€ për meshkuj.", qEn: "How much is a day pass?", aEn: "A day pass costs €5 for women and €7 for men." },
    { qSq: "A keni suplemente dhe protein shake?", aSq: "Po, kemi protein shake bar me kartelë besnikërie dhe dyqan suplementesh brenda palestrës.", qEn: "Do you have supplements and protein shakes?", aEn: "Yes, there is a protein shake bar with a loyalty card and an in-house supplement shop." },
    { qSq: "Ku gjendeni?", aSq: "Na gjeni në Fushë Kosovë, Kosovë. Na shkruani në WhatsApp për udhëzime të sakta.", qEn: "Where are you located?", aEn: "We are in Fushë Kosovë, Kosovo. Message us on WhatsApp for directions." },
    { qSq: "A mund të pauzohet anëtarësia?", aSq: "Na kontaktoni në WhatsApp për informata rreth pauzimit të anëtarësisë.", qEn: "Can I pause my membership?", aEn: "Please contact us on WhatsApp for membership pause information." }
  ]
} as const;
