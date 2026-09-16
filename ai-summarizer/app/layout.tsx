import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Clarity | AI Content Summarizer",
  description: "Turn long-form content into clear, useful summaries.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
