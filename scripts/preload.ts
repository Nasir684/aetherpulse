// scripts/preload.ts — FINAL
// Run: npx tsx scripts/preload.ts
// Creates 120 Galaxies x 10 Stars = 1200 Stars in Redis

import { Redis } from "@upstash/redis";
import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

if (!url || !token) {
  console.error("Missing UPSTASH_REDIS_REST_URL or UPSTASH_REDIS_REST_TOKEN in .env.local");
  process.exit(1);
}

const redis = new Redis({ url, token });

type G = { name: string; category: string; emoji: string; desc: string; stars: string[] };

const GALAXIES: G[] = [
  // SCIENCE (10)
  { name: "Photosynthesis", category: "Science", emoji: "🌱", desc: "How plants make food from sunlight", stars: ["What is Photosynthesis?", "Chlorophyll", "Light Reaction", "Dark Reaction", "Why Plants Are Green", "Photosynthesis in Pakistan", "Photosynthesis Experiment", "Photosynthesis vs Respiration", "Importance for Life", "Photosynthesis Quiz"] },
  { name: "Human Body", category: "Science", emoji: "🧍", desc: "How your body works", stars: ["Brain", "Heart", "Lungs", "Digestive System", "Bones", "Blood", "Immune System", "Eyes", "Skin", "Healthy Body"] },
  { name: "Space", category: "Science", emoji: "🚀", desc: "Stars, planets, universe", stars: ["Solar System", "Black Hole", "Moon", "Mars", "Stars", "Galaxies", "NASA Missions", "Aliens?", "Gravity", "Space Quiz"] },
  { name: "Water", category: "Science", emoji: "💧", desc: "Water cycle and life", stars: ["Water Cycle", "Why Water Matters", "Save Water", "Water in Pakistan", "Rain", "Rivers", "Clean Water", "Water Experiment", "Water Pollution", "Water Quiz"] },
  { name: "Electricity", category: "Science", emoji: "⚡", desc: "Current, circuits, energy", stars: ["What is Electricity?", "Circuit", "Battery", "Voltage", "Save Electricity", "Electricity in Home", "Solar Power", "Electricity Experiment", "Dangers", "Electricity Quiz"] },
  { name: "Animals", category: "Science", emoji: "🦁", desc: "Animals of Pakistan and world", stars: ["Markhor", "Lion", "Camel", "Horse", "Birds", "Fish", "Insects", "Animal Homes", "Protect Animals", "Animals Quiz"] },
  { name: "Plants", category: "Science", emoji: "🌿", desc: "Plants and trees", stars: ["Parts of Plant", "Trees in Pakistan", "Fruits", "Vegetables", "Flowers", "Grow Your Plant", "Medicinal Plants", "Forests", "Save Trees", "Plants Quiz"] },
  { name: "Earth", category: "Science", emoji: "🌍", desc: "Our planet", stars: ["Earth Layers", "Earthquake", "Volcano", "Mountains", "Oceans", "Climate", "Pollution", "Save Earth", "Earth Quiz", "Pakistan Geography"] },
  { name: "Chemistry", category: "Science", emoji: "🧪", desc: "Elements and reactions", stars: ["Atoms", "Elements", "Acid Base", "Salt", "Water Chemistry", "Chemical Reactions", "Chemistry in Kitchen", "Chemistry Experiment", "Chemistry in Daily Life", "Chemistry Quiz"] },
  { name: "Math Magic", category: "Science", emoji: "🔢", desc: "Math made easy", stars: ["Addition Tricks", "Multiplication Tricks", "Fractions", "Geometry", "Percentages", "Math in Bazaar", "Math Puzzles", "Math in Islam", "Mental Math", "Math Quiz"] },
  // ISLAM (10)
  { name: "Quran", category: "Islam", emoji: "📖", desc: "Quran learning", stars: ["What is Quran?", "Surah Fatiha", "Surah Yasin", "Memorize Quran", "Tajweed", "Quran in Daily Life", "Quran Stories", "Quran for Kids", "Quran Tafseer", "Quran Quiz"] },
  { name: "Seerah", category: "Islam", emoji: "🕌", desc: "Life of Prophet Muhammad ﷺ", stars: ["Birth", "Childhood", "First Revelation", "Hijrah", "Badr", "Character", "Kindness", "Seerah for Kids", "Last Sermon", "Seerah Quiz"] },
  { name: "Salah", category: "Islam", emoji: "🤲", desc: "Prayer guide", stars: ["What is Salah?", "Wudu Steps", "Fajr", "Zuhr", "Asr", "Maghrib", "Isha", "Salah for Kids", "Mistakes in Salah", "Salah Quiz"] },
  { name: "Ramadan", category: "Islam", emoji: "🌙", desc: "Ramadan guide", stars: ["What is Ramadan?", "Fasting Rules", "Sehri", "Iftar", "Taraweeh", "Laylatul Qadr", "Zakat", "Ramadan for Kids", "Ramadan Food", "Ramadan Quiz"] },
  { name: "Hadith", category: "Islam", emoji: "📜", desc: "Sayings of Prophet ﷺ", stars: ["What is Hadith?", "Hadith on Kindness", "Hadith on Honesty", "Hadith on Cleanliness", "Hadith for Kids", "Bukhari", "Muslim", "Hadith in Daily Life", "Memorize Hadith", "Hadith Quiz"] },
  { name: "Islamic History", category: "Islam", emoji: "🏛️", desc: "History of Islam", stars: ["Khulafa", "Umar RA", "Ali RA", "Umayyad", "Abbasid", "Ottoman", "Islam in Pakistan", "Islamic Scientists", "Islamic Art", "History Quiz"] },
  { name: "Akhlaq", category: "Islam", emoji: "❤️", desc: "Good character", stars: ["Honesty", "Kindness", "Respect Parents", "Help Others", "Cleanliness", "Patience", "Forgiveness", "Truth", "Humility", "Akhlaq Quiz"] },
  { name: "Dua", category: "Islam", emoji: "🤲", desc: "Daily duas", stars: ["Morning Dua", "Evening Dua", "Before Eating", "Before Sleeping", "For Parents", "For Exams", "For Travel", "For Rain", "Dua for Kids", "Dua Quiz"] },
  { name: "Islamic Finance", category: "Islam", emoji: "💰", desc: "Halal money", stars: ["What is Riba?", "Halal Earning", "Zakat Calculation", "Sadqah", "Islamic Banking", "Halal Business", "Save Money", "Budget in Islam", "Halal Investment", "Finance Quiz"] },
  { name: "Prophets", category: "Islam", emoji: "✨", desc: "Stories of Prophets", stars: ["Adam AS", "Nuh AS", "Ibrahim AS", "Musa AS", "Isa AS", "Yusuf AS", "Yunus AS", "Dawud AS", "Sulaiman AS", "Prophets Quiz"] },
  // PAKISTAN (10)
  { name: "Pakistan History", category: "Pakistan", emoji: "🇵🇰", desc: "History of Pakistan", stars: ["1947 Partition", "Jinnah", "Iqbal", "Lahore Resolution", "Pakistan Movement", "1965 War", "1971", "Pakistan Today", "National Heroes", "History Quiz"] },
  { name: "Dera Ismail Khan", category: "Pakistan", emoji: "🏙️", desc: "Our city DI Khan", stars: ["History of DI Khan", "Famous Places", "Food of DI Khan", "Sohan Halwa", "Schools in DI Khan", "Business in DI Khan", "Weather", "People", "Visit DI Khan", "DI Khan Quiz"] },
  { name: "Pakistani Food", category: "Pakistan", emoji: "🍛", desc: "Food of Pakistan", stars: ["Biryani", "Karahi", "Nihari", "Sohan Halwa", "Chapli Kabab", "Street Food", "Pakistani Sweets", "Cooking at Home", "Food Business", "Food Quiz"] },
  { name: "Urdu", category: "Pakistan", emoji: "📝", desc: "Urdu language", stars: ["Urdu Alphabets", "Urdu Poetry", "Iqbal Poetry", "Urdu Stories", "Urdu Grammar", "Write Urdu", "Urdu for Kids", "Famous Poets", "Urdu Proverbs", "Urdu Quiz"] },
  { name: "Pashto Culture", category: "Pakistan", emoji: "🎭", desc: "Pashtun culture", stars: ["Pashto Language", "Pashtunwali", "Attan Dance", "Pashto Poetry", "Pashto Food", "Pashto Dress", "Famous Pashtuns", "Pashto Music", "Pashto Stories", "Culture Quiz"] },
  { name: "Pakistan Geography", category: "Pakistan", emoji: "🗺️", desc: "Provinces and rivers", stars: ["Punjab", "Sindh", "KPK", "Balochistan", "Gilgit", "Kashmir", "Indus River", "Mountains", "Deserts", "Geography Quiz"] },
  { name: "Pakistani Sports", category: "Pakistan", emoji: "🏏", desc: "Cricket and more", stars: ["Cricket History", "Hockey", "Squash", "Football", "Famous Players", "PSL", "Sports in Schools", "Play Cricket", "Sports Quiz", "Sports Business"] },
  { name: "Pakistani Business", category: "Pakistan", emoji: "🏪", desc: "Business in Pakistan", stars: ["Start Small Business", "Shop in Bazaar", "Online Business", "Farming Business", "Food Business", "Earn from Home", "Business Ideas", "Business in DI Khan", "Daraz", "Business Quiz"] },
  { name: "Pakistani Art", category: "Pakistan", emoji: "🎨", desc: "Art and crafts", stars: ["Truck Art", "Calligraphy", "Pottery", "Embroidery", "Pakistani Music", "Qawwali", "Folk Songs", "Art for Kids", "Art Business", "Art Quiz"] },
  { name: "Pakistan Tourism", category: "Pakistan", emoji: "🏔️", desc: "Beautiful Pakistan", stars: ["Hunza", "Swat", "Murree", "Naran", "Skardu", "Lahore", "Karachi", "Islamabad", "Travel Tips", "Tourism Quiz"] },
  // FASHION (10)
  { name: "Shoes", category: "Fashion", emoji: "👟", desc: "Shoes guide + offers", stars: ["Types of Shoes", "How to Choose Shoes", "Sneakers", "Peshawari Chappal", "Sports Shoes", "Shoes for Kids", "Shoe Care", "Shoe Business", "Best Shoes in DI Khan", "Shoes Quiz"] },
  { name: "Kurti & Dress", category: "Fashion", emoji: "👗", desc: "Dress guide + offers", stars: ["Types of Kurti", "Winter Kurti", "Lawn Suit", "Bridal Dress", "Dress for Eid", "Dress Colors", "Dress Fabric", "Stitching", "Dress Business", "Dress Quiz"] },
  { name: "Shalwar Kameez", category: "Fashion", emoji: "👔", desc: "Men fashion", stars: ["Cotton Shalwar Kameez", "Kurta", "Sherwani", "Waistcoat", "Men Colors", "Eid Dress Men", "Stitching Guide", "Men Fashion Tips", "Men Shop in DI Khan", "Fashion Quiz"] },
  { name: "Abaya & Hijab", category: "Fashion", emoji: "🧕", desc: "Modest fashion", stars: ["Types of Abaya", "Hijab Styles", "Hijab Fabric", "Abaya Colors", "Hijab for School", "Hijab Care", "Abaya Shopping", "Modest Fashion Business", "Hijab Quiz", "Abaya Offers"] },
  { name: "Watches", category: "Fashion", emoji: "⌚", desc: "Watches guide", stars: ["Types of Watches", "How to Choose Watch", "Men Watches", "Women Watches", "Watch Care", "Watch Brands", "Watch Business", "Watch in DI Khan", "Watch Gift", "Watch Quiz"] },
  { name: "Bags", category: "Fashion", emoji: "👜", desc: "Bags guide", stars: ["Ladies Bags", "School Bags", "Travel Bags", "Leather Bags", "Bag Colors", "Bag Care", "Bag Shopping", "Bag Business", "Bag Quiz", "Bag Offers"] },
  { name: "Perfume", category: "Fashion", emoji: "🧴", desc: "Perfume guide", stars: ["Types of Perfume", "Oud Perfume", "How to Choose Perfume", "Perfume for Men", "Perfume for Women", "Perfume Care", "Perfume Business", "Perfume in DI Khan", "Perfume Quiz", "Perfume Offers"] },
  { name: "Makeup & Beauty", category: "Fashion", emoji: "💄", desc: "Beauty guide", stars: ["Skin Care", "Mehndi Design", "Bridal Makeup", "Natural Beauty", "Hair Care", "Beauty Tips", "Beauty Products", "Beauty Business", "Beauty in DI Khan", "Beauty Quiz"] },
  { name: "Jewellery", category: "Fashion", emoji: "💎", desc: "Jewellery guide", stars: ["Gold Jewellery", "Artificial Jewellery", "Bridal Jewellery", "Earrings", "Necklace", "Jewellery Care", "Jewellery Shopping", "Jewellery Business", "Jewellery Quiz", "Jewellery Offers"] },
  { name: "Kids Fashion", category: "Fashion", emoji: "👶", desc: "Kids dress", stars: ["Kids Eid Dress", "Kids School Dress", "Kids Shoes", "Kids Winter Dress", "Kids Colors", "Kids Shopping", "Kids Fashion Tips", "Kids Dress Business", "Kids Quiz", "Kids Offers"] },
  // BUSINESS (10)
  { name: "Start Business", category: "Business", emoji: "🚀", desc: "Start from zero", stars: ["Business Idea", "Business Plan", "Rs 5000 Business", "Home Business", "Shop Business", "Online Business", "Business Name", "Business Registration", "Business Mistakes", "Business Quiz"] },
  { name: "Shop Business", category: "Business", emoji: "🏪", desc: "Run a shop", stars: ["Choose Shop Location", "Shop Decoration", "Buy Stock", "Pricing", "Customers", "Daily Accounts", "Shop Offers", "Shop Marketing", "Shop in DI Khan", "Shop Quiz"] },
  { name: "Online Selling", category: "Business", emoji: "📱", desc: "Sell on Daraz, WhatsApp", stars: ["Daraz Selling", "WhatsApp Business", "Facebook Shop", "TikTok Shop", "Product Photos", "Delivery", "Online Pricing", "Online Customers", "Online in DI Khan", "Online Quiz"] },
  { name: "Marketing", category: "Business", emoji: "📣", desc: "Get customers", stars: ["What is Marketing?", "WhatsApp Marketing", "TikTok Marketing", "Poster Marketing", "Word of Mouth", "Offers", "Free Marketing", "Marketing for Shop", "Marketing Mistakes", "Marketing Quiz"] },
  { name: "Money", category: "Business", emoji: "💰", desc: "Money management", stars: ["Save Money", "Budget", "Daily Accounts", "Profit Calculation", "Debt", "Invest", "Money for Kids", "Money in Islam", "Money Mistakes", "Money Quiz"] },
  { name: "Farming Business", category: "Business", emoji: "🌾", desc: "Farming in DI Khan", stars: ["Wheat Farming", "Sugarcane", "Dates", "Vegetables", "Farming Cost", "Farming Profit", "Modern Farming", "Farming in DI Khan", "Sell Crops", "Farming Quiz"] },
  { name: "Food Business", category: "Business", emoji: "🍔", desc: "Food shop ideas", stars: ["Biryani Shop", "Chai Stall", "Samosa Shop", "Bakery", "Food Pricing", "Food Hygiene", "Food Delivery", "Food in DI Khan", "Food Business Plan", "Food Quiz"] },
  { name: "Freelancing", category: "Business", emoji: "💻", desc: "Earn online", stars: ["What is Freelancing?", "Fiverr", "Upwork", "Learn Skill", "Make Portfolio", "First Client", "Freelancing in Pakistan", "Freelancing Mistakes", "Earn $100", "Freelancing Quiz"] },
  { name: "Shop Offers", category: "Business", emoji: "🔥", desc: "Offers that sell", stars: ["Buy 1 Get 1", "Discount", "Eid Offers", "Winter Offers", "Offer Poster", "Offer for WhatsApp", "Offer Mistakes", "Offer Examples", "Offer in DI Khan", "Offers Quiz"] },
  { name: "Customer Service", category: "Business", emoji: "🤝", desc: "Keep customers happy", stars: ["Greet Customer", "Listen", "Solve Problem", "Return Policy", "Thank Customer", "Customer Feedback", "Repeat Customer", "Customer in DI Khan", "Service Mistakes", "Service Quiz"] },
  // HEALTH (10)
  { name: "Healthy Food", category: "Health", emoji: "🥗", desc: "Eat healthy", stars: ["Balanced Diet", "Fruits", "Vegetables", "Water", "Avoid Junk Food", "Healthy for Kids", "Healthy in Pakistan", "Healthy Recipes", "Healthy Budget", "Health Quiz"] },
  { name: "Exercise", category: "Health", emoji: "🏃", desc: "Move daily", stars: ["Walking", "Running", "Pushups", "Yoga", "Exercise at Home", "Exercise for Kids", "Exercise for Women", "Exercise Mistakes", "Daily Routine", "Exercise Quiz"] },
  { name: "Mental Health", category: "Health", emoji: "🧠", desc: "Peace of mind", stars: ["Stress", "Anxiety", "Sleep", "Prayer & Peace", "Talk to Someone", "Positive Thinking", "Mental Health for Students", "Mental Health in Islam", "Help Others", "Mental Health Quiz"] },
  { name: "Kids Health", category: "Health", emoji: "👶", desc: "Kids health", stars: ["Vaccination", "Kids Food", "Kids Sleep", "Kids Hygiene", "Fever", "Cough", "Kids Exercise", "Kids Teeth", "Kids Safety", "Kids Health Quiz"] },
  { name: "Women Health", category: "Health", emoji: "👩", desc: "Women health", stars: ["Women Diet", "Women Exercise", "Women Hygiene", "Pregnancy Care", "Women Sleep", "Women Mental Health", "Women in Pakistan", "Women Checkup", "Women Tips", "Women Quiz"] },
  { name: "First Aid", category: "Health", emoji: "🩹", desc: "Help in emergency", stars: ["Cuts", "Burns", "Fever", "Headache", "Stomach Pain", "First Aid Box", "Call Doctor", "First Aid at Home", "First Aid Mistakes", "First Aid Quiz"] },
  { name: "Cleanliness", category: "Health", emoji: "🧼", desc: "Clean life", stars: ["Hand Wash", "Teeth Brush", "Bath", "Clean Clothes", "Clean Home", "Clean Water", "Cleanliness in Islam", "Cleanliness for Kids", "Clean Street", "Cleanliness Quiz"] },
  { name: "Sleep", category: "Health", emoji: "😴", desc: "Good sleep", stars: ["Why Sleep Matters", "How Much Sleep?", "Sleep Routine", "Sleep for Students", "Sleep for Kids", "No Mobile at Night", "Sleep Problems", "Sleep in Islam", "Sleep Tips", "Sleep Quiz"] },
  { name: "Diseases", category: "Health", emoji: "🦠", desc: "Common diseases", stars: ["Fever", "Cold", "Diabetes", "Blood Pressure", "Dengue", "Malaria", "Prevention", "When to See Doctor", "Diseases in Pakistan", "Diseases Quiz"] },
  { name: "Home Remedies", category: "Health", emoji: "🍯", desc: "Desi totkay", stars: ["Honey", "Haldi", "Adrak", "Kehwa", "Home Remedies for Cold", "Home Remedies for Stomach", "Safe Remedies", "Remedies Mistakes", "Remedies in Pakistan", "Remedies Quiz"] },
  // TECH (10)
  { name: "Mobile", category: "Tech", emoji: "📱", desc: "Mobile mastery", stars: ["Mobile Basics", "Mobile Settings", "Save Battery", "Mobile Safety", "Mobile for Kids", "Mobile for Business", "Mobile Apps", "Mobile Storage", "Mobile Mistakes", "Mobile Quiz"] },
  { name: "Internet", category: "Tech", emoji: "🌐", desc: "Internet safety", stars: ["What is Internet?", "Internet Safety", "Passwords", "Scams", "WhatsApp Safety", "Facebook Safety", "Internet for Kids", "Internet in Pakistan", "Internet Mistakes", "Internet Quiz"] },
  { name: "AI", category: "Tech", emoji: "🤖", desc: "Artificial Intelligence", stars: ["What is AI?", "ChatGPT", "AI for Students", "AI for Business", "AI for Teachers", "AI Art", "AI Mistakes", "AI in Pakistan", "AI Future", "AI Quiz"] },
  { name: "Coding", category: "Tech", emoji: "💻", desc: "Learn coding", stars: ["What is Coding?", "Scratch", "HTML", "Python", "Coding for Kids", "Coding Projects", "Coding in Pakistan", "Coding Jobs", "Coding Mistakes", "Coding Quiz"] },
  { name: "YouTube", category: "Tech", emoji: "🎥", desc: "YouTube channel", stars: ["Start Channel", "Video Ideas", "Shoot Video", "Edit Video", "Thumbnail", "Title", "Grow Channel", "YouTube in Pakistan", "YouTube Mistakes", "YouTube Quiz"] },
  { name: "TikTok", category: "Tech", emoji: "🎵", desc: "TikTok growth", stars: ["TikTok Ideas", "Shoot TikTok", "TikTok for Business", "TikTok Safety", "TikTok Trends", "TikTok in Pakistan", "Viral TikTok", "TikTok Mistakes", "TikTok Earning", "TikTok Quiz"] },
  { name: "WhatsApp Business", category: "Tech", emoji: "💬", desc: "WhatsApp for shop", stars: ["WhatsApp Business Setup", "Catalog", "Broadcast", "Status", "Auto Reply", "WhatsApp for Shop", "WhatsApp Offers", "WhatsApp Safety", "WhatsApp Mistakes", "WhatsApp Quiz"] },
  { name: "Photography", category: "Tech", emoji: "📸", desc: "Mobile photography", stars: ["Mobile Photo Basics", "Light", "Angles", "Portrait", "Food Photo", "Product Photo", "Edit Photo", "Photo for Shop", "Photo Mistakes", "Photo Quiz"] },
  { name: "Canva Design", category: "Tech", emoji: "🎨", desc: "Design posters", stars: ["What is Canva?", "Poster Design", "Offer Poster", "Business Card", "Logo", "Design for Shop", "Design Colors", "Design Mistakes", "Design in Pakistan", "Design Quiz"] },
  { name: "Computer", category: "Tech", emoji: "🖥️", desc: "Computer basics", stars: ["Computer Parts", "Windows", "MS Word", "Excel", "PowerPoint", "Typing", "Computer for Kids", "Computer in Pakistan", "Computer Mistakes", "Computer Quiz"] },
  // EDUCATION (10)
  { name: "Study Tips", category: "Education", emoji: "📚", desc: "Study smart", stars: ["Study Routine", "Memorize Fast", "Notes", "Exam Tips", "Time Table", "Study for Matric", "Study for FSc", "Study Mistakes", "Study in Pakistan", "Study Quiz"] },
  { name: "English", category: "Education", emoji: "🔤", desc: "Learn English", stars: ["English Alphabets", "English Words", "English Sentences", "Speak English", "English Grammar", "English for Kids", "English in Pakistan", "English Mistakes", "English Practice", "English Quiz"] },
  { name: "Urdu Writing", category: "Education", emoji: "✍️", desc: "Write Urdu", stars: ["Urdu Essay", "Urdu Letter", "Urdu Story", "Urdu Poetry", "Urdu Grammar", "Urdu for Exams", "Urdu Mistakes", "Urdu Practice", "Urdu in Pakistan", "Urdu Quiz"] },
  { name: "Exams", category: "Education", emoji: "📝", desc: "Exam success", stars: ["Board Exam Tips", "Past Papers", "Guess Papers", "Exam Stress", "Exam Day", "How to Attempt Paper", "Exam Mistakes", "Exam for Matric", "Exam for FSc", "Exam Quiz"] },
  { name: "School Life", category: "Education", emoji: "🏫", desc: "School guide", stars: ["Good Student", "Respect Teacher", "Friends", "School Discipline", "School Uniform", "School Lunch", "School Sports", "School in Pakistan", "School Mistakes", "School Quiz"] },
  { name: "University", category: "Education", emoji: "🎓", desc: "After FSc", stars: ["Choose Field", "MBBS", "Engineering", "CS", "BBA", "University in Pakistan", "Scholarship", "University Life", "University Mistakes", "University Quiz"] },
  { name: "Scholarship", category: "Education", emoji: "🏆", desc: "Free education", stars: ["What is Scholarship?", "Ehsaas Scholarship", "HEC Scholarship", "Foreign Scholarship", "How to Apply", "Scholarship Essay", "Scholarship Mistakes", "Scholarship in Pakistan", "Scholarship Tips", "Scholarship Quiz"] },
  { name: "Teaching", category: "Education", emoji: "👩‍🏫", desc: "Teach better", stars: ["Teach Kids", "Teach Online", "Make Lesson Plan", "Teach with Stories", "Teach with Games", "Teach in Pakistan", "Teaching Mistakes", "Teaching Tools", "Teaching Quiz", "Teaching Business"] },
  { name: "Reading", category: "Education", emoji: "📖", desc: "Love reading", stars: ["Why Read?", "Read Daily", "Choose Book", "Read Fast", "Read for Kids", "Books in Pakistan", "Library", "Reading Mistakes", "Reading Habit", "Reading Quiz"] },
  { name: "Homework", category: "Education", emoji: "📒", desc: "Homework help", stars: ["Homework Routine", "Math Homework", "English Homework", "Urdu Homework", "Science Homework", "Homework for Kids", "Homework Mistakes", "Homework Tips", "Homework in Pakistan", "Homework Quiz"] },
  // HOME (10)
  { name: "Cooking", category: "Home", emoji: "🍳", desc: "Cook at home", stars: ["Cook Rice", "Cook Daal", "Cook Chicken", "Cook Roti", "Cooking for Beginners", "Cooking Tips", "Cooking in Pakistan", "Cooking Mistakes", "Cooking Recipes", "Cooking Quiz"] },
  { name: "Home Cleaning", category: "Home", emoji: "🧹", desc: "Clean home", stars: ["Daily Cleaning", "Kitchen Cleaning", "Bathroom Cleaning", "Cleaning Tips", "Cleaning Products", "Clean Home on Budget", "Cleaning for Kids", "Cleaning Mistakes", "Clean Home in Pakistan", "Cleaning Quiz"] },
  { name: "Gardening", category: "Home", emoji: "🌻", desc: "Grow at home", stars: ["Grow Vegetables", "Grow Flowers", "Grow in Pots", "Water Plants", "Gardening in DI Khan", "Gardening Tips", "Gardening for Kids", "Gardening Mistakes", "Gardening Business", "Gardening Quiz"] },
  { name: "Home Budget", category: "Home", emoji: "🏠", desc: "Home money", stars: ["Monthly Budget", "Save on Food", "Save on Electricity", "Save on Gas", "Home Accounts", "Budget for Family", "Budget Mistakes", "Budget in Pakistan", "Budget Tips", "Budget Quiz"] },
  { name: "Kids at Home", category: "Home", emoji: "🧒", desc: "Kids activities", stars: ["Kids Games", "Kids Stories", "Kids Drawing", "Kids Learning", "Kids Safety at Home", "Kids Routine", "Kids Food", "Kids in Pakistan", "Kids Mistakes", "Kids Quiz"] },
  { name: "Home Repair", category: "Home", emoji: "🔧", desc: "Fix at home", stars: ["Fix Tap", "Fix Fan", "Fix Light", "Fix Door", "Fix Mobile", "Repair Tools", "Repair Safety", "Repair in Pakistan", "Repair Mistakes", "Repair Quiz"] },
  { name: "Home Decor", category: "Home", emoji: "🛋️", desc: "Beautiful home", stars: ["Decor on Budget", "Living Room", "Bedroom", "Kitchen Decor", "Decor Colors", "Decor in Pakistan", "DIY Decor", "Decor Mistakes", "Decor Tips", "Decor Quiz"] },
  { name: "Family", category: "Home", emoji: "👨‍👩‍👧", desc: "Happy family", stars: ["Respect Parents", "Help at Home", "Family Time", "Family Meals", "Family in Islam", "Family Problems", "Family in Pakistan", "Family Love", "Family Mistakes", "Family Quiz"] },
  { name: "Guests", category: "Home", emoji: "🫖", desc: "Mehman Nawazi", stars: ["Welcome Guest", "Chai for Guest", "Food for Guest", "Guest Room", "Mehman Nawazi in Islam", "Mehman Nawazi in Pakistan", "Guest Mistakes", "Guest Tips", "Guest in DI Khan", "Guest Quiz"] },
  { name: "Home Safety", category: "Home", emoji: "🔒", desc: "Safe home", stars: ["Fire Safety", "Electric Safety", "Gas Safety", "Kids Safety", "Home Lock", "Emergency Numbers", "Safety in Pakistan", "Safety Mistakes", "Safety Tips", "Safety Quiz"] },
  // SPORTS (10)
  { name: "Cricket", category: "Sports", emoji: "🏏", desc: "Cricket guide", stars: ["Cricket Rules", "Batting", "Bowling", "Fielding", "Cricket in Pakistan", "PSL", "Babar Azam", "Play Cricket", "Cricket Mistakes", "Cricket Quiz"] },
  { name: "Football", category: "Sports", emoji: "⚽", desc: "Football guide", stars: ["Football Rules", "Dribbling", "Passing", "Goal", "Football in Pakistan", "World Cup", "Messi", "Ronaldo", "Play Football", "Football Quiz"] },
  { name: "Hockey", category: "Sports", emoji: "🏑", desc: "Hockey guide", stars: ["Hockey Rules", "Hockey in Pakistan", "Hockey Stick", "Hockey Players", "Play Hockey", "Hockey Mistakes", "Hockey Quiz", "Hockey History", "Hockey Tips", "Hockey Business"] },
  { name: "Running", category: "Sports", emoji: "🏃", desc: "Run fast", stars: ["Running Basics", "Running Shoes", "Running Routine", "Running for Kids", "Running Mistakes", "Running in Pakistan", "Running Tips", "Running Quiz", "Running Health", "Running Business"] },
  { name: "Wrestling", category: "Sports", emoji: "🤼", desc: "Pehlwani", stars: ["Pehlwani History", "Pehlwani in Pakistan", "Pehlwani Training", "Pehlwani Food", "Pehlwani Mistakes", "Pehlwani Quiz", "Pehlwani Tips", "Pehlwani in DI Khan", "Pehlwani Heroes", "Pehlwani Business"] },
  { name: "Badminton", category: "Sports", emoji: "🏸", desc: "Badminton guide", stars: ["Badminton Rules", "Racket", "Serve", "Smash", "Badminton in Pakistan", "Play Badminton", "Badminton Mistakes", "Badminton Quiz", "Badminton Tips", "Badminton Business"] },
  { name: "Swimming", category: "Sports", emoji: "🏊", desc: "Swim guide", stars: ["Swimming Basics", "Swimming Safety", "Swimming in Pakistan", "Swimming for Kids", "Swimming Mistakes", "Swimming Quiz", "Swimming Tips", "Swimming Health", "Swimming Places", "Swimming Business"] },
  { name: "Gym", category: "Sports", emoji: "💪", desc: "Gym guide", stars: ["Gym Basics", "Gym for Beginners", "Gym Diet", "Gym Mistakes", "Gym in Pakistan", "Gym at Home", "Gym for Women", "Gym for Kids", "Gym Tips", "Gym Quiz"] },
  { name: "Chess", category: "Sports", emoji: "♟️", desc: "Chess guide", stars: ["Chess Rules", "Chess Pieces", "Chess Moves", "Chess for Kids", "Chess in Pakistan", "Chess Mistakes", "Chess Quiz", "Chess Tips", "Chess Champions", "Chess Business"] },
  { name: "Sports Business", category: "Sports", emoji: "🏟️", desc: "Sports shop", stars: ["Sports Shop", "Cricket Kit", "Football Kit", "Sports in DI Khan", "Sports Pricing", "Sports Customers", "Sports Marketing", "Sports Mistakes", "Sports Quiz", "Sports Offers"] },
  // WORLD (10)
  { name: "World Countries", category: "World", emoji: "🌍", desc: "Countries", stars: ["Saudi Arabia", "UAE", "Turkey", "China", "USA", "UK", "Malaysia", "Iran", "Afghanistan", "World Quiz"] },
  { name: "World Food", category: "World", emoji: "🍕", desc: "World food", stars: ["Pizza", "Biryani", "Pasta", "Burger", "Sushi", "Shawarma", "World Sweets", "World Food Business", "World Food Quiz", "Cook World Food"] },
  { name: "World History", category: "World", emoji: "📜", desc: "World history", stars: ["Ancient Egypt", "Roman Empire", "Ottoman Empire", "World Wars", "Mughal Empire", "World Leaders", "World History Quiz", "History Mistakes", "History Tips", "History Stories"] },
  { name: "Travel", category: "World", emoji: "✈️", desc: "Travel guide", stars: ["Travel in Pakistan", "Travel to Makkah", "Travel to Dubai", "Travel Budget", "Travel Packing", "Travel Safety", "Travel Tips", "Travel Mistakes", "Travel Quiz", "Travel Business"] },
  { name: "Languages", category: "World", emoji: "🗣️", desc: "Learn languages", stars: ["English", "Urdu", "Pashto", "Arabic", "Chinese", "Turkish", "Learn Fast", "Language Mistakes", "Language Quiz", "Language Business"] },
  { name: "World Sports", category: "World", emoji: "🏆", desc: "World sports", stars: ["World Cup", "Olympics", "Cricket World Cup", "Football World Cup", "World Champions", "World Sports Quiz", "Sports History", "Sports Tips", "Sports Business", "Sports Mistakes"] },
  { name: "World Business", category: "World", emoji: "🌐", desc: "World business", stars: ["Amazon", "Daraz", "Alibaba", "World Brands", "Import Export", "Business in Dubai", "Business in Saudi", "World Business Quiz", "Business Tips", "Business Mistakes"] },
  { name: "Climate", category: "World", emoji: "🌦️", desc: "Weather", stars: ["Weather in DI Khan", "Rain", "Heat", "Cold", "Climate Change", "Save Climate", "Weather Quiz", "Weather Tips", "Weather in Pakistan", "Weather Mistakes"] },
  { name: "Space World", category: "World", emoji: "🛰️", desc: "Space world", stars: ["NASA", "SpaceX", "Moon Mission", "Mars Mission", "Satellites", "Space in Pakistan", "Space Quiz", "Space Tips", "Space Future", "Space Mistakes"] },
  { name: "Famous People", category: "World", emoji: "⭐", desc: "Inspiration", stars: ["Jinnah", "Iqbal", "Edhi", "Malala", "Imran Khan", "Prophet Muhammad ﷺ", "World Leaders", "Inspiration Quiz", "Success Stories", "Famous Mistakes"] },
  // GROWTH (10)
  { name: "Confidence", category: "Growth", emoji: "💪", desc: "Believe in yourself", stars: ["What is Confidence?", "Speak Confidently", "Confidence for Students", "Confidence for Girls", "Confidence Mistakes", "Confidence Tips", "Confidence in Islam", "Confidence Quiz", "Confidence Stories", "Confidence Actions"] },
  { name: "Time Management", category: "Growth", emoji: "⏰", desc: "Use time well", stars: ["Daily Routine", "Time Table", "Avoid Mobile Waste", "Study Time", "Work Time", "Time for Family", "Time Mistakes", "Time Tips", "Time in Islam", "Time Quiz"] },
  { name: "Habits", category: "Growth", emoji: "🔁", desc: "Good habits", stars: ["Morning Routine", "Read Daily", "Exercise Daily", "Pray Daily", "Good Habits", "Bad Habits", "Habit Mistakes", "Habit Tips", "Habit in Islam", "Habit Quiz"] },
  { name: "Success", category: "Growth", emoji: "🏆", desc: "Success guide", stars: ["What is Success?", "Success Stories", "Success in Pakistan", "Success for Students", "Success Mistakes", "Success Tips", "Success in Islam", "Success Quiz", "Success Actions", "Success Habits"] },
  { name: "Communication", category: "Growth", emoji: "💬", desc: "Talk well", stars: ["Speak Clearly", "Listen", "Speak Urdu", "Speak English", "Speak in Class", "Speak in Shop", "Communication Mistakes", "Communication Tips", "Communication in Islam", "Communication Quiz"] },
  { name: "Leadership", category: "Growth", emoji: "👑", desc: "Lead people", stars: ["What is Leadership?", "Lead in School", "Lead in Home", "Lead in Shop", "Leadership Mistakes", "Leadership Tips", "Leadership in Islam", "Leadership Quiz", "Leadership Stories", "Leadership Actions"] },
  { name: "Kindness", category: "Growth", emoji: "❤️", desc: "Be kind", stars: ["Kindness to Parents", "Kindness to Friends", "Kindness to Poor", "Kindness to Animals", "Kindness in Islam", "Kindness Stories", "Kindness Mistakes", "Kindness Tips", "Kindness Quiz", "Kindness Actions"] },
  { name: "Courage", category: "Growth", emoji: "🦁", desc: "Be brave", stars: ["What is Courage?", "Courage for Students", "Courage for Girls", "Courage Stories", "Courage in Islam", "Courage Mistakes", "Courage Tips", "Courage Quiz", "Courage Actions", "Courage Heroes"] },
  { name: "Patience", category: "Growth", emoji: "🧘", desc: "Sabr", stars: ["What is Sabr?", "Sabr in Islam", "Sabr for Students", "Sabr for Business", "Sabr Stories", "Sabr Mistakes", "Sabr Tips", "Sabr Quiz", "Sabr Actions", "Sabr Rewards"] },
  { name: "Gratitude", category: "Growth", emoji: "🙏", desc: "Shukr", stars: ["What is Shukr?", "Shukr in Islam", "Shukr Daily", "Shukr for Family", "Shukr for Food", "Shukr Stories", "Shukr Mistakes", "Shukr Tips", "Shukr Quiz", "Shukr Actions"] },
];

function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "star";
}

async function main() {
  console.log(`Loading ${GALAXIES.length} galaxies...`);
  await redis.del("galaxies:all");

  const allGalaxies = [];

  for (const g of GALAXIES) {
    const id = slugify(g.name);
    // Stars must be objects, not plain strings, or StarView / GalaxyView will break.
    const stars = g.stars.map((name, i) => ({
      id: `${id}-star-${i + 1}`,
      name,
      emoji: "⭐",
      description: `${name} — Learn this in ${g.name}.`,
    }));
    const galaxy = {
      id,
      name: g.name,
      category: g.category,
      emoji: g.emoji,
      description: g.desc,
      stars,
    };
    allGalaxies.push(galaxy);
    await redis.set(`galaxy:${id}`, JSON.stringify(galaxy));
    await redis.sadd("galaxies:all", id);
  }

  // Fallback key read by lib/redis.ts getGalaxies() when galaxies:all is empty
  await redis.set("aether:galaxies", JSON.stringify(allGalaxies));

  console.log(`Done! ${GALAXIES.length} galaxies, ${GALAXIES.length * 10} stars.`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
