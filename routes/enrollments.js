// routes/enrollments.js
const express = require("express");
const { ObjectId } = require("mongodb");
const { getCollection } = require("../lib/db");
const { verifyToken, requireAdmin } = require("../middleware/auth");

const router = express.Router();

const ALLOWED_METHODS = ["bkash", "nagad", "rocket", "bank"];

// GET /enrollments — সব enrollment (Admin only)
router.get("/", verifyToken, requireAdmin, async (req, res) => {
  try {
    const { status, courseId } = req.query;
    const query = {};

    if (status) query.status = status;
    if (courseId && ObjectId.isValid(courseId)) query.courseId = new ObjectId(courseId);

    const collection = await getCollection("enrollments");
    const enrollments = await collection.find(query).sort({ createdAt: -1 }).toArray();

    res.send(enrollments);
  } catch (err) {
    console.error("GET /enrollments error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

// GET /enrollments/my-courses — লগইন করা স্টুডেন্টের কোর্স (New)
router.get("/my-courses", verifyToken, async (req, res) => {
  try {
    const userId = req.user.id; // Better-Auth JWT থেকে ইউজার আইডি
    const collection = await getCollection("enrollments");
    
    // শুধু verified এনরোলমেন্টগুলো দেখাবে
    const enrollments = await collection
      .find({ userId: userId, status: "verified" })
      .sort({ createdAt: -1 })
      .toArray();

    res.send(enrollments);
  } catch (err) {
    console.error("GET /enrollments/my-courses error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

// GET /enrollments/:id — একটা enrollment (Admin only)
router.get("/:id", verifyToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid id" });
    }

    const collection = await getCollection("enrollments");
    const enrollment = await collection.findOne({ _id: new ObjectId(id) });

    if (!enrollment) {
      return res.status(404).send({ message: "Enrollment not found" });
    }

    res.send(enrollment);
  } catch (err) {
    console.error("GET /enrollments/:id error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

// POST /enrollments — নতুন enrollment (Public)
router.post("/", async (req, res) => {
  try {
    const {
      studentName,
      studentEmail,
      studentPhone,
      country,
      courseId,
      courseName,
      paymentMethod,
      transactionId,
      amount,
      userId, 
      paymentType, // 'full' অথবা 'monthly'
    } = req.body;

    // Basic validation
    if (!studentName || !studentEmail || !studentPhone || !courseId) {
      return res.status(400).send({ message: "Missing required fields" });
    }

    if (!ObjectId.isValid(courseId)) {
      return res.status(400).send({ message: "Invalid courseId" });
    }

    // যদি ফুল পেমেন্ট হয়, তবে ট্রানজেকশন আইডি বাধ্যতামূলক
    if (paymentType === "full" && !transactionId) {
      return res.status(400).send({ message: "Transaction ID required for full payment" });
    }

    if (paymentMethod && !ALLOWED_METHODS.includes(paymentMethod.toLowerCase())) {
      return res.status(400).send({ message: "Invalid payment method" });
    }

    const collection = await getCollection("enrollments");

    // Generate Unique Enrollment ID (Simple format: DILM-YYYY-XXXX)
    const count = await collection.countDocuments();
    const year = new Date().getFullYear();
    const serial = (count + 1).toString().padStart(4, "0");
    const enrollmentId = `DILM-${year}-${serial}`;

    const newEnrollment = {
      enrollmentId,
      userId: userId || null,
      studentName,
      studentEmail,
      studentPhone,
      country: country || "",
      courseId: new ObjectId(courseId),
      courseName: courseName || "",
      paymentType: paymentType || "full", // 'full' বা 'monthly'
      paymentMethod: paymentType === "full" ? (paymentMethod ? paymentMethod.toLowerCase() : "bkash") : null,
      transactionId: paymentType === "full" ? transactionId : null,
      amount: paymentType === "full" ? (Number(amount) || 0) : 0,
      status: "pending", // pending, verified, rejected
      createdAt: new Date(),
      verifiedAt: null,
    };

    const result = await collection.insertOne(newEnrollment);

    res.status(201).send({
      message: "Enrollment submitted successfully. Please wait for admin verification.",
      insertedId: result.insertedId,
      enrollment: { _id: result.insertedId, ...newEnrollment },
    });
  } catch (err) {
    console.error("POST /enrollments error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

// PATCH /enrollments/:id/verify — পেমেন্ট ভেরিফাই করা (Admin only)
router.patch("/:id/verify", verifyToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid id" });
    }

    const collection = await getCollection("enrollments");
    
    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      { 
        $set: { 
          status: "verified",
          verifiedAt: new Date()
        } 
      }
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: "Enrollment not found" });
    }

    const updated = await collection.findOne({ _id: new ObjectId(id) });

    // TODO: Resend Email পাঠানোর লজিক
    
    res.send({ message: "Payment verified successfully", enrollment: updated });
  } catch (err) {
    console.error("PATCH /enrollments/:id/verify error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

// PATCH /enrollments/:id/reject — পেমেন্ট রিজেক্ট করা (Admin only)
router.patch("/:id/reject", verifyToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid id" });
    }

    const collection = await getCollection("enrollments");
    
    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      { 
        $set: { 
          status: "rejected",
          verifiedAt: null 
        } 
      }
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: "Enrollment not found" });
    }

    const updated = await collection.findOne({ _id: new ObjectId(id) });

    res.send({ message: "Payment rejected", enrollment: updated });
  } catch (err) {
    console.error("PATCH /enrollments/:id/reject error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

module.exports = router;