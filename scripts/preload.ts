// scripts/preload.ts — Creates 120 Galaxies x 10 Stars = 1200 Stars in Redis
import { redis } from "../src/lib/redis";

const CATEGORIES = [
  { name: "Fashion", emoji: "👗", galaxies: ["Women Fashion", "Men Fashion", "Kids Fashion", "Bridal Wear", "Street Wear", "Luxury Fashion", "Hijab Fashion", "Shoes & Footwear", "Watches & Jewelry", "Bags & Accessories"] },
  { name: "Food", emoji: "🍔", galaxies: ["Desi Food", "Fast Food", "Biryani World", "BBQ & Grill", "Desserts", "Healthy Food", "Beverages", "Bakery", "Street Food", "Fine Dining"] },
  { name: "Tech", emoji: "💻", galaxies: ["Mobiles", "Laptops", "AI Tools", "Gaming", "Smart Home", "Accessories", "Cameras", "Drones", "Wearables", "Software"] },
  { name: "Beauty", emoji: "💄", galaxies: ["Skincare", "Makeup", "Hair Care", "Perfumes", "Nail Art", "Salon Services", "Natural Beauty", "Men Grooming", "Spa", "Cosmetics"] },
  { name: "Home", emoji: "🏠", galaxies: ["Furniture", "Home Decor", "Kitchen", "Bedding", "Lighting", "Gardening", "Cleaning", "Appliances", "Storage", "Renovation"] },
  { name: "Health", emoji: "💪", galaxies: ["Fitness", "Yoga", "Nutrition", "Mental Health", "Vitamins", "Doctors", "Pharmacy", "Gym Equipment", "Weight Loss", "Wellness"] },
  { name: "Travel", emoji: "✈️", galaxies: ["Northern Pakistan", "International Trips", "Honeymoon", "Adventure", "Budget Travel", "Luxury Travel", "Road Trips", "Hotels", "Flights", "Tour Guides"] },
  { name: "Education", emoji: "📚", galaxies: ["English Learning", "Math", "Science", "Islamic Studies", "Computer Skills", "CSS Prep", "Kids Learning", "Online Courses", "Universities", "Scholarships"] },
  { name: "Business", emoji: "💼", galaxies: ["E-commerce", "Dropshipping", "Freelancing", "Marketing", "Finance", "Real Estate", "Startups", "Investing", "Jobs", "Skills"] },
  { name: "Sports", emoji: "⚽", galaxies: ["Cricket", "Football", "Hockey", "Tennis", "Boxing", "Swimming", "Cycling", "Athletics", "Badminton", "Wrestling"] },
  { name: "Entertainment", emoji: "🎬", galaxies: ["Movies", "Dramas", "Music", "Comedy", "Podcasts", "Celebrities", "Gaming Live", "TikTok Stars", "YouTube", "Events"] },
  { name: "Lifestyle", emoji: "🌟", galaxies: ["Motivation", "Parenting", "Relationships", "Cars", "Bikes", "Pets", "Photography", "Art", "Books", "Daily Life"] },
];

async function main() {
  let count = 0;

  for (const cat of CATEGORIES) {
    for (const galaxyName of cat.galaxies) {
      const id = galaxyName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const stars = Array.from({ length: 10 }, (_, i) => `${galaxyName} Star ${i + 1}`);

      const galaxy = {
        id,
        name: galaxyName,
        emoji: cat.emoji,
        category: cat.name,
        description: `Explore ${galaxyName} — 10 Stars, 300 Moons of Facts, Ideas & Actions.`,
        stars,
      };

      await redis.set(`galaxy:${id}`, galaxy);
      await redis.sadd("galaxies:all", id);
      count++;
    }
  }

  console.log(`✅ Seeded ${count} galaxies x 10 stars = ${count * 10} stars`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
