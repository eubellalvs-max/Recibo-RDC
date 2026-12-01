'use client';

/**
 * Universal Printing Engine for Recibos & RDC
 * 
 * Provides rock-solid printing across Chromium, Firefox, WebKit, and inside iframe containers.
 * Prevents Chrome blank page preview bugs by:
 * 1. Creating an isolated hidden iframe with clean document root
 * 2. Cloning all active styles and Tailwind stylesheets
 * 3. Waiting for full DOM attachment and image decoding (logos/brasões)
 * 4. Applying explicit @page rules matching the document orientation (portrait / landscape)
 * 5. Providing an automatic seamless fallback to window.print() if iframe printing is restricted.
 */

export interface PrintOptions {
  title: string;
  orientation?: 'portrait' | 'landscape';
  fallbackElementId?: string;
}

const RDC_SINGLE_PAGE_CSS = `
  .receipt-sheet-rdc,
  .print-sheet-rdc {
    box-sizing: border-box !important;
    width: 100% !important;
    max-width: 190mm !important;
    margin: 0 auto !important;
    padding: 5mm 6mm !important;
    background: #ffffff !important;
    color: #000000 !important;
    border: 1.5px solid #000000 !important;
    border-radius: 0 !important;
    display: flex !important;
    flex-direction: column !important;
    justify-content: space-between !important;
    min-height: 270mm !important;
    page-break-inside: avoid !important;
    break-inside: avoid !important;
    box-shadow: none !important;
    overflow: visible !important;
  }
  .receipt-sheet-rdc .rdc-header,
  .receipt-sheet-rdc .rdc-section,
  .receipt-sheet-rdc .rdc-aviso,
  .receipt-sheet-rdc .rdc-signatures,
  .receipt-sheet-rdc tr {
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }
  .receipt-sheet-rdc.rdc-density-normal { padding: 5mm 6mm !important; font-size: 9.5pt !important; line-height: 1.3 !important; }
  .receipt-sheet-rdc.rdc-density-normal .rdc-logo { height: 44px !important; }
  .receipt-sheet-rdc.rdc-density-normal .rdc-org-title { font-size: 14px !important; }
  .receipt-sheet-rdc.rdc-density-normal .rdc-doc-subtitle { font-size: 12px !important; }
  .receipt-sheet-rdc.rdc-density-normal .rdc-numero-box { font-size: 13px !important; }
  .receipt-sheet-rdc.rdc-density-normal .rdc-header { padding-bottom: 8px !important; margin-bottom: 8px !important; }
  .receipt-sheet-rdc.rdc-density-normal .rdc-section { margin-bottom: 8px !important; }
  .receipt-sheet-rdc.rdc-density-normal .rdc-section-header { padding: 4px 10px !important; font-size: 10.5px !important; }
  .receipt-sheet-rdc.rdc-density-normal .rdc-section-body { padding: 8px 10px !important; font-size: 11px !important; }
  .receipt-sheet-rdc.rdc-density-normal .rdc-section-body > * + * { margin-top: 4px !important; }
  .receipt-sheet-rdc.rdc-density-normal .rdc-items-table { font-size: 10.5px !important; }
  .receipt-sheet-rdc.rdc-density-normal .rdc-items-table th { padding: 5px 7px !important; }
  .receipt-sheet-rdc.rdc-density-normal .rdc-items-table td { padding: 4px 7px !important; }
  .receipt-sheet-rdc.rdc-density-normal .rdc-empty-row { height: 6.5mm !important; }
  .receipt-sheet-rdc.rdc-density-normal .rdc-summary-table { font-size: 10px !important; }
  .receipt-sheet-rdc.rdc-density-normal .rdc-summary-table th { padding: 4px 8px !important; }
  .receipt-sheet-rdc.rdc-density-normal .rdc-summary-table td { padding: 3px 8px !important; }
  .receipt-sheet-rdc.rdc-density-normal .rdc-aviso { padding: 5px 10px !important; font-size: 10px !important; margin-bottom: 8px !important; }
  .receipt-sheet-rdc.rdc-density-normal .rdc-signatures { padding: 10px !important; }
  .receipt-sheet-rdc.rdc-density-normal .rdc-signatures-header { padding-bottom: 4px !important; margin-bottom: 24px !important; font-size: 10.5px !important; }
  .receipt-sheet-rdc.rdc-density-normal .rdc-signatures-grid { font-size: 10px !important; }

  .receipt-sheet-rdc.rdc-density-medium { padding: 4mm 5.5mm !important; font-size: 8.5pt !important; line-height: 1.22 !important; }
  .receipt-sheet-rdc.rdc-density-medium .rdc-logo { height: 36px !important; }
  .receipt-sheet-rdc.rdc-density-medium .rdc-org-title { font-size: 13px !important; }
  .receipt-sheet-rdc.rdc-density-medium .rdc-doc-subtitle { font-size: 11px !important; }
  .receipt-sheet-rdc.rdc-density-medium .rdc-numero-box { font-size: 12px !important; }
  .receipt-sheet-rdc.rdc-density-medium .rdc-header { padding-bottom: 5px !important; margin-bottom: 5px !important; }
  .receipt-sheet-rdc.rdc-density-medium .rdc-section { margin-bottom: 5px !important; }
  .receipt-sheet-rdc.rdc-density-medium .rdc-section-header { padding: 3px 8px !important; font-size: 9.5px !important; }
  .receipt-sheet-rdc.rdc-density-medium .rdc-section-body { padding: 5px 8px !important; font-size: 10px !important; }
  .receipt-sheet-rdc.rdc-density-medium .rdc-section-body > * + * { margin-top: 2.5px !important; }
  .receipt-sheet-rdc.rdc-density-medium .rdc-items-table { font-size: 9.5px !important; line-height: 1.2 !important; }
  .receipt-sheet-rdc.rdc-density-medium .rdc-items-table tr,
  .receipt-sheet-rdc.rdc-density-medium .rdc-items-table td,
  .receipt-sheet-rdc.rdc-density-medium .rdc-items-table th { font-size: inherit !important; }
  .receipt-sheet-rdc.rdc-density-medium .rdc-items-table th { padding: 3.5px 5px !important; }
  .receipt-sheet-rdc.rdc-density-medium .rdc-items-table td { padding: 2.5px 5px !important; }
  .receipt-sheet-rdc.rdc-density-medium .rdc-summary-table { font-size: 9.2px !important; line-height: 1.2 !important; }
  .receipt-sheet-rdc.rdc-density-medium .rdc-summary-table tr,
  .receipt-sheet-rdc.rdc-density-medium .rdc-summary-table td,
  .receipt-sheet-rdc.rdc-density-medium .rdc-summary-table th { font-size: inherit !important; }
  .receipt-sheet-rdc.rdc-density-medium .rdc-summary-table th { padding: 3px 6px !important; }
  .receipt-sheet-rdc.rdc-density-medium .rdc-summary-table td { padding: 2px 6px !important; }
  .receipt-sheet-rdc.rdc-density-medium .rdc-aviso { padding: 3px 8px !important; font-size: 9px !important; margin-bottom: 5px !important; }
  .receipt-sheet-rdc.rdc-density-medium .rdc-signatures { padding: 6px 8px !important; }
  .receipt-sheet-rdc.rdc-density-medium .rdc-signatures-header { padding-bottom: 3px !important; margin-bottom: 16px !important; font-size: 9.5px !important; }
  .receipt-sheet-rdc.rdc-density-medium .rdc-signatures-grid { font-size: 9.5px !important; }

  .receipt-sheet-rdc.rdc-density-compact { padding: 3mm 5mm !important; font-size: 7.5pt !important; line-height: 1.15 !important; }
  .receipt-sheet-rdc.rdc-density-compact .rdc-logo { height: 28px !important; }
  .receipt-sheet-rdc.rdc-density-compact .rdc-org-title { font-size: 11.5px !important; }
  .receipt-sheet-rdc.rdc-density-compact .rdc-doc-subtitle { font-size: 10px !important; }
  .receipt-sheet-rdc.rdc-density-compact .rdc-numero-box { font-size: 11px !important; }
  .receipt-sheet-rdc.rdc-density-compact .rdc-header { padding-bottom: 4px !important; margin-bottom: 4px !important; }
  .receipt-sheet-rdc.rdc-density-compact .rdc-section { margin-bottom: 3px !important; }
  .receipt-sheet-rdc.rdc-density-compact .rdc-section-header { padding: 2px 6px !important; font-size: 8.5px !important; }
  .receipt-sheet-rdc.rdc-density-compact .rdc-section-body { padding: 3.5px 6px !important; font-size: 9px !important; }
  .receipt-sheet-rdc.rdc-density-compact .rdc-section-body > * + * { margin-top: 1.5px !important; }
  .receipt-sheet-rdc.rdc-density-compact .rdc-items-table { font-size: 8.5px !important; line-height: 1.15 !important; }
  .receipt-sheet-rdc.rdc-density-compact .rdc-items-table tr,
  .receipt-sheet-rdc.rdc-density-compact .rdc-items-table td,
  .receipt-sheet-rdc.rdc-density-compact .rdc-items-table th { font-size: inherit !important; }
  .receipt-sheet-rdc.rdc-density-compact .rdc-items-table th { padding: 2.5px 4px !important; }
  .receipt-sheet-rdc.rdc-density-compact .rdc-items-table td { padding: 1.5px 4px !important; }
  .receipt-sheet-rdc.rdc-density-compact .rdc-summary-table { font-size: 8.5px !important; line-height: 1.15 !important; }
  .receipt-sheet-rdc.rdc-density-compact .rdc-summary-table tr,
  .receipt-sheet-rdc.rdc-density-compact .rdc-summary-table td,
  .receipt-sheet-rdc.rdc-density-compact .rdc-summary-table th { font-size: inherit !important; }
  .receipt-sheet-rdc.rdc-density-compact .rdc-summary-table th { padding: 2px 5px !important; }
  .receipt-sheet-rdc.rdc-density-compact .rdc-summary-table td { padding: 1.5px 5px !important; }
  .receipt-sheet-rdc.rdc-density-compact .rdc-aviso { padding: 2px 6px !important; font-size: 8px !important; margin-bottom: 3px !important; }
  .receipt-sheet-rdc.rdc-density-compact .rdc-signatures { padding: 4px 6px !important; }
  .receipt-sheet-rdc.rdc-density-compact .rdc-signatures-header { padding-bottom: 2px !important; margin-bottom: 12px !important; font-size: 8.5px !important; }
  .receipt-sheet-rdc.rdc-density-compact .rdc-signatures-grid { font-size: 8.5px !important; }

  .receipt-sheet-rdc.rdc-density-ultra { padding: 2.5mm 4.5mm !important; font-size: 7pt !important; line-height: 1.12 !important; }
  .receipt-sheet-rdc.rdc-density-ultra .rdc-logo { height: 24px !important; }
  .receipt-sheet-rdc.rdc-density-ultra .rdc-org-title { font-size: 11px !important; }
  .receipt-sheet-rdc.rdc-density-ultra .rdc-doc-subtitle { font-size: 9.5px !important; }
  .receipt-sheet-rdc.rdc-density-ultra .rdc-numero-box { font-size: 10.5px !important; }
  .receipt-sheet-rdc.rdc-density-ultra .rdc-header { padding-bottom: 3px !important; margin-bottom: 3px !important; }
  .receipt-sheet-rdc.rdc-density-ultra .rdc-section { margin-bottom: 2px !important; }
  .receipt-sheet-rdc.rdc-density-ultra .rdc-section-header { padding: 1.5px 5px !important; font-size: 8px !important; }
  .receipt-sheet-rdc.rdc-density-ultra .rdc-section-body { padding: 2.5px 5px !important; font-size: 8.5px !important; }
  .receipt-sheet-rdc.rdc-density-ultra .rdc-section-body > * + * { margin-top: 1px !important; }
  .receipt-sheet-rdc.rdc-density-ultra .rdc-items-table { font-size: 8px !important; line-height: 1.12 !important; }
  .receipt-sheet-rdc.rdc-density-ultra .rdc-items-table tr,
  .receipt-sheet-rdc.rdc-density-ultra .rdc-items-table td,
  .receipt-sheet-rdc.rdc-density-ultra .rdc-items-table th { font-size: inherit !important; }
  .receipt-sheet-rdc.rdc-density-ultra .rdc-items-table th { padding: 2px 4px !important; }
  .receipt-sheet-rdc.rdc-density-ultra .rdc-items-table td { padding: 1px 4px !important; }
  .receipt-sheet-rdc.rdc-density-ultra .rdc-summary-table { font-size: 8px !important; line-height: 1.12 !important; }
  .receipt-sheet-rdc.rdc-density-ultra .rdc-summary-table tr,
  .receipt-sheet-rdc.rdc-density-ultra .rdc-summary-table td,
  .receipt-sheet-rdc.rdc-density-ultra .rdc-summary-table th { font-size: inherit !important; }
  .receipt-sheet-rdc.rdc-density-ultra .rdc-summary-table th { padding: 1.5px 4px !important; }
  .receipt-sheet-rdc.rdc-density-ultra .rdc-summary-table td { padding: 1px 4px !important; }
  .receipt-sheet-rdc.rdc-density-ultra .rdc-aviso { padding: 1.5px 5px !important; font-size: 7.5px !important; margin-bottom: 2px !important; }
  .receipt-sheet-rdc.rdc-density-ultra .rdc-signatures { padding: 3px 5px !important; }
  .receipt-sheet-rdc.rdc-density-ultra .rdc-signatures-header { padding-bottom: 1.5px !important; margin-bottom: 10px !important; font-size: 8px !important; }
  .receipt-sheet-rdc.rdc-density-ultra .rdc-signatures-grid { font-size: 8px !important; }
`;

