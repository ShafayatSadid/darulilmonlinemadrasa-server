// scripts/seed.js
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();
const { MongoClient } = require("mongodb");

const uri = process.env.MONGODB_URI;
const dbName = process.env.DB_NAME;

if (!uri || !dbName) {
  console.error("MONGODB_URI or DB_NAME is missing in .env");
  process.exit(1);
}

const client = new MongoClient(uri);

// ─────────────────────────────────────────────
// ডামি ডাটা
// ─────────────────────────────────────────────

const coursesData = [
  {
    name: "Islamic Studies",
    slug: "islamic-studies",
    aboutCourse: "কুরআন, হাদিস ও ফিকহের মৌলিক শিক্ষা অর্জন করুন অভিজ্ঞ শিক্ষকদের তত্ত্বাবধানে।",
    courseOutline: [
      { module: "মডিউল ১: কুরআন ও হাদিস", topics: ["সূরা মুখস্থ", "হাদিসের ব্যাখ্যা"] },
      { module: "মডিউল ২: ফিকহ", topics: ["ইবাদত", "মুআমালাত"] },
    ],
    aboutTeacher: "মুহাম্মাদ শাফায়াত হোসাইন, আল-আজহার ইউনিভার্সিটি, মিশর।",
    teacherProfile: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop",
    registrationFee: 2000,
    currency: "BDT",
    duration: "৬ মাস",
    image: "https://images.unsplash.com/photo-1585036156171-384164a8c675?q=80&w=800&auto=format&fit=crop",
    featured: true,
    isActive: true,
    createdAt: new Date(),
  },
  {
    name: "Huffaz Muyallima",
    slug: "huffaz-muyallima",
    aboutCourse: "মহিলাদের জন্য বিশেষভাবে ডিজাইন করা কুরআন হিফজ ও শিক্ষাদান কোর্স।",
    courseOutline: [
      { module: "মডিউল ১: হিফজ", topics: ["সূরা মুখস্থকরণ", "রিভিশন কৌশল"] },
      { module: "মডিউল ২: শিক্ষাদান", topics: ["শিক্ষণ পদ্ধতি", "শিশুদের সাথে আচরণ"] },
    ],
    aboutTeacher: "মুয়াল্লিমা আয়েশা, দারুল উলুম দেওবন্দ।",
    teacherProfile: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=400&auto=format&fit=crop",
    registrationFee: 3000,
    currency: "BDT",
    duration: "১ বছর",
    image: "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?q=80&w=800&auto=format&fit=crop",
    featured: true,
    isActive: true,
    createdAt: new Date(),
  },
  {
    name: "Maqamat (মাকামাত)",
    slug: "maqamat",
    aboutCourse: "সঠিক সুর ও মাকামাতের মাধ্যমে কুরআন তেলাওয়াতের সৌন্দর্য ও দক্ষতা বাড়ান।",
    courseOutline: [
      { module: "মডিউল ১: মাকামাতের পরিচিতি", topics: ["সুরের প্রকারভেদ", "তেলাওয়াতের নিয়ম"] },
    ],
    aboutTeacher: "মাওলানা আব্দুল্লাহ, দারুল উলুম দেওবন্দ।",
    teacherProfile: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&auto=format&fit=crop",
    registrationFee: 1500,
    currency: "BDT",
    duration: "৩ মাস",
    image: "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?q=80&w=800&auto=format&fit=crop",
    featured: true,
    isActive: true,
    createdAt: new Date(),
  },
];

const teachersData = [
  {
    name: "মুহাম্মাদ শাফায়াত হোসাইন",
    designation: "প্রধান শিক্ষক",
    subject: "Islamic Studies",
    description: "আল-আজহার ইউনিভার্সিটি, মিশর থেকে ইসলামিক স্টাডিজে উচ্চশিক্ষিত।",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop",
    experience: "৫+ বছরের অভিজ্ঞতা",
    education: ["আল-আজহার ইউনিভার্সিটি", "দারুল উলুম দেওবন্দ"],
    featured: true,
    createdAt: new Date(),
  },
  {
    name: "মাওলানা আব্দুল্লাহ",
    designation: "হিফজ শিক্ষক",
    subject: "Hifz-ul-Quran",
    description: "দারুল উলুম দেওবন্দ থেকে হিফজ সম্পন্ন করেছেন।",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&auto=format&fit=crop",
    experience: "৮+ বছরের অভিজ্ঞতা",
    education: ["দারুল উলুম দেওবন্দ"],
    featured: true,
    createdAt: new Date(),
  },
  {
    name: "মুয়াল্লিমা আয়েশা",
    designation: "মহিলা শিক্ষিকা",
    subject: "Huffaz Muyallima",
    description: "মহিলাদের কুরআন শিক্ষাদানে অভিজ্ঞ।",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=400&auto=format&fit=crop",
    experience: "৪+ বছরের অভিজ্ঞতা",
    education: ["দারুল উলুম দেওবন্দ"],
    featured: true,
    createdAt: new Date(),
  },
];

