"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import { authClient } from "@/lib/auth/client";

type Language = "sq" | "en";

const text = {
  sq: {
    login: "Mirë se u ktheve.",
    signup: "Hape llogarinë tënde.",
    staff: "Hyrje për ekipin.",
    intro: "Profili, anëtarësia dhe ID-ja jote Gorilla në një vend.",
    staffIntro: "Paneli i ekipit është vetëm për llogari të autorizuara nga pronari.",
    name: "Emri dhe mbiemri",
    email: "Email",
    phone: "Telefoni",
    gender: "Gjinia",
    genderPlaceholder: "Zgjidh gjininë",
    male: "Mashkull",
    female: "Femër",
    password: "Fjalëkalimi",
    code: "Kodi 6-shifror",
    signIn: "Hyr në llogari",
    signUp: "Krijo llogari anëtari",
    verify: "Verifiko emailin",
    modeSignIn: "Ke llogari? Hyr",
    modeSignUp: "Anëtar i ri? Regjistrohu",
    forgotPassword: "Ke harruar fjalëkalimin?",
    sendAgain: "Dërgo kod të ri",
    checking: "Duke u lidhur...",
    back: "Kthehu në faqe",
    verified: "Kodi u dërgua në emailin tënd.",
    passwordHint: "Të paktën 8 karaktere.",
    staffHint: "Nuk ke rol ekipi? Krijo llogari anëtari, pastaj pronari mund të të caktojë si trajner ose menaxher.",
    error: "Diçka shkoi keq. Kontrollo të dhënat dhe provo përsëri.",
    noStaffRole: "Kjo llogari nuk ka rol të ekipit. Kontakto pronarin.",
    shortPassword: "Fjalëkalimi duhet të ketë së paku 8 karaktere.",
    changeDetails: "Ndrysho të dhënat",
  },
  en: {
    login: "Welcome back.",
    signup: "Create your account.",
    staff: "Team sign in.",
    intro: "Your profile, membership and Gorilla ID in one place.",
    staffIntro: "The staff dashboard is for accounts authorized by the owner.",
    name: "Full name",
    email: "Email",
    phone: "Phone",
    gender: "Gender",
    genderPlaceholder: "Select gender",
    male: "Male",
    female: "Female",
    password: "Password",
    code: "6-digit code",
    signIn: "Sign in",
    signUp: "Create member account",
    verify: "Verify email",
    modeSignIn: "Have an account? Sign in",
    modeSignUp: "New member? Register",
    forgotPassword: "Forgot password?",
    sendAgain: "Send a new code",
    checking: "Signing in...",
    back: "Back to website",
    verified: "A code was sent to your email.",
    passwordHint: "At least 8 characters.",
    staffHint: "No staff role yet? Create a member account, then ask the owner to assign your trainer or manager role.",
    error: "Something went wrong. Check your details and try again.",
    noStaffRole: "This account has no staff role. Contact the owner.",
    shortPassword: "Password must be at least 8 characters.",
    changeDetails: "Change your details",
  },
};

