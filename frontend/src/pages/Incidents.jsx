
import { useEffect, useState } from "react";
import {
    AlertTriangle,
    Plus,
    RefreshCw,
    ShieldAlert,
    Clock,
} from "lucide-react";
import api from "../services/api";

function Incidents() {
    const [incidents, setIncidents] = useState([]);
    const [projects, setProjects] = useState([]);
    const [deployments, setDeployments] = useState([]);

    const [form, setForm] = useState({
        project: "",
        deployment: "",
        title: "",
        description: "",
        severity: "medium",
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchData = async () => {
        try {
            setError("");

            const [incidentResponse, projectResponse, deploymentResponse] =
                await Promise.all([
                    api.get("/incidents"),
                    api.get("/projects"),
                    api.get("/deployments"),
                ]);

            const projectData = projectResponse.data.projects || [];
            const deploymentData = deploymentResponse.data.deployments || [];

            setIncidents(incidentResponse.data.incidents || []);
            setProjects(projectData);
            setDeployments(deploymentData);

            setForm((current) => ({
                ...current,
                project: current.project || projectData[0]?._id || "",
            }));
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load incidents.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((current) => ({
            ...current,
            [name]: value,
            ...(name === "project" ? { deployment: "" } : {}),
        }));
    };

    const createIncident = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const payload = {
                project: form.project,
                title: form.title.trim(),
                description: form.description.trim(),
                severity: form.severity,
            };

            if (form.deployment) {
                payload.deployment = form.deployment;
            }

            await api.post("/incidents", payload);

            setForm((current) => ({
                ...current,
                deployment: "",
                title: "",
                description: "",
                severity: "medium",
            }));

            setSuccess("Incident reported successfully.");
            await fetchData();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to report incident.");
        } finally {
            setSaving(false);
        }
    };

    const updateStatus = async (incidentId, status) => {
        try {
            setError("");
            setSuccess("");

            await api.patch(`/incidents/${incidentId}/status`, { status });

            setSuccess("Incident status updated.");
            await fetchData();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to update status.");
        }
    };

    const availableDeployments = deployments.filter(
        (deployment) =>
            deployment.project?._id === form.project ||
            deployment.project === form.project
    );

    const openCount = incidents.filter(
        (incident) => incident.status === "open"
    ).length;

    const progressCount = incidents.filter(
        (incident) => incident.status === "in-progress"
    ).length;

    const resolvedCount = incidents.filter(
        (incident) =>
            incident.status === "resolved" || incident.status === "closed"
    ).length;

    const formatDate = (date) =>
        new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });

    if (loading) {
        return (
            <section className="dashboard-content">
                <div className="panel">Loading incidents...</div>
            </section>
        );
    }

    return (
        <section className="dashboard-content">
            <div className="welcome-section">
                <div>
                    <p className="eyebrow">WORKSPACE</p>
                    <h1>Incident Management</h1>
                    <p className="welcome-description">
                        Report, track and manage application incidents.
                    </p>
                </div>

                <div className="project-folder-icon">
                    <ShieldAlert size={24} />
                </div>
            </div>

            {error && <div className="auth-error">{error}</div>}
            {success && <div className="incident-success">{success}</div>}

            <div className="incident-stats">
                <div className="panel incident-stat-card">
                    <AlertTriangle size={22} />
                    <p>Open Incidents</p>
                    <h2>{openCount}</h2>
                </div>

                <div className="panel incident-stat-card">
                    <Clock size={22} />
                    <p>In Progress</p>
                    <h2>{progressCount}</h2>
                </div>

                <div className="panel incident-stat-card">
                    <ShieldAlert size={22} />
                    <p>Resolved / Closed</p>
                    <h2>{resolvedCount}</h2>
                </div>
            </div>

            <div className="panel incident-form-panel">
                <div className="panel-header">
                    <div>
                        <h3>Report an Incident</h3>
                        <p>Provide details about the issue.</p>
                    </div>
                    <AlertTriangle size={21} className="panel-icon" />
                </div>

                {projects.length === 0 ? (
                    <div className="project-empty">
                        <p>Create a project before reporting an incident.</p>
                    </div>
                ) : (
                    <form className="incident-form" onSubmit={createIncident}>
                        <div className="incident-form-grid">
                            <div className="incident-field">
                                <label>Project *</label>
                                <select
                                    name="project"
                                    value={form.project}
                                    onChange={handleChange}
                                    required
                                >
                                    {projects.map((project) => (
                                        <option key={project._id} value={project._id}>
                                            {project.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="incident-field">
                                <label>Related Deployment (Optional)</label>
                                <select
                                    name="deployment"
                                    value={form.deployment}
                                    onChange={handleChange}
                                >
                                    <option value="">No deployment selected</option>
                                    {availableDeployments.map((deployment) => (
                                        <option key={deployment._id} value={deployment._id}>
                                            {deployment.version} - {deployment.environment}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="incident-field">
                                <label>Incident Title *</label>
                                <input
                                    name="title"
                                    value={form.title}
                                    onChange={handleChange}
                                    placeholder="e.g. Database connection failure"
                                    maxLength={150}
                                    required
                                />
                            </div>

                            <div className="incident-field">
                                <label>Severity</label>
                                <select
                                    name="severity"
                                    value={form.severity}
                                    onChange={handleChange}
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                    <option value="critical">Critical</option>
                                </select>
                            </div>

                            <div className="incident-field incident-description">
                                <label>Description *</label>
                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="Describe the incident and its impact..."
                                    rows={4}
                                    maxLength={2000}
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={saving || !form.project}
                        >
                            <Plus size={17} />
                            {saving ? "Reporting..." : "Report Incident"}
                        </button>
                    </form>
                )}
            </div>

            <div className="panel incident-list-panel">
                <div className="panel-header">
                    <div>
                        <h3>Reported Incidents</h3>
                        <p>{incidents.length} incident(s) recorded</p>
                    </div>

                    <button
                        className="project-action"
                        onClick={fetchData}
                        title="Refresh incidents"
                    >
                        <RefreshCw size={17} />
                    </button>
                </div>

                {incidents.length === 0 ? (
                    <div className="project-empty">
                        <ShieldAlert size={32} />
                        <h3>No incidents reported</h3>
                        <p>Your reported incidents will appear here.</p>
                    </div>
                ) : (
                    <div className="incident-list">
                        {incidents.map((incident) => (
                            <div className="incident-item" key={incident._id}>
                                <div className="incident-item-main">
                                    <div className="incident-item-heading">
                                        <h4>{incident.title}</h4>
                                        <span
                                            className={`incident-severity ${incident.severity}`}
                                        >
                                            {incident.severity}
                                        </span>
                                    </div>

                                    <p className="incident-description-text">
                                        {incident.description}
                                    </p>

                                    <div className="incident-meta">
                                        <span>{incident.project?.name || "Project"}</span>
                                        <span>{formatDate(incident.createdAt)}</span>
                                        {incident.deployment?.version && (
                                            <span>{incident.deployment.version}</span>
                                        )}
                                    </div>
                                </div>

                                <div className="incident-status-control">
                                    <label>Status</label>
                                    <select
                                        value={incident.status}
                                        onChange={(e) =>
                                            updateStatus(incident._id, e.target.value)
                                        }
                                    >
                                        <option value="open">Open</option>
                                        <option value="in-progress">In Progress</option>
                                        <option value="resolved">Resolved</option>
                                        <option value="closed">Closed</option>
                                    </select>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

export default Incidents;
