/**
 * Welcome Client Component
 *
 * Route: /welcome
 * Two-part split authentication & onboarding card:
 * - Left panel: Inset full-bleed photograph (public/welcome.jpeg) with a quiet
 *   brand lockup (latest-post preview overlay archived for future reuse).
 * - Right panel: Clean Sign In / Create Account form preserving Google OAuth,
 *   email/password credentials, stay signed in, terms agreement, forgot password
 *   guidance, and guest entry.
 */

"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Sun,
  Moon,
  Eye,
  EyeClosed,
  Loader2,
  Check,
  ArrowRight,
} from "lucide-react";
import { signIn, signUp } from "@/lib/auth-client";
// ARCHIVED: Re-enable when email verification is live
// import { sendVerificationEmail } from "@/lib/auth-client";
import type { Article } from "@/lib/constants";

interface WelcomeClientProps {
  previewArticle?: Article | null;
}

function subscribeToTheme(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function getIsDarkSnapshot() {
  return document.documentElement.classList.contains("dark");
}

function getIsDarkServerSnapshot() {
  return false;
}

export default function WelcomeClient(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _props: WelcomeClientProps,
) {
  const router = useRouter();

  // Auth mode & form state
  const [authMode, setAuthMode] = useState<"signin" | "register">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  // Status & feedback
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  // Synced theme state without setState-in-effect
  const isDark = useSyncExternalStore(
    subscribeToTheme,
    getIsDarkSnapshot,
    getIsDarkServerSnapshot,
  );

  const toggleTheme = () => {
    const nextDark = !isDark;
    if (nextDark) {
      document.documentElement.classList.add("dark");
      localStorage.theme = "dark";
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.theme = "light";
    }
  };

  const clearFeedback = () => {
    setErrorMsg("");
    setSuccessMsg("");
    setInfoMsg("");
  };

  const switchMode = (nextMode: "signin" | "register") => {
    setAuthMode(nextMode);
    clearFeedback();
  };

  // Guest entry handler
  const handleContinueAsGuest = () => {
    document.cookie = "guest_mode=true; path=/; max-age=2592000; SameSite=Lax";
    router.push("/");
    router.refresh();
  };

  // Google social sign-in
  const handleGoogleSignIn = async () => {
    try {
      setIsGoogleLoading(true);
      clearFeedback();
      await signIn.social({
        provider: "google",
        callbackURL: window.location.origin + "/",
      });
    } catch (err) {
      console.error("Google sign in error:", err);
      setErrorMsg("Failed to authenticate with Google. Please try again.");
      setIsGoogleLoading(false);
    }
  };

  // Email/password submit handler (Sign In or Register)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    setIsLoading(true);

    try {
      if (authMode === "signin") {
        const res = await signIn.email({
          email,
          password,
          rememberMe,
        });

        if (res.error) {
          setErrorMsg(
            res.error.message ||
              "Invalid email or password. Please check your credentials.",
          );
          setIsLoading(false);
        } else {
          document.cookie =
            "guest_mode=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
          router.push("/");
          router.refresh();
        }
      } else {
        if (!agreedToTerms) {
          setErrorMsg(
            "Please agree to the Terms of Service to create an account.",
          );
          setIsLoading(false);
          return;
        }

        const res = await signUp.email({
          name: name.trim() || email.split("@")[0],
          email,
          password,
        });

        if (res.error) {
          setErrorMsg(res.error.message || "Failed to create account.");
          setIsLoading(false);
        } else {
          // ARCHIVED: Check res.data?.token when requireEmailVerification is re-enabled
          setSuccessMsg(
            "Account created successfully. Taking you to the feed...",
          );
          document.cookie =
            "guest_mode=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
          setTimeout(() => {
            router.push("/");
            router.refresh();
          }, 600);
        }
      }
    } catch (err) {
      console.error("Auth error:", err);
      setErrorMsg("An unexpected error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  const handleForgotPassword = () => {
    setErrorMsg("");
    setSuccessMsg("");
    setInfoMsg(
      "Password reset links are not enabled yet. Sign in with Google or contact the site administrator for help.",
    );
  };

  // ARCHIVED: Latest-post preview category label
  // const categoryLabel = previewArticle?.category
  //   ? previewArticle.category.charAt(0).toUpperCase() +
  //     previewArticle.category.slice(1).toLowerCase()
  //   : "Editorial";

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 lg:p-10 bg-[#f3f1ed] dark:bg-[#0b0c0f] text-stone-900 dark:text-stone-100 selection:bg-amber-700 selection:text-white transition-colors duration-300">
      <main className="animate-entrance w-full max-w-5xl rounded-3xl bg-white dark:bg-[#141518] border border-stone-200/90 dark:border-white/10 shadow-2xl shadow-stone-900/10 dark:shadow-black/60 p-3 flex flex-col lg:flex-row">
        {/* Left panel: Inset atmospheric photograph */}
        <section
          aria-label="K-Blog featured showcase"
          className="relative w-full lg:w-1/2 h-48 sm:h-68 lg:h-auto lg:min-h-[600px] rounded-2xl overflow-hidden shrink-0 bg-stone-900"
        >
          <Image
            src="/welcome.jpeg"
            alt="Sunlit open book resting on a wooden table beside a garden window"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-center"
          />

          {/* Subtle top scrim for brand legibility */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-black/50 via-black/20 to-transparent pointer-events-none"
          />

          {/* Quiet top-left brand lockup */}
          <Link
            href="/welcome"
            className="absolute top-4 left-4 sm:top-5 sm:left-5 inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-black/30 backdrop-blur-md border border-white/15 text-white hover:bg-black/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            <Image
              src="/k-blog-icon.png"
              alt="K-Blog logo"
              width={24}
              height={24}
              priority
              className="w-6 h-6 object-contain shrink-0"
            />
            <span className="text-sm font-semibold tracking-tight leading-none">
              K-Blog
            </span>
          </Link>

          {/* ARCHIVED: Latest-post preview overlay (kept for future reuse)
          <div className="hidden sm:block absolute inset-x-0 bottom-0 pt-20 pb-4 px-4 sm:pb-5 sm:px-5 bg-linear-to-t from-black/75 via-black/30 to-transparent">
            <div className="rounded-2xl bg-black/45 backdrop-blur-md border border-white/15 p-3.5 sm:p-4 text-white">
              {previewArticle ? (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-white/75">
                    <span>{categoryLabel}</span>
                    <span>{previewArticle.readTime || "2 min read"}</span>
                  </div>
                  <h2 className="text-sm sm:text-[15px] font-semibold leading-snug line-clamp-1">
                    {previewArticle.title}
                  </h2>
                  <p className="text-xs text-white/75 leading-relaxed line-clamp-2">
                    {previewArticle.excerpt}
                  </p>
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                  Curated essays and stories across technology, culture, food,
                  and travel.
                </p>
              )}
            </div>
          </div>
          */}
        </section>

        {/* Right panel: Authentication form */}
        <section className="relative w-full lg:w-1/2 px-5 py-6 sm:px-10 sm:py-10 lg:px-12 lg:py-12 flex flex-col justify-center">
          {/* Theme toggle in top-right corner */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            className="absolute top-4 right-4 sm:top-5 sm:right-5 w-9 h-9 rounded-full flex items-center justify-center text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 cursor-pointer"
          >
            <span
              className={`flex items-center justify-center transition-transform duration-300 ${
                isDark ? "rotate-0" : "-rotate-12"
              }`}
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-stone-600" />
              )}
            </span>
          </button>

          <div className="w-full max-w-sm mx-auto">
            {/* Heading */}
            <div className="mb-7 pr-8">
              <h1 className="text-2xl sm:text-[1.7rem] font-bold tracking-tight text-stone-900 dark:text-white">
                {authMode === "signin"
                  ? "Sign in to your account"
                  : "Create your account"}
              </h1>
              <p className="mt-1.5 text-sm text-stone-500 dark:text-stone-400">
                {authMode === "signin"
                  ? "Enter your credentials to access your account"
                  : "Join K-Blog to write, publish, and explore stories"}
              </p>
            </div>

            {/* Inline feedback banners */}
            {errorMsg && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs font-medium"
              >
                {errorMsg}
              </div>
            )}
            {successMsg && (
              <div
                role="status"
                className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-emerald-700 dark:text-emerald-300 text-xs font-medium"
              >
                {successMsg}
              </div>
            )}
            {infoMsg && (
              <div
                role="status"
                className="mb-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-amber-900 dark:text-amber-200 text-xs leading-relaxed"
              >
                {infoMsg}
              </div>
            )}
            {/* ARCHIVED: Resend verification email button (deferred until Resend domain is registered) */}

            {/* Google OAuth button */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isGoogleLoading || isLoading}
              className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl bg-stone-100/90 dark:bg-[#1c1d22] border border-stone-200 dark:border-white/10 hover:bg-stone-200/70 dark:hover:bg-[#24262d] text-stone-800 dark:text-stone-100 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600/50 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isGoogleLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-amber-700 dark:text-amber-400" />
              ) : (
                <svg
                  aria-hidden="true"
                  className="w-4 h-4 shrink-0"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    fill="#EA4335"
                  />
                </svg>
              )}
              <span>
                {authMode === "signin"
                  ? "Continue with Google"
                  : "Sign up with Google"}
              </span>
            </button>

            {/* Hairline divider */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-stone-200 dark:bg-white/10" />
              <span className="text-xs text-stone-400 dark:text-stone-500">
                Or
              </span>
              <div className="h-px flex-1 bg-stone-200 dark:bg-white/10" />
            </div>

            {/* Credentials form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Collapsible Full Name field (register mode) */}
              <div
                style={{
                  gridTemplateRows: authMode === "register" ? "1fr" : "0fr",
                }}
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                  authMode === "register"
                    ? "opacity-100"
                    : "opacity-0 pointer-events-none"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="pb-0.5">
                    <label
                      htmlFor="fullName"
                      className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1.5"
                    >
                      Full name
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      required={authMode === "register"}
                      tabIndex={authMode === "register" ? 0 : -1}
                      placeholder="John Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-stone-100/80 dark:bg-[#1c1d22] border border-stone-200 dark:border-white/10 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:border-amber-700 dark:focus:border-[#d96b27] focus:ring-2 focus:ring-amber-700/20 dark:focus:ring-[#d96b27]/25 transition-colors focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Email input */}
              <div>
                <label
                  htmlFor="emailInput"
                  className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1.5"
                >
                  Email address
                </label>
                <input
                  id="emailInput"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-stone-100/80 dark:bg-[#1c1d22] border border-stone-200 dark:border-white/10 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:border-amber-700 dark:focus:border-[#d96b27] focus:ring-2 focus:ring-amber-700/20 dark:focus:ring-[#d96b27]/25 transition-colors focus:outline-none"
                />
              </div>

              {/* Password input */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="passwordInput"
                    className="text-xs font-medium text-stone-600 dark:text-stone-400"
                  >
                    Password
                  </label>
                  {authMode === "signin" && (
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-xs font-medium text-amber-700 dark:text-[#e07234] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 rounded cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="passwordInput"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      authMode === "signin" ? "current-password" : "new-password"
                    }
                    required
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 pr-10 text-sm rounded-xl bg-stone-100/80 dark:bg-[#1c1d22] border border-stone-200 dark:border-white/10 text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:border-amber-700 dark:focus:border-[#d96b27] focus:ring-2 focus:ring-amber-700/20 dark:focus:ring-[#d96b27]/25 transition-colors focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 focus-visible:outline-none cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeClosed className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Contextual checkbox */}
              <div className="pt-0.5">
                {authMode === "signin" ? (
                  <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                    <span className="relative flex items-center justify-center">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="peer sr-only"
                      />
                      <span className="w-4 h-4 rounded border border-stone-300 dark:border-white/20 bg-stone-100 dark:bg-[#1c1d22] peer-checked:bg-amber-700 dark:peer-checked:bg-[#d96b27] peer-checked:border-amber-700 dark:peer-checked:border-[#d96b27] peer-focus-visible:ring-2 peer-focus-visible:ring-amber-600/50 transition-colors flex items-center justify-center">
                        <Check
                          className={`w-3 h-3 text-white stroke-[3] transition-opacity ${
                            rememberMe ? "opacity-100" : "opacity-0"
                          }`}
                        />
                      </span>
                    </span>
                    <span className="text-xs text-stone-600 dark:text-stone-300">
                      Stay signed in
                    </span>
                  </label>
                ) : (
                  <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                    <span className="relative flex items-center justify-center">
                      <input
                        type="checkbox"
                        checked={agreedToTerms}
                        onChange={(e) => setAgreedToTerms(e.target.checked)}
                        required
                        className="peer sr-only"
                      />
                      <span className="w-4 h-4 rounded border border-stone-300 dark:border-white/20 bg-stone-100 dark:bg-[#1c1d22] peer-checked:bg-amber-700 dark:peer-checked:bg-[#d96b27] peer-checked:border-amber-700 dark:peer-checked:border-[#d96b27] peer-focus-visible:ring-2 peer-focus-visible:ring-amber-600/50 transition-colors flex items-center justify-center">
                        <Check
                          className={`w-3 h-3 text-white stroke-[3] transition-opacity ${
                            agreedToTerms ? "opacity-100" : "opacity-0"
                          }`}
                        />
                      </span>
                    </span>
                    <span className="text-xs text-stone-600 dark:text-stone-300">
                      I agree to the Terms of Service
                    </span>
                  </label>
                )}
              </div>

              {/* Primary CTA */}
              <button
                type="submit"
                disabled={isLoading || isGoogleLoading}
                className="w-full py-3 px-4 rounded-xl text-sm font-semibold text-white bg-amber-700 hover:bg-amber-800 dark:bg-[#d96b27] dark:hover:bg-[#c55d1e] shadow-md shadow-amber-950/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600/60 active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                ) : (
                  <span>
                    {authMode === "signin" ? "Sign in" : "Create account"}
                  </span>
                )}
              </button>
            </form>

            {/* Footer actions: mode switch & guest entry */}
            <div className="mt-6 text-center space-y-3">
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {authMode === "signin" ? (
                  <>
                    Don&apos;t have an account?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("register")}
                      className="font-semibold text-amber-700 dark:text-[#e07234] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 rounded cursor-pointer"
                    >
                      Sign up
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("signin")}
                      className="font-semibold text-amber-700 dark:text-[#e07234] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 rounded cursor-pointer"
                    >
                      Sign in
                    </button>
                  </>
                )}
              </p>

              <div className="pt-2 border-t border-stone-100 dark:border-white/5">
                <button
                  type="button"
                  onClick={handleContinueAsGuest}
                  className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 rounded px-2 py-1 cursor-pointer group"
                >
                  <span>Continue as guest</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
