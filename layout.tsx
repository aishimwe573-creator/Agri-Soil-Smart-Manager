
import type { ReactNode } from "react";
import "./globals.css";

export default function AppLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="agri-app">
      {children}
    </div>
  );
}