const resultsData = [
  {
    studentName: "আব্দুর রহমান",
    courseName: "Huffaz Muyallima",
    comment: "আলহামদুলিল্লাহ, শিক্ষকরা অনেক ধৈর্য ধরে পড়ান। প্রবাসে থেকে সন্তানের কুরআন শিক্ষার জন্য এর চেয়ে ভালো প্ল্যাটফর্ম আর পাইনি।",
    rating: 5,
    status: "approved",
    createdAt: new Date(),
  },
  {
    studentName: "ফাতেমা আক্তার",
    courseName: "Islamic Studies",
    comment: "ক্লাসের সময়সূচি খুব ফ্লেক্সিবল। আমার ব্যস্ততার কারণে অনেক সময় ক্লাস মিস করতাম, কিন্তু রেকর্ডিং বা রি-শিডিউলের সুবিধা থাকায় সমস্যা হয়নি।",
    rating: 5,
    status: "approved",
    createdAt: new Date(),
  },
  {
    studentName: "মুহাম্মদ ইউসুফ",
    courseName: "Maqamat",
    comment: "মাকামাত কোর্সটি আমার কাছে খুব ভালো লেগেছে। সুরের সূক্ষ্মতা এবং তেলাওয়াতের নিয়মগুলো খুব সুন্দরভাবে শেখানো হয়।",
    rating: 4,
    status: "approved",
    createdAt: new Date(),
  },
  {
    studentName: "সুমাইয়া ইসলাম",
    courseName: "Noorani Qaida",
    comment: "আমার ছোট মেয়ের জন্য নূরানী কায়দা কোর্সটি করেছি। শিক্ষিকা অনেক আন্তরিক এবং শিশুদের সাথে কীভাবে behave করতে হয় তা ভালো জানেন।",
    rating: 5,
    status: "approved",
    createdAt: new Date(),
  },
];

const siteStatsData = {
  totalStudents: 200,
  totalCountries: 12,
  totalTeachers: 35,
  totalCourses: 10,
  updatedAt: new Date(),
};

// ─────────────────────────────────────────────
// সিড ফাংশন
// ─────────────────────────────────────────────
async function seed() {
  try {
    await client.connect();
    console.log("Connected to MongoDB Atlas");
    const db = client.db(dbName);

    // ১. Courses
    const coursesCollection = db.collection("courses");
    await coursesCollection.deleteMany({}); // পুরনো ডাটা মুছে ফেলা হচ্ছে
    const coursesResult = await coursesCollection.insertMany(coursesData);
    console.log(`✅ ${coursesResult.insertedCount} courses inserted`);

    // ২. Teachers
    const teachersCollection = db.collection("teachers");
    await teachersCollection.deleteMany({});
    const teachersResult = await teachersCollection.insertMany(teachersData);
    console.log(`✅ ${teachersResult.insertedCount} teachers inserted`);

    // ৩. Results (Testimonials)
    const resultsCollection = db.collection("results");
    await resultsCollection.deleteMany({});
    const resultsResult = await resultsCollection.insertMany(resultsData);
    console.log(`✅ ${resultsResult.insertedCount} results inserted`);

    // ৪. Site Stats
    const statsCollection = db.collection("siteStats");
    await statsCollection.deleteMany({});
    const statsResult = await statsCollection.insertOne(siteStatsData);
    console.log(`✅ Site stats inserted`);

    console.log("🎉 Seeding completed successfully!");
  } catch (err) {
    console.error("❌ Seeding failed:", err.message);
  } finally {
    await client.close();
    process.exit(0);
  }
}

seed();