import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <html lang="fr">
          <body className="h-screen">
            {children}
          </body>
        </html>
      </ThemeProvider>
    </AuthProvider>
  );
}
