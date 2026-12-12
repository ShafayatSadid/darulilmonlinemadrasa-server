// routes/reviews.js
const express = require("express");
const { ObjectId } = require("mongodb");
const { getCollection } = require("../lib/db");
const { verifyToken, requireAdmin } = require("../middleware/auth");

const router = express.Router();

const ALLOWED_STATUS = ["pending", "approved", "rejected"];

// GET /reviews — সব review (Admin only)
router.get("/", verifyToken, requireAdmin, async (req, res) => {
  try {
    const { status, courseId } = req.query;
    const query = {};

    if (status) {
      if (!ALLOWED_STATUS.includes(status)) {
        return res.status(400).send({ message: "Invalid status" });
      }
      query.status = status;
    }

    if (courseId && ObjectId.isValid(courseId)) {
      query.courseId = new ObjectId(courseId);
    }

    const collection = await getCollection("reviews");
    const reviews = await collection.find(query).sort({ createdAt: -1 }).toArray();

    res.send(reviews);
  } catch (err) {
    console.error("GET /reviews error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

// GET /reviews/course/:courseId — নির্দিষ্ট কোর্সের approved review (Public)
router.get("/course/:courseId", async (req, res) => {
  try {
    const { courseId } = req.params;

    if (!ObjectId.isValid(courseId)) {
      return res.status(400).send({ message: "Invalid courseId" });
    }

    const collection = await getCollection("reviews");
    // শুধুমাত্র approved রিভিউগুলো পাবলিকলি দেখানো হবে
    const reviews = await collection
      .find({ courseId: new ObjectId(courseId), status: "approved" })
      .sort({ createdAt: -1 })
      .toArray();

    res.send(reviews);
  } catch (err) {
    console.error("GET /reviews/course/:courseId error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

// POST /reviews — নতুন review (Public)
router.post("/", async (req, res) => {
  try {
    const { courseId, studentName, rating, comment } = req.body;

    // Basic validation
    if (!courseId || !studentName || !comment) {
      return res.status(400).send({ message: "Missing required fields" });
    }

    if (!ObjectId.isValid(courseId)) {
      return res.status(400).send({ message: "Invalid courseId" });
    }

    let ratingNum = Number(rating) || 5;
    if (ratingNum < 1 || ratingNum > 5) ratingNum = 5;

    const newReview = {
      courseId: new ObjectId(courseId),
      studentName,
      rating: ratingNum,
      comment,
      status: "pending", // pending, approved, rejected
      createdAt: new Date(),
    };

    const collection = await getCollection("reviews");
    const result = await collection.insertOne(newReview);

    res.status(201).send({
      message: "Review submitted successfully. Waiting for admin approval.",
      insertedId: result.insertedId,
      review: { _id: result.insertedId, ...newReview },
    });
  } catch (err) {
    console.error("POST /reviews error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

// PATCH /reviews/:id/status — approve/reject review (Admin only)
router.patch("/:id/status", verifyToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid id" });
    }

    if (!status || !ALLOWED_STATUS.includes(status)) {
      return res.status(400).send({ message: "Invalid status" });
    }

    const collection = await getCollection("reviews");
    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { status } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: "Review not found" });
    }

    const updated = await collection.findOne({ _id: new ObjectId(id) });
    res.send({ message: `Review ${status}`, review: updated });
  } catch (err) {
    console.error("PATCH /reviews/:id/status error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

// DELETE /reviews/:id — review delete (Admin only)
router.delete("/:id", verifyToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid id" });
    }

    const collection = await getCollection("reviews");
    const result = await collection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).send({ message: "Review not found" });
    }

    res.send({ message: "Review deleted", deletedId: id });
  } catch (err) {
    console.error("DELETE /reviews/:id error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

// GET /reviews/my-reviews — লগইন করা স্টুডেন্টের রিভিউ (New)
router.get("/my-reviews", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id; // JWT থেকে ইউজার আইডি
    const collection = await getCollection("reviews");
    
    // শুধু ওই ইউজারের রিভিউগুলো দেখাবে
    const reviews = await collection
      .find({ userId: userId })
      .sort({ createdAt: -1 })
      .toArray();

    res.send(reviews);
  } catch (err) {
    console.error("GET /reviews/my-reviews error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

module.exports = router;