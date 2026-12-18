// pdf-note-area.js — Client-side PDF Note Area & Margin Adder (powered by pdf-lib)

(function() {
  const PDF_LIB_URL = "https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js";

  const dropzoneEl = document.getElementById("pdf-dropzone");
  const fileInputEl = document.getElementById("pdf-file-input");
  const fileLabelEl = document.getElementById("pdf-file-label");
  const sideSelect = document.getElementById("pdf-side-select");
  const lineStyleSelect = document.getElementById("pdf-line-style");
  const colorRadios = document.getElementsByName("pdf-blank-color");
  const customColorWrap = document.getElementById("pdf-custom-color-wrap");
  const customColorPicker = document.getElementById("pdf-custom-color");
  const customSwatch = document.getElementById("pdf-custom-swatch");
  const customizeToggle = document.getElementById("pdf-customize-toggle");
  const customizePanel = document.getElementById("pdf-customize-panel");
  const noteWidthSlider = document.getElementById("pdf-note-width");
  const noteWidthVal = document.getElementById("pdf-note-width-val");
  const lineDistanceInput = document.getElementById("pdf-line-distance");
  const squareSizeInput = document.getElementById("pdf-square-size");
  const dividerCheck = document.getElementById("pdf-divider-line");
  const previewContainer = document.getElementById("pdf-layout-preview");
  const previewRatio = document.getElementById("pdf-preview-ratio");
  const processBtn = document.getElementById("pdf-process-btn");
  const downloadBtn = document.getElementById("pdf-download-btn");
  const statusEl = document.getElementById("pdf-status");

  let selectedFile = null;
  let generatedBlobUrl = null;
  let generatedFileName = "pdf-with-note-area.pdf";
  let pdfLibPromise = null;

  function loadPdfLib() {
    if (window.PDFLib) return Promise.resolve(window.PDFLib);
    if (pdfLibPromise) return pdfLibPromise;
    pdfLibPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = PDF_LIB_URL;
      s.async = true;
      s.onload = () => resolve(window.PDFLib);
      s.onerror = () => reject(new Error("Failed to load pdf-lib from CDN."));
      document.head.appendChild(s);
    });
    return pdfLibPromise;
  }

  function setStatus(msg, type = "") {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.className = type ? `tool-status-message ${type}` : "tool-status-message";
  }

  function getSelectedColorInfo() {
    let val = "white";
    for (const r of colorRadios) {
      if (r.checked) { val = r.value; break; }
    }
    const map = {
      white: { rgb: [1, 1, 1], hex: "#ffffff" },
      cream: { rgb: [0.992, 0.984, 0.969], hex: "#fdfbf7" },
      gray:  { rgb: [0.8, 0.8, 0.8], hex: "#cccccc" },
      blue:  { rgb: [0.9, 0.95, 1], hex: "#e5f2ff" }
    };
    if (map[val]) return map[val];
    const hex = (customColorPicker?.value || "#ffffff").replace("#", "");
    const r = parseInt(hex.substring(0, 2), 16) / 255;
    const g = parseInt(hex.substring(2, 4), 16) / 255;
    const b = parseInt(hex.substring(4, 6), 16) / 255;
    return { rgb: [r, g, b], hex: `#${hex}` };
  }

  function getAdaptiveLineRgb(bgRgb) {
    // Perceived luminance: pick darker lines on light paper, lighter lines on dark paper
    const lum = 0.299 * bgRgb[0] + 0.587 * bgRgb[1] + 0.114 * bgRgb[2];
    return lum > 0.55 ? [0.72, 0.74, 0.78] : [0.42, 0.45, 0.58];
  }

  function renderPreview() {
    if (!previewContainer) return;
    const widthPct = parseInt(noteWidthSlider?.value || "100", 10);
    const side = sideSelect?.value || "left";
    const style = lineStyleSelect?.value || "horizontal";
    const colorInfo = getSelectedColorInfo();
    const lum = 0.299 * colorInfo.rgb[0] + 0.587 * colorInfo.rgb[1] + 0.114 * colorInfo.rgb[2];
    const lineHex = lum > 0.55 ? "#b4bac6" : "#6b7394";

    if (previewRatio) {
      previewRatio.textContent = `Original 100% + Note Area ${widthPct}%`;
    }

    const origW = 90;
    const noteW = Math.max(12, Math.round(origW * (widthPct / 100)));
    const totalW = origW + noteW;
    const h = 120;

    const origX = side === "left" ? 0 : noteW;
    const noteX = side === "left" ? origW : 0;

    let patternSvg = "";
    if (style === "horizontal") {
      for (let y = 12; y < h; y += 10) {
        patternSvg += `<line x1="${noteX}" y1="${y}" x2="${noteX + noteW}" y2="${y}" stroke="${lineHex}" stroke-width="0.7" />`;
      }
    } else if (style === "squares") {
      for (let x = noteX + 8; x < noteX + noteW; x += 8) {
        patternSvg += `<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="${lineHex}" stroke-width="0.5" />`;
      }
      for (let y = 8; y < h; y += 8) {
        patternSvg += `<line x1="${noteX}" y1="${y}" x2="${noteX + noteW}" y2="${y}" stroke="${lineHex}" stroke-width="0.5" />`;
      }
    } else if (style === "dots") {
      for (let x = noteX + 8; x < noteX + noteW; x += 8) {
        for (let y = 8; y < h; y += 8) {
          patternSvg += `<circle cx="${x}" cy="${y}" r="0.8" fill="${lineHex}" />`;
        }
      }
    }

    const dividerX = side === "left" ? origW : noteW;
    const dividerSvg = dividerCheck?.checked
      ? `<line x1="${dividerX}" y1="0" x2="${dividerX}" y2="${h}" stroke="${lineHex}" stroke-width="1" />`
      : "";

    previewContainer.innerHTML = `
      <svg viewBox="0 0 ${totalW} ${h}" style="max-width:100%;height:126px;border-radius:4px;box-shadow:0 4px 14px rgba(0,0,0,0.4);" aria-hidden="true">
        <rect x="${origX}" y="0" width="${origW}" height="${h}" fill="#e8eaf6" />
        <rect x="${origX + 10}" y="14" width="${origW - 20}" height="10" rx="2" fill="#182a69" opacity="0.8" />
        <rect x="${origX + 10}" y="32" width="${origW - 28}" height="5" rx="1" fill="#64748b" opacity="0.6" />
        <rect x="${origX + 10}" y="42" width="${origW - 20}" height="5" rx="1" fill="#64748b" opacity="0.6" />
        <rect x="${origX + 10}" y="52" width="${origW - 35}" height="5" rx="1" fill="#64748b" opacity="0.6" />
        <rect x="${origX + 10}" y="68" width="${origW - 20}" height="32" rx="2" fill="#a0a0ff" opacity="0.3" />
        <rect x="${noteX}" y="0" width="${noteW}" height="${h}" fill="${colorInfo.hex}" />
        ${patternSvg}
        ${dividerSvg}
      </svg>
    `;
  }

  // Event wiring
  dropzoneEl?.addEventListener("click", () => fileInputEl?.click());
  dropzoneEl?.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropzoneEl.classList.add("dragover");
  });
  dropzoneEl?.addEventListener("dragleave", () => dropzoneEl.classList.remove("dragover"));
  dropzoneEl?.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzoneEl.classList.remove("dragover");
    const f = e.dataTransfer?.files?.[0];
    if (f) handleSelectedFile(f);
  });
  fileInputEl?.addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    if (f) handleSelectedFile(f);
  });

  function handleSelectedFile(file) {
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setStatus("Please select a valid PDF file.", "error");
      return;
    }
    selectedFile = file;
    const base = file.name.replace(/\.pdf$/i, "");
    generatedFileName = `${base}-notes.pdf`;
    if (fileLabelEl) {
      fileLabelEl.innerHTML = `Selected: <strong>${file.name}</strong> (${(file.size / 1024).toFixed(1)} KB)`;
    }
    if (downloadBtn) downloadBtn.style.display = "none";
    setStatus("PDF ready. Configure options and click 'Add Note Area & Generate PDF'.", "success");
  }

  for (const radio of colorRadios) {
    radio.addEventListener("change", function() {
      if (customColorWrap) {
        customColorWrap.style.display = this.value === "custom" ? "inline-flex" : "none";
      }
      renderPreview();
    });
  }

  customColorPicker?.addEventListener("input", function() {
    if (customSwatch) customSwatch.style.backgroundColor = this.value;
    renderPreview();
  });

  customizeToggle?.addEventListener("click", function() {
    if (!customizePanel) return;
    const open = customizePanel.style.display === "grid";
    customizePanel.style.display = open ? "none" : "grid";
    this.textContent = open ? "Customize Dimensions & Spacing" : "Hide Custom Settings";
    this.setAttribute("aria-expanded", String(!open));
  });

  noteWidthSlider?.addEventListener("input", function() {
    if (noteWidthVal) noteWidthVal.textContent = `${this.value}%`;
    renderPreview();
  });

  sideSelect?.addEventListener("change", renderPreview);
  lineStyleSelect?.addEventListener("change", renderPreview);
  dividerCheck?.addEventListener("change", renderPreview);

  function drawHorizontalLines(page, width, height, lineDistanceMm, offsetX, lineRgb, PDFLib) {
    const lineDistance = Math.max(2, parseFloat(lineDistanceMm) || 8) * 2.83465;
    let y = height - lineDistance;
    while (y > 0) {
      page.drawLine({
        start: { x: offsetX, y },
        end: { x: offsetX + width, y },
        thickness: 0.5,
        color: PDFLib.rgb(lineRgb[0], lineRgb[1], lineRgb[2])
      });
      y -= lineDistance;
    }
  }

  function drawSquares(page, width, height, squareSizeMm, offsetX, lineRgb, PDFLib) {
    const squareSize = Math.max(2, parseFloat(squareSizeMm) || 5) * 2.83465;
    const color = PDFLib.rgb(lineRgb[0], lineRgb[1], lineRgb[2]);
    for (let x = offsetX; x <= offsetX + width; x += squareSize) {
      page.drawLine({ start: { x, y: 0 }, end: { x, y: height }, thickness: 0.5, color });
    }
    for (let y = 0; y <= height; y += squareSize) {
      page.drawLine({ start: { x: offsetX, y }, end: { x: offsetX + width, y }, thickness: 0.5, color });
    }
  }

  function drawDots(page, width, height, dotSpacingMm, offsetX, lineRgb, PDFLib) {
    const step = Math.max(2, parseFloat(dotSpacingMm) || 5) * 2.83465;
    const color = PDFLib.rgb(lineRgb[0], lineRgb[1], lineRgb[2]);
    for (let x = offsetX + step; x < offsetX + width; x += step) {
      for (let y = step; y < height; y += step) {
        page.drawCircle({ x, y, size: 0.65, color });
      }
    }
  }

  processBtn?.addEventListener("click", async () => {
    if (!selectedFile) {
      setStatus("Please upload a PDF file before continuing.", "error");
      return;
    }

    processBtn.disabled = true;
    setStatus("Loading PDF engine and processing pages locally...");

    try {
      const PDFLib = await loadPdfLib();
      const arrayBuffer = await selectedFile.arrayBuffer();
      const pdfDoc = await PDFLib.PDFDocument.load(arrayBuffer);
      const totalPages = pdfDoc.getPageCount();
      const newPdfDoc = await PDFLib.PDFDocument.create();

      const noteWidthPercent = parseFloat(noteWidthSlider?.value || "100") / 100;
      const side = sideSelect?.value || "left";
      const lineStyle = lineStyleSelect?.value || "horizontal";
      const lineDist = lineDistanceInput?.value || "8";
      const sqSize = squareSizeInput?.value || "5";
      const { rgb: selectedRgb } = getSelectedColorInfo();
      const lineRgb = getAdaptiveLineRgb(selectedRgb);

      for (let i = 0; i < totalPages; i++) {
        const originalPage = pdfDoc.getPages()[i];
        const { width, height } = originalPage.getSize();
        const noteAreaWidth = width * noteWidthPercent;
        const newPage = newPdfDoc.addPage([width + noteAreaWidth, height]);
        const embeddedPage = await newPdfDoc.embedPage(originalPage);

        const noteOffsetX = side === "left" ? width : 0;
        const origOffsetX = side === "left" ? 0 : noteAreaWidth;

        newPage.drawPage(embeddedPage, {
          x: origOffsetX,
          y: 0,
          width,
          height
        });

        newPage.drawRectangle({
          x: noteOffsetX,
          y: 0,
          width: noteAreaWidth,
          height,
          color: PDFLib.rgb(selectedRgb[0], selectedRgb[1], selectedRgb[2])
        });

        if (lineStyle === "horizontal") {
          drawHorizontalLines(newPage, noteAreaWidth, height, lineDist, noteOffsetX, lineRgb, PDFLib);
        } else if (lineStyle === "squares") {
          drawSquares(newPage, noteAreaWidth, height, sqSize, noteOffsetX, lineRgb, PDFLib);
        } else if (lineStyle === "dots") {
          drawDots(newPage, noteAreaWidth, height, sqSize, noteOffsetX, lineRgb, PDFLib);
        }

        if (dividerCheck?.checked) {
          const dividerX = side === "left" ? width : noteAreaWidth;
          newPage.drawLine({
            start: { x: dividerX, y: 0 },
            end: { x: dividerX, y: height },
            thickness: 0.75,
            color: PDFLib.rgb(lineRgb[0], lineRgb[1], lineRgb[2])
          });
        }
      }

      const pdfBytes = await newPdfDoc.save();
      if (generatedBlobUrl) URL.revokeObjectURL(generatedBlobUrl);
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      generatedBlobUrl = URL.createObjectURL(blob);

      if (downloadBtn) {
        downloadBtn.style.display = "inline-flex";
      }
      setStatus(`Done! Processed ${totalPages} page${totalPages === 1 ? "" : "s"} (${(pdfBytes.byteLength / 1024).toFixed(1)} KB).`, "success");
    } catch (err) {
      setStatus("Failed to process PDF: " + err.message, "error");
    } finally {
      processBtn.disabled = false;
    }
  });

  downloadBtn?.addEventListener("click", () => {
    if (!generatedBlobUrl) return;
    const a = document.createElement("a");
    a.href = generatedBlobUrl;
    a.download = generatedFileName;
    a.click();
  });

  renderPreview();
})();
