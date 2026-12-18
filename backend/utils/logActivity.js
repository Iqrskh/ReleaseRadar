const ActivityLog = require("../models/ActivityLog");

const logActivity = async ({
    user,
    project,
    action,
    description,
    entityType,
    entityId,
}) => {
    try {
        await ActivityLog.create({
            user,
            project,
            action,
            description,
            entityType,
            entityId,
        });
    } catch (error) {
        console.error("Activity logging failed:", error.message);
    }
};

module.exports = logActivity;