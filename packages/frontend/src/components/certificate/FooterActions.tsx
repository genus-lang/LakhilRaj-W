'use client';

import DownloadPdfButton from './DownloadPdfButton';

export default function FooterActions({ certificateId }: { certificateId: string }) {
  const copyLink = () => {
    const url = `${window.location.origin}/certificate/${certificateId}`;
    navigator.clipboard.writeText(url);
    alert('Certificate link copied to clipboard!');
  };

  return (
    <div className="flex gap-4 items-center justify-center mt-6 mb-12">
      <DownloadPdfButton />
      <button
        onClick={copyLink}
        className="px-8 py-4 bg-white text-[#064E3B] border-2 border-[#064E3B] rounded-xl hover:bg-gray-50 transition-all font-bold tracking-wide shadow-sm hover:shadow-md active:scale-95"
      >
        Copy Link
      </button>
    </div>
  );
}
