
const express = require("express");
const router = express.Router();

const {
    createProject,
    getProjects,
    updateProject,
    deleteProject,
} = require("../controllers/projectController");

const { protect } = require("../middleware/authMiddleware");

// All project routes require authentication
router.use(protect);

router.post("/", createProject);
router.get("/", getProjects);
router.put("/:id", updateProject);
router.delete("/:id", deleteProject);

module.exports = router;
