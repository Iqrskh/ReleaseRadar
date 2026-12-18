
import { useEffect, useState } from "react";
import {
    ClipboardCheck,
    Plus,
    Trash2,
    CheckCircle,
    Circle,
    Rocket,
} from "lucide-react";
import api from "../services/api";

function Readiness() {
    const [deployments, setDeployments] = useState([]);
    const [selectedDeployment, setSelectedDeployment] = useState("");
    const [checklist, setChecklist] = useState([]);
    const [readiness, setReadiness] = useState(0);
    const [newItem, setNewItem] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDeployments = async () => {
        try {
            const response = await api.get("/deployments");
            const data = response.data.deployments || [];

            setDeployments(data);

            if (data.length > 0) {
                setSelectedDeployment((current) => current || data[0]._id);
            }
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load deployments.");
        } finally {
            setLoading(false);
        }
    };

    const fetchChecklist = async (deploymentId) => {
        if (!deploymentId) return;

        try {
            setError("");
            const response = await api.get(`/checklists/${deploymentId}`);

            setChecklist(response.data.items || []);
            setReadiness(response.data.readinessScore || 0);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load checklist.");
            setChecklist([]);
            setReadiness(0);
        }
    };

    useEffect(() => {
        fetchDeployments();
    }, []);

    useEffect(() => {
        if (selectedDeployment) {
            fetchChecklist(selectedDeployment);
        } else {
            setChecklist([]);
            setReadiness(0);
        }
    }, [selectedDeployment]);

    const addItem = async (e) => {
        e.preventDefault();

        if (!newItem.trim() || !selectedDeployment) return;

        try {
            await api.post(`/checklists/${selectedDeployment}`, {
                title: newItem.trim(),
            });

            setNewItem("");
            await fetchChecklist(selectedDeployment);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to add checklist item.");
        }
    };

    const toggleItem = async (item) => {
        try {
            await api.patch(
                `/checklists/${selectedDeployment}/${item._id}`,
                { isCompleted: !item.isCompleted }
            );

            await fetchChecklist(selectedDeployment);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to update checklist item.");
        }
    };

    const deleteItem = async (itemId) => {
        if (!window.confirm("Delete this checklist item?")) return;

        try {
            await api.delete(
                `/checklists/${selectedDeployment}/${itemId}`
            );

            await fetchChecklist(selectedDeployment);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to delete checklist item.");
        }
    };

    const completed = checklist.filter((item) => item.isCompleted).length;
    const pending = checklist.length - completed;

    if (loading) {
        return (
            <section className="dashboard-content">
                <div className="panel">Loading deployments...</div>
            </section>
        );
    }

    return (
        <section className="dashboard-content">
            <div className="welcome-section">
                <div>
                    <p className="eyebrow">WORKSPACE</p>
                    <h1>Deployment Readiness</h1>
                    <p className="welcome-description">
                        Verify deployment requirements before releasing your application.
                    </p>
                </div>

                <div className="project-folder-icon">
                    <ClipboardCheck size={24} />
                </div>
            </div>

            {error && <div className="auth-error">{error}</div>}

            {deployments.length === 0 ? (
                <div className="panel project-empty">
                    <Rocket size={35} />
                    <h3>No deployments available</h3>
                    <p>Create a deployment before adding readiness checks.</p>
                </div>
            ) : (
                <>
                    <div className="panel readiness-selector">
                        <label htmlFor="deployment-select">Select Deployment</label>

                        <select
                            id="deployment-select"
                            value={selectedDeployment}
                            onChange={(e) => setSelectedDeployment(e.target.value)}
                        >
                            {deployments.map((deployment) => (
                                <option key={deployment._id} value={deployment._id}>
                                    {deployment.version} - {deployment.project?.name || "Project"} ({deployment.environment})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="readiness-overview">
                        <div className="panel readiness-main-card">
                            <div className="panel-header">
                                <div>
                                    <h3>Readiness Score</h3>
                                    <p>Checklist completion progress</p>
                                </div>
                                <ClipboardCheck size={22} className="panel-icon" />
                            </div>

                            <div className="readiness-value">
                                {readiness}<span>%</span>
                            </div>

                            <div className="progress-track">
                                <div
                                    className="progress-fill"
                                    style={{ width: `${readiness}%` }}
                                />
                            </div>

                            <p className="readiness-caption">
                                {completed} of {checklist.length} checks completed
                            </p>
                        </div>

                        <div className="panel readiness-count-card">
                            <div className="stat-icon green">
                                <CheckCircle size={21} />
                            </div>
                            <p>Completed</p>
                            <h2>{completed}</h2>
                        </div>

                        <div className="panel readiness-count-card">
                            <div className="stat-icon orange">
                                <Circle size={21} />
                            </div>
                            <p>Pending</p>
                            <h2>{pending}</h2>
                        </div>
                    </div>

                    <div className="panel checklist-panel">
                        <div className="panel-header">
                            <div>
                                <h3>Deployment Checklist</h3>
                                <p>Manage your pre-deployment requirements.</p>
                            </div>
                            <ClipboardCheck size={21} className="panel-icon" />
                        </div>

                        <form className="checklist-add-form" onSubmit={addItem}>
                            <input
                                type="text"
                                placeholder="Add a new checklist item..."
                                value={newItem}
                                onChange={(e) => setNewItem(e.target.value)}
                                maxLength={200}
                                required
                            />

                            <button
                                type="submit"
                                className="primary-button"
                                disabled={!newItem.trim()}
                            >
                                <Plus size={17} /> Add Check
                            </button>
                        </form>

                        {checklist.length === 0 ? (
                            <div className="project-empty">
                                <ClipboardCheck size={32} />
                                <h3>No checklist items</h3>
                                <p>Add your first deployment readiness check.</p>
                            </div>
                        ) : (
                            <div className="checklist-items">
                                {checklist.map((item) => (
                                    <div className="checklist-item" key={item._id}>
                                        <button
                                            className={`checklist-toggle ${item.isCompleted ? "completed" : ""
                                                }`}
                                            onClick={() => toggleItem(item)}
                                            title="Toggle completion"
                                        >
                                            {item.isCompleted ? (
                                                <CheckCircle size={21} />
                                            ) : (
                                                <Circle size={21} />
                                            )}
                                        </button>

                                        <span
                                            className={
                                                item.isCompleted ? "checklist-done" : ""
                                            }
                                        >
                                            {item.title}
                                        </span>

                                        <span
                                            className={`checklist-label ${item.isCompleted ? "done" : "waiting"
                                                }`}
                                        >
                                            {item.isCompleted ? "Completed" : "Pending"}
                                        </span>

                                        <button
                                            className="project-action delete"
                                            onClick={() => deleteItem(item._id)}
                                            title="Delete checklist item"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}
        </section>
    );
}

export default Readiness;