export default function AuthForm({ staffOnly = false }: { staffOnly?: boolean }) {
  const router = useRouter();
  const [lang, setLang] = useState<Language>("sq");
  const [mode, setMode] = useState<"sign-in" | "sign-up" | "verify">("sign-in");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState<"women" | "men" | "">("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [pending, setPending] = useState(false);
  const t = text[lang];

  const beginVerification = async () => {
    const response = await authClient.emailOtp.sendVerificationOtp({ email, type: "email-verification" });
    if (response.error) throw new Error(response.error.message || t.error);
    setMode("verify");
    setInfo(t.verified);
  };

  const afterSignIn = async () => {
    const profileResponse = await fetch("/api/me", { cache: "no-store" });
    if (!profileResponse.ok) throw new Error(t.error);
    const profile = await profileResponse.json() as { user?: { role?: string; email?: string } };
    if (phone.trim() || gender) {
      await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: fullName.trim() || profile.user?.email || "Gorilla Member", phone, gender: gender || undefined }),
      });
    }
    if (profile.user?.role === "member") {
      if (staffOnly) throw new Error(t.noStaffRole);
      router.replace("/profile");
      return;
    }
    router.replace("/staff");
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError("");
    setInfo("");
    try {
      if (mode === "sign-up") {
        if (password.length < 8) throw new Error(t.shortPassword);
        const result = await authClient.signUp.email({
          email: email.trim().toLowerCase(),
          password,
          name: fullName.trim(),
        });
        if (result.error) throw new Error(result.error.message || t.error);
        await beginVerification();
        return;
      }
      if (mode === "verify") {
        const result = await authClient.emailOtp.verifyEmail({ email: email.trim().toLowerCase(), otp: otp.trim() });
        if (result.error) throw new Error(result.error.message || t.error);
        const existingSession = await authClient.getSession();
        if (!existingSession.data?.user) {
          const signedIn = await authClient.signIn.email({ email: email.trim().toLowerCase(), password });
          if (signedIn.error) throw new Error(signedIn.error.message || t.error);
        }
        await afterSignIn();
        return;
      }
      const result = await authClient.signIn.email({ email: email.trim().toLowerCase(), password });
      if (result.error) {
        if (/verif/i.test(result.error.message || "")) {
          await beginVerification();
          return;
        }
        throw new Error(result.error.message || t.error);
      }
      await afterSignIn();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t.error);
    } finally {
      setPending(false);
    }
  };

  const resend = async () => {
    setPending(true);
    setError("");
    setInfo("");
    try {
      await beginVerification();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t.error);
    } finally {
      setPending(false);
    }
  };

  const switchMode = (next: "sign-in" | "sign-up") => {
    setMode(next);
    setError("");
    setInfo("");
  };

  const heading = mode === "verify" ? t.verify : staffOnly ? t.staff : mode === "sign-up" ? t.signup : t.login;

  return (
    <main className="auth-page">
      <div className="auth-backdrop" />
      <section className="auth-card">
        <Link className="brand auth-brand" href="/" aria-label="Gorilla Gym">
          <span className="brand-mark">G</span>
          <span>GORILLA<span className="brand-light">GYM</span><small>FUSHË KOSOVË</small></span>
        </Link>
        <div className="auth-tools">
          <div className="lang-switch" aria-label="Choose language">
            <button onClick={() => setLang("sq")} aria-pressed={lang === "sq"}>SQ</button>
            <span>/</span>
            <button onClick={() => setLang("en")} aria-pressed={lang === "en"}>EN</button>
          </div>
        </div>
        <span className="eyebrow"><span className="eyebrow-line" />{staffOnly ? "GORILLA GYM · STAFF" : "GORILLA GYM · MEMBER AREA"}</span>
        <h1>{heading}</h1>
        <p className="auth-intro">{staffOnly ? t.staffIntro : t.intro}</p>
        <form onSubmit={submit} className="auth-form">
          {mode === "sign-up" && (
            <label>{t.name}
              <input required autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} minLength={2} />
            </label>
          )}
          <label>{t.email}
            <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} onBlur={(event) => setEmail(event.target.value.trim().toLowerCase())} />
          </label>
          {mode !== "verify" && (
            <label>{t.password}
              <input required type="password" autoComplete={mode === "sign-up" ? "new-password" : "current-password"} minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} />
              {mode === "sign-up" && <small>{t.passwordHint}</small>}
            </label>
          )}
          {mode === "sign-up" && (
            <label>{t.gender}
              <select required value={gender} onChange={(event) => setGender(event.target.value as "women" | "men" | "") }>
                <option value="">{t.genderPlaceholder}</option>
                <option value="women">{t.female}</option>
                <option value="men">{t.male}</option>
              </select>
            </label>
          )}
          {mode === "sign-up" && (
            <label>{t.phone}
              <input required type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} />
            </label>
          )}
          {mode === "verify" && (
            <>
              <label>{t.code}
                <input required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} />
              </label>
              <button className="auth-resend" type="button" onClick={resend} disabled={pending}>{t.sendAgain}</button>
            </>
          )}
          {error && <p role="alert" className="auth-error">{error}</p>}
          {info && <p role="status" className="auth-info">{info}</p>}
          <button className="button auth-submit" disabled={pending}>
            {pending ? t.checking : mode === "verify" ? t.verify : mode === "sign-up" ? t.signUp : t.signIn}
            <ArrowRight size={17} />
          </button>
        </form>
        {!staffOnly && mode !== "verify" && (
          <button className="auth-mode" onClick={() => switchMode(mode === "sign-in" ? "sign-up" : "sign-in")}>
            {mode === "sign-in" ? t.modeSignUp : t.modeSignIn}
          </button>
        )}
        {mode === "sign-in" && (
          <Link className="auth-mode" href="/forgot-password">{t.forgotPassword}</Link>
        )}
        {staffOnly && <p className="auth-staff-hint"><ShieldCheck size={16} />{t.staffHint}</p>}
        {mode === "verify" && (
          <button className="auth-mode" onClick={() => { setMode("sign-up"); setInfo(""); }}>
            {t.changeDetails}
          </button>
        )}
        <Link className="auth-back-link" href="/"><ArrowLeft size={15} />{t.back}</Link>
      </section>
    </main>
  );
}
