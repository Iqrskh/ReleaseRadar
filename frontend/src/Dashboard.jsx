import { useState, useEffect } from "react";
import {
    FolderKanban,
    Rocket,
    ClipboardCheck,
    AlertTriangle,
    Activity,
    TrendingUp,
    CheckCircle,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import api from "./services/api";
import { useAuth } from "./context/AuthContext";

function Dashboard() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [projects, setProjects] = useState([]);
    const [deployments, setDeployments] = useState([]);
    const [incidents, setIncidents] = useState([]);
    const [readiness, setReadiness] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboardData = async () => {
            setLoading(true);
            setError("");

            const results = await Promise.allSettled([
                api.get("/projects"),
                api.get("/deployments"),
                api.get("/incidents"),
            ]);

            const errors = [];

            if (results[0].status === "fulfilled") {
                setProjects(results[0].value.data.projects || []);
            } else {
                errors.push("Projects");
                console.error(results[0].reason);
            }

            if (results[1].status === "fulfilled") {
                const deploymentData =
                    results[1].value.data.deployments || [];

                setDeployments(deploymentData);

                if (deploymentData.length > 0) {
                    try {
                        const checklist = await api.get(
                            `/checklists/${deploymentData[0]._id}`
                        );

                        setReadiness(
                            checklist.data.readinessScore || 0
                        );
                    } catch (err) {
                        console.error("Readiness API:", err);
                        setReadiness(0);
                    }
                } else {
                    setReadiness(0);
                }
            } else {
                errors.push("Deployments");
                console.error(results[1].reason);
            }

            if (results[2].status === "fulfilled") {
                setIncidents(results[2].value.data.incidents || []);
            } else {
                errors.push("Incidents");
                console.error(results[2].reason);
            }

            if (errors.length > 0) {
                setError(
                    `Unable to load: ${errors.join(", ")}. Please check the backend.`
                );
            }

            setLoading(false);
        };

        fetchDashboardData();
    }, []);

    const successful = deployments.filter(
        (d) => d.status === "successful"
    ).length;

    const openIncidents = incidents.filter(
        (i) => ["open", "in-progress"].includes(i.status)
    ).length;

    const stats = [
        {
            title: "Total Projects",
            value: projects.length,
            icon: FolderKanban,
            color: "purple",
        },
        {
            title: "Total Deployments",
            value: deployments.length,
            icon: Rocket,
            color: "blue",
        },
        {
            title: "Successful Deployments",
            value: successful,
            icon: CheckCircle,
            color: "green",
        },
        {
            title: "Open Incidents",
            value: openIncidents,
            icon: AlertTriangle,
            color: "orange",
        },
    ];

    return (
        <section className="dashboard-content">

            <div className="welcome-section">
                <div>
                    <p className="eyebrow">OVERVIEW</p>

                    <h1>
                        Welcome back, {user?.name || "Developer"} 👋
                    </h1>

                    <p className="welcome-description">
                        Here's what's happening with your deployments today.
                    </p>
                </div>

                <button
                    className="primary-button"
                    onClick={() => navigate("/deployments")}
                >
                    <Rocket size={17} />
                    New Deployment
                </button>
            </div>

            {loading ? (
                <div className="panel">Loading dashboard...</div>
            ) : (
                <>
                    {error && (
                        <div className="auth-error">{error}</div>
                    )}

                    <div className="stats-grid">
                        {stats.map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <div className="stat-card" key={stat.title}>
                                    <div className="stat-top">
                                        <span>{stat.title}</span>

                                        <div className={`stat-icon ${stat.color}`}>
                                            <Icon size={20} />
                                        </div>
                                    </div>

                                    <h2>{stat.value}</h2>

                                    <p>
                                        <TrendingUp size={14} />
                                        Live workspace data
                                    </p>
                                </div>
                            );
                        })}
                    </div>

                    <div className="dashboard-grid">

                        {/* Recent Deployments */}
                        <section className="panel deployment-panel">
                            <div className="panel-header">
                                <div>
                                    <h3>Recent Deployments</h3>
                                    <p>Latest deployment activity</p>
                                </div>
                            </div>

                            <div className="table-wrapper">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>VERSION</th>
                                            <th>PROJECT</th>
                                            <th>ENVIRONMENT</th>
                                            <th>STATUS</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {deployments.length === 0 ? (
                                            <tr>
                                                <td colSpan="4">
                                                    No deployments found.
                                                </td>
                                            </tr>
                                        ) : (
                                            deployments.slice(0, 5).map((d) => (
                                                <tr key={d._id}>
                                                    <td>
                                                        <strong>{d.version}</strong>
                                                    </td>

                                                    <td>
                                                        {d.project?.name || "Project"}
                                                    </td>

                                                    <td>
                                                        <span className="environment">
                                                            {d.environment}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <span className={`status ${d.status}`}>
                                                            {d.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        {/* Deployment Readiness */}
                        <section className="panel readiness-panel">
                            <div className="panel-header">
                                <div>
                                    <h3>Deployment Readiness</h3>
                                    <p>Latest checklist progress</p>
                                </div>

                                <ClipboardCheck
                                    size={20}
                                    className="panel-icon"
                                />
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
                                <CheckCircle size={15} />
                                Latest deployment checklist
                            </p>
                        </section>

                        {/* Recent Incidents */}
                        <section className="panel incident-panel">
                            <div className="panel-header">
                                <div>
                                    <h3>Recent Incidents</h3>
                                    <p>Issues requiring attention</p>
                                </div>

                                <AlertTriangle
                                    size={20}
                                    className="panel-icon warning"
                                />
                            </div>

                            {incidents.length === 0 ? (
                                <p>No incidents reported.</p>
                            ) : (
                                <div className="dashboard-incident-list">
                                    {incidents.slice(0, 5).map((incident) => (
                                        <div
                                            className="dashboard-incident-item"
                                            key={incident._id}
                                        >
                                            <div className="dashboard-incident-main">
                                                <span
                                                    className={`dashboard-incident-dot ${incident.severity}`}
                                                />

                                                <div className="dashboard-incident-details">
                                                    <strong>{incident.title}</strong>

                                                    <p>
                                                        {incident.description || "No description provided."}
                                                    </p>

                                                    <span className="dashboard-incident-project">
                                                        {incident.project?.name || "Project"}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="dashboard-incident-meta">
                                                <span className={`dashboard-severity ${incident.severity}`}>
                                                    {incident.severity}
                                                </span>

                                                <span className={`dashboard-incident-status ${incident.status}`}>
                                                    {incident.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="incident-footer">
                                <span>{openIncidents} open incidents</span>
                            </div>
                        </section>

                        {/* Workspace Activity */}
                        <section className="panel activity-panel">
                            <div className="panel-header">
                                <div>
                                    <h3>Workspace Activity</h3>
                                    <p>Your latest updates</p>
                                </div>

                                <Activity size={20} className="panel-icon" />
                            </div>

                            <div className="empty-activity">
                                <Activity size={28} />

                                <strong>View Activity History</strong>

                                <p>Track your workspace updates.</p>

                                <button
                                    className="project-action"
                                    onClick={() => navigate("/activity")}
                                >
                                    View Activities
                                </button>
                            </div>
                        </section>

                    </div>
                </>
            )}

            <footer className="dashboard-footer">
                ReleaseRadar · Deployment & Incident Management Platform
            </footer>

        </section>
    );
}

export default Dashboard;