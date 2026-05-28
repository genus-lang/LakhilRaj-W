'use client';
import { useState, useEffect, FormEvent } from 'react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { Search, CheckCircle2, XCircle, Calendar, IndianRupee, Mail, CreditCard, Building2, User, BookOpen, Clock, BadgeCheck } from 'lucide-react';
import { Certificate } from '../types/certificate';

interface DonationData {
  certificateId: string;
  name: string;
  amount: number;
  date: string;
  email: string;
  transactionId: string;
  status: 'verified' | 'pending' | 'invalid';
}

export default function Verify() {
  const [searchMode, setSearchMode] = useState<'id' | 'name'>('id');
  const [certificateId, setCertificateId] = useState('');
  const [fullName, setFullName] = useState('');
  const [internshipPeriod, setInternshipPeriod] = useState('');
  
  const [donationResult, setDonationResult] = useState<DonationData | null>(null);
  const [internshipResults, setInternshipResults] = useState<Certificate[] | null>(null);
  
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState('');

  // Mock database - In production, this would be an API call
  const mockDatabase: DonationData[] = [
    {
      certificateId: 'LRWF-2025-ABC123',
      name: 'Meghramm Meena',
      amount: 5000,
      date: '12 March 2025',
      email: 'Meghramm@email.com',
      transactionId: 'TXN123456789',
      status: 'verified'
    },
    {
      certificateId: 'LRWF-2025-XYZ789',
      name: 'Rajesh Kumar',
      amount: 2500,
      date: '15 March 2025',
      email: 'rajesh@email.com',
      transactionId: 'TXN987654321',
      status: 'verified'
    },
    {
      certificateId: 'LRWF-2025-DEF456',
      name: 'Priya Sharma',
      amount: 1000,
      date: '18 March 2025',
      email: 'priya@email.com',
      transactionId: 'TXN456789123',
      status: 'verified'
    }
  ];

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    setIsSearching(true);
    setHasSearched(true);
    setSearchError('');
    setDonationResult(null);
    setInternshipResults(null);

    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

    try {
      if (searchMode === 'id') {
        // 1. Check Donation Mock DB
        const donationMatch = mockDatabase.find(
          (record) => record.certificateId.toUpperCase() === certificateId.toUpperCase()
        );
        if (donationMatch) {
          setDonationResult(donationMatch);
          setIsSearching(false);
          return;
        }

        // 2. Check Internship API by ID
        const res = await fetch(`${API_URL}/certificates/${certificateId}`);
        if (res.ok) {
          const json = await res.json();
          if (json.data) {
            setInternshipResults([json.data]);
          }
        }
      } else {
        // Search by Name and Period
        const res = await fetch(`${API_URL}/certificates`);
        if (res.ok) {
          const json = await res.json();
          if (json.data && Array.isArray(json.data)) {
            const matches = json.data.filter((cert: Certificate) => {
              const nameMatches = cert.fullName.toLowerCase().includes(fullName.toLowerCase().trim());
              
              // Tokenize search period by spaces/hyphens so "april-may" matches "April 10 - May 10"
              const periodTokens = internshipPeriod.toLowerCase().split(/[\s,-]+/).filter(Boolean);
              const certPeriod = cert.internshipPeriod.toLowerCase();
              const periodMatches = periodTokens.length > 0 
                ? periodTokens.every(token => certPeriod.includes(token)) 
                : true;

              return nameMatches && periodMatches;
            });
            setInternshipResults(matches);
          }
        }
      }
    } catch (err) {
      console.error(err);
      setSearchError('An error occurred while connecting to the server. Please try again later.');
    } finally {
      setIsSearching(false);
    }
  };

  // Auto-search if ID is in URL params
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const idFromUrl = urlParams.get('id');
    if (idFromUrl) {
      setSearchMode('id');
      setCertificateId(idFromUrl);
      // We can't automatically call handleSearch safely inside useEffect without proper deps, 
      // but we can manually trigger the same logic.
      const runSearch = async () => {
        setIsSearching(true);
        setHasSearched(true);
        const donationMatch = mockDatabase.find(
          (record) => record.certificateId.toUpperCase() === idFromUrl.toUpperCase()
        );
        if (donationMatch) {
          setDonationResult(donationMatch);
          setIsSearching(false);
          return;
        }
        try {
          const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
          const res = await fetch(`${API_URL}/certificates/${idFromUrl}`);
          if (res.ok) {
            const json = await res.json();
            if (json.data) {
              setInternshipResults([json.data]);
            }
          }
        } catch (err) {
          console.error('Auto-search failed:', err);
        }
        setIsSearching(false);
      };
      runSearch();
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 bg-white dark:bg-[#0D1F1C]">
        <div className="max-w-4xl mx-auto px-6 py-16">
          
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-[#111827] dark:text-white mb-4">
              🔍 Verify Certificate
            </h1>
            <p className="text-lg text-[#6B7280] dark:text-[#9CA3AF] max-w-2xl mx-auto">
              Verify your Internship or Donation certificate issued by Lakhil Raj Welfare Foundation.
            </p>
          </div>

          {/* Search Form */}
          <div className="bg-white dark:bg-[#112F2B] rounded-xl border-2 border-[#E5E7EB] dark:border-[#1F4D47] p-8 mb-8 shadow-lg">
            
            {/* Tabs */}
            <div className="flex gap-4 mb-8 border-b border-[#E5E7EB] dark:border-[#1F4D47]">
              <button
                onClick={() => setSearchMode('id')}
                className={`pb-3 px-2 font-semibold transition-colors ${searchMode === 'id' ? 'border-b-2 border-[#1E7A6E] text-[#1E7A6E] dark:border-[#4FD1C5] dark:text-[#4FD1C5]' : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white'}`}
              >
                Search by Certificate ID
              </button>
              <button
                onClick={() => setSearchMode('name')}
                className={`pb-3 px-2 font-semibold transition-colors ${searchMode === 'name' ? 'border-b-2 border-[#1E7A6E] text-[#1E7A6E] dark:border-[#4FD1C5] dark:text-[#4FD1C5]' : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white'}`}
              >
                Search by Intern Name
              </button>
            </div>

            <form onSubmit={handleSearch} className="space-y-6">
              
              {searchMode === 'id' ? (
                <div>
                  <label className="block text-sm font-semibold text-[#111827] dark:text-white mb-3">
                    Certificate ID
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={certificateId}
                      onChange={(e) => setCertificateId(e.target.value)}
                      placeholder="e.g., LRWF-2025-ABC123 or LRWF2026-1234"
                      className="w-full px-4 py-3 pr-12 rounded-lg border-2 border-[#E5E7EB] dark:border-[#1F4D47] bg-white dark:bg-[#0D1F1C] text-[#111827] dark:text-white text-base focus:outline-none focus:border-[#1E7A6E] dark:focus:border-[#4FD1C5] transition-colors uppercase"
                      required
                    />
                    <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#9CA3AF]" size={20} />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-[#111827] dark:text-white mb-3">
                      Intern Full Name
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Anil Kumar"
                      className="w-full px-4 py-3 rounded-lg border-2 border-[#E5E7EB] dark:border-[#1F4D47] bg-white dark:bg-[#0D1F1C] text-[#111827] dark:text-white text-base focus:outline-none focus:border-[#1E7A6E] dark:focus:border-[#4FD1C5] transition-colors"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#111827] dark:text-white mb-3">
                      Internship Period
                    </label>
                    <input
                      type="text"
                      value={internshipPeriod}
                      onChange={(e) => setInternshipPeriod(e.target.value)}
                      placeholder="e.g., April - May"
                      className="w-full px-4 py-3 rounded-lg border-2 border-[#E5E7EB] dark:border-[#1F4D47] bg-white dark:bg-[#0D1F1C] text-[#111827] dark:text-white text-base focus:outline-none focus:border-[#1E7A6E] dark:focus:border-[#4FD1C5] transition-colors"
                      required
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isSearching || (searchMode === 'id' ? !certificateId.trim() : (!fullName.trim() || !internshipPeriod.trim()))}
                className="w-full py-3 bg-[#1E7A6E] hover:bg-[#166558] disabled:bg-gray-400 text-white rounded-lg font-semibold text-base transition-all duration-200 disabled:cursor-not-allowed"
              >
                {isSearching ? 'Searching...' : 'Find Certificate'}
              </button>
            </form>
          </div>

          {/* Search Results */}
          {hasSearched && (
            <div className="animate-fadeIn">
              {searchError && (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6 border border-red-200">
                  {searchError}
                </div>
              )}

              {/* Invalid/No Results */}
              {!searchError && !donationResult && (!internshipResults || internshipResults.length === 0) && (
                <div className="bg-red-50 dark:bg-red-900/20 rounded-xl border-2 border-red-500 dark:border-red-600 p-8 shadow-lg">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <XCircle size={28} className="text-white" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-red-800 dark:text-red-300 mb-2">
                        ❌ No Certificate Found
                      </h2>
                      <p className="text-base text-red-700 dark:text-red-400 mb-4">
                        We couldn't find a matching certificate in our records.
                      </p>
                      <div className="space-y-2 text-sm text-red-700 dark:text-red-400">
                        <p>Possible reasons:</p>
                        <ul className="list-disc list-inside space-y-1 ml-2">
                          <li>Information was entered incorrectly</li>
                          <li>Certificate has not been issued yet</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                    <p className="text-sm text-yellow-800 dark:text-yellow-300">
                      <strong>Important:</strong> If you believe this is an error, please contact us at <a href="mailto:tech.lakhilraj@gmail.com" className="underline font-semibold">tech.lakhilraj@gmail.com</a>
                    </p>
                  </div>
                </div>
              )}

              {/* Internship Results */}
              {internshipResults && internshipResults.length > 0 && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-green-800 dark:text-green-300 mb-4 flex items-center gap-2">
                    <CheckCircle2 size={28} className="text-green-600 dark:text-green-400" />
                    Valid Certificate(s) Found
                  </h2>
                  
                  {internshipResults.map((cert) => (
                    <div key={cert.certificateId} className="bg-white dark:bg-[#112F2B] rounded-xl border-2 border-[#1E7A6E] dark:border-[#4FD1C5] p-6 shadow-lg">
                      <div className="grid md:grid-cols-2 gap-4 mb-6">
                        <div className="flex items-start gap-3">
                          <User size={20} className="text-[#1E7A6E] dark:text-[#4FD1C5] mt-1" />
                          <div>
                            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mb-1">Intern Name</p>
                            <p className="text-base font-semibold text-[#111827] dark:text-white">{cert.fullName}</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <BadgeCheck size={20} className="text-[#1E7A6E] dark:text-[#4FD1C5] mt-1" />
                          <div>
                            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mb-1">Certificate ID</p>
                            <p className="text-base font-semibold text-[#111827] dark:text-white font-mono">{cert.certificateId}</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <BookOpen size={20} className="text-[#1E7A6E] dark:text-[#4FD1C5] mt-1" />
                          <div>
                            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mb-1">Program</p>
                            <p className="text-base font-semibold text-[#111827] dark:text-white">{cert.program}</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <Calendar size={20} className="text-[#1E7A6E] dark:text-[#4FD1C5] mt-1" />
                          <div>
                            <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mb-1">Internship Period</p>
                            <p className="text-base font-semibold text-[#111827] dark:text-white">{cert.internshipPeriod}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-end border-t border-gray-100 dark:border-gray-800 pt-4">
                        <a 
                          href={`/certificate/${cert.certificateId}`}
                          className="px-6 py-2 bg-[#1E7A6E] hover:bg-[#166558] text-white rounded-lg font-semibold flex items-center gap-2 transition-colors shadow-md"
                        >
                          View &amp; Download Certificate
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Donation Result */}
              {donationResult && (
                <div className="bg-green-50 dark:bg-green-900/20 rounded-xl border-2 border-green-500 dark:border-green-600 p-8 shadow-lg">
                  <div className="flex items-start gap-4 mb-6">
                    <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 size={28} className="text-white" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-green-800 dark:text-green-300 mb-2">
                        ✅ Valid Donation Certificate
                      </h2>
                      <p className="text-base text-green-700 dark:text-green-400">
                        This is a genuine donation certificate issued by Lakhil Raj Welfare Foundation.
                      </p>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-[#112F2B] rounded-lg p-6 space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-[#1E7A6E]/10 dark:bg-[#4FD1C5]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <CheckCircle2 size={20} className="text-[#1E7A6E] dark:text-[#4FD1C5]" />
                        </div>
                        <div>
                          <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mb-1">Donor Name</p>
                          <p className="text-base font-semibold text-[#111827] dark:text-white">{donationResult.name}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-[#1E7A6E]/10 dark:bg-[#4FD1C5]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <IndianRupee size={20} className="text-[#1E7A6E] dark:text-[#4FD1C5]" />
                        </div>
                        <div>
                          <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mb-1">Amount</p>
                          <p className="text-base font-semibold text-[#111827] dark:text-white">
                            ₹ {donationResult.amount.toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-[#1E7A6E]/10 dark:bg-[#4FD1C5]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Calendar size={20} className="text-[#1E7A6E] dark:text-[#4FD1C5]" />
                        </div>
                        <div>
                          <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mb-1">Donation Date</p>
                          <p className="text-base font-semibold text-[#111827] dark:text-white">{donationResult.date}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-[#1E7A6E]/10 dark:bg-[#4FD1C5]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          <CreditCard size={20} className="text-[#1E7A6E] dark:text-[#4FD1C5]" />
                        </div>
                        <div>
                          <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mb-1">Transaction ID</p>
                          <p className="text-base font-semibold text-[#111827] dark:text-white font-mono text-sm">
                            {donationResult.transactionId}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* How to Verify Section */}
          {!hasSearched && (
            <div className="bg-[#F9FAFB] dark:bg-[#112F2B] rounded-xl p-8 border border-[#E5E7EB] dark:border-[#1F4D47]">
              <h2 className="text-xl font-bold text-[#111827] dark:text-white mb-4">
                How to Find Your Certificate
              </h2>
              <div className="space-y-3 text-[#6B7280] dark:text-[#9CA3AF]">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-[#1E7A6E] text-white rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold">1</div>
                  <p>Select whether you want to search by your Certificate ID or your Intern Name.</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-[#1E7A6E] text-white rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold">2</div>
                  <p>Enter the required details correctly.</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-[#1E7A6E] text-white rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold">3</div>
                  <p>Click "Find Certificate" to view your records.</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-[#1E7A6E] text-white rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold">4</div>
                  <p>Click the "View &amp; Download" button to access your PDF.</p>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

      <Footer />

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}
