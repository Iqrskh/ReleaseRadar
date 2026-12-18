
const express = require("express");
const router = express.Router();

const {
    createIncident,
    getIncidents,
    updateIncidentStatus,
} = require("../controllers/incidentController");

const { protect } = require("../middleware/authMiddleware");

// All incident routes require authentication
router.use(protect);

router.post("/", createIncident);
router.get("/", getIncidents);
router.patch("/:id/status", updateIncidentStatus);

module.exports = router;
