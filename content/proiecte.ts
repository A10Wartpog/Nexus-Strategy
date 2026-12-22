import { projects } from "./home";

export const proiectePage = {
  meta: "Proiecte | Nexus Strategy",
  title: "Trei proiecte, spuse până la capăt",
  lead: "Ce era de rezolvat, ce am ales și ce s-a schimbat.",
  labels: {
    open: "Vezi povestea",
    problem: "Problema",
    solution: "Soluția",
    results: "Rezultate",
    close: "Închide",
    next: "Proiectul următor",
  },
  // name, type and motif come from the home page
  items: [
    {
      ...projects.items[0],
      slug: "brutaria-alba",
      problem: "Cartierul o știa drept „brutăria de la colț”. Odată cu al doilea magazin, colțul nu mai era de ajuns.",
      solution:
        "Am păstrat ce iubeau oamenii, pâinea făcută noaptea, și am construit totul în jurul orei la care iese din cuptor.",
      figures: [
        { value: "+42%", label: "vânzări în primele șase luni" },
        { value: "2", label: "magazine noi într-un an" },
        { value: "7 din 10", label: "clienți revin săptămânal" },
      ],
      pieces: {
        wordmark: "Alba",
        slogan: "Pâinea de la ora cinci.",
        headlines: ["Noi ne trezim devreme. Tu doar vino.", "Caldă încă."],
      },
      quote: { text: "„Pentru prima dată, oamenii ne spun pe nume.”", author: "Ioana Alba, fondatoare" },
    },
    {
      ...projects.items[1],
      slug: "volt-urban",
      problem: "Orașul avea deja trotinete, mașini și autobuze. Nimeni nu aștepta încă o aplicație.",
      solution:
        "Nu am vorbit despre biciclete, ci despre timpul pierdut în trafic. Fiecare reclamă arăta un drum cunoscut și minutele câștigate.",
      figures: [
        { value: "12.000", label: "de curse în prima lună" },
        { value: "3.400", label: "de conturi noi înainte de lansare" },
        { value: "11", label: "minute câștigate, în medie, pe drum" },
      ],
      pieces: {
        wordmark: "Volt Urban",
        slogan: "Ajungi înaintea orașului.",
        headlines: ["Semaforul e verde pentru tine.", "11 minute. Ale tale."],
      },
      quote: {
        text: "„Am venit cu o aplicație și am plecat cu un motiv să o folosești.”",
        author: "Radu Moga, cofondator",
      },
    },
    {
      ...projects.items[2],
      slug: "casa-munte",
      problem: "Plină în ianuarie, goală în aprilie. Pentru cei mai mulți, muntele însemna doar zăpadă.",
      solution:
        "Am spus povestea celorlalte trei anotimpuri, cu oamenii casei și cu ce se întâmplă acolo când nu ninge.",
      figures: [
        { value: "78%", label: "grad de ocupare în extrasezon" },
        { value: "3", label: "nopți, șederea medie, față de 1,5" },
        { value: "1 din 3", label: "rezervări vine direct, fără intermediari" },
      ],
      pieces: {
        wordmark: "Casa Munte",
        slogan: "Muntele nu se închide.",
        headlines: ["Aprilie miroase a brad ud.", "Vino când nu vine nimeni."],
      },
      quote: { text: "„Acum ne sună oameni care întreabă de ploaie, nu de zăpadă.”", author: "Elena Munteanu, gazdă" },
    },
  ],
  closing: {
    title: "Următorul poate fi al tău",
    text: "Povestește-ne de unde pornești. Restul îl scriem împreună.",
  },
};
