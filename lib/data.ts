export const business = {
  name: "Gorilla Gym", handle: "@gorillagym.fk", location: "Fushë Kosovë, Kosovo", area: 880,
  phone: "+383 49 457 680", whatsapp: "https://wa.me/38349457680", instagram: "https://www.instagram.com/gorillagym.fk/",
  hours: { weekdays: "06:00–23:00", sunday: null },
  shakeOffer: "Pi 7 Protein Shake, Merre 1 Falas",
  prices: {
    women: [{ days: 1, price: 5 }, { days: 7, price: 15 }, { days: 14, price: 20 }, { days: 30, price: 25 }, { days: 90, price: 65 }, { days: 180, price: 120 }, { days: 365, price: 210 }],
    men: [{ days: 1, price: 7 }, { days: 7, price: 15 }, { days: 14, price: 20 }, { days: 30, price: 30 }, { days: 90, price: 75 }, { days: 180, price: 140 }, { days: 365, price: 240 }]
  },
  faq: [
    { qSq: "A jeni hapur të dielën?", aSq: "Jo, palestra është e mbyllur të dielave.", qEn: "Are you open on Sundays?", aEn: "No, the gym is closed on Sundays." },
    { qSq: "Sa kushton bileta ditore?", aSq: "Bileta ditore kushton 5€ për femra dhe 7€ për meshkuj.", qEn: "How much is a day pass?", aEn: "A day pass costs €5 for women and €7 for men." },
    { qSq: "A keni suplemente dhe protein shake?", aSq: "Po, kemi protein shake bar me kartelë besnikërie dhe dyqan suplementesh brenda palestrës.", qEn: "Do you have supplements and protein shakes?", aEn: "Yes, there is a protein shake bar with a loyalty card and an in-house supplement shop." },
    { qSq: "Ku gjendeni?", aSq: "Na gjeni në Fushë Kosovë, Kosovë. Na shkruani në WhatsApp për udhëzime të sakta.", qEn: "Where are you located?", aEn: "We are in Fushë Kosovë, Kosovo. Message us on WhatsApp for directions." },
    { qSq: "A mund të pauzohet anëtarësia?", aSq: "Na kontaktoni në WhatsApp për informata rreth pauzimit të anëtarësisë.", qEn: "Can I pause my membership?", aEn: "Please contact us on WhatsApp for membership pause information." }
  ]
} as const;
