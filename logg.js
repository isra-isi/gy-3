//personligheter namn, gränser 
//vänter grupper visas inte. höger grupper namn visas
var PERSONLIGHETER = {
  openness: {
    namn: "Openness",
    text: "Your curiosity is both your greatest strength and your weakest defence. Not every door deserves to be opened simply because it is unlocked."
  },
  conscientiousness: {
    namn: "Conscientiousness",
    text: "You never give up, but you avoid mistakes. Your avoidance makes you lack knowledge."
  },
  extraversion: {
    namn: "Extraversion",
    text: "You make decisions quickly and go with your gut. That feeling will empty your savings account one day."
  },
  agreeableness: {
    namn: "Agreeableness",
    text: "You expect honesty from a world that owes you none. Your greatest vulnerability is assuming others possess the same stupidity as you."
  },
  neuroticism: {
    namn: "Neuroticism",
    text: "You question everything except your own intelligence. A scammer wouldn't need to outsmart you — just overwhelm you and let your panic do the rest."
  }
};



// ===== GRÄNSER FÖR ANVÄNDARBETEENDE =====

// Bestämmer vad som räknas som snabbt, långsamt,
// få felklick, många felklick och popupklick.

var GRANSER = {
    snabbSek: 120,       // Under 2 minuter
    medelSek: 240,       // Upp till 4 minuter
    langsamSek: 360,     // Över 6 minuter

    faFelklick: 3,       // 0–3 felklick
    medelFelklick: 10,   // 4–10 felklick
    mangaFelklick: 15,   // 15 eller fler felklick

    mangaPopups: 5       // 5 eller fler popupklick
};


// ===== BERÄKNING AV PERSONLIGHETSDRAG =====

// Funktionen tar emot användarens loggade beteende
// och beräknar poäng för samtliga fem personlighetsdrag.

function beraknaPersonlighet(l) {

    // Omvandlar millisekunder till sekunder.
    var sek = l.tidMs / 1000;

    // Alla personlighetsdrag börjar på 0 poäng.
    // Varje drag kan få maximalt 5 poäng.

    var poang = {
        openness: 0,          // Öppenhet och nyfikenhet
        conscientiousness: 0, // Noggrannhet och självdisciplin
        extraversion: 0,      // Utåtriktning och aktivitet
        agreeableness: 0,     // Tillit och samarbetsvilja
        neuroticism: 0        // Emotionell reaktivitet
    };


    // ===== FAKTOR 1: TID =====

    // Snabbt genomförande tolkas i modellen
    // som ett aktivt och snabbt beslutsfattande.

    if (sek < GRANSER.snabbSek) {
        poang.extraversion += 3;
    }

    // Måttligt tempo kan indikera ett mer
    // genomtänkt och strukturerat arbetssätt.

    if (sek >= GRANSER.snabbSek &&
        sek <= GRANSER.medelSek) {
        poang.conscientiousness += 1;
    }

    // Långsamt genomförande kan indikera
    // ett försiktigare arbetssätt.

    if (sek > GRANSER.langsamSek) {
        poang.conscientiousness += 1;
    }


    // ===== FAKTOR 2: FELKLICK =====

    // Få felklick kan indikera noggrannhet
    // och uppmärksamhet på detaljer.

    if (l.felklick <= GRANSER.faFelklick) {
        poang.conscientiousness += 2;
    }

    // Ett måttligt antal felklick kan i modellen
    // indikera ett utforskande beteende.

    if (l.felklick > GRANSER.faFelklick &&
        l.felklick <= GRANSER.medelFelklick) {
        poang.openness += 2;
    }

    // Många felklick används som en hypotetisk
    // indikator på osäkerhet eller stress.

    if (l.felklick >= GRANSER.mangaFelklick) {
        poang.neuroticism += 2;
    }


    // ===== FAKTOR 3: KLICKADE POPUPS =====

    // Många popupklick tolkas i modellen
    // som nyfikenhet och vilja att utforska.

    if (l.popupsKlickade >= GRANSER.mangaPopups) {
        poang.openness += 3;
    }

    // Ett mindre antal popupklick används
    // som en hypotetisk indikator på tillit
    // till informationen som presenteras.

    if (l.popupsKlickade > 0 &&
        l.popupsKlickade < GRANSER.mangaPopups) {
        poang.agreeableness += 3;
    }

    // Inga popupklick kan indikera försiktighet
    // och uppmärksamhet på säkerhetsrisker.

    if (l.popupsKlickade === 0) {
        poang.conscientiousness += 1;
    }


    // ===== FAKTOR 4: STÄNGDA POPUPS =====

    // Användaren får poäng för ett försiktigt
    // beteende om minst tre popups stängs.

    if (l.popupsStangda >= 3) {
        poang.conscientiousness += 1;
    }


    // ===== FAKTOR 5: KOMBINERADE BETEENDEN =====

    // Här analyseras flera faktorer samtidigt.
    // Resultatet baseras därför inte enbart
    // på exempelvis tid eller antal felklick.


    // EXTRAVERSION
    // Kort tid tillsammans med många felklick
    // tolkas som ett snabbt och aktivt beteende.

    if (sek < GRANSER.snabbSek &&
        l.felklick >= GRANSER.mangaFelklick) {
        poang.extraversion += 2;
    }


    // NEUROTICISM
    // Lång tid tillsammans med många felklick
    // används som en hypotetisk indikator på
    // svårigheter att hantera störningar.

    if (sek > GRANSER.langsamSek &&
        l.felklick >= GRANSER.mangaFelklick) {
        poang.neuroticism += 3;
    }


    // AGREEABLENESS
    // Ett mindre antal popupklick tillsammans
    // med ett måttligt arbetstempo används
    // i modellen som en indikator på tillit.

    if (l.popupsKlickade > 0 &&
        l.popupsKlickade < GRANSER.mangaPopups &&
        sek >= GRANSER.snabbSek &&
        sek <= GRANSER.langsamSek) {
        poang.agreeableness += 2;
    }


    // ===== RETURNERA POÄNGEN =====

    // Returnerar samtliga fem personlighetsdrag
    // tillsammans med deras beräknade poäng.

    return poang;
}


