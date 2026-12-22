export const site = {
  name: "Nexus Strategy",
  title: "Nexus Strategy | Agenție de marketing",
  description:
    "Agenție de marketing care leagă strategia, brandul și campaniile digitale.",
};

export const nav = [
  { label: "Servicii", href: "/servicii" },
  { label: "Proiecte", href: "/proiecte" },
  { label: "Proces", href: "/proces" },
  { label: "Contact", href: "/contact" },
];

// Header button on phones and tablets
export const menu = { open: "Meniu", close: "Închide" };

export const hero = {
  lead: "Legăm strategia, brandul și campaniile într-o singură direcție, ca oamenii potriviți să te aleagă.",
  cta: "Vezi proiectele",
};

export const manifest =
  "Un brand bun nu strigă. Spune un lucru clar, la momentul potrivit, până când oamenii îl repetă singuri.";

export const services = {
  title: "Ce facem",
  items: [
    {
      name: "Strategie",
      text: "Cercetăm piața, alegem publicul și stabilim ce merită spus.",
    },
    {
      name: "Branding",
      text: "Construim numele, identitatea vizuală și tonul vocii.",
    },
    {
      name: "Campanii digitale",
      text: "Planificăm, lansăm și ajustăm reclame pe baza rezultatelor.",
    },
    {
      name: "Conținut",
      text: "Scriem, filmăm și publicăm materiale pe care oamenii le urmăresc.",
    },
  ],
};

export const projects = {
  title: "Proiecte",
  items: [
    {
      name: "Brutăria Alba",
      type: "Branding",
      text: "O identitate nouă pentru o brutărie de cartier care se extinde.",
      result: "+42% vânzări în primele șase luni",
      motif: "wheat",
    },
    {
      name: "Volt Urban",
      type: "Campanie digitală",
      text: "Lansarea unui serviciu de biciclete electrice în oraș.",
      result: "12.000 de curse în prima lună",
      motif: "wheel",
    },
    {
      name: "Casa Munte",
      type: "Strategie și conținut",
      text: "O poveste de brand pentru o pensiune deschisă tot anul.",
      result: "78% grad de ocupare în extrasezon",
      motif: "ridges",
    },
  ] as const,
};

export const process = {
  title: "Cum lucrăm",
  steps: [
    { name: "Ascultăm", text: "Aflăm ce vrei să schimbi și ce te ține pe loc." },
    { name: "Alegem direcția", text: "Punem strategia pe o singură pagină, ușor de urmat." },
    { name: "Construim", text: "Creăm identitatea, mesajele și materialele." },
    { name: "Lansăm", text: "Publicăm, măsurăm și îmbunătățim." },
  ],
};

export const contactCta = {
  title: "Ai un proiect în minte?",
  text: "Spune-ne unde vrei să ajungi. Îți răspundem în cel mult două zile lucrătoare.",
  button: "Scrie-ne",
};

export const contact = {
  title: "Hai să vorbim",
  lead: "Câteva rânduri despre afacerea ta sunt de ajuns. Restul îl lămurim într-un apel sau la o cafea.",
  placeholder: "Alege o opțiune",
  fields: {
    name: "Nume",
    email: "Email",
    service: "Serviciu dorit",
    budget: "Buget estimat",
    message: "Mesaj",
  },
  services: [...services.items.map((item) => item.name), "Încă nu știu"],
  budgets: ["Sub 2.000 €", "2.000 – 5.000 €", "5.000 – 15.000 €", "Peste 15.000 €"],
  submit: "Trimite mesajul",
  success: {
    title: "Mulțumim!",
    text: "Am primit mesajul tău. Revenim cu un răspuns în cel mult două zile lucrătoare.",
    back: "Înapoi la pagina principală",
  },
  meta: "Contact | Nexus Strategy",
  next: {
    title: "Ce urmează",
    steps: [
      { name: "Îți răspundem.", text: "Citim mesajul și îți scriem în cel mult două zile lucrătoare." },
      { name: "Stăm de vorbă.", text: "Un apel sau o cafea, cât să înțelegem ce vrei să schimbi." },
      { name: "Primești oferta.", text: "Cu preț fix și cu tot ce include." },
    ],
  },
  map: {
    title: "Vrei să ne vedem față în față?",
    text: "Ne găsești în centrul Petroșaniului. Scrie-ne mai sus și stabilim o oră pentru o cafea.",
    link: "Deschide harta mare",
    frame: "Hartă: centrul Petroșaniului",
  },
};

export const notFound = {
  meta: "Pagina nu există | Nexus Strategy",
  code: "404",
  title: "Drumul ăsta nu duce nicăieri",
  text: "Pagina pe care o cauți nu există sau s-a mutat.",
};
