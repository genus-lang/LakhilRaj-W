'use client';

import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function DownloadPdfButton() {
  const downloadPdf = async () => {
    const input = document.getElementById('certificate');

    if (!input) return;
    // Ensure webfonts are loaded before capturing to avoid text reflow/distortion
    if (document['fonts'] && document['fonts'].ready) {
      try {
        await document['fonts'].ready;
      } catch (e) {
        // ignore
      }
    }

    // Use devicePixelRatio for crisp output and allow cross-origin images
    const scale = Math.max(2, window.devicePixelRatio || 1);

    const canvas = await html2canvas(input as HTMLElement, {
      scale,
      useCORS: true,
      backgroundColor: '#ffffff',
      scrollY: -window.scrollY, // capture visible placement consistently
    });

    const imgData = canvas.toDataURL('image/png');

    // Create PDF sized to canvas pixel dimensions to avoid stretching
    const pdf = new jsPDF({
      orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
      unit: 'px',
      format: [canvas.width, canvas.height],
    });

    // Draw the image at full canvas pixel size
    pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);

    pdf.save('certificate.pdf');
  };

  return (
    <button
      onClick={downloadPdf}
      className="px-8 py-4 bg-[#064E3B] text-white rounded-xl hover:bg-[#064E3B]/90 transition-all font-bold tracking-wide shadow-lg hover:shadow-xl active:scale-95"
    >
      Download PDF
    </button>
  );
}
