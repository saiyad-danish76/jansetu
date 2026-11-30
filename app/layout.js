import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import Shell from "@/components/Shell";

export const metadata = {
  title: "JanSetu",
  description: "Report local problems, track development works and get emergency help. An independent citizen platform.",
  manifest: "/manifest.json",
  icons: { icon: "/icon-192.png", apple: "/icon-192.png" },
  appleWebApp: { capable: true, title: "JanSetu", statusBarStyle: "default" },
};

export const viewport = {
  themeColor: "#1F3A5F",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Shell>{children}</Shell>
        </AuthProvider>
      </body>
    </html>
  );
}
