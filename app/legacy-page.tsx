"use client";

import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import Swal from "sweetalert2";
import { getFirebaseAuth, isFirebaseConfigured } from "../lib/firebase";

interface LegacyPageProps {
  bodyClass: string;
  html: string;
  scripts: string[];
  showWelcome?: boolean;
}

export default function LegacyPage({
  bodyClass,
  html,
  scripts,
  showWelcome = false,
}: LegacyPageProps) {
  useEffect(() => {
    document.body.className = bodyClass;
    (window as Window & { Swal?: typeof Swal }).Swal = Swal;

    let unsubscribeAuth: (() => void) | undefined;
    let active = true;
    const pageScripts: HTMLScriptElement[] = [];
    const sharedScript = document.createElement("script");
    sharedScript.src = "/app.js";
    sharedScript.onload = () => {
      if (!active) return;
      for (const source of scripts) {
        const script = document.createElement("script");
        script.text = `(() => {\n${source}\n})();`;
        pageScripts.push(script);
        document.body.append(script);
      }
    };
    sharedScript.onerror = () => {
      console.error("Could not load the shared FixerHub browser behavior.");
    };
    document.body.append(sharedScript);

    const showWelcomeAlert = (name = "") => {
      if (sessionStorage.getItem("fixerhubWelcomeShown")) return;
      sessionStorage.setItem("fixerhubWelcomeShown", "true");
      void Swal.fire({
        title: name ? `Welcome, ${name}!` : "Welcome to FixerHub!",
        html: '<p class="welcome-message">A little help for a happier home.<br>Find trusted local experts and book the help you need.</p>',
        imageUrl: "/brand-mark.svg",
        imageWidth: 76,
        imageHeight: 76,
        imageAlt: "FixerHub",
        confirmButtonText: "Explore services",
        confirmButtonColor: "#168de0",
        customClass: {
          popup: "fixerhub-welcome-popup",
          title: "fixerhub-welcome-title",
          confirmButton: "fixerhub-welcome-button",
        },
      });
    };

    if (showWelcome) {
      if (isFirebaseConfigured()) {
        try {
          unsubscribeAuth = onAuthStateChanged(getFirebaseAuth(), (user) => {
            const name =
              user?.displayName || user?.email?.split("@")[0] || "";
            showWelcomeAlert(name);
          });
        } catch (error) {
          console.error("Could not check the signed-in user for the welcome message.", error);
          showWelcomeAlert();
        }
      } else {
        showWelcomeAlert();
      }
    }

    return () => {
      active = false;
      unsubscribeAuth?.();
      pageScripts.forEach((script) => script.remove());
      sharedScript.remove();
      document.body.className = "";
    };
  }, [bodyClass, scripts, showWelcome]);

  return (
    <div
      className="legacy-page"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
