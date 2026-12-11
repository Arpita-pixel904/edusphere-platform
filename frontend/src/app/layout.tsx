import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EduSphere | Learning Management, Course Authoring & Assessment Platform",
  description: "Enterprise LMS with contextual AI study copilot, interactive quizzes, and instructor authoring"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}