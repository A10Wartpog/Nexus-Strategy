import { process } from "./home";

export const procesPage = {
  meta: "Proces | Nexus Strategy",
  title: "De la prima discuție la lansare",
  lead: "Îți arătăm cum lucrăm printr-un singur proiect: lansarea Volt Urban.",
  // Step names come from the home page
  steps: [
    {
      name: process.steps[0].name,
      text: "Am început cu întrebări, nu cu idei. Am mers cu autobuzul la oră de vârf și am vorbit cu oameni care întârziau în fiecare zi.",
    },
    {
      name: process.steps[1].name,
      text: "Din zeci de observații a rămas una: nimeni nu vrea o bicicletă, toți vor timpul înapoi. A încăput pe o singură pagină.",
    },
    {
      name: process.steps[2].name,
      text: "Am scris mesajele, am desenat reclamele și le-am testat pe drumuri reale. Ce nu se înțelegea din trei secunde a ieșit.",
    },
    {
      name: process.steps[3].name,
      text: "Într-o dimineață de luni, orașul a văzut câte minute poate câștiga. Am urmărit cifrele de la prima cursă.",
    },
  ],
  outcome: {
    title: "Unde a ajuns",
    figure: "12.000 de curse în prima lună",
    text: "Orașul nu avea nevoie de încă o aplicație. Avea nevoie de un motiv.",
    link: "Vezi proiectele",
  },
  after: {
    title: "După lansare",
    items: [
      { name: "Măsurăm", text: "Ne uităm la ce fac oamenii, nu doar la câți au văzut reclama." },
      { name: "Ajustăm", text: "Oprim ce nu merge și mutăm bugetul acolo unde se vede diferența." },
      {
        name: "Povestim mai departe",
        text: "Primești în fiecare lună un raport scurt: ce am făcut, ce a mers și ce urmează.",
      },
    ],
  },
  closing: {
    title: "Totul începe cu o discuție",
    text: "Spune-ne unde ești acum. Primul pas îl facem noi.",
  },
};
