import { useAuth } from "../context/AuthContext";
import { User, ShieldCheck, LogOut } from "lucide-react";

function Settings() {
    const { user, logout } = useAuth();

    return (
        <div className="page-container settings-page">
            <div className="page-heading">
                <div>
                    <span className="eyebrow">WORKSPACE</span>
                    <h1>Settings</h1>
                    <p>Manage your account and preferences.</p>
                </div>
            </div>

            <div className="settings-card">
                <div className="settings-card-heading">
                    <User size={21} />
                    <div>
                        <h2>Profile Information</h2>
                        <p>Your account details</p>
                    </div>
                </div>

                <div className="settings-field">
                    <label>Full Name</label>
                    <div>{user?.name || "Not available"}</div>
                </div>

                <div className="settings-field">
                    <label>Email Address</label>
                    <div>{user?.email || "Not available"}</div>
                </div>

                <div className="settings-field">
                    <label>Account Role</label>
                    <div>{user?.role || "Developer"}</div>
                </div>
            </div>

            <div className="settings-card">
                <div className="settings-card-heading">
                    <ShieldCheck size={21} />
                    <div>
                        <h2>Account Security</h2>
                        <p>Manage your account session.</p>
                    </div>
                </div>

                <div className="settings-security-row">
                    <div>
                        <strong>Sign out</strong>
                        <p>Securely sign out of ReleaseRadar.</p>
                    </div>

                    <button className="settings-logout" onClick={logout}>
                        <LogOut size={17} />
                        Logout
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Settings;