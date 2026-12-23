"use strict";

const LURRALDEAK = [
  "Araba",
  "Bizkaia",
  "Gipuzkoa",
  "Lapurdi",
  "Nafarroa Beherea",
  "Nafarroa Garaia",
  "Zuberoa"
];

let ekitaldiak = [];
let unekoHilabetea = new Date();
let ikuspegia = "zerrenda";

const zerrenda = document.getElementById("ekitaldi-zerrenda");
const bilaketa = document.getElementById("bilaketa");
const lurraldeIragazkia = document.getElementById("lurralde-iragazkia");
const egutegiAtala = document.getElementById("egutegi-atala");

function dataBaliozkoa(data) {
  if (typeof data !== "string") return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return false;

  const d = new Date(data + "T12:00:00");

  return !isNaN(d.getTime()) &&
    d.getFullYear() === Number(data.slice(0, 4)) &&
    d.getMonth() + 1 === Number(data.slice(5, 7)) &&
    d.getDate() === Number(data.slice(8, 10));
}

function formatua(data) {
  if (!dataBaliozkoa(data)) {
    return "Data zehaztu gabe";
  }

  return new Date(data + "T12:00:00")
    .toLocaleDateString("eu-ES", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
}

function iragazitakoEkitaldiak() {
  const testua = bilaketa.value.trim().toLocaleLowerCase("eu");
  const lurraldea = lurraldeIragazkia.value;

  return ekitaldiak.filter(e => {
    const edukia = [
      e.izena,
      e.herria,
      e.lurraldea,
      e.mota,
      e.deskribapena
    ].join(" ").toLocaleLowerCase("eu");

    return edukia.includes(testua) &&
      (!lurraldea || e.lurraldea === lurraldea);
  });
}

function sortuTxartela(e) {
  const txartela = document.createElement("article");
  txartela.className = "txartela";
 
  // EKITALDIAREN IRUDIA

  if (e.irudia && typeof e.irudia === "string") {

    const irudia = document.createElement("img");

    irudia.src = e.irudia;
    irudia.alt = e.izena + " ekitaldiaren irudia";
    irudia.className = "ekitaldi-irudia";
    irudia.loading = "lazy";

    txartela.append(irudia);
  }
  
  const goiburua = document.createElement("small");
  goiburua.textContent = `${e.lurraldea} · ${e.mota}`;

  const izenburua = document.createElement("h3");
  izenburua.textContent = e.izena;

  const kokapena = document.createElement("p");
  kokapena.textContent = `📍 ${e.herria} · ${formatua(e.data)}`;

  const azalpena = document.createElement("p");
  azalpena.textContent = e.deskribapena;

  const antolatzailea = document.createElement("p");
  antolatzailea.textContent =
    `Antolatzailea: ${e.antolatzailea}`;

  const kontaktua = document.createElement("div");

  if (e.email) {
    const posta = document.createElement("a");
    posta.href = `mailto:${e.email}`;
    posta.textContent = "✉ Posta elektronikoa";
    kontaktua.append(posta);
  }

  if (e.telefono) {
    if (e.email) {
      kontaktua.append(document.createElement("br"));
    }

    const telefonoa = document.createElement("a");
    telefonoa.href =
      `tel:${e.telefono.replace(/[^\d+]/g, "")}`;
    telefonoa.textContent = `☎ ${e.telefono}`;
    kontaktua.append(telefonoa);
  }

  if (!e.email && !e.telefono) {
    const mezua = document.createElement("p");
    mezua.textContent =
      "Harremanetarako datuak laster argitaratuko dira.";
    kontaktua.append(mezua);
  }

  txartela.append(
    goiburua,
    izenburua,
    kokapena,
    azalpena,
    antolatzailea,
    kontaktua
  );

  return txartela;
}

function erakutsiZerrenda() {
  zerrenda.replaceChildren();

  const emaitzak = iragazitakoEkitaldiak();

  if (emaitzak.length === 0) {
    const mezua = document.createElement("p");
    mezua.textContent =
      "Ez dago bilaketarekin bat datorren ekitaldirik.";
    zerrenda.append(mezua);
    return;
  }

  emaitzak.forEach(e => {
    zerrenda.append(sortuTxartela(e));
  });
}

function erakutsiEgutegia() {
  const edukiontzia = document.getElementById("egutegia");
  const izenburua = document.getElementById("hilabete-izena");

  edukiontzia.replaceChildren();

  const urtea = unekoHilabetea.getFullYear();
  const hilabetea = unekoHilabetea.getMonth();

  izenburua.textContent =
    unekoHilabetea.toLocaleDateString("eu-ES", {
      year: "numeric",
      month: "long"
    });

  const astekoEgunak = [
    "Al", "Ar", "Az", "Og", "Or", "La", "Ig"
  ];

  astekoEgunak.forEach(eguna => {
    const goiburua = document.createElement("div");
    goiburua.className = "egutegi-goiburua";
    goiburua.textContent = eguna;
    edukiontzia.append(goiburua);
  });

  const lehenEguna = new Date(urtea, hilabetea, 1);
  const hutsuneak = (lehenEguna.getDay() + 6) % 7;
  const egunKopurua =
    new Date(urtea, hilabetea + 1, 0).getDate();

  for (let i = 0; i < hutsuneak; i++) {
    const hutsunea = document.createElement("div");
    edukiontzia.append(hutsunea);
  }

  for (let eguna = 1; eguna <= egunKopurua; eguna++) {
    const data = [
      urtea,
      String(hilabetea + 1).padStart(2, "0"),
      String(eguna).padStart(2, "0")
    ].join("-");

    const egunekoak = iragazitakoEkitaldiak()
      .filter(e => e.data === data);

    const botoia = document.createElement("button");
    botoia.type = "button";
    botoia.className = "egutegi-eguna";
    botoia.textContent = eguna;

    if (egunekoak.length > 0) {
      botoia.classList.add("ekitaldiarekin");
      botoia.textContent += ` · ${egunekoak.length}`;
    }

    botoia.addEventListener("click", () => {
      const helmuga =
        document.getElementById("eguneko-ekitaldiak");

      helmuga.replaceChildren();

      const titulua = document.createElement("h3");
      titulua.textContent = formatua(data);
      helmuga.append(titulua);

      if (egunekoak.length === 0) {
        const mezua = document.createElement("p");
        mezua.textContent =
          "Ez dago ekitaldirik egun honetan.";
        helmuga.append(mezua);
      } else {
        egunekoak.forEach(e => {
          helmuga.append(sortuTxartela(e));
        });
      }
    });

    edukiontzia.append(botoia);
  }
}

function aldatuIkuspegia(berria) {
  ikuspegia = berria;

  zerrenda.hidden = berria !== "zerrenda";
  egutegiAtala.hidden = berria !== "egutegia";

  if (berria === "egutegia") {
    erakutsiEgutegia();
  } else {
    erakutsiZerrenda();
  }
}

function eguneratu() {
  erakutsiZerrenda();

  if (ikuspegia === "egutegia") {
    erakutsiEgutegia();

    document.getElementById("eguneko-ekitaldiak")
      .replaceChildren();
  }
}

function sortuLurraldeBotoiak() {
  const edukiontzia =
    document.getElementById("lurralde-botoiak");

  LURRALDEAK.forEach(lurraldea => {
    const botoia = document.createElement("button");
    botoia.type = "button";
    botoia.textContent = lurraldea;

    botoia.addEventListener("click", () => {
      lurraldeIragazkia.value = lurraldea;
      aldatuIkuspegia("zerrenda");

      document.getElementById("ekitaldiak")
        .scrollIntoView({
          behavior: "smooth"
        });
    });

    edukiontzia.append(botoia);
  });
}

document.getElementById("zerrenda-botoia")
  .addEventListener("click", () => {
    aldatuIkuspegia("zerrenda");
  });

document.getElementById("egutegi-botoia")
  .addEventListener("click", () => {
    aldatuIkuspegia("egutegia");
  });

document.getElementById("aurreko-hilabetea")
  .addEventListener("click", () => {
    unekoHilabetea = new Date(
      unekoHilabetea.getFullYear(),
      unekoHilabetea.getMonth() - 1,
      1
    );

    erakutsiEgutegia();

    document.getElementById("eguneko-ekitaldiak")
      .replaceChildren();
  });

document.getElementById("hurrengo-hilabetea")
  .addEventListener("click", () => {
    unekoHilabetea = new Date(
      unekoHilabetea.getFullYear(),
      unekoHilabetea.getMonth() + 1,
      1
    );

    erakutsiEgutegia();

    document.getElementById("eguneko-ekitaldiak")
      .replaceChildren();
  });

bilaketa.addEventListener("input", eguneratu);

lurraldeIragazkia.addEventListener(
  "change",
  eguneratu
);

sortuLurraldeBotoiak();

fetch("events.json")
  .then(erantzuna => {
    if (!erantzuna.ok) {
      throw new Error(
        "Ezin izan dira ekitaldien datuak kargatu."
      );
    }

    return erantzuna.json();
  })
  .then(datuak => {
    if (!Array.isArray(datuak)) {
      throw new Error(
        "Ekitaldien formatua ez da zuzena."
      );
    }

    ekitaldiak = datuak
      .filter(e =>
        e &&
        typeof e.izena === "string" &&
        typeof e.herria === "string" &&
        typeof e.lurraldea === "string" &&
        LURRALDEAK.includes(e.lurraldea) &&
        typeof e.data === "string" &&
        dataBaliozkoa(e.data) &&
        typeof e.mota === "string" &&
        typeof e.deskribapena === "string" &&
        typeof e.antolatzailea === "string"
      )
      .map(e => ({
        ...e,
        email:
          typeof e.email === "string" ? e.email : "",
        telefono:
          typeof e.telefono === "string" ? e.telefono : ""
      }))
      .sort((a, b) =>
        a.data.localeCompare(b.data)
      );

    eguneratu();
  })
  .catch(errorea => {
    console.error(errorea);

    zerrenda.textContent =
      "Ezin izan dira ekitaldiak kargatu. Saiatu berriro geroago.";
  });
