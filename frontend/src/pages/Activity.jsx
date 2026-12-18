
import { useEffect, useState } from "react";
import {
    Activity,
    FolderKanban,
    Rocket,
    ClipboardCheck,
    AlertTriangle,
    RefreshCw,
    Clock,
} from "lucide-react";
import api from "../services/api";

function ActivityPage() {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchActivities = async () => {
        try {
            setError("");
            const response = await api.get("/activities");
            setActivities(response.data.activities || []);
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to load activity history."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchActivities();
    }, []);

    const getIcon = (type) => {
        switch (type) {
            case "project":
                return <FolderKanban size={19} />;
            case "deployment":
                return <Rocket size={19} />;
            case "checklist":
                return <ClipboardCheck size={19} />;
            case "incident":
                return <AlertTriangle size={19} />;
            default:
                return <Activity size={19} />;
        }
    };

    const getClass = (type) => {
        return `activity-icon activity-${type}`;
    };

    const formatDate = (date) => {
        const value = new Date(date);

        return value.toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    if (loading) {
        return (
            <section className="dashboard-content">
                <div className="panel">Loading activity history...</div>
            </section>
        );
    }

    return (
        <section className="dashboard-content">
            <div className="welcome-section">
                <div>
                    <p className="eyebrow">WORKSPACE</p>
                    <h1>Activity History</h1>
                    <p className="welcome-description">
                        Track important actions and changes across your workspace.
                    </p>
                </div>

                <div className="project-folder-icon">
                    <Activity size={24} />
                </div>
            </div>

            {error && <div className="auth-error">{error}</div>}

            <div className="panel activity-panel">
                <div className="panel-header">
                    <div>
                        <h3>Recent Activities</h3>
                        <p>{activities.length} activities recorded</p>
                    </div>

                    <button
                        className="project-action"
                        onClick={fetchActivities}
                        title="Refresh activities"
                    >
                        <RefreshCw size={17} />
                    </button>
                </div>

                {activities.length === 0 ? (
                    <div className="project-empty">
                        <Activity size={34} />
                        <h3>No activity recorded</h3>
                        <p>Workspace activities will appear here.</p>
                    </div>
                ) : (
                    <div className="activity-list">
                        {activities.map((item) => (
                            <div className="activity-item" key={item._id}>
                                <div className={getClass(item.entityType)}>
                                    {getIcon(item.entityType)}
                                </div>

                                <div className="activity-details">
                                    <div className="activity-heading">
                                        <h4>{item.action}</h4>
                                        <span className={`activity-type ${item.entityType}`}>
                                            {item.entityType}
                                        </span>
                                    </div>

                                    <p>{item.description}</p>

                                    <div className="activity-meta">
                                        <span>
                                            <FolderKanban size={13} />
                                            {item.project?.name || "Project"}
                                        </span>

                                        <span>
                                            <Clock size={13} />
                                            {formatDate(item.createdAt)}
                                        </span>

                                        <span>{item.user?.name || "User"}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

export default ActivityPage;
