
const express = require("express");
const router = express.Router();

const {
    createChecklistItem,
    getChecklist,
    updateChecklistItem,
    deleteChecklistItem,
} = require("../controllers/checklistController");

const { protect } = require("../middleware/authMiddleware");

router.use(protect);

// Create checklist item
router.post("/:deploymentId", createChecklistItem);

// Get checklist and readiness score
router.get("/:deploymentId", getChecklist);

// Update checklist item
router.patch("/:deploymentId/:itemId", updateChecklistItem);

// Delete checklist item
router.delete("/:deploymentId/:itemId", deleteChecklistItem);

module.exports = router;