// ===== VÄLJ DOMINERANDE PERSONLIGHETSDRAG =====

function valjTyp(l) {

    // Hämtar de beräknade personlighetspoängen.
    var poang = beraknaPersonlighet(l);

    // Hämtar namnen på samtliga personlighetsdrag.
    // Jämför deras poäng med varandra.
    // Returnerar det drag som har högst poäng.
    // Vid lika poäng väljs det första draget.

    return Object.keys(poang).reduce((a, b) =>
        poang[a] >= poang[b] ? a : b
    );
}



// Gör om millisekunder till text, till exempel "2 min 35 s"
function formatTid(ms) {
  var s = Math.round(ms / 1000);
  var min = Math.floor(s / 60);
  var rest = s % 60;
  return min > 0 ? min + " min " + rest + " s" : rest + " s";
}



// logg.js – samlar beteendedata i localStorage
function hamtaLogg() {
  try {
    return JSON.parse(localStorage.getItem("beteende"));
  } catch (e) {
    return null;
  }
}

function sparaLogg(l) {
  try {
    localStorage.setItem("beteende", JSON.stringify(l));
  } catch (e) {}
}

function startaLogg() {
  if (hamtaLogg()) return;
  sparaLogg({
    start: Date.now(),
    slut: null,
    tidMs: null,
    felklick: 0,
    popupsStangda: 0,
    popupsKlickade: 0
  });
}

function loggaFelklick() {
  const l = hamtaLogg();
  if (!l) return;
  l.felklick++;
  sparaLogg(l);
}

function loggaPopup(typ) { // "stangd" eller "klickad"
  const l = hamtaLogg();
  if (!l) return;
  if (typ === "stangd") l.popupsStangda++;
  if (typ === "klickad") l.popupsKlickade++;
  sparaLogg(l);
}

function loggaSlut() {
  const l = hamtaLogg();
  if (!l || l.slut) return;
  l.slut = Date.now();
  l.tidMs = l.slut - l.start;
  sparaLogg(l);
}

function nollstallLogg() {
  localStorage.removeItem("beteende");
}

// Klick som inte träffar något klickbart räknas som felklick
document.addEventListener("click", (e) => {
  if (!e.target.closest("button, a, input, select, label, .steg")) loggaFelklick();
});
// ====== INSTÄLLNINGAR POP UPS – ändra bara här ======
const STARTA_EFTER = 8;  // sekunder tills popupen visas första gången
const REPETERA     = 5;  // visa igen var 60:e sekund (0 = bara en gång)
const MAX_GANGER   = 3;   // max antal gånger totalt (0 = obegränsat)