/**
 * Mede a altura real da RDC e aplica escala proporcional automática (zoom)
 * exclusivamente quando ultrapassa 1 folha A4 útil (272mm), garantindo
 * que todas as linhas, totais e assinaturas permaneçam sempre em 1 única página.
 */
export function fitRdcToSingleA4Page(doc: Document, rdcEl: HTMLElement): () => void {
  const probe = doc.createElement('div');
  probe.style.position = 'absolute';
  probe.style.visibility = 'hidden';
  probe.style.height = '272mm';
  probe.style.width = '1mm';
  probe.style.pointerEvents = 'none';
  doc.body.appendChild(probe);
  const maxPageHeightPx = probe.getBoundingClientRect().height || 1028;
  probe.remove();

  // Remove temporariamente min-height para medir a altura real natural do conteúdo
  rdcEl.style.setProperty('min-height', '0', 'important');
  rdcEl.style.setProperty('width', '190mm', 'important');
  rdcEl.style.setProperty('max-width', '190mm', 'important');
  rdcEl.style.setProperty('zoom', '1', 'important');

  const naturalHeight = rdcEl.scrollHeight;

  if (naturalHeight > maxPageHeightPx) {
    let scale = Math.max(0.32, Math.min(0.99, (maxPageHeightPx - 8) / naturalHeight));
    const applyScale = (s: number) => {
      rdcEl.style.setProperty('min-height', '0', 'important');
      rdcEl.style.setProperty('width', `${(190 / s).toFixed(3)}mm`, 'important');
      rdcEl.style.setProperty('max-width', 'none', 'important');
      rdcEl.style.setProperty('margin', '0', 'important');
      rdcEl.style.setProperty('zoom', s.toFixed(4), 'important');
    };

    applyScale(scale);

    // Refinamento caso a expansão horizontal altere quebras de texto
    const adjustedNatural = rdcEl.scrollHeight;
    if (adjustedNatural * scale > maxPageHeightPx) {
      scale = Math.max(0.32, (maxPageHeightPx - 10) / adjustedNatural);
      applyScale(scale);
    }
  } else {
    // Cabe naturalmente em 1 folha: restaura min-height 270mm para preencher toda a página A4
    rdcEl.style.removeProperty('min-height');
    rdcEl.style.removeProperty('width');
    rdcEl.style.removeProperty('max-width');
    rdcEl.style.removeProperty('zoom');
  }

  return () => {
    rdcEl.style.removeProperty('min-height');
    rdcEl.style.removeProperty('width');
    rdcEl.style.removeProperty('max-width');
    rdcEl.style.removeProperty('margin');
    rdcEl.style.removeProperty('zoom');
  };
}

