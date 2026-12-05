import { useState } from "react";
import {
  Settings as SettingsIcon,
  Building2,
  ShieldCheck,
  Bell,
  Palette,
  Globe,
  Lock,
  Save,
  RefreshCw,
  Check,
  Mail,
  KeyRound,
  Clock,
  AlertTriangle,
  UserCheck,
  X,
} from "lucide-react";

const initialSettings = {
  platformName: "AccessFlow",
  supportEmail: "support@accessflow.com",
  timezone: "Asia/Kolkata",
  language: "English",
  dateFormat: "DD/MM/YYYY",
  sessionTimeout: "30",
  twoFactor: true,
  loginAlerts: true,
  passwordExpiry: false,
  emailNotifications: true,
  accessRequestAlerts: true,
  securityAlerts: true,
  weeklyReports: false,
  maintenanceMode: false,
  allowRegistration: true,
};

const sections = [
  { id: "general", label: "General", icon: Building2 },
  { id: "security", label: "Security", icon: ShieldCheck },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "platform", label: "Platform", icon: Globe },
];

export default function Settings() {
  const [activeSection, setActiveSection] = useState("general");
  const [settings, setSettings] = useState(initialSettings);
  const [saved, setSaved] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);

  const updateSetting = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSave = () => {
    // Frontend demo: persist settings locally.
    localStorage.setItem("accessflow-admin-settings", JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = () => {
    setSettings(initialSettings);
    localStorage.removeItem("accessflow-admin-settings");
    setShowResetModal(false);
    setSaved(false);
  };

  const Toggle = ({ label, description, checked, onChange }) => (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <p className="text-sm font-semibold text-slate-800">{label}</p>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>

      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-blue-600" : "bg-slate-300"
        }`}
        aria-label={`Toggle ${label}`}
        aria-pressed={checked}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );

  const Field = ({ label, children, description }) => (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-slate-700">
        {label}
      </label>
      {children}
      {description && (
        <p className="text-xs text-slate-400">{description}</p>
      )}
    </div>
  );

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const selectClass =
    "w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const SectionHeading = ({ title, description }) => (
    <div className="mb-6">
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
            <span>Super Admin</span>
            <span>/</span>
            <span className="font-medium text-blue-600">Settings</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Platform Settings
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Configure and manage your AccessFlow platform preferences.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setShowResetModal(true)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            Reset
          </button>

          <button
            onClick={handleSave}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            {saved ? <Check size={17} /> : <Save size={17} />}
            {saved ? "Saved" : "Save Changes"}
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <SettingsIcon size={22} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Platform</p>
            <p className="font-bold text-slate-900">AccessFlow</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <ShieldCheck size={22} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Security Status</p>
            <p className="font-bold text-slate-900">Configurable</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
            <Bell size={22} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Notifications</p>
            <p className="font-bold text-slate-900">
              {[
                settings.emailNotifications,
                settings.accessRequestAlerts,
                settings.securityAlerts,
                settings.weeklyReports,
              ].filter(Boolean).length}{" "}
              Active
            </p>
          </div>
        </div>
      </div>

      {/* Settings Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_1fr]">
        {/* Sidebar */}
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
          <p className="px-3 pb-3 pt-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            Preferences
          </p>

          <div className="space-y-1">
            {sections.map((section) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;

              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                    isActive
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Icon size={18} />
                  {section.label}
                </button>
              );
            })}
          </div>

          <div className="mt-6 rounded-xl bg-slate-50 p-4">
            <div className="mb-2 flex items-center gap-2 text-blue-600">
              <Lock size={16} />
              <span className="text-xs font-bold">Admin Access</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-500">
              These settings are intended for platform administrators.
            </p>
          </div>
        </aside>

        {/* Content */}
        <main className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          {/* GENERAL */}
          {activeSection === "general" && (
            <>
              <SectionHeading
                title="General Settings"
                description="Manage your platform identity and regional preferences."
              />

              <div className="space-y-6">
                <div className="flex items-center gap-3 rounded-xl bg-blue-50 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-blue-600">
                    <Building2 size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      Platform Identity
                    </p>
                    <p className="text-xs text-slate-500">
                      Basic information about your platform.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Field label="Platform Name">
                    <input
                      value={settings.platformName}
                      onChange={(e) =>
                        updateSetting("platformName", e.target.value)
                      }
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Support Email">
                    <input
                      type="email"
                      value={settings.supportEmail}
                      onChange={(e) =>
                        updateSetting("supportEmail", e.target.value)
                      }
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Timezone">
                    <select
                      value={settings.timezone}
                      onChange={(e) =>
                        updateSetting("timezone", e.target.value)
                      }
                      className={selectClass}
                    >
                      <option value="Asia/Kolkata">
                        India Standard Time (IST)
                      </option>
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">
                        Eastern Time
                      </option>
                      <option value="Europe/London">London Time</option>
                    </select>
                  </Field>

                  <Field label="Language">
                    <select
                      value={settings.language}
                      onChange={(e) =>
                        updateSetting("language", e.target.value)
                      }
                      className={selectClass}
                    >
                      <option>English</option>
                      <option>Hindi</option>
                    </select>
                  </Field>

                  <Field label="Date Format">
                    <select
                      value={settings.dateFormat}
                      onChange={(e) =>
                        updateSetting("dateFormat", e.target.value)
                      }
                      className={selectClass}
                    >
                      <option>DD/MM/YYYY</option>
                      <option>MM/DD/YYYY</option>
                      <option>YYYY-MM-DD</option>
                    </select>
                  </Field>
                </div>
              </div>
            </>
          )}

          {/* SECURITY */}
          {activeSection === "security" && (
            <>
              <SectionHeading
                title="Security Settings"
                description="Configure authentication and account security preferences."
              />

              <div className="mb-6 flex items-center gap-3 rounded-xl bg-emerald-50 p-4">
                <ShieldCheck className="text-emerald-600" size={23} />
                <div>
                  <p className="text-sm font-bold text-emerald-800">
                    Security Configuration
                  </p>
                  <p className="text-xs text-emerald-700">
                    Manage your platform's security preferences.
                  </p>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                <Toggle
                  label="Two-Factor Authentication"
                  description="Require an additional verification step during login."
                  checked={settings.twoFactor}
                  onChange={(value) => updateSetting("twoFactor", value)}
                />

                <Toggle
                  label="Login Alerts"
                  description="Notify administrators about new login activity."
                  checked={settings.loginAlerts}
                  onChange={(value) => updateSetting("loginAlerts", value)}
                />

                <Toggle
                  label="Password Expiry"
                  description="Enable periodic password changes for users."
                  checked={settings.passwordExpiry}
                  onChange={(value) =>
                    updateSetting("passwordExpiry", value)
                  }
                />
              </div>

              <div className="mt-7 border-t border-slate-100 pt-6">
                <Field
                  label="Session Timeout"
                  description="Automatically end inactive sessions after the selected duration."
                >
                  <select
                    value={settings.sessionTimeout}
                    onChange={(e) =>
                      updateSetting("sessionTimeout", e.target.value)
                    }
                    className={selectClass}
                  >
                    <option value="15">15 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="60">1 hour</option>
                    <option value="120">2 hours</option>
                  </select>
                </Field>
              </div>

              <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <AlertTriangle
                  size={19}
                  className="mt-0.5 shrink-0 text-amber-600"
                />
                <p className="text-xs leading-relaxed text-amber-800">
                  These are frontend preferences only. Actual authentication,
                  session expiry, and security enforcement must be implemented
                  on the backend.
                </p>
              </div>
            </>
          )}

          {/* NOTIFICATIONS */}
          {activeSection === "notifications" && (
            <>
              <SectionHeading
                title="Notification Preferences"
                description="Choose which platform events should generate notifications."
              />

              <div className="mb-5 flex items-center gap-3 rounded-xl bg-purple-50 p-4">
                <Bell className="text-purple-600" size={22} />
                <div>
                  <p className="text-sm font-bold text-slate-800">
                    Notification Controls
                  </p>
                  <p className="text-xs text-slate-500">
                    Customize your administrative alerts.
                  </p>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                <Toggle
                  label="Email Notifications"
                  description="Receive general platform updates through email."
                  checked={settings.emailNotifications}
                  onChange={(value) =>
                    updateSetting("emailNotifications", value)
                  }
                />

                <Toggle
                  label="Access Request Alerts"
                  description="Get notified whenever a new access request is submitted."
                  checked={settings.accessRequestAlerts}
                  onChange={(value) =>
                    updateSetting("accessRequestAlerts", value)
                  }
                />

                <Toggle
                  label="Security Alerts"
                  description="Receive alerts for important security-related events."
                  checked={settings.securityAlerts}
                  onChange={(value) =>
                    updateSetting("securityAlerts", value)
                  }
                />

                <Toggle
                  label="Weekly Reports"
                  description="Receive a weekly summary of platform activity."
                  checked={settings.weeklyReports}
                  onChange={(value) =>
                    updateSetting("weeklyReports", value)
                  }
                />
              </div>
            </>
          )}

          {/* PLATFORM */}
          {activeSection === "platform" && (
            <>
              <SectionHeading
                title="Platform Preferences"
                description="Control platform availability and organization onboarding."
              />

              <div className="mb-5 flex items-center gap-3 rounded-xl bg-blue-50 p-4">
                <Globe className="text-blue-600" size={22} />
                <div>
                  <p className="text-sm font-bold text-slate-800">
                    Platform Controls
                  </p>
                  <p className="text-xs text-slate-500">
                    Configure general platform behavior.
                  </p>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                <Toggle
                  label="Allow Organization Registration"
                  description="Allow new organizations to register on the platform."
                  checked={settings.allowRegistration}
                  onChange={(value) =>
                    updateSetting("allowRegistration", value)
                  }
                />

                <Toggle
                  label="Maintenance Mode"
                  description="Mark the platform as temporarily unavailable for maintenance."
                  checked={settings.maintenanceMode}
                  onChange={(value) =>
                    updateSetting("maintenanceMode", value)
                  }
                />
              </div>

              <div className="mt-6 rounded-xl border border-slate-200 p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                    <UserCheck size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      Organization Onboarding
                    </p>
                    <p className="text-xs text-slate-500">
                      Registration preference for new organizations.
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm text-slate-600">
                    New registrations
                  </span>
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      settings.allowRegistration
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {settings.allowRegistration ? "Enabled" : "Disabled"}
                  </span>
                </div>
              </div>
            </>
          )}

          {/* Bottom Save */}
          <div className="mt-8 flex flex-col-reverse justify-between gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center">
            <p className="text-xs text-slate-400">
              Changes are applied locally in this frontend demo.
            </p>

            <button
              onClick={handleSave}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              {saved ? <Check size={17} /> : <Save size={17} />}
              {saved ? "Changes Saved" : "Save Changes"}
            </button>
          </div>
        </main>
      </div>

      {/* Reset Confirmation */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <RefreshCw size={21} />
              </div>

              <button
                onClick={() => setShowResetModal(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              Reset all settings?
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              This will restore all settings to their default values. This
              action cannot be undone.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowResetModal(false)}
                className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={handleReset}
                className="flex-1 rounded-xl bg-red-600 py-3 text-sm font-semibold text-white hover:bg-red-700"
              >
                Reset Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}