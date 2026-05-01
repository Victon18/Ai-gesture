import type { Metadata } from "next";
import { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gesture Control Smart Home",
  description:
    "Control smart home devices using hand gestures with MediaPipe",
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-dark-950 text-gray-100">
        <div className="min-h-screen flex flex-col">{children}</div>
      </body>
    </html>
  );
}
