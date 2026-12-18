// qr-code-generator.js — Client-side QR Code Generator (lazy-loads qrcode-generator)

(function() {
  const QR_CDN = "https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js";

  const inputEl = document.getElementById("qr-input");
  const eccSelect = document.getElementById("qr-ecc");
  const sizeSlider = document.getElementById("qr-size");
  const sizeVal = document.getElementById("qr-size-val");
  const fgInput = document.getElementById("qr-fg");
  const bgInput = document.getElementById("qr-bg");
  const previewEl = document.getElementById("qr-preview");
  const dlPngBtn = document.getElementById("qr-dl-png");
  const dlSvgBtn = document.getElementById("qr-dl-svg");
  const statusEl = document.getElementById("qr-status");

  let qrLibPromise = null;
  let lastSvg = "";

  function loadQrLib() {
    if (window.qrcode) return Promise.resolve(window.qrcode);
    if (qrLibPromise) return qrLibPromise;
    qrLibPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = QR_CDN;
      s.async = true;
      s.onload = () => resolve(window.qrcode);
      s.onerror = () => reject(new Error("Failed to load QR library."));
      document.head.appendChild(s);
    });
    return qrLibPromise;
  }

  function buildQrSvg(qr, sizePx, fg, bg) {
    const count = qr.getModuleCount();
    const margin = 2;
    const total = count + margin * 2;
    let paths = "";
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          paths += `M${c + margin},${r + margin}h1v1h-1z`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${sizePx}" height="${sizePx}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="${bg}"/><path d="${paths}" fill="${fg}"/></svg>`;
  }

  async function render() {
    const text = (inputEl?.value || "").trim();
    if (!text) {
      if (previewEl) previewEl.innerHTML = '<span style="color:#182a69;font-size:0.9rem;">Enter text or URL</span>';
      return;
    }

    try {
      const qrcode = await loadQrLib();
      const ecc = eccSelect?.value || "M";
      const size = parseInt(sizeSlider?.value || "320", 10);
      const fg = fgInput?.value || "#02133e";
      const bg = bgInput?.value || "#ffffff";

      const qr = qrcode(0, ecc);
      qr.addData(text);
      qr.make();

      lastSvg = buildQrSvg(qr, size, fg, bg);
      if (previewEl) {
        previewEl.style.backgroundColor = bg;
        previewEl.innerHTML = lastSvg.replace(`width="${size}" height="${size}"`, 'width="220" height="220"');
      }
      if (statusEl) {
        statusEl.textContent = `QR Code generated (${qr.getModuleCount()}×${qr.getModuleCount()} modules, ECC ${ecc}).`;
        statusEl.className = "tool-status-message success";
      }
    } catch (e) {
      if (statusEl) {
        statusEl.textContent = "Could not generate QR code: " + e.message;
        statusEl.className = "tool-status-message error";
      }
    }
  }

  dlSvgBtn?.addEventListener("click", () => {
    if (!lastSvg) return;
    const blob = new Blob([lastSvg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "qrcode.svg";
    a.click();
    URL.revokeObjectURL(url);
  });

  dlPngBtn?.addEventListener("click", () => {
    if (!lastSvg) return;
    const size = parseInt(sizeSlider?.value || "320", 10);
    const img = new Image();
    const svgBlob = new Blob([lastSvg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, size, size);
      URL.revokeObjectURL(url);
      canvas.toBlob((pngBlob) => {
        if (!pngBlob) return;
        const pngUrl = URL.createObjectURL(pngBlob);
        const a = document.createElement("a");
        a.href = pngUrl;
        a.download = "qrcode.png";
        a.click();
        URL.revokeObjectURL(pngUrl);
      }, "image/png");
    };
    img.src = url;
  });

  [inputEl, eccSelect, fgInput, bgInput].forEach(el => {
    el?.addEventListener("input", render);
    el?.addEventListener("change", render);
  });

  sizeSlider?.addEventListener("input", () => {
    if (sizeVal) sizeVal.textContent = `${sizeSlider.value}px`;
    render();
  });

  render();
})();
