export const site = {
  name: "Nexus Strategy",
  title: "Nexus Strategy | Agenție de marketing",
  description:
    "Agenție de marketing care leagă strategia, brandul și campaniile digitale.",
};

export const nav = [
  { label: "Servicii", href: "/#servicii" },
  { label: "Proiecte", href: "/#proiecte" },
  { label: "Proces", href: "/#proces" },
];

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
