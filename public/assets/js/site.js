// site.js — Core client interactions: search and code copying
// Navigation (openNav, closeNav, toggleNav) and smart header are handled by
// topnav.js & fhinclude.js from ressources.oldlane17.com.

(function() {
  // Close sidenav on Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && typeof window.closeNav === "function") {
      window.closeNav();
    }
  });

  // --- Real-time Tool Search on Overview & Category Pages ---
  const searchInput = document.getElementById("tool-search-input");
  const toolCards = document.querySelectorAll(".tool-card");
  const emptySearchMsg = document.getElementById("tool-search-empty");

  if (searchInput && toolCards.length > 0) {
    searchInput.addEventListener("input", () => {
      const query = searchInput.value.toLowerCase().trim();
      let matchCount = 0;

      toolCards.forEach(card => {
        const title = (card.dataset.title || "").toLowerCase();
        const keywords = (card.dataset.keywords || "").toLowerCase();
        const desc = (card.dataset.desc || "").toLowerCase();
        const category = (card.dataset.category || "").toLowerCase();

        const matches = !query || title.includes(query) || keywords.includes(query) || desc.includes(query) || category.includes(query);
        card.style.display = matches ? "flex" : "none";
        if (matches) matchCount++;
      });

      if (emptySearchMsg) {
        emptySearchMsg.style.display = matchCount === 0 ? "block" : "none";
      }
    });
  }

  // --- Copy Button for Python Snippets and Code Blocks ---
  document.querySelectorAll(".btn-copy-code").forEach(btn => {
    btn.addEventListener("click", async () => {
      const card = btn.closest(".python-code-card") || btn.closest(".code-block-wrapper");
      const codeEl = card ? card.querySelector("pre code") : null;
      if (!codeEl) return;
      const text = codeEl.innerText;
      try {
        await navigator.clipboard.writeText(text);
        const originalText = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(() => btn.textContent = originalText, 1800);
      } catch (err) {
        const range = document.createRange();
        range.selectNodeContents(codeEl);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        document.execCommand("copy");
      }
    });
  });
})();
