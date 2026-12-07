import "@fontsource/anton/latin-ext.css";
import "@fontsource/anton/latin.css";
import "@fontsource-variable/inter";
import "./globals.css";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import SmoothScroll from "../components/SmoothScroll";

export const metadata = {
  metadataBase: new URL("https://vovacamp.vercel.app"),
  title: { default: "Parkourista a YouTuber Vova | Parkour tábory, show, workshopy", template: "%s | Vova" },
  description: "Parkour tábory SKILLZ CAMP, workshopy, přespávačky a parkourové show s Vovou. Každý den buď lepší verzí sebe sama.",
  openGraph: { images: ["/img/show-main.jpg"], locale: "cs_CZ", type: "website" },
};
export const viewport = { themeColor: "#07060b" };

export default function RootLayout({ children }) {
  return (
    <html lang="cs">
      <body>
        <SmoothScroll />
        <Nav />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
