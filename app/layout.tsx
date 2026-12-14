import type { Metadata } from "next";
import "sweetalert2/dist/sweetalert2.min.css";
import "../style.css";

export const metadata: Metadata = {
  title: "FixerHub — Home Services at Your Doorstep",
  description:
    "Book trusted home-service professionals with FixerHub. Reliable help for cleaning, repairs, plumbing, and more.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <meta name="theme-color" content="#ffffff" />
        <link rel="icon" type="image/svg+xml" href="/brand-mark.svg" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
