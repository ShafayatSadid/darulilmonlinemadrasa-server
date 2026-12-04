// routes/siteStats.js
const express = require("express");
const { getCollection } = require("../lib/db");
const { verifyToken, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// GET /site-stats — সবাই দেখতে পাবে (Public)
router.get("/", async (req, res) => {
  try {
    const collection = await getCollection("siteStats");
    let stats = await collection.findOne({});

    // যদি ডাটাবেসে কোনো ডাটা না থাকে, তবে ডিফল্ট ভ্যালু পাঠিয়ে দিবে
    if (!stats) {
      stats = {
        totalStudents: 200,
        totalCountries: 12,
        totalTeachers: 35,
        totalCourses: 10,
      };
    }

    res.send(stats);
  } catch (err) {
    console.error("GET /site-stats error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

// PUT /site-stats — অ্যাডমিন আপডেট করবে (Admin only)
router.put("/", verifyToken, requireAdmin, async (req, res) => {
  try {
    const { totalStudents, totalCountries, totalTeachers, totalCourses } = req.body;

    const collection = await getCollection("siteStats");
    
    // চেক করা হচ্ছে ডাটা আগে থেকে আছে কি না
    const existingStats = await collection.findOne({});

    const updateData = {
      totalStudents: Number(totalStudents) || 0,
      totalCountries: Number(totalCountries) || 0,
      totalTeachers: Number(totalTeachers) || 0,
      totalCourses: Number(totalCourses) || 0,
      updatedAt: new Date(),
    };

    if (existingStats) {
      // ডাটা থাকলে আপডেট হবে
      await collection.updateOne({ _id: existingStats._id }, { $set: updateData });
    } else {
      // ডাটা না থাকলে নতুন ইনসার্ট হবে
      await collection.insertOne(updateData);
    }

    const updated = await collection.findOne({});
    res.send({ message: "Site stats updated successfully", stats: updated });
  } catch (err) {
    console.error("PUT /site-stats error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

module.exports = router;