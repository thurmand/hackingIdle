import "./globals.css";
import Providers from "./providers";

export const metadata = {
  title: "Hacking Idle",
  description: "Start from nothing. Earn Cred, one hack at a time.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-black text-white">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
