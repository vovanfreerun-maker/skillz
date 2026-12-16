import "@fontsource/anton/latin-ext.css";
import "@fontsource/anton/latin.css";
import "@fontsource-variable/inter";
import "./globals.css";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import SmoothScroll from "../components/SmoothScroll";

export const metadata = {
  metadataBase: new URL("https://vovacamp.vercel.app"),
  title: { default: "YouTuber Vova | Parkourové tábory, tréninky a vystoupení", template: "%s | Vova" },
  description: "YouTuber a parkourista Vova inspiruje děti, teenagery i dospělé. Letní tábor SKILLZ CAMP, parkourové tréninky, přespávačky a vystoupení. Každý den buď lepší verzí sebe sama.",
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
