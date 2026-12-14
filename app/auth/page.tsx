"use client";

import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import Link from "next/link";
import { FormEvent, useEffect, useState, useSyncExternalStore } from "react";
import Swal from "sweetalert2";
import { getFirebaseAuth, isFirebaseConfigured } from "../../lib/firebase";

type AuthMode = "login" | "signup";
type Theme = "light" | "dark";

let fallbackTheme: Theme = "light";

function getThemeSnapshot(): Theme {
  try {
    const savedTheme = localStorage.getItem("sahulatTheme");
    if (savedTheme === "light" || savedTheme === "dark") {
      fallbackTheme = savedTheme;
      return savedTheme;
    }
  } catch (error) {
    console.error("Could not read the saved color theme from this browser.", error);
  }
  return fallbackTheme;
}

function subscribeToTheme(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("sahulat-theme-change", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("sahulat-theme-change", onChange);
  };
}

function getServerThemeSnapshot(): Theme {
  return "light";
}

function authErrorMessage(error: unknown) {
  const code =
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
      ? error.code
      : "";

  const messages: Record<string, string> = {
    "auth/email-already-in-use": "This email already has an account. Try signing in.",
    "auth/invalid-credential": "Email or password is incorrect. Please try again.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/weak-password": "Choose a password with at least 6 characters.",
    "auth/network-request-failed": "Network error. Check your connection and try again.",
    "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
  };
  return messages[code] ?? (error instanceof Error ? error.message : "Authentication failed. Please try again.");
}

export default function AuthPage() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  useEffect(() => {
    if (!isFirebaseConfigured()) return;
    try {
      return onAuthStateChanged(getFirebaseAuth(), setUser, (error) => {
        console.error("Firebase auth state could not be loaded.", error);
        setErrorMessage("Your sign-in status could not be loaded. Refresh and try again.");
      });
    } catch (error) {
      console.error("Firebase authentication is not configured.", error);
      setErrorMessage(error instanceof Error ? error.message : "Firebase is not configured.");
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) {
      themeColor.setAttribute("content", theme === "dark" ? "#10191f" : "#ffffff");
    }
  }, [theme]);

  function handleThemeToggle() {
    const nextTheme: Theme = theme === "dark" ? "light" : "dark";
    fallbackTheme = nextTheme;
    document.documentElement.dataset.theme = nextTheme;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute("content", nextTheme === "dark" ? "#10191f" : "#ffffff");

    try {
      localStorage.setItem("sahulatTheme", nextTheme);
    } catch (error) {
      console.error("Could not save the selected color theme in this browser.", error);
    }
    window.dispatchEvent(new Event("sahulat-theme-change"));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setBusy(true);

    try {
      const auth = getFirebaseAuth();
      const credential =
        mode === "signup"
          ? await createUserWithEmailAndPassword(auth, email.trim(), password)
          : await signInWithEmailAndPassword(auth, email.trim(), password);

      if (mode === "signup" && name.trim()) {
        await updateProfile(credential.user, { displayName: name.trim() });
      }
      setUser(credential.user);
      setPassword("");
      await Swal.fire({
        icon: "success",
        title: mode === "signup" ? "Welcome to FixerHub!" : "Welcome back!",
        text: mode === "signup" ? "Your account is ready." : "You are signed in.",
        confirmButtonColor: "#168de0",
      });
    } catch (error) {
      console.error("Firebase authentication failed.", error);
      setErrorMessage(authErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    setErrorMessage("");
    setBusy(true);
    try {
      await signOut(getFirebaseAuth());
      setUser(null);
    } catch (error) {
      console.error("Could not sign out of Firebase.", error);
      setErrorMessage(authErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-card-top">
          <Link className="logo auth-logo" href="/" aria-label="FixerHub home">
            <img className="brand-mark" src="/brand-mark.svg" alt="" />
            <span className="brand-word">Fixer<span>Hub</span></span>
          </Link>
          <button
            className="theme-toggle auth-theme-toggle"
            type="button"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            aria-pressed={theme === "dark"}
            onClick={handleThemeToggle}
          >
            <span className="theme-toggle-icon" aria-hidden="true">{theme === "dark" ? "☀" : "☾"}</span>
            <span className="theme-toggle-label">{theme === "dark" ? "Light mode" : "Dark mode"}</span>
            <span className="theme-switch" aria-hidden="true" />
          </button>
        </div>
        {user ? (
          <div className="auth-signed-in">
            <span className="reference-kicker">YOUR FIXERHUB ACCOUNT</span>
            <h1 id="auth-title">You&apos;re signed in</h1>
            <p>
              Welcome{user.displayName ? `, ${user.displayName}` : ""}. Your
              account is connected as <strong>{user.email}</strong>.
            </p>
            <button
              className="auth-submit"
              type="button"
              onClick={handleSignOut}
              disabled={busy}
            >
              {busy ? "Please wait…" : "Sign out"}
            </button>
            <Link className="auth-back-link" href="/">
              Back to FixerHub
            </Link>
          </div>
        ) : (
          <>
            <span className="reference-kicker">A LITTLE HELP STARTS HERE</span>
            <h1 id="auth-title">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h1>
            <p className="auth-description">
              {mode === "login"
                ? "Sign in to your FixerHub account."
                : "Join FixerHub and make home services simpler."}
            </p>
            <div className="auth-tabs" role="tablist" aria-label="Account action">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                className={mode === "login" ? "active" : ""}
                onClick={() => {
                  setMode("login");
                  setErrorMessage("");
                }}
              >
                Log in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signup"}
                className={mode === "signup" ? "active" : ""}
                onClick={() => {
                  setMode("signup");
                  setErrorMessage("");
                }}
              >
                Sign up
              </button>
            </div>
            {!isFirebaseConfigured() && (
              <p className="auth-config-note" role="status">
                Add your Firebase web app settings to <code>.env.local</code> to
                enable account access.
              </p>
            )}
            {errorMessage && (
              <p className="auth-error" role="alert">
                {errorMessage}
              </p>
            )}
            <form className="auth-form" onSubmit={handleSubmit}>
              {mode === "signup" && (
                <label>
                  Full name
                  <input
                    autoComplete="name"
                    maxLength={80}
                    minLength={2}
                    onChange={(event) => setName(event.target.value)}
                    required
                    value={name}
                  />
                </label>
              )}
              <label>
                Email address
                <input
                  autoComplete="email"
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  type="email"
                  value={email}
                />
              </label>
              <label>
                Password
                <input
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  minLength={6}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  type="password"
                  value={password}
                />
              </label>
              <button className="auth-submit" type="submit" disabled={busy}>
                {busy
                  ? "Please wait…"
                  : mode === "login"
                    ? "Log in"
                    : "Create account"}
              </button>
            </form>
            <Link className="auth-back-link" href="/">
              ← Back to FixerHub
            </Link>
          </>
        )}
      </section>
    </main>
  );
}
