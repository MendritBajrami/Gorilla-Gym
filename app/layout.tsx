import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gorilla Gym | Fushë Kosovë",
  description: "Stërvitu në Gorilla Gym, Fushë Kosovë. 880 m² hapësirë, çmime të qarta dhe komunitet aktiv.",
  openGraph: {
    title: "Gorilla Gym | Fushë Kosovë",
    description: "Wake up the beast. Train like a Gorilla.",
    type: "website",
    locale: "sq_XK",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="sq"><body>{children}</body></html>;
}
