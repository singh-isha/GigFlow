 import { Inter } from "next/font/google";
    import "./globals.css";
    import { Providers } from "./providers";
    import Navbar from "@/components/Navbar"; // 1. Import the Navbar

    const inter = Inter({ subsets: ["latin"] });

    export const metadata = {
      title: "GigFlow",
      description: "A project bidding and hosting platform",
    };

    export default function RootLayout({ children }) {
      return (
        <html lang="en">
          <body className={`${inter.className} bg-gray-900`}> {/* Optional: Add a dark bg to the whole app */}
            <Providers>
              <Navbar /> {/* 2. Add the Navbar here */}
              <main className="container mx-auto px-4 py-8"> {/* 3. Wrap children in a main tag for content spacing */}
                {children}
              </main>
            </Providers>
          </body>
        </html>
      );
    }