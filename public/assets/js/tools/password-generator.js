// password-generator.js — CSPRNG Password & Passphrase Generator

(function() {
  const tabRandom = document.getElementById("pw-tab-random");
  const tabPhrase = document.getElementById("pw-tab-phrase");
  const panelRandom = document.getElementById("pw-panel-random");
  const panelPhrase = document.getElementById("pw-panel-phrase");

  const lenSlider = document.getElementById("pw-length");
  const lenVal = document.getElementById("pw-length-val");
  const chkUpper = document.getElementById("pw-upper");
  const chkLower = document.getElementById("pw-lower");
  const chkDigits = document.getElementById("pw-digits");
  const chkSymbols = document.getElementById("pw-symbols");
  const chkNoAmbig = document.getElementById("pw-no-ambig");

  const wordSlider = document.getElementById("pw-word-count");
  const wordVal = document.getElementById("pw-word-count-val");
  const sepSelect = document.getElementById("pw-separator");

  const outputEl = document.getElementById("pw-output");
  const entropyEl = document.getElementById("pw-entropy-bar");
  const btnGen = document.getElementById("pw-generate-btn");
  const btnCopy = document.getElementById("pw-copy-btn");
  const statusEl = document.getElementById("pw-status");

  let mode = "random";

  const WORDS = [
    "amber","anchor","atlas","aurora","beacon","binary","breeze","cactus","canyon","cipher",
    "cobalt","comet","compass","copper","coral","cosmos","crystal","cyclone","delta","drift",
    "echo","ember","emerald","enigma","equinox","falcon","fiber","fjord","flux","forest",
    "forge","fossil","galaxy","glacier","granite","gravity","harbor","helix","horizon","indigo",
    "ion","island","ivory","jasper","jolt","kepler","kernel","kinetic","lagoon","lantern",
    "laser","lattice","legend","lumen","lunar","magnet","maple","matrix","meadow","mercury",
    "meteor","mirage","monolith","mosaic","nebula","nectar","neutron","nexus","nimbus","nova",
    "oasis","obsidian","octave","odyssey","omega","onyx","orbit","origin","osprey","oxygen",
    "pacific","paradox","pebble","pendulum","photon","pillar","pixel","planet","plasma","prism",
    "pulsar","quantum","quartz","quiver","radar","radium","raptor","raven","reef","relay",
    "ripple","rocket","ruby","saffron","sapphire","saturn","scalar","sector","sensor","shadow",
    "shield","signal","silicon","silver","solar","solstice","sonar","spark","spectrum","sphere",
    "spiral","spruce","starlight","stellar","stratos","summit","syntax","tangent","tempo","tensor",
    "terra","thistle","thunder","timber","titan","topaz","torrent","tracer","transit","tundra",
    "turbine","umbra","vector","velvet","vertex","vortex","voyager","zenith","zephyr","zodiac"
  ];

  function randInt(max) {
    const arr = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / max) * max;
    let r;
    do {
      window.crypto.getRandomValues(arr);
      r = arr[0];
    } while (r >= limit);
    return r % max;
  }

  function generateRandom() {
    let upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let lower = "abcdefghijklmnopqrstuvwxyz";
    let digits = "0123456789";
    let symbols = "!@#$%^&*()-_=+[]{}|;:,.<>?";

    if (chkNoAmbig?.checked) {
      upper = upper.replace(/[IO]/g, "");
      lower = lower.replace(/[lo]/g, "");
      digits = digits.replace(/[01]/g, "");
    }

    let pool = "";
    const required = [];
    if (chkUpper?.checked) { pool += upper; required.push(upper[randInt(upper.length)]); }
    if (chkLower?.checked) { pool += lower; required.push(lower[randInt(lower.length)]); }
    if (chkDigits?.checked) { pool += digits; required.push(digits[randInt(digits.length)]); }
    if (chkSymbols?.checked) { pool += symbols; required.push(symbols[randInt(symbols.length)]); }

    if (!pool) {
      pool = lower;
      if (chkLower) chkLower.checked = true;
    }

    const len = parseInt(lenSlider?.value || "20", 10);
    const chars = [...required];
    while (chars.length < len) {
      chars.push(pool[randInt(pool.length)]);
    }
    // Fisher-Yates shuffle
    for (let i = chars.length - 1; i > 0; i--) {
      const j = randInt(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }

    const pw = chars.slice(0, len).join("");
    outputEl.value = pw;
    const entropy = Math.round(len * Math.log2(pool.length));
    updateEntropy(entropy);
  }

  function generatePhrase() {
    const count = parseInt(wordSlider?.value || "5", 10);
    const sep = sepSelect?.value ?? "-";
    const picked = [];
    for (let i = 0; i < count; i++) {
      picked.push(WORDS[randInt(WORDS.length)]);
    }
    outputEl.value = picked.join(sep);
    const entropy = Math.round(count * Math.log2(WORDS.length));
    updateEntropy(entropy);
  }

  function updateEntropy(bits) {
    if (!entropyEl) return;
    let label = "Weak";
    let color = "var(--danger)";
    if (bits >= 100) { label = "Very Strong"; color = "var(--success)"; }
    else if (bits >= 72) { label = "Strong"; color = "var(--success)"; }
    else if (bits >= 50) { label = "Moderate"; color = "var(--warning)"; }
    entropyEl.innerHTML = `Estimated Entropy: <strong>${bits} bits</strong> · Strength: <strong style="color:${color}">${label}</strong>`;
  }

  function generate() {
    if (mode === "random") generateRandom();
    else generatePhrase();
  }

  tabRandom?.addEventListener("click", () => {
    mode = "random";
    tabRandom.classList.add("active");
    tabPhrase.classList.remove("active");
    panelRandom.style.display = "block";
    panelPhrase.style.display = "none";
    generate();
  });

  tabPhrase?.addEventListener("click", () => {
    mode = "phrase";
    tabPhrase.classList.add("active");
    tabRandom.classList.remove("active");
    panelPhrase.style.display = "block";
    panelRandom.style.display = "none";
    generate();
  });

  lenSlider?.addEventListener("input", () => {
    if (lenVal) lenVal.textContent = `${lenSlider.value} chars`;
    generate();
  });

  wordSlider?.addEventListener("input", () => {
    if (wordVal) wordVal.textContent = `${wordSlider.value} words`;
    generate();
  });

  [chkUpper, chkLower, chkDigits, chkSymbols, chkNoAmbig, sepSelect].forEach(el => {
    el?.addEventListener("change", generate);
  });

  btnGen?.addEventListener("click", generate);

  btnCopy?.addEventListener("click", async () => {
    if (!outputEl.value) return;
    try {
      await navigator.clipboard.writeText(outputEl.value);
      const prev = btnCopy.textContent;
      btnCopy.textContent = "Copied!";
      if (statusEl) {
        statusEl.textContent = "Password copied to clipboard.";
        statusEl.className = "tool-status-message success";
      }
      setTimeout(() => { btnCopy.textContent = prev; }, 1600);
    } catch {}
  });

  generate();
})();
