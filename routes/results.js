// routes/results.js
const express = require("express");
const { ObjectId } = require("mongodb");
const { getCollection } = require("../lib/db");
const { verifyToken, requireAdmin } = require("../middleware/auth");

const router = express.Router();

const ALLOWED_STATUS = ["pending", "approved", "rejected"];

// GET /results — সব approved result (Public)
router.get("/", async (req, res) => {
  try {
    const collection = await getCollection("results");
    // পাবলিকলি শুধু approved রিভিউগুলো দেখানো হবে
    const results = await collection
      .find({ status: "approved" })
      .sort({ createdAt: -1 })
      .toArray();

    res.send(results);
  } catch (err) {
    console.error("GET /results error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

// GET /results/:id — একটা result
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid id" });
    }

    const collection = await getCollection("results");
    const result = await collection.findOne({ _id: new ObjectId(id) });

    if (!result) {
      return res.status(404).send({ message: "Result not found" });
    }

    res.send(result);
  } catch (err) {
    console.error("GET /results/:id error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

// POST /results — নতুন result (Admin only)
router.post("/", verifyToken, requireAdmin, async (req, res) => {
  try {
    const { studentName, studentImage, courseName, comment, rating } = req.body;

    let ratingNum = rating !== undefined ? Number(rating) : 5;
    if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      ratingNum = 5;
    }

    const newResult = {
      studentName,
      studentImage: studentImage || "",
      courseName: courseName || "",
      comment: comment || "",
      rating: ratingNum,
      status: "pending", // pending, approved, rejected
      createdAt: new Date(),
    };

    const collection = await getCollection("results");
    const result = await collection.insertOne(newResult);

    res.status(201).send({
      message: "Result created",
      insertedId: result.insertedId,
      result: { _id: result.insertedId, ...newResult },
    });
  } catch (err) {
    console.error("POST /results error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

// PATCH /results/:id/status — approve/reject result (Admin only)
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

    const collection = await getCollection("results");
    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { status } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: "Result not found" });
    }

    const updated = await collection.findOne({ _id: new ObjectId(id) });
    res.send({ message: `Result ${status}`, result: updated });
  } catch (err) {
    console.error("PATCH /results/:id/status error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

// PATCH /results/:id — update (Admin only)
router.patch("/:id", verifyToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid id" });
    }

    const allowed = ["studentName", "studentImage", "courseName", "comment", "rating"];

    const updateDoc = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updateDoc[key] = req.body[key];
    }

    if (updateDoc.rating !== undefined) {
      let ratingNum = Number(updateDoc.rating);
      if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
        ratingNum = 5;
      }
      updateDoc.rating = ratingNum;
    }

    const collection = await getCollection("results");
    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateDoc }
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: "Result not found" });
    }

    const updated = await collection.findOne({ _id: new ObjectId(id) });
    res.send({ message: "Result updated", result: updated });
  } catch (err) {
    console.error("PATCH /results/:id error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

// DELETE /results/:id — delete (Admin only)
router.delete("/:id", verifyToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid id" });
    }

    const collection = await getCollection("results");
    const result = await collection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).send({ message: "Result not found" });
    }

    res.send({ message: "Result deleted", deletedId: id });
  } catch (err) {
    console.error("DELETE /results/:id error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

module.exports = router;