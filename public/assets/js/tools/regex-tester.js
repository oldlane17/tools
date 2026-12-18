// regex-tester.js — Live Regular Expression Tester & Highlighter

(function() {
  const patEl = document.getElementById("rx-pattern");
  const flagsEl = document.getElementById("rx-flags");
  const textEl = document.getElementById("rx-text");
  const highlightedEl = document.getElementById("rx-highlighted");
  const countEl = document.getElementById("rx-count");
  const groupsEl = document.getElementById("rx-groups");
  const statusEl = document.getElementById("rx-status");

  function escHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function run() {
    const pattern = patEl?.value || "";
    const flags = (flagsEl?.value || "").replace(/[^gimsuy]/g, "");
    const text = textEl?.value || "";

    if (!pattern) {
      if (highlightedEl) highlightedEl.textContent = text;
      if (countEl) countEl.textContent = "0 matches";
      if (groupsEl) groupsEl.innerHTML = "";
      return;
    }

    try {
      const rx = new RegExp(pattern, flags);
      const isGlobal = flags.includes("g");
      const matches = [];

      if (isGlobal) {
        let m;
        let safety = 0;
        while ((m = rx.exec(text)) !== null && safety < 500) {
          matches.push({ index: m.index, text: m[0], groups: m.slice(1) });
          if (m[0].length === 0) rx.lastIndex++;
          safety++;
        }
      } else {
        const m = rx.exec(text);
        if (m) matches.push({ index: m.index, text: m[0], groups: m.slice(1) });
      }

      // Build highlighted HTML
      let html = "";
      let cursor = 0;
      for (const m of matches) {
        html += escHtml(text.slice(cursor, m.index));
        html += `<mark style="background:rgba(160,160,255,0.35);color:#ffffff;border-bottom:2px solid var(--accent);border-radius:3px;padding:0 2px;">${escHtml(m.text)}</mark>`;
        cursor = m.index + m.text.length;
      }
      html += escHtml(text.slice(cursor));

      if (highlightedEl) highlightedEl.innerHTML = html;
      if (countEl) countEl.textContent = `${matches.length} match${matches.length === 1 ? "" : "es"}`;

      if (groupsEl) {
        if (matches.length === 0) {
          groupsEl.textContent = "No matches found.";
        } else {
          groupsEl.innerHTML = matches.slice(0, 25).map((m, idx) => {
            const grpStr = m.groups.length
              ? ` | Groups: [${m.groups.map(g => escHtml(String(g ?? "undefined"))).join(", ")}]`
              : "";
            return `<div style="padding:4px 0;border-bottom:1px solid var(--border-subtle);"><strong>#${idx + 1}</strong> (pos ${m.index}): <code>${escHtml(m.text)}</code>${grpStr}</div>`;
          }).join("");
        }
      }

      if (statusEl) {
        statusEl.textContent = "Valid regular expression.";
        statusEl.className = "tool-status-message success";
      }
    } catch (e) {
      if (highlightedEl) highlightedEl.textContent = text;
      if (countEl) countEl.textContent = "Error";
      if (groupsEl) groupsEl.innerHTML = "";
      if (statusEl) {
        statusEl.textContent = "Regex error: " + e.message;
        statusEl.className = "tool-status-message error";
      }
    }
  }

  [patEl, flagsEl, textEl].forEach(el => el?.addEventListener("input", run));

  document.querySelectorAll("[data-rx]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (patEl) patEl.value = btn.dataset.rx;
      run();
    });
  });

  run();
})();
