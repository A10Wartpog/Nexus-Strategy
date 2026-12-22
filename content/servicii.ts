import { services } from "./home";

export const serviciiPage = {
  meta: "Servicii | Nexus Strategy",
  title: "Patru servicii, o singură direcție",
  lead: "Le poți lua separat sau împreună. De fiecare dată pornim de la aceeași întrebare: ce vrei să se schimbe?",
  labels: { when: "Când ai nevoie", get: "Ce primești", close: "Închide" },
  // Same order and names as on the home page
  items: [
    {
      ...services.items[0],
      when: [
        "Vinzi bine, dar nu poți spune într-o frază de ce te aleg clienții.",
        "Ai multe idei și niciun criteriu după care să alegi.",
      ],
      get: ["Cercetare de piață și de public", "Poziționarea brandului", "Mesajele principale", "Plan pe 12 luni"],
    },
    {
      ...services.items[1],
      when: [
        "Oamenii îți știu produsul, dar nu și numele.",
        "Firma a crescut, iar imaginea a rămas cea de la început.",
      ],
      get: ["Nume și slogan", "Logo și identitate vizuală", "Tonul vocii, cu exemple", "Ghid de brand"],
    },
    {
      ...services.items[2],
      when: ["Plătești reclame și nu știi ce aduc înapoi.", "Lansezi ceva și ai nevoie repede de atenție."],
      get: [
        "Plan media și buget",
        "Reclame pentru fiecare canal",
        "Pagini de destinație",
        "Raport lunar, pe înțelesul tuturor",
      ],
    },
    {
      ...services.items[3],
      when: ["Postezi des, dar nimeni nu reacționează.", "Ai povești bune și nu are cine să le spună."],
      get: ["Calendar editorial", "Texte și articole", "Filmări și fotografii", "Publicare și moderare"],
    },
  ],
  connect: {
    title: "Cum se leagă",
    sentences: [
      "Strategia alege mesajul.",
      "Brandingul îi dă un chip și o voce.",
      "Campaniile îl duc la oamenii potriviți.",
      "Conținutul îi face să rămână.",
    ],
  },
  ways: {
    title: "Cum putem lucra",
    items: [
      {
        name: "Un singur proiect",
        text: "Ai o nevoie clară, cu început și sfârșit. Stabilim rezultatul, termenul și prețul înainte să începem.",
      },
      {
        name: "Pachet de lansare",
        text: "Strategie, branding și campanie, gândite împreună pentru un produs sau un loc nou.",
      },
      {
        name: "Parteneriat lunar",
        text: "Lucrăm ca echipa ta de marketing. Planificăm, publicăm și ajustăm în fiecare lună.",
      },
    ],
  },
  faq: {
    title: "Întrebări frecvente",
    items: [
      {
        q: "Pot începe cu un singur serviciu?",
        a: "Da. Dacă vedem că îți lipsește ceva înainte de el, îți spunem de la început.",
      },
      {
        q: "Lucrați și cu firme mici?",
        a: "Da. Contează mai mult să știi ce vrei să schimbi decât cât de mare ești.",
      },
      {
        q: "Cât costă?",
        a: "Depinde de ce ai nevoie. După prima discuție primești o ofertă cu preț fix și cu tot ce include.",
      },
      {
        q: "Cine se ocupă de proiectul meu?",
        a: "Un singur om de contact, de la prima discuție până după lansare.",
      },
      {
        q: "Ce se întâmplă dacă nu-mi place o propunere?",
        a: "Ne spui ce nu se potrivește și o refacem. Direcția o aprobi înainte să construim, așa că surprizele sunt rare.",
      },
    ],
  },
  closing: {
    title: "Nu știi de care ai nevoie?",
    text: "Spune-ne ce nu merge. Îți spunem noi de unde am începe.",
  },
};
