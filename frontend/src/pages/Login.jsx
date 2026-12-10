import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "@/lib/api";
import { ROLE_HOME, useAuth } from "@/lib/AuthContext";
import {
  ShieldCheck,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  const updateField = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setError("");
  };

  const [submitting, setSubmitting] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!form.password) {
      setError("Please enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await apiRequest("/login", { method: "POST", body: JSON.stringify(form) });
      localStorage.setItem("accessflowToken", result.token);
      const user = await refreshUser();
      const destination = user?.role === "ADMIN" && !user.organizationId ? "/onboarding" : ROLE_HOME[user?.role] || "/login";
      navigate(destination, { replace: true });
    } catch (requestError) {
      localStorage.removeItem("accessflowToken");
      setError(requestError.message || "Unable to sign in");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-shell relative flex min-h-screen items-center justify-center overflow-x-hidden bg-[#f8fafc] p-3 sm:p-5 lg:h-screen lg:overflow-y-auto lg:p-5">
      {/* Background glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-40 h-[400px] w-[400px] rounded-full bg-blue-400/40 blur-[110px]" />
        <div className="absolute -right-20 top-0 h-[400px] w-[400px] rounded-full bg-blue-300/40 blur-[110px]" />
        <div className="absolute -bottom-40 left-1/3 h-[400px] w-[400px] rounded-full bg-blue-200/35 blur-[110px]" />
      </div>

      {/* Main glass container */}
      <div className="relative grid w-full max-w-[1000px] gap-1.5 rounded-[26px] border border-white/90 bg-white/60 p-1.5 shadow-[0_25px_75px_-35px_rgba(44,39,94,0.35)] backdrop-blur-2xl lg:grid-cols-[1fr_1fr]">
        {/* Left visual panel */}
        <section className="relative hidden overflow-hidden rounded-[21px] bg-gradient-to-br from-[#eaf0ff] via-white to-[#f5f8ff] p-7 text-[#172554] lg:flex lg:flex-col lg:justify-between xl:p-8">
          {/* Decorative glow */}
          <div className="absolute -left-20 top-10 h-60 w-60 rounded-full bg-[#3867e8]/25 blur-[70px]" />
          <div className="absolute right-0 top-5 h-64 w-64 rounded-full bg-[#eaf0ff]/10 blur-[75px]" />
          <div className="absolute bottom-0 right-0 h-64 w-64 rounded-full bg-[#3867e8]/30 blur-[75px]" />

          {/* Branding */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-white/80 text-[#3867e8] shadow-sm backdrop-blur-xl">
              <ShieldCheck size={22} />
            </div>

            <div>
              <p className="text-base font-bold tracking-tight">
                AccessFlow
              </p>
              <p className="text-[8px] font-semibold tracking-[0.2em] text-slate-400">
                ACCESS MANAGEMENT
              </p>
            </div>
          </div>

          {/* Orb visual */}
          <div className="relative z-10 my-4">
            <div className="relative flex h-[220px] items-center justify-center">
              <div className="absolute bottom-7 h-8 w-44 rounded-full bg-blue-900/20 blur-2xl" />

              <div className="absolute h-52 w-52 rounded-full border border-blue-200/70" />
              <div className="absolute h-40 w-40 rounded-full border border-blue-200/70" />

              <div className="relative flex h-32 w-32 items-center justify-center rounded-full border border-white/80 bg-gradient-to-br from-white via-[#eaf0ff] to-[#3867e8] shadow-[inset_-12px_-15px_30px_rgba(37,99,235,0.22),inset_8px_8px_24px_rgba(255,255,255,0.9),0_20px_55px_rgba(37,99,235,0.22)]">
                <div className="absolute left-5 top-4 h-6 w-16 rotate-[-35deg] rounded-full bg-white/80 blur-md" />

                <ShieldCheck
                  size={48}
                  strokeWidth={1.3}
                  className="relative text-[#2f56c4]"
                />

                <div className="absolute -right-2 top-5 flex h-8 w-8 items-center justify-center rounded-lg border border-white/80 bg-white/75 text-blue-700 shadow-lg">
                  <CheckCircle2 size={17} />
                </div>

                <div className="absolute -bottom-1 -left-3 flex h-9 w-9 items-center justify-center rounded-lg border border-white/80 bg-white/75 text-blue-700 shadow-lg">
                  <LockKeyhole size={17} />
                </div>
              </div>

              {/* Floating labels */}
              <div className="absolute left-0 top-8 rounded-xl border border-blue-100 bg-white/85 px-3 py-2 shadow-lg backdrop-blur-xl">
                <p className="text-[9px] text-slate-600">Account status</p>
                <p className="mt-0.5 text-xs font-bold text-[#151b2d]">
                  Protected
                </p>
              </div>

              <div className="absolute bottom-5 right-0 rounded-xl border border-blue-100 bg-white/85 px-3 py-2 shadow-lg backdrop-blur-xl">
                <p className="text-[9px] text-slate-600">Your workspace</p>
                <p className="mt-0.5 text-xs font-bold text-[#151b2d]">
                  Secure access
                </p>
              </div>
            </div>

            <h1 className="mt-2 text-3xl font-bold leading-tight tracking-[-0.04em] xl:text-[38px]">
              WELCOME BACK.
              <br />
                <span className="text-[#3867e8]">
                ACCESS WITH CONFIDENCE.
              </span>
            </h1>

            <p className="mt-3 max-w-sm text-xs leading-6 text-slate-600 xl:text-sm">
              Your workspace for secure permissions, transparent approvals,
              and controlled resource access.
            </p>
          </div>

          {/* Bottom features */}
          <div className="relative z-10 flex flex-wrap gap-2">
            {["Secure login", "Access control", "Your workspace"].map(
              (feature) => (
                <span
                  key={feature}
                  className="flex items-center gap-1.5 rounded-full border border-blue-100 bg-white/80 px-2.5 py-1.5 text-[10px] font-medium text-slate-600 backdrop-blur-lg"
                >
                  <CheckCircle2 size={12} />
                  {feature}
                </span>
              )
            )}
          </div>
        </section>

        {/* Right login panel */}
        <section className="flex items-center justify-center rounded-[21px] bg-white/70 px-5 py-8 sm:px-8 lg:px-8 lg:py-5 xl:px-10">
          <div className="w-full max-w-[370px]">
            {/* Mobile branding */}
            <div className="mb-5 flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2f56c4] text-white shadow-lg">
                <ShieldCheck size={22} />
              </div>

              <div>
                <p className="text-base font-bold text-[#151b2d]">
                  AccessFlow
                </p>
                <p className="text-[8px] tracking-[0.2em] text-slate-500">
                  ACCESS MANAGEMENT
                </p>
              </div>
            </div>

            {/* Heading */}
            <div className="mb-6">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl border border-white bg-white/90 text-[#2f56c4] shadow-md">
                <LockKeyhole size={18} />
              </div>

              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#3867e8]">
                Secure sign in
              </p>

              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#151b2d] sm:text-[30px]">
                Welcome back
              </h2>

              <p className="mt-1.5 text-xs leading-5 text-slate-500 sm:text-sm">
                Sign in to access your workspace.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-xs font-medium text-[#334155]"
                >
                  Work email
                </label>

                <div className="relative">
                  <Mail
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                    value={form.email}
                    onChange={updateField}
                    required
                    className="h-10 w-full rounded-xl border border-white bg-white/75 pl-10 pr-3 text-xs text-[#151b2d] shadow-sm outline-none transition placeholder:text-slate-400 hover:border-blue-200 focus:border-[#3867e8] focus:bg-white focus:ring-4 focus:ring-blue-100/70 sm:text-sm"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-xs font-medium text-[#334155]"
                >
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={updateField}
                    required
                    className="h-10 w-full rounded-xl border border-white bg-white/75 pl-10 pr-10 text-xs text-[#151b2d] shadow-sm outline-none transition placeholder:text-slate-400 hover:border-blue-200 focus:border-[#3867e8] focus:bg-white focus:ring-4 focus:ring-blue-100/70 sm:text-sm"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-blue-50 hover:text-blue-700"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Remember me and Forgot password */}
              <div className="flex items-center justify-between gap-3">
                <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-500">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 accent-[#3867e8]"
                  />
                  Remember me
                </label>

                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-[#3867e8] transition hover:text-[#2f56c4]"
                >
                  Forgot password?
                </Link>
              </div>

              {/* Error */}
              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-rose-100 bg-rose-50 px-3 py-2 text-xs text-rose-600"
                >
                  {error}
                </p>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting}
                className="group flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#3867E8] hover:bg-[#2F56C4] text-sm font-semibold text-white shadow-[0_8px_20px_rgba(37,99,235,0.18)] transition duration-200 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0"
              >
                {submitting ? "Signing in…" : "Sign in"}
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </button>
            </form>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-blue-100" />
              <span className="text-[10px] text-slate-400">
                SECURE ACCESS
              </span>
              <div className="h-px flex-1 bg-blue-100" />
            </div>

            {/* Register link */}
            <div className="text-center">
              <p className="text-xs text-slate-500 sm:text-sm">
                Don't have an account?{" "}
                <Link
                  to="/register"
                  className="font-semibold text-[#3867e8] transition hover:text-[#2f56c4]"
                >
                  Sign up
                </Link>
              </p>
            </div>

            <div className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
              <ShieldCheck size={13} />
              Your access. Your control.
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
