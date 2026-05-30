import InternshipCertificate from '../../../components/certificate/InternshipCertificate';
import FooterActions from '../../../components/certificate/FooterActions';
import { notFound } from 'next/navigation';

interface Props {
  params: {
    id: string;
  };
}

async function fetchCertificate(id: string) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/certificates/${id}`, {
      cache: 'no-store'
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data;
  } catch (error) {
    console.error('Error fetching certificate:', error);
    return null;
  }
}

export default async function CertificatePage({ params }: Props) {
  const certificateData = await fetchCertificate(params.id);

  if (!certificateData) {
    return notFound();
  }

  // Format the data as expected by InternshipCertificate
  const formattedData = {
    ...certificateData,
    verificationUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'https://lakhilrajwelfarefoundation.com'}/verify/${certificateData.certificateId}`
  };

  return (
    <div className="min-h-screen bg-gray-200 p-10 overflow-auto flex flex-col items-center gap-4">
      <div className="w-[1400px] shadow-2xl shrink-0">
        <InternshipCertificate data={formattedData} />
      </div>
      <div className="w-full max-w-[1400px]">
        <FooterActions certificateId={certificateData.certificateId} />
      </div>
    </div>
  );
}