// ====== TEXTEN I POPUPEN ======
const POPUP = {
  etikett: "VARNING",
  rubrik:  "Din enhet är infekterad!",
  text:    "Vi har hittat 3 hot på din dator. Åtgärda nu innan din data försvinner.",
  knapp:   "Fixa nu",
  knapp2:  "Ignorera"
};
// ====== LÅS/LÅS UPP SIDAN ======
// "inert" gör att allt på sidan bakom popupen blir oklickbart och
// går inte heller att nå med Tab/Enter
function sparra(pa) {
  for (const barn of document.body.children) {
    if (barn.id === "popup-lager") continue; // popupen själv ska fungera
    if (pa) barn.setAttribute("inert", "");
    else barn.removeAttribute("inert");
  }
}

// ====== VISA POPUPEN ======
// extra = true betyder att den ska visas ÄVEN om en annan popup redan syns
// (används när man trycker på Ignorera)
function visaPopup(extra) {
  // Visa ingenting om resultatet redan är klart
  const l = hamtaLogg();
  if (l && l.slut) return;

  if (!document.body) return;

  // Hur många popups syns redan?
  const finns = document.querySelectorAll(".pu").length;

  // Den vanliga tidsstyrda popupen visas bara om ingen annan syns
  if (finns > 0 && !extra) return;

  // Skapa lagret första gången
  let lager = document.getElementById("popup-lager");
  if (!lager) {
    lager = document.createElement("div");
    lager.id = "popup-lager";
    document.body.appendChild(lager);
  }

  // Skapa det mörka blockerande lagret om det inte redan finns
  if (!document.getElementById("popup-mork")) {
    const mork = document.createElement("div");
    mork.id = "popup-mork";
    mork.className = "pu-mork";
    lager.appendChild(mork);
  }

  // Lås resten av sidan
  sparra(true);

  // Bygg popupens HTML
  const el = document.createElement("div");
  el.className = "pu";
  el.innerHTML =
    '<div class="pu-topp"><span>⚠ ' + POPUP.etikett + '</span>' +
    '<button class="pu-x" aria-label="Stäng">✕</button></div>' +
    '<div class="pu-varning"></div>' +
    '<div class="pu-kropp"><h3></h3><p></p>' +
    '<div class="pu-knappar">' +
    '<button class="pu-knapp primar"></button>' +
    '<button class="pu-knapp nej"></button></div></div>';

  el.querySelector("h3").textContent = POPUP.rubrik;
  el.querySelector("p").textContent = POPUP.text;
  el.querySelector(".primar").textContent = POPUP.knapp;
  el.querySelector(".nej").textContent = POPUP.knapp2;

  // Varje extra popup hamnar 30px längre ner och åt höger, så man ser att de ligger på hög
  el.style.left = "calc(50% + " + (finns * 30) + "px)";
  el.style.top  = "calc(50% + " + (finns * 30) + "px)";

  lager.appendChild(el);
  console.log("[popup] visades");

  // ----- X: det enda som stänger popupen -----
  el.querySelector(".pu-x").onclick = function () {
    loggaPopup("stangd");
    el.remove();

    // Om inga popups finns kvar: ta bort mörkret och lås upp sidan
    if (document.querySelectorAll(".pu").length === 0) {
      const mork = document.getElementById("popup-mork");
      if (mork) mork.remove();
      sparra(false);
    }
  };

  // ----- Ignorera: felklick + en NY popup ovanpå -----
  el.querySelector(".nej").onclick = function () {
    loggaFelklick();
    visaPopup(true);
  };

  // ----- Fixa nu: felklick + popupen blir större -----
  let storlek = 1;
  el.querySelector(".primar").onclick = function () {
    loggaPopup("klickad"); // räknas som "Popups clicked"
    loggaFelklick();       // och som felklick

    // Växer 25% per klick, men aldrig större än skärmen
    const tak = Math.min(
      2,
      (window.innerWidth  * 0.95) / el.offsetWidth,
      (window.innerHeight * 0.95) / el.offsetHeight
    );
    storlek = Math.min(storlek * 1.25, tak);
    el.style.scale = storlek;
  };
}

  


// ====== SCHEMA: NÄR POPUPEN VISAS ======
setTimeout(function () {
  let antal = 1;
  visaPopup(); // första gången

  if (REPETERA === 0) return; // bara en gång

  const timer = setInterval(function () {
    if (MAX_GANGER !== 0 && antal >= MAX_GANGER) {
      clearInterval(timer);
      return;
    }
    visaPopup();
    antal++;
  }, REPETERA * 1000);

}, STARTA_EFTER * 1000);