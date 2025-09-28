import Nav from "./components/Nav";
import { Toaster } from "react-hot-toast";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

// ✅ Metadata config
export const metadata = {
  title: "Giveth$ave :)",
  description: "Smart saving app with reminders, goals, and achievements.",
  keywords: ["Savings", "Finance", "Reminders", "Goals", "Next.js"],
  authors: [{ name: "Giveth" }],
  openGraph: {
    title: "Giveth$ave :)",
    description: "Save smarter with daily reminders and achievements.",
    url: "https://yourdomain.com",
    siteName: "Giveth$ave :)",
    images: [
      {
        url: "https://yourdomain.com/og-image.png",
        width: 1200,
        height: 630,
        alt: "Giveth$ave :) App",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Giveth$ave :)",
    description: "Smart saving app with reminders, goals, and achievements.",
    creator: "@yourTwitterHandle",
    images: ["https://yourdomain.com/og-image.png"],
  },
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className="antialiased">
          <Nav />
          {children}
          <Toaster position="top-right" reverseOrder={false} />
        </body>
      </html>
    </ClerkProvider>
  );
}
