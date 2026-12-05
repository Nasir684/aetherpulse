// scripts/preload-offers.ts — Seeds 20 Fashion Offers in Redis
import { redis } from "../src/lib/redis";

const OFFERS = [
  { id: "offer-1", title: "Summer Kurti Collection", brand: "Gul Ahmed", category: "Fashion", price: 2499, oldPrice: 3999, discount: "38% OFF", emoji: "👗", desc: "Premium summer kurtis — breathable lawn, new designs." },
  { id: "offer-2", title: "Men's Casual Shalwar Kameez", brand: "J.", category: "Fashion", price: 3499, oldPrice: 4999, discount: "30% OFF", emoji: "👔", desc: "Classic fit shalwar kameez for daily + Eid wear." },
  { id: "offer-3", title: "Women's Luxury Lawn 3pc", brand: "Sana Safinaz", category: "Fashion", price: 4999, oldPrice: 7999, discount: "37% OFF", emoji: "🌸", desc: "Luxury lawn 3 piece with embroidered dupatta." },
  { id: "offer-4", title: "Sneakers - Air Style", brand: "Nike Style", category: "Fashion", price: 5999, oldPrice: 8999, discount: "33% OFF", emoji: "👟", desc: "Lightweight sneakers for daily walk + gym." },
  { id: "offer-5", title: "Leather Handbag", brand: "Borjan", category: "Fashion", price: 3299, oldPrice: 4599, discount: "28% OFF", emoji: "👜", desc: "Premium leather handbag — multiple colors." },
  { id: "offer-6", title: "Men's Denim Jeans", brand: "Levi's Style", category: "Fashion", price: 2799, oldPrice: 3999, discount: "30% OFF", emoji: "👖", desc: "Stretch denim jeans — slim fit, all sizes." },
  { id: "offer-7", title: "Hijab Collection - 5 Pack", brand: "Hijab House", category: "Fashion", price: 1999, oldPrice: 2999, discount: "33% OFF", emoji: "🧕", desc: "Soft chiffon hijabs — 5 trendy colors pack." },
  { id: "offer-8", title: "Kids Eid Dress", brand: "Minnie Minors", category: "Fashion", price: 2199, oldPrice: 3299, discount: "33% OFF", emoji: "👧", desc: "Cute Eid dress for kids — comfortable + stylish." },
  { id: "offer-9", title: "Wrist Watch - Classic", brand: "Curren", category: "Fashion", price: 4499, oldPrice: 6499, discount: "31% OFF", emoji: "⌚", desc: "Classic wrist watch — steel strap, water resistant." },
  { id: "offer-10", title: "Sunglasses - UV Protect", brand: "Ray Style", category: "Fashion", price: 1499, oldPrice: 2499, discount: "40% OFF", emoji: "🕶️", desc: "UV protection sunglasses — stylish frames." },
  { id: "offer-11", title: "Women's Abaya - Black", brand: "Abaya Mart", category: "Fashion", price: 3999, oldPrice: 5999, discount: "33% OFF", emoji: "🖤", desc: "Elegant black abaya — soft nidha fabric." },
  { id: "offer-12", title: "Men's Polo T-Shirt", brand: "Outfitters", category: "Fashion", price: 1799, oldPrice: 2599, discount: "31% OFF", emoji: "👕", desc: "Premium cotton polo — 4 colors available." },
  { id: "offer-13", title: "Bridal Lehenga", brand: "HSY Style", category: "Fashion", price: 24999, oldPrice: 39999, discount: "37% OFF", emoji: "👰", desc: "Heavy embroidered bridal lehenga — made to order." },
  { id: "offer-14", title: "Ladies Sandals", brand: "Stylo", category: "Fashion", price: 2299, oldPrice: 3299, discount: "30% OFF", emoji: "👡", desc: "Comfortable daily sandals — soft sole." },
  { id: "offer-15", title: "Men's Formal Suit", brand: "Cambridge", category: "Fashion", price: 12999, oldPrice: 18999, discount: "32% OFF", emoji: "🤵", desc: "2-piece formal suit — perfect fitting." },
  { id: "offer-16", title: "Dupatta Collection", brand: "Khaadi", category: "Fashion", price: 999, oldPrice: 1499, discount: "33% OFF", emoji: "🧣", desc: "Printed lawn dupattas — 3 pack combo." },
  { id: "offer-17", title: "Winter Hoodie", brand: "Breakout", category: "Fashion", price: 2499, oldPrice: 3599, discount: "31% OFF", emoji: "🧥", desc: "Warm fleece hoodie — unisex, all sizes." },
  { id: "offer-18", title: "Gold Plated Earrings", brand: "Damas Style", category: "Fashion", price: 1299, oldPrice: 1999, discount: "35% OFF", emoji: "💎", desc: "Gold plated earrings — wedding + party wear." },
  { id: "offer-19", title: "Men's Peshawari Chappal", brand: "Peshawari", category: "Fashion", price: 2999, oldPrice: 4299, discount: "30% OFF", emoji: "🩴", desc: "Original Peshawari chappal — pure leather." },
  { id: "offer-20", title: "Women's Maxi Dress", brand: "Limelight", category: "Fashion", price: 3599, oldPrice: 5299, discount: "32% OFF", emoji: "💃", desc: "Floral maxi dress — summer special." },
];

async function main() {
  for (const offer of OFFERS) {
    await redis.set(`offer:${offer.id}`, offer);
    await redis.sadd("offers:all", offer.id);
  }
  console.log(`✅ Seeded ${OFFERS.length} offers`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