/**
 * Prints HTML content via an isolated hidden iframe.
 * Eliminates all conflicts with parent modals, overlays, and background styles.
 */
export async function imprimirViaIframe(
  htmlContent: string,
  options: PrintOptions
): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  return new Promise<boolean>((resolve) => {
    try {
      // Remove any leftover print frames from previous prints
      const oldFrame = document.getElementById('__isolated_print_frame__');
      if (oldFrame) {
        oldFrame.remove();
      }

      // Create new hidden iframe
      const iframe = document.createElement('iframe');
      iframe.id = '__isolated_print_frame__';
      iframe.style.position = 'fixed';
      iframe.style.top = '-99999px';
      iframe.style.left = '-99999px';
      iframe.style.width = options.orientation === 'landscape' ? '297mm' : '210mm';
      iframe.style.height = options.orientation === 'landscape' ? '210mm' : '297mm';
      iframe.style.border = 'none';
      iframe.style.opacity = '0';
      iframe.style.pointerEvents = 'none';
      iframe.style.zIndex = '-9999';

      document.body.appendChild(iframe);

      const frameDoc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!frameDoc || !iframe.contentWindow) {
        iframe.remove();
        resolve(false);
        return;
      }

      // Collect all stylesheets and inline style tags from current document
      const styleSheets = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'));
      let stylesHtml = '';
      styleSheets.forEach((el) => {
        if (el.tagName.toLowerCase() === 'link') {
          const link = el as HTMLLinkElement;
          stylesHtml += `<link rel="stylesheet" href="${link.href}" />`;
        } else {
          stylesHtml += el.outerHTML;
        }
      });

      const pageOrientation = options.orientation === 'landscape' ? 'landscape' : 'portrait';
      const baseOrigin = window.location.origin;

      const fullHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <base href="${baseOrigin}/" />
  <title>${options.title || 'Documento'}</title>
  ${stylesHtml}
  <style>
    @page {
      size: A4 ${pageOrientation};
      margin: 8mm 10mm 8mm 10mm;
    }
    html, body {
      background-color: #ffffff !important;
      color: #000000 !important;
      margin: 0 !important;
      padding: 0 !important;
      width: 100% !important;
      height: auto !important;
      min-height: 0 !important;
      overflow: visible !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif !important;
    }
    .print-frame-body {
      display: block !important;
      visibility: visible !important;
      width: 100% !important;
      max-width: ${options.orientation === 'landscape' ? '277mm' : '190mm'} !important;
      margin: 0 auto !important;
      padding: 0 !important;
      background: #ffffff !important;
    }
    /* Garantir que todos os elementos impressos fiquem visíveis no iframe */
    * {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      box-sizing: border-box !important;
    }
    /* Ocultar elementos auxiliares indesejados */
    .no-print {
      display: none !important;
    }
    /* Espelha exatamente as regras @media print da RDC no iframe para medição fiel em página única */
    ${RDC_SINGLE_PAGE_CSS}
    @media print {
      ${RDC_SINGLE_PAGE_CSS}
      .receipt-sheet.print-a4-full,
      .receipt-sheet-rdc.print-a4-full,
      .receipt-sheet-medico.print-a4-full {
        display: flex !important;
        flex-direction: column !important;
        min-height: 270mm !important;
        width: 100% !important;
        max-width: 190mm !important;
      }
      .receipt-sheet-rdc.print-a4-full {
        justify-content: space-between !important;
      }
      .receipt-sheet.print-a4-multipage,
      .receipt-sheet-rdc.print-a4-multipage,
      .receipt-sheet-medico.print-a4-multipage {
        display: block !important;
        min-height: 0 !important;
        width: 100% !important;
        max-width: 190mm !important;
      }
      .print-rdc-grow {
        flex: 1 1 auto !important;
        display: flex !important;
        flex-direction: column !important;
      }
      .print-body-grow {
        flex: 1 1 auto !important;
        display: flex !important;
        flex-direction: column !important;
        justify-content: space-between !important;
      }
      .print-bottom-anchor {
        margin-top: auto !important;
      }
    }
  </style>
</head>
<body class="bg-white text-black p-0 m-0">
  <div class="print-frame-body">
    ${htmlContent}
  </div>
</body>
</html>`;

      frameDoc.open();
      frameDoc.write(fullHtml);
      frameDoc.close();

      // Wait for stylesheets, fonts, and images to load / decode
      let triggered = false;
      const finalizeAndPrint = async () => {
        if (triggered) return;
        triggered = true;

        // 1. Wait for cloned stylesheet links in iframe
        const links = Array.from(frameDoc.querySelectorAll('link[rel="stylesheet"]')) as HTMLLinkElement[];
        if (links.length > 0) {
          await Promise.all(
            links.map((link) => {
              if (link.sheet) return Promise.resolve();
              return new Promise<void>((linkDone) => {
                link.addEventListener('load', () => linkDone(), { once: true });
                link.addEventListener('error', () => linkDone(), { once: true });
                setTimeout(linkDone, 600);
              });
            })
          );
        }

        // 2. Wait for document fonts if supported
        if (frameDoc.fonts && typeof frameDoc.fonts.ready?.then === 'function') {
          try {
            await Promise.race([
              frameDoc.fonts.ready,
              new Promise((r) => setTimeout(r, 400)),
            ]);
          } catch (_) {}
        }

        // 3. Wait for all images inside iframe
        const frameImages = Array.from(frameDoc.querySelectorAll('img')) as HTMLImageElement[];
        if (frameImages.length > 0) {
          await Promise.all(
            frameImages.map((img) => {
              if (img.complete && img.naturalWidth > 0) return Promise.resolve();
              return new Promise<void>((imgDone) => {
                img.onload = () => imgDone();
                img.onerror = () => imgDone();
                setTimeout(imgDone, 500);
              });
            })
          );
        }

        // 4. Se for RDC, garante ajuste proporcional automático em 1 única folha A4 antes da impressão
        const rdcEl = frameDoc.querySelector('.receipt-sheet-rdc') as HTMLElement | null;
        if (rdcEl) {
          fitRdcToSingleA4Page(frameDoc, rdcEl);
        }

        // 5. Give rendering ticks for layout & CSS print evaluation
        setTimeout(() => {
          try {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();

            const cleanup = () => {
              try {
                iframe.remove();
              } catch (_) {}
            };

            iframe.contentWindow?.addEventListener('afterprint', cleanup);
            setTimeout(cleanup, 4000);
            resolve(true);
          } catch (err) {
            console.warn('Iframe print failed, falling back:', err);
            iframe.remove();
            resolve(false);
          }
        }, 120);
      };

      iframe.onload = () => finalizeAndPrint();
      if (frameDoc.readyState === 'complete') {
        setTimeout(finalizeAndPrint, 60);
      } else {
        setTimeout(finalizeAndPrint, 600);
      }
    } catch (err) {
      console.warn('Erro ao configurar iframe de impressão:', err);
      resolve(false);
    }
  });
}
