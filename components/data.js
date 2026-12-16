export const EMAIL = "vovanfreerun@gmail.com";
export const SHOP = "https://www.vovashop.cz/";

export const SOCIALS = [
  { name: "YouTube", handle: "sonicvova", href: "http://youtube.com/sonicvova" },
  { name: "Instagram", handle: "@sonicvova", href: "https://www.instagram.com/sonicvova/" },
  { name: "TikTok", handle: "@sonic__vova", href: "https://www.tiktok.com/@sonic__vova" },
];

export const NAV = [
  { href: "/", label: "Domů" },
  { href: "/camp", label: "Camp" },
  { href: "/akce", label: "Akce" },
  { href: "/show", label: "Show" },
  { href: SHOP, label: "Merch", external: true },
];


export const AKCE = [
  { day: "pá", date: "11. 12.", title: "Night Jump", place: "Střekov Aréna, Ústí nad Labem", img: "/img/ev-nightjump.png", href: "https://strekovarena.cz/", contain: true },
  { day: "so", date: "12. 12.", title: "Parkour Workshop", place: "Praha", img: "/img/ev-praha.jpg", href: "https://www.sonicvova.cz/events/parkour-workshop-praha-2" },
  { day: "so", date: "19. 12.", title: "Parkour Workshop", place: "Ostrava – UM Park", img: "/img/ev-ostrava.png", href: "https://www.umpark.cz/aktivity/workshopy", contain: true },
];


export const SHOW_GALLERY = ["show6","show2","show5","show1","show3","show4"].map((n) => `/img/${n}.jpg`);
