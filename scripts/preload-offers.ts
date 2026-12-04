// scripts/preload-offers.ts
// Run: npx tsx scripts/preload-offers.ts
// Seeds 20 Fashion Offers in Redis

import { Redis } from "@upstash/redis";

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

const OFFERS = [
  { id: "offer-1", keyword: "shoes", title: "Sneakers Flat 50% Off", shop: "DI Khan Shoes Center, Main Bazaar", price: 1499, oldPrice: 2999, discount: "50% OFF", image: "👟", whatsapp: "923001234567", city: "Dera Ismail Khan", tag: "Hot" },
  { id: "offer-2", keyword: "shoes", title: "Peshawari Chappal Premium", shop: "Khyber Chappal House, Circular Road", price: 2499, oldPrice: 3499, discount: "29% OFF", image: "🩴", whatsapp: "923001234567", city: "Dera Ismail Khan", tag: "Premium" },
  { id: "offer-3", keyword: "kurti", title: "Lawn Kurti Summer Collection", shop: "Al-Madina Cloth House, DI Khan", price: 1299, oldPrice: 2199, discount: "41% OFF", image: "👗", whatsapp: "923001234567", city: "Dera Ismail Khan", tag: "New" },
  { id: "offer-4", keyword: "kurti", title: "Eid Kurti + Dupatta Set", shop: "Fashion Point, DI Khan", price: 1999, oldPrice: 3299, discount: "39% OFF", image: "👗", whatsapp: "923001234567", city: "Dera Ismail Khan", tag: "Eid" },
  { id: "offer-5", keyword: "dress", title: "Bridal Dress Collection", shop: "Noor Bridal, DI Khan", price: 14999, oldPrice: 24999, discount: "40% OFF", image: "👰", whatsapp: "923001234567", city: "Dera Ismail Khan", tag: "Bridal" },
  { id: "offer-6", keyword: "dress", title: "Lawn 3-Piece Suit", shop: "Gul Ahmed Outlet, DI Khan", price: 2499, oldPrice: 3999, discount: "38% OFF", image: "👗", whatsapp: "923001234567", city: "Dera Ismail Khan", tag: "Hot" },
  { id: "offer-7", keyword: "abaya", title: "Premium Black Abaya", shop: "Hijab & Abaya Center, DI Khan", price: 3499, oldPrice: 5499, discount: "36% OFF", image: "🧕", whatsapp: "923001234567", city: "Dera Ismail Khan", tag: "Premium" },
  { id: "offer-8", keyword: "abaya", title: "Turkish Abaya + Hijab Set", shop: "Modest Fashion, DI Khan", price: 4499, oldPrice: 6999, discount: "36% OFF", image: "🧕", whatsapp: "923001234567", city: "Dera Ismail Khan", tag: "New" },
  { id: "offer-9", keyword: "hijab", title: "Georgette Hijab Pack of 3", shop: "Hijab House, DI Khan", price: 999, oldPrice: 1799, discount: "44% OFF", image: "🧕", whatsapp: "923001234567", city: "Dera Ismail Khan", tag: "Deal" },
  { id: "offer-10", keyword: "hijab", title: "Silk Hijab Premium", shop: "Hijab House, DI Khan", price: 799, oldPrice: 1299, discount: "38% OFF", image: "🧕", whatsapp: "923001234567", city: "Dera Ismail Khan", tag: "Premium" },
  { id: "offer-11", keyword: "watch", title: "Men's Luxury Watch", shop: "Time Center, Main Bazaar DI Khan", price: 2999, oldPrice: 5999, discount: "50% OFF", image: "⌚", whatsapp: "923001234567", city: "Dera Ismail Khan", tag: "Hot" },
  { id: "offer-12", keyword: "watch", title: "Ladies Watch Elegant", shop: "Time Center, DI Khan", price: 1999, oldPrice: 3499, discount: "43% OFF", image: "⌚", whatsapp: "923001234567", city: "Dera Ismail Khan", tag: "Gift" },
  { id: "offer-13", keyword: "bag", title: "Ladies Handbag Imported", shop: "Bag Palace, DI Khan", price: 1799, oldPrice: 2999, discount: "40% OFF", image: "👜", whatsapp: "923001234567", city: "Dera Ismail Khan", tag: "New" },
  { id: "offer-14", keyword: "bag", title: "School Bag Strong + Waterproof", shop: "Bag Palace, DI Khan", price: 1499, oldPrice: 2299, discount: "35% OFF", image: "🎒", whatsapp: "923001234567", city: "Dera Ismail Khan", tag: "School" },
  { id: "offer-15", keyword: "perfume", title: "Oud Perfume 100ml", shop: "Attar & Perfume House, DI Khan", price: 1899, oldPrice: 3499, discount: "46% OFF", image: "🧴", whatsapp: "923001234567", city: "Dera Ismail Khan", tag: "Hot" },
  { id: "offer-16", keyword: "perfume", title: "French Perfume Set", shop: "Perfume Palace, DI Khan", price: 2499, oldPrice: 4499, discount: "44% OFF", image: "🧴", whatsapp: "923001234567", city: "Dera Ismail Khan", tag: "Gift" },
  { id: "offer-17", keyword: "shirt", title: "Men Cotton Shirt", shop: "Men's Collection, DI Khan", price: 1299, oldPrice: 2199, discount: "41% OFF", image: "👔", whatsapp: "923001234567", city: "Dera Ismail Khan", tag: "New" },
  { id: "offer-18", keyword: "shirt", title: "Men Kurta Premium Cotton", shop: "Men's Collection, DI Khan", price: 1799, oldPrice: 2999, discount: "40% OFF", image: "👔", whatsapp: "923001234567", city: "Dera Ismail Khan", tag: "Eid" },
  { id: "offer-19", keyword: "makeup", title: "Bridal Makeup Kit Complete", shop: "Beauty Center, DI Khan", price: 3499, oldPrice: 5999, discount: "42% OFF", image: "💄", whatsapp: "923001234567", city: "Dera Ismail Khan", tag: "Bridal" },
  { id: "offer-20", keyword: "jewellery", title: "Artificial Jewellery Set", shop: "Jewellery House, DI Khan", price: 1999, oldPrice: 3999, discount: "50% OFF", image: "💎", whatsapp: "923001234567", city: "Dera Ismail Khan", tag: "Bridal" },
];

async function main() {
  console.log("🔥 Loading offers...");
  for (const o of OFFERS) {
    await redis.set(`offer:${o.id}`, JSON.stringify(o));
    await redis.sadd("offers:all", o.id);
    await redis.sadd(`offers:${o.keyword}`, o.id);
  }
  console.log(`✅ Done! ${OFFERS.length} offers.`);
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
