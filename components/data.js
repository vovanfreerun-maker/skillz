export const EMAIL = "vovanfreerun@gmail.com";
export const SHOP = "https://www.skillz-shop.cz/";

export const SOCIALS = [
  { name: "YouTube", handle: "sonicvova", href: "http://youtube.com/sonicvova" },
  { name: "Instagram", handle: "@sonicvova", href: "https://www.instagram.com/sonicvova/" },
  { name: "TikTok", handle: "@sonic__vova", href: "https://www.tiktok.com/@sonic__vova" },
];

export const NAV = [
  { href: "/", label: "Domů" },
  { href: "/tabor", label: "Tábor" },
  { href: "/treninky", label: "Tréninky" },
  { href: "/vystoupeni", label: "Vystoupení" },
  { href: SHOP, label: "Merch", external: true },
];

export const TURNUSY = [
  {
    name: "1. turnus",
    age: "11–99 let",
    dates: "Neděle 27. 6. – sobota 3. 7.",
    price: "10 499 Kč",
    href: "https://www.sonicvova.cz/service-page/1-turnus-11-99-let",
  },
  {
    name: "2. turnus",
    age: "6–12 let",
    dates: "Neděle 4. 7. – sobota 10. 7.",
    price: "10 499 Kč",
    href: "https://www.sonicvova.cz/service-page/2-turnus-6-12-let",
  },
];

export const AKCE = [
  { day: "pá", date: "11. 12.", title: "Night Jump", place: "Střekov Aréna, Ústí nad Labem", img: "/img/ev-nightjump.png", href: "https://strekovarena.cz/", contain: true },
  { day: "so", date: "12. 12.", title: "Parkourový trénink", place: "Praha", img: "/img/ev-praha.jpg", href: "https://www.sonicvova.cz/events/parkour-workshop-praha-2" },
  { day: "so", date: "19. 12.", title: "Parkourový trénink", place: "Ostrava – UM Park", img: "/img/ev-ostrava.png", href: "https://www.umpark.cz/aktivity/workshopy", contain: true },
];

export const FAQ = [
  ["Je camp určen pro začátečníky?", "Ano! Camp je určen pro úplné začátečníky i zkušené parkouristy. Tréninky přizpůsobujeme věku i úrovni každého účastníka, takže si camp užije každý – ať už se s parkourem teprve seznamuje, nebo chce posunout své skilly na další level."],
  ["Mohou se campu účastnit i dívky?", "Rozhodně ano! SKILLZ CAMP je otevřený všem bez ohledu na pohlaví. Holky jsou u nás vítané stejně jako kluci a tréninky přizpůsobujeme individuálně každému účastníkovi podle jeho zkušeností a dovedností."],
  ["Je Vova celou dobu na campu?", "Ano! Vova bude součástí SKILLZ CAMPU po celou dobu. Povede tréninky, zapojí se do programu a bude s účastníky trávit čas nejen během parkouru, ale i při dalších společných aktivitách."],
  ["Od kolika let je SKILLZ CAMP?", "Camp nemá pevně stanovenou věkovou hranici. Důležitější než věk je, aby bylo dítě alespoň trochu samostatné a zvládlo strávit týden bez rodičů. Pokud si nejste jistí, zda je camp pro vaše dítě vhodný, neváhejte se nám ozvat – rádi vám poradíme."],
  ["Je nějaký hromadný odvoz na tábor?", "Ne. Protože se SKILLZ CAMPU účastní děti z celé České a Slovenské republiky, hromadnou dopravu bohužel nezajišťujeme. Dopravu na místo i zpět si každý účastník zajišťuje individuálně."],
  ["Lze na SKILLZ CAMP čerpat příspěvek od zdravotní pojišťovny?", "Ano. Na účast ve SKILLZ CAMPU je u většiny zdravotních pojišťoven možné čerpat příspěvek na sportovní nebo letní pobyty. Po skončení campu vám na e-mail automaticky zašleme potvrzení o účasti, které můžete použít při žádosti o příspěvek. Podmínky a výši příspěvku doporučujeme ověřit přímo u vaší zdravotní pojišťovny."],
];

export const CAMP_GALLERY = ["g15","g13","g10","g06","g16","g08","g11","g05","g14","g07","g12","g17","g09","g02","camp-b","camp-a"].map((n) => `/img/${n}.jpg`);
export const STAY_GALLERY = ["g01","g03","g04"].map((n) => `/img/${n}.jpg`);
export const SHOW_GALLERY = ["show6","show2","show5","show1","show3","show4"].map((n) => `/img/${n}.jpg`);
