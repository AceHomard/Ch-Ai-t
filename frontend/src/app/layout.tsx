import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import "./globals.css";
import Navbar from "../components/Navbar";
import Rooms from "../app/rooms"; // Liste des salons
import FriendsPage from "../app/friends/page"; // Liste des amis

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <html lang="fr">
          <body className="flex flex-col h-screen">
            <Navbar />
            <div className="flex flex-grow">
              {/* Colonne de gauche : Liste des rooms */}
              <aside className="w-1/4 bg-gray-200 p-4 overflow-y-auto">
                <h2 className="text-lg font-semibold">Salons</h2>
                <Rooms />
              </aside>

              {/* Colonne centrale : Chat */}
              <main className="flex-1 bg-white p-4">{children}</main>

              {/* Colonne de droite : Amis & Recherche */}
              <aside className="w-1/4 bg-gray-200 p-4 overflow-y-auto">
                <h2 className="text-lg font-semibold">Amis & Recherche</h2>
                <FriendsPage />
              </aside>
            </div>
          </body>
        </html>
      </ThemeProvider>
    </AuthProvider>
  );
}
