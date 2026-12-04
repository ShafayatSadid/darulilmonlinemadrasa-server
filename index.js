// index.js
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { connectDB } = require("./lib/db");

const coursesRouter = require("./routes/courses");
const teachersRouter = require("./routes/teachers");
const blogsRouter = require("./routes/blogs");
const booksRouter = require("./routes/books");
const dailyContentRouter = require("./routes/dailyContent");
const studentsRouter = require("./routes/students");
const resultsRouter = require("./routes/results");
const enrollmentsRouter = require("./routes/enrollments");
const reviewsRouter = require("./routes/reviews");
const siteStatsRouter = require("./routes/siteStats");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.send({ message: "Darul Ilm Online Madrasa server running" });
});

// Routes
app.use("/courses", coursesRouter);
app.use("/teachers", teachersRouter);
app.use("/blogs", blogsRouter);
app.use("/books", booksRouter);
app.use("/daily-content", dailyContentRouter);
app.use("/students", studentsRouter);
app.use("/results", resultsRouter);
app.use("/enrollments", enrollmentsRouter);
app.use("/reviews", reviewsRouter);
app.use("/site-stats", siteStatsRouter);

// Connect DB, তারপর listen
connectDB()
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("DB connection failed:", err);
    process.exit(1);
  });

module.exports = app;