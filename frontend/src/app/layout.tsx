import { AuthProvider } from "@/context/AuthContext";
import './globals.css';
import Navbar from "../components/Navbar";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <html lang="fr">
        <body>
          <Navbar />
          {children}
        </body>
      </html>
    </AuthProvider>
  );
}