/*
  ╔══════════════════════════════════════════════════════════════╗
  ║  SKILLZ CAMP – všechno nastavení stránky /camp na jednom místě ║
  ╚══════════════════════════════════════════════════════════════╝

  Na nový ročník stačí upravit tento soubor:
    1. `year`        – rok campu (zobrazí se v nadpisu i na tlačítkách)
    2. `status`      – stav registrace (viz níže)
    3. `turnusy`     – termíny, ceny, věk a odkaz na rezervaci
    4. `team`        – kdo letos jede (fotky jsou v public/img/team)

  status:
    "soon"   – termíny ještě nejsou → tlačítko „Chci vědět jako první“ (e-mail)
    "open"   – registrace běží → tlačítko „Rezervovat“ vede na `registerUrl`
    "full"   – vše obsazeno → tlačítko „Zapsat se jako náhradník“ (e-mail)
    "closed" – camp proběhl → „Registrace na další ročník brzy“

  Když je `dates` nebo `price` null, na webu se ukáže „upřesníme“.
*/

export const CAMP = {
  year: 2028,
  status: "soon",
  email: "vovanfreerun@gmail.com",

  turnusy: [
    {
      name: "1. turnus",
      age: "11–99 let",
      dates: null, // např. "Neděle 25. 6. – sobota 1. 7."
      price: null, // např. "10 999 Kč"
      registerUrl: null, // odkaz na rezervaci, když status = "open"
    },
    {
      name: "2. turnus",
      age: "6–12 let",
      dates: null,
      price: null,
      registerUrl: null,
    },
  ],

  // Tým – pořadí = pořadí na webu. photo = soubor v public/img/team
  team: [
    { name: "Vova", role: "Organizátor", photo: "vova.jpg" },
    { name: "Pavko", role: "Hlavní vedoucí", photo: "pavko.jpg" },
    { name: "Špenat", role: "Vedoucí", photo: "spenat.jpg" },
    { name: "Vojta", role: "Trenér / Kameraman", photo: "vojta.jpg" },
    { name: "Dan", role: "Trenér", photo: "dan.jpg" },
    { name: "Martin", role: "Trenér", photo: "martin.jpg" },
    { name: "Mára", role: "Trenér", photo: "mara.jpg" },
    { name: "Nicol", role: "Trenérka", photo: "nicol.jpg" },
    { name: "Pufa", role: "Trenér", photo: "pufa.jpg" },
    { name: "Attila", role: "Trenér", photo: "attila.jpg" },
    { name: "Ondra", role: "Host", photo: "ondra.jpg" },
    { name: "Veverčák", role: "Host", photo: "vevercak.jpg" },
    { name: "Spider-man", role: "Host", photo: "spiderman.jpg" },
  ],

  // Galerie – fotky z campu (public/img/camp). Novou fotku stačí nahrát a přidat sem.
  gallery: [
    "camp/group.jpg", "camp/flip-hill.jpg", "camp/fire-boys.jpg", "camp/salto-beach.jpg",
    "camp/shoulders.jpg", "camp/hero.jpg", "camp/tuck-jump.jpg", "camp/blueberries.jpg",
    "camp/handspring.jpg", "camp/trampoline.jpg", "camp/airtrack-trainer.jpg", "camp/fire-kid.jpg",
    "camp/flip-tyre.jpg", "camp/girl.jpg", "camp/campfire.jpg",
    "g15.jpg", "g13.jpg", "g10.jpg", "g06.jpg", "g16.jpg", "g08.jpg",
  ].map((f) => `/img/${f}`),

  stay: ["g01", "g03", "g04"].map((n) => `/img/${n}.jpg`),

  faq: [
    ["Je camp určen pro začátečníky?", "Ano! Camp je určen pro úplné začátečníky i zkušené parkouristy. Tréninky přizpůsobujeme věku i úrovni každého účastníka, takže si camp užije každý – ať už se s parkourem teprve seznamuje, nebo chce posunout své skilly na další level."],
    ["Mohou se campu účastnit i dívky?", "Rozhodně ano! SKILLZ CAMP je otevřený všem bez ohledu na pohlaví. Holky jsou u nás vítané stejně jako kluci a tréninky přizpůsobujeme individuálně každému účastníkovi podle jeho zkušeností a dovedností."],
    ["Je Vova celou dobu na campu?", "Ano! Vova bude součástí SKILLZ CAMPU po celou dobu. Povede tréninky, zapojí se do programu a bude s účastníky trávit čas nejen během parkouru, ale i při dalších společných aktivitách."],
    ["Od kolika let je SKILLZ CAMP?", "Camp nemá pevně stanovenou věkovou hranici. Důležitější než věk je, aby bylo dítě alespoň trochu samostatné a zvládlo strávit týden bez rodičů. Pokud si nejste jistí, zda je camp pro vaše dítě vhodný, neváhejte se nám ozvat – rádi vám poradíme."],
    ["Je nějaký hromadný odvoz na tábor?", "Ne. Protože se SKILLZ CAMPU účastní děti z celé České a Slovenské republiky, hromadnou dopravu bohužel nezajišťujeme. Dopravu na místo i zpět si každý účastník zajišťuje individuálně."],
    ["Lze na SKILLZ CAMP čerpat příspěvek od zdravotní pojišťovny?", "Ano. Na účast ve SKILLZ CAMPU je u většiny zdravotních pojišťoven možné čerpat příspěvek na sportovní nebo letní pobyty. Po skončení campu vám na e-mail automaticky zašleme potvrzení o účasti, které můžete použít při žádosti o příspěvek. Podmínky a výši příspěvku doporučujeme ověřit přímo u vaší zdravotní pojišťovny."],
  ],
};

/* Texty a odkaz hlavního tlačítka podle stavu registrace */
export function registration(t) {
  const y = CAMP.year;
  const mail = (subject, body) => `mailto:${CAMP.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const who = t ? ` – ${t.name} (${t.age})` : "";
  const body = "Dobrý den,\n\nmám zájem o SKILLZ CAMP" + who + ".\n\nJméno dítěte:\nVěk:\nTelefon:\n\nDěkuji";
  switch (CAMP.status) {
    case "open":
      return t?.registerUrl
        ? { label: "Rezervovat", href: t.registerUrl, external: true, badge: "Registrace otevřena" }
        : { label: "Vybrat turnus", href: "#turnusy", badge: "Registrace otevřena" };
    case "full":
      return { label: "Zapsat se jako náhradník", href: mail(`SKILLZ CAMP ${y} – náhradník${who}`, body), badge: "Obsazeno" };
    case "closed":
      return { label: "Chci vědět o dalším ročníku", href: mail(`SKILLZ CAMP ${y + 1} – zájem`, body), badge: "Registrace na další ročník brzy" };
    default:
      return { label: "Chci vědět jako první", href: mail(`SKILLZ CAMP ${y} – předběžný zájem${who}`, body), badge: "Registrace brzy" };
  }
}
