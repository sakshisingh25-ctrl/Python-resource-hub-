const cors = require("cors");
const express = require("express");
const dashboardRoutes = require("./routes/dashboardRoutes");
const chapterRoutes = require("./routes/chapterRoutes");
const app = express()
app.use(cors());
app.use(express.json());
app.use("/dashboard", dashboardRoutes);
const resourceRoutes = require("./routes/resourceRoutes");
app.use("/resources", resourceRoutes);
const resourceChapters = require("./routes/chapterRoutes");
app.use("/chapters", resourceChapters);
const authRoutes = require("./routes/authRoutes");
app.use("/auth", authRoutes);
app.get("/", (req, res) => {
    res.json({ message: "Welcome to python resource hub API", status: "success", project: "python resource hub" })
})
const likeRoutes = require("./routes/likeRoutes");
app.use("/resources", likeRoutes);
app.use("/chapters", chapterRoutes);
const learningRoutes=require("./routes/learningRoutes")
app.use("/learning", learningRoutes);
app.listen(5000, () => {
    console.log("server is ready");
});