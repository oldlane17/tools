// crazy-text-generator.js — Live Unicode, Case-Invert, Flip, Zalgo & Morse Text Modifier

(function() {
  const inputEl = document.getElementById("crazy-input");
  const zalgoSlider = document.getElementById("crazy-zalgo-level");
  const zalgoVal = document.getElementById("crazy-zalgo-val");
  const resultsGrid = document.getElementById("crazy-results-grid");
  const btnExample = document.getElementById("crazy-example-btn");
  const btnClear = document.getElementById("crazy-clear-btn");
  const statusEl = document.getElementById("crazy-status");

  const FLIP_MAP = {
    a:"ɐ", b:"q", c:"ɔ", d:"p", e:"ǝ", f:"ɟ", g:"ƃ", h:"ɥ", i:"ᴉ", j:"ɾ",
    k:"ʞ", l:"l", m:"ɯ", n:"u", o:"o", p:"d", q:"b", r:"ɹ", s:"s", t:"ʇ",
    u:"n", v:"ʌ", w:"ʍ", x:"x", y:"ʎ", z:"z",
    A:"∀", B:"q", C:"Ɔ", D:"p", E:"Ǝ", F:"Ⅎ", G:"פ", H:"H", I:"I", J:"ſ",
    K:"ʞ", L:"˥", M:"W", N:"N", O:"O", P:"Ԁ", Q:"Ό", R:"ᴚ", S:"S", T:"┴",
    U:"∩", V:"Λ", W:"M", X:"X", Y:"⅄", Z:"Z",
    "0":"0", "1":"Ɩ", "2":"ᄅ", "3":"Ɛ", "4":"ㄣ", "5":"ϛ", "6":"9", "7":"ㄥ", "8":"8", "9":"6",
    ".":"˙", ",":"'", "'":",", "\"":",,", "?":"¿", "!":"¡", "(":")", ")":"(", "[":"]", "]":"[", "{":"}", "}":"{", "<":">", ">":"<", "_":"‾"
  };

  const MORSE_MAP = {
    A:".-", B:"-...", C:"-.-.", D:"-..", E:".", F:"..-.", G:"--.", H:"....",
    I:"..", J:".---", K:"-.-", L:".-..", M:"--", N:"-.", O:"---", P:".--.",
    Q:"--.-", R:".-.", S:"...", T:"-", U:"..-", V:"...-", W:".--", X:"-..-",
    Y:"-.--", Z:"--..", "0":"-----", "1":".----", "2":"..---", "3":"...--",
    "4":"....-", "5":".....", "6":"-....", "7":"--...", "8":"---..", "9":"----.",
    ".":".-.-.-", ",":"--..--", "?":"..--..", "!":"-.-.--", "/":"-..-."
  };

  const ZALGO_UP = ["\u030d","\u030e","\u0304","\u0305","\u033f","\u0311","\u0306","\u0310","\u0352","\u0357","\u0351","\u0307","\u0308","\u030a","\u0342","\u0343","\u0344","\u034a","\u034b","\u034c","\u0303","\u0302","\u030c","\u0350","\u0300","\u0301"];
  const ZALGO_DOWN = ["\u0316","\u0317","\u0318","\u0319","\u031c","\u031d","\u031e","\u031f","\u0320","\u0324","\u0325","\u0326","\u0329","\u032a","\u032b","\u032c","\u032d","\u032e","\u032f","\u0330","\u0331","\u0332","\u0333","\u0339","\u033a"];

  function mapUnicodeRange(text, upperStart, lowerStart, digitStart) {
    return Array.from(text).map(ch => {
      const code = ch.charCodeAt(0);
      if (upperStart && code >= 65 && code <= 90) {
        return String.fromCodePoint(upperStart + (code - 65));
      }
      if (lowerStart && code >= 97 && code <= 122) {
        return String.fromCodePoint(lowerStart + (code - 97));
      }
      if (digitStart && code >= 48 && code <= 57) {
        return String.fromCodePoint(digitStart + (code - 48));
      }
      return ch;
    }).join("");
  }

  function invertCase(text) {
    return Array.from(text).map(c =>
      c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()
    ).join("");
  }

  function alternatingCase(text) {
    let toggle = false;
    return Array.from(text).map(c => {
      if (/[a-zA-Z]/.test(c)) {
        toggle = !toggle;
        return toggle ? c.toLowerCase() : c.toUpperCase();
      }
      return c;
    }).join("");
  }

  function upsideDown(text) {
    return Array.from(text).reverse().map(c => FLIP_MAP[c] || c).join("");
  }

  function reverseText(text) {
    return Array.from(text).reverse().join("");
  }

  function fullwidth(text) {
    return Array.from(text).map(c => {
      if (c === " ") return "\u3000";
      const code = c.charCodeAt(0);
      if (code >= 33 && code <= 126) {
        return String.fromCodePoint(code + 0xFEE0);
      }
      return c;
    }).join("");
  }

  function zalgo(text, intensity) {
    // Deterministic pseudo-random based on char index so typing doesn't flicker wildly
    return Array.from(text).map((ch, idx) => {
      if (/\s/.test(ch)) return ch;
      let out = ch;
      for (let i = 0; i < intensity; i++) {
        out += ZALGO_UP[(idx * 7 + i * 13) % ZALGO_UP.length];
        out += ZALGO_DOWN[(idx * 11 + i * 5) % ZALGO_DOWN.length];
      }
      return out;
    }).join("");
  }

  function toMorse(text) {
    return text.toUpperCase().split(/\s+/).map(word =>
      Array.from(word).map(c => MORSE_MAP[c] || c).join(" ")
    ).join(" / ");
  }

  const TRANSFORMS = [
    { id: "invert", name: "Invert Case (Swap Big & Small)", fn: invertCase },
    { id: "allcaps", name: "ALL CAPS", fn: t => t.toUpperCase() },
    { id: "allsmall", name: "all lowercase", fn: t => t.toLowerCase() },
    { id: "alternating", name: "aLtErNaTiNg cAsE", fn: alternatingCase },
    { id: "upsidedown", name: "Upside-Down / Flipped", fn: upsideDown },
    { id: "reverse", name: "Reverse / Mirror", fn: reverseText },
    { id: "fullwidth", name: "Vaporwave / Fullwidth", fn: fullwidth },
    { id: "bold", name: "Bold Serif (Unicode)", fn: t => mapUnicodeRange(t, 0x1D400, 0x1D41A, 0x1D7CE) },
    { id: "mono", name: "Monospace (Unicode)", fn: t => mapUnicodeRange(t, 0x1D670, 0x1D68A, 0x1D7F6) },
    { id: "fraktur", name: "Fraktur / Gothic", fn: t => mapUnicodeRange(t, 0x1D504, 0x1D51E, null) },
    { id: "circled", name: "Bubble / Circled", fn: t => mapUnicodeRange(t, 0x24B6, 0x24D0, null) },
    { id: "zalgo", name: "Zalgo / Glitch Text", fn: t => zalgo(t, parseInt(zalgoSlider?.value || "4", 10)) },
    { id: "morse", name: "Morse Code", fn: toMorse }
  ];

  function render() {
    if (!resultsGrid) return;
    const text = inputEl?.value || "";
    resultsGrid.innerHTML = "";

    for (const tr of TRANSFORMS) {
      const output = text ? tr.fn(text) : "";
      const card = document.createElement("div");
      card.style.cssText = "background:var(--code-bg);border:1px solid var(--border-subtle);border-radius:var(--radius-md);padding:var(--space-md);display:flex;flex-direction:column;gap:var(--space-xs);";

      const header = document.createElement("div");
      header.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:0.5rem;";

      const title = document.createElement("span");
      title.style.cssText = "font-size:0.82rem;font-weight:700;color:var(--accent);text-transform:uppercase;letter-spacing:0.04em;";
      title.textContent = tr.name;

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "btn btn-sm btn-secondary";
      copyBtn.textContent = "Copy";
      copyBtn.addEventListener("click", async () => {
        if (!output) return;
        try {
          await navigator.clipboard.writeText(output);
          copyBtn.textContent = "Copied!";
          if (statusEl) {
            statusEl.textContent = `Copied "${tr.name}" to clipboard.`;
            statusEl.className = "tool-status-message success";
          }
          setTimeout(() => { copyBtn.textContent = "Copy"; }, 1600);
        } catch {}
      });

      header.appendChild(title);
      header.appendChild(copyBtn);

      const body = document.createElement("div");
      body.style.cssText = "font-family:var(--font-mono);font-size:0.95rem;color:var(--text-bright);word-break:break-word;min-height:1.8rem;line-height:1.6;";
      body.textContent = output || "—";

      card.appendChild(header);
      card.appendChild(body);
      resultsGrid.appendChild(card);
    }
  }

  inputEl?.addEventListener("input", render);
  zalgoSlider?.addEventListener("input", () => {
    const v = parseInt(zalgoSlider.value, 10);
    const label = v <= 3 ? "Mild" : v <= 7 ? "Medium" : "Chaos";
    if (zalgoVal) zalgoVal.textContent = `${label} (${v})`;
    render();
  });

  btnExample?.addEventListener("click", () => {
    if (inputEl) inputEl.value = "Hello World! Tools at OldLane17";
    render();
  });

  btnClear?.addEventListener("click", () => {
    if (inputEl) inputEl.value = "";
    render();
  });

  render();
})();
