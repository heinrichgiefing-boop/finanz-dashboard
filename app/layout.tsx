import "./globals.css";
import Navbar from "../components/Navbar";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <body className="bg-slate-100 text-slate-900">

        <Navbar />

        {children}

      </body>
    </html>
  );
}