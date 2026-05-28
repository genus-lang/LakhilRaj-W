import { CheckCircle2, Building2, User, BookOpen, Clock, BadgeCheck } from 'lucide-react';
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

export default async function VerifyPage({ params }: Props) {
  const id = params.id;
  
  const certificateData = await fetchCertificate(id);

  if (!certificateData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-10">
        <div className="bg-white rounded-3xl shadow-2xl p-12 max-w-2xl w-full text-center">
            <div className="w-24 h-24 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-5xl font-bold">X</span>
            </div>
            <h1 className="text-4xl font-bold text-red-700 mt-6">Invalid Certificate</h1>
            <p className="mt-4 text-gray-500">The certificate ID {id} could not be verified.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F0FDF4] p-4 sm:p-10 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-emerald-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob" />
      <div className="absolute top-[20%] right-[-10%] w-96 h-96 bg-yellow-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000" />
      <div className="absolute bottom-[-20%] left-[20%] w-96 h-96 bg-green-300 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-4000" />

      <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 sm:p-12 max-w-2xl w-full relative z-10 border border-white/50">
        
        <div className="text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-green-100 to-emerald-200 rounded-full flex items-center justify-center mx-auto shadow-inner border-[6px] border-white">
                <CheckCircle2 className="w-12 h-12 text-[#064E3B]" />
            </div>

            <h1 className="text-4xl sm:text-5xl font-bold text-[#064E3B] mt-6 tracking-tight">
                Certificate Verified
            </h1>

            <div className="mt-8 mb-10 py-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex flex-col items-center">
                <p className="text-sm text-gray-500 font-medium tracking-widest uppercase">
                    Certificate ID
                </p>
                <p className="text-3xl font-mono font-bold mt-1 text-[#064E3B] tracking-wider">
                    {certificateData.certificateId}
                </p>
            </div>
        </div>

        <div className="mt-10 space-y-4">
            <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-2 mb-4">Credentials Details</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-gray-50/70 p-4 rounded-xl flex items-start gap-4">
                    <User className="w-5 h-5 text-[#064E3B] mt-0.5" />
                    <div>
                        <p className="text-xs text-gray-500 font-medium">Name</p>
                        <p className="font-bold text-gray-900">{certificateData.fullName}</p>
                    </div>
                </div>

                <div className="bg-gray-50/70 p-4 rounded-xl flex items-start gap-4">
                    <BookOpen className="w-5 h-5 text-[#064E3B] mt-0.5" />
                    <div>
                        <p className="text-xs text-gray-500 font-medium">Program</p>
                        <p className="font-bold text-gray-900">{certificateData.program}</p>
                    </div>
                </div>

                <div className="bg-gray-50/70 p-4 rounded-xl flex items-start gap-4">
                    <Building2 className="w-5 h-5 text-[#064E3B] mt-0.5" />
                    <div>
                        <p className="text-xs text-gray-500 font-medium">Role</p>
                        <p className="font-bold text-gray-900">{certificateData.role}</p>
                    </div>
                </div>

                <div className="bg-gray-50/70 p-4 rounded-xl flex items-start gap-4">
                    <Clock className="w-5 h-5 text-[#064E3B] mt-0.5" />
                    <div>
                        <p className="text-xs text-gray-500 font-medium">Duration</p>
                        <p className="font-bold text-gray-900">{certificateData.internshipPeriod}</p>
                    </div>
                </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between">
                <div className="flex gap-2 items-center text-sm font-medium text-gray-500">
                    <BadgeCheck className="w-5 h-5 text-green-500" />
                    Authenticity Validated
                </div>
                <span className="text-green-700 bg-green-100 px-4 py-2 rounded-full font-bold text-sm tracking-wider shadow-sm">
                    {certificateData.status === 'REVOKED' ? 'REVOKED' : 'VALID'}
                </span>
            </div>
        </div>
      </div>
    </div>
  );
}
