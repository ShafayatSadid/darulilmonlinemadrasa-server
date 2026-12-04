// routes/courses.js
const express = require("express");
const { ObjectId } = require("mongodb");
const { getCollection } = require("../lib/db");
const { verifyToken, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// GET /courses — সব course
router.get("/", async (req, res) => {
  try {
    const { featured, active } = req.query;
    const query = {};

    if (featured === "true") query.featured = true;
    if (active === "true") query.isActive = true;

    const collection = await getCollection("courses");
    const courses = await collection.find(query).sort({ createdAt: -1 }).toArray();

    res.send(courses);
  } catch (err) {
    console.error("GET /courses error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

// GET /courses/slug/:slug — একটি course (slug দিয়ে)
// এটি ফ্রন্টএন্ডের SEO ফ্রেন্ডলি URL-এর জন্য কাজে লাগবে
router.get("/slug/:slug", async (req, res) => {
  try {
    const { slug } = req.params;

    const collection = await getCollection("courses");
    const course = await collection.findOne({ slug });

    if (!course) {
      return res.status(404).send({ message: "Course not found" });
    }

    res.send(course);
  } catch (err) {
    console.error("GET /courses/slug/:slug error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

// GET /courses/:id — একটি course (ID দিয়ে)
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid id" });
    }

    const collection = await getCollection("courses");
    const course = await collection.findOne({ _id: new ObjectId(id) });

    if (!course) {
      return res.status(404).send({ message: "Course not found" });
    }

    res.send(course);
  } catch (err) {
    console.error("GET /courses/:id error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

// POST /courses — নতুন course
router.post("/", verifyToken, requireAdmin, async (req, res) => {
  try {
    const {
      name,
      slug,
      aboutCourse,
      courseOutline,
      aboutTeacher,
      teacherProfile,
      registrationFee,
      currency,
      duration,
      image,
      featured,
      isActive,
    } = req.body;

    // Basic validation
    if (!name || !slug) {
      return res.status(400).send({ message: "Name and slug are required" });
    }

    const newCourse = {
      name,
      slug,
      aboutCourse: aboutCourse || "",
      // courseOutline যেন অবশ্যই একটি অ্যারে হয়
      courseOutline: Array.isArray(courseOutline) ? courseOutline : [],
      aboutTeacher: aboutTeacher || "",
      teacherProfile: teacherProfile || "",
      registrationFee: Number(registrationFee) || 0,
      currency: currency || "BDT",
      duration: duration || "",
      image: image || "",
      featured: Boolean(featured),
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      createdAt: new Date(),
    };

    const collection = await getCollection("courses");
    const result = await collection.insertOne(newCourse);

    res.status(201).send({
      message: "Course created",
      insertedId: result.insertedId,
      course: { _id: result.insertedId, ...newCourse },
    });
  } catch (err) {
    console.error("POST /courses error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

// PATCH /courses/:id — update
router.patch("/:id", verifyToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid id" });
    }

    const allowed = [
      "name",
      "slug",
      "aboutCourse",
      "courseOutline",
      "aboutTeacher",
      "teacherProfile",
      "registrationFee",
      "currency",
      "duration",
      "image",
      "featured",
      "isActive",
    ];

    const updateDoc = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updateDoc[key] = req.body[key];
    }

    // Type Conversion & Validation
    if (updateDoc.featured !== undefined) updateDoc.featured = Boolean(updateDoc.featured);
    if (updateDoc.isActive !== undefined) updateDoc.isActive = Boolean(updateDoc.isActive);
    if (updateDoc.registrationFee !== undefined) updateDoc.registrationFee = Number(updateDoc.registrationFee);
    if (updateDoc.courseOutline !== undefined && !Array.isArray(updateDoc.courseOutline)) {
      return res.status(400).send({ message: "courseOutline must be an array" });
    }

    const collection = await getCollection("courses");
    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateDoc }
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: "Course not found" });
    }

    const updated = await collection.findOne({ _id: new ObjectId(id) });
    res.send({ message: "Course updated", course: updated });
  } catch (err) {
    console.error("PATCH /courses/:id error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

// DELETE /courses/:id
router.delete("/:id", verifyToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid id" });
    }

    const collection = await getCollection("courses");
    const result = await collection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).send({ message: "Course not found" });
    }

    res.send({ message: "Course deleted", deletedId: id });
  } catch (err) {
    console.error("DELETE /courses/:id error:", err);
    res.status(500).send({ message: "Server error" });
  }
});

module.exports = router;