import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, KeyRound, Mail, ShieldCheck } from "lucide-react";
import { apiRequest } from "@/lib/api";

const fieldClass = "mt-2 h-12 w-full rounded-xl border border-indigo-100 bg-white px-4 text-sm text-[#242647] outline-none transition placeholder:text-slate-400 focus:border-[#7770C8] focus:ring-4 focus:ring-indigo-100/70";
const buttonClass = "flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7164D8] to-[#5143B8] text-sm font-semibold text-white shadow-[0_8px_20px_rgba(91,76,190,0.22)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [stage, setStage] = useState("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resendAfter, setResendAfter] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (resendAfter <= 0) return undefined;
    const timer = window.setInterval(() => setResendAfter((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [resendAfter > 0]);

  useEffect(() => {
    if (stage !== "success") return undefined;
    const timer = window.setTimeout(() => navigate("/login", { replace: true }), 2200);
    return () => window.clearTimeout(timer);
  }, [stage, navigate]);

  const requestCode = async () => {
    const result = await apiRequest("/password/forgot/request-otp", { method: "POST", body: JSON.stringify({ email: email.trim().toLowerCase() }) });
    setResendAfter(result.resendAfterSeconds || 60);
    setStage("otp");
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (stage === "email") {
        await requestCode();
      } else if (stage === "otp") {
        const result = await apiRequest("/password/forgot/verify-otp", { method: "POST", body: JSON.stringify({ email: email.trim().toLowerCase(), code }) });
        setResetToken(result.resetToken);
        setStage("password");
      } else if (stage === "password") {
        await apiRequest("/password/forgot/reset", { method: "POST", body: JSON.stringify({ email: email.trim().toLowerCase(), resetToken, newPassword, confirmPassword }) });
        setStage("success");
      }
    } catch (requestError) {
      setError(requestError.message || "We could not complete this step. Please try again.");
    } finally { setBusy(false); }
  };

  const resend = async () => {
    setError("");
    setBusy(true);
    try { await requestCode(); setCode(""); }
    catch (requestError) { setError(requestError.message || "Unable to resend the code."); }
    finally { setBusy(false); }
  };

  const heading = stage === "email" ? "Forgot password?" : stage === "otp" ? "Verify your email" : stage === "password" ? "Choose a new password" : "Password updated";
  const subheading = stage === "email" ? "Enter your account email and we’ll send a reset code." : stage === "otp" ? `If an active account exists for ${email}, a code has been sent.` : stage === "password" ? "Your email is verified. Set a new password for your account." : "Your password has been reset. Redirecting you to sign in…";

  return <main className="auth-shell relative flex min-h-screen items-center justify-center overflow-hidden bg-[#E8E9F6] p-4">
    <div className="pointer-events-none fixed inset-0 overflow-hidden"><div className="absolute -left-32 -top-40 h-[400px] w-[400px] rounded-full bg-purple-400/40 blur-[110px]"/><div className="absolute -right-20 top-0 h-[400px] w-[400px] rounded-full bg-blue-300/40 blur-[110px]"/><div className="absolute -bottom-40 left-1/3 h-[400px] w-[400px] rounded-full bg-pink-300/35 blur-[110px]"/></div>
    <section className="relative w-full max-w-md rounded-[26px] border border-white/90 bg-white/80 p-6 shadow-[0_25px_75px_-35px_rgba(44,39,94,0.35)] backdrop-blur-2xl sm:p-9">
      <div className="mb-8 flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#363199] text-white shadow-lg"><ShieldCheck size={22}/></span><div><p className="font-bold text-[#25264E]">AccessFlow</p><p className="text-[9px] tracking-[0.2em] text-slate-500">ACCESS MANAGEMENT</p></div></div>
      <div className="mb-6"><span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-[#5143B8]">{stage === "otp" ? <Mail size={19}/> : stage === "success" ? <CheckCircle2 size={20}/> : <KeyRound size={19}/>}</span><p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7770C8]">Account recovery</p><h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#202344]">{heading}</h1><p className="mt-2 text-sm leading-6 text-slate-500">{subheading}</p></div>
      {stage === "success" ? <div role="status" className="rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-800">Password reset successfully. You can now sign in with your new password.</div> : <form onSubmit={submit} className="space-y-5">
        {stage === "email" && <label className="block text-sm font-medium text-[#383956]">Email address<input autoComplete="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" className={fieldClass}/></label>}
        {stage === "otp" && <><label className="block text-sm font-medium text-[#383956]">6-digit verification code<input autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" className={`${fieldClass} text-center text-xl font-semibold tracking-[0.45em]`}/></label><div className="flex items-center justify-between text-xs"><button type="button" disabled={busy || resendAfter > 0} onClick={resend} className="font-semibold text-[#6255C4] disabled:text-slate-400">Resend code</button><span className="text-slate-500">{resendAfter > 0 ? `Available in ${resendAfter}s` : "Code not received?"}</span></div></>}
        {stage === "password" && <><label className="block text-sm font-medium text-[#383956]">New password<input type="password" autoComplete="new-password" minLength={8} maxLength={128} required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder="At least 8 characters" className={fieldClass}/></label><label className="block text-sm font-medium text-[#383956]">Confirm password<input type="password" autoComplete="new-password" minLength={8} maxLength={128} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Re-enter your password" className={fieldClass}/></label></>}
        {error && <p role="alert" className="rounded-lg border border-rose-100 bg-rose-50 px-3 py-2 text-xs text-rose-600">{error}</p>}
        <button type="submit" disabled={busy} className={buttonClass}>{busy ? "Please wait…" : stage === "email" ? "Send reset code" : stage === "otp" ? "Verify code" : "Reset password"}<ArrowRight size={16}/></button>
      </form>}
      <div className="mt-6 border-t border-indigo-100/70 pt-5 text-center"><Link to="/login" className="inline-flex items-center gap-2 text-sm font-semibold text-[#6255C4] hover:text-[#363199]"><ArrowLeft size={15}/>Back to sign in</Link></div>
    </section>
  </main>;
}
