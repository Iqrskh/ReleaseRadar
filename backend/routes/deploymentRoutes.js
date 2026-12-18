
const express = require("express");
const router = express.Router();

const {
    createDeployment,
    getDeployments,
    updateDeploymentStatus,
} = require("../controllers/deploymentController");

const { protect } = require("../middleware/authMiddleware");

router.use(protect);

router.post("/", createDeployment);
router.get("/", getDeployments);
router.patch("/:id/status", updateDeploymentStatus);

module.exports = router;
