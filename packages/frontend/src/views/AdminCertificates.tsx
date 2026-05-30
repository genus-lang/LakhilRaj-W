'use client';

import { useState, useEffect } from 'react';
import { Award, Plus, List, CheckCircle2, Copy, ExternalLink, RefreshCw, Trash2 } from 'lucide-react';
import { Certificate } from '../types/certificate';

type CertificatePayload = Omit<Certificate, 'id'> & {
  certificateId: string;
  verificationUrl: string;
  founderName?: string;
  founderSignature?: string;
  techSignatory?: string;
  techSignature?: string;
  photo?: string | null;
};

export default function AdminCertificates() {
  const [activeTab, setActiveTab] = useState<'issue' | 'list'>('issue');
  const [isLoading, setIsLoading] = useState(false);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [generatedCert, setGeneratedCert] = useState<Certificate | null>(null);

  const [formData, setFormData] = useState({
    fullName: '',
    role: '',
    department: '',
    program: '',
    duration: '',
    internshipPeriod: '',
    contributions: '',
    conduct: 'Excellent',
    issueDate: new Date().toISOString().split('T')[0],
    completionDate: new Date().toISOString().split('T')[0],
  });
  const [includeFounderSignature, setIncludeFounderSignature] = useState(true);
  const [techSignatory, setTechSignatory] = useState('Meghram Meena');

  const fetchCertificates = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/certificates`);
      const data = await res.json();
      if (data.success) {
        setCertificates(data.data);
      }
    } catch (error) {
      console.error('Error fetching certificates:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (certificateId: string) => {
    if (!window.confirm('Are you sure you want to delete this certificate? This action cannot be undone.')) {
      return;
    }
    
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/certificates/${certificateId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setCertificates(prev => prev.filter(c => c.certificateId !== certificateId));
      } else {
        alert('Failed to delete certificate: ' + (data.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error deleting certificate:', error);
      alert('Network error occurred while deleting certificate.');
    }
  };

  useEffect(() => {
    if (activeTab === 'list') {
      fetchCertificates();
    }
  }, [activeTab]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setGeneratedCert(null);

    // Generate a simple ID based on year and random numbers (since we don't have a reliable sequence endpoint)
    const year = new Date(formData.issueDate).getFullYear();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const certificateId = `LRWF${year}-${randomNum}`;
    
    const verificationUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'https://lakhilrajwelfarefoundation.com'}/verify/${certificateId}`;

    const newCertData: CertificatePayload = {
      ...formData,
      certificateId,
      verificationUrl
    };
    // Attach signature choices
    if (includeFounderSignature) {
      newCertData.founderName = 'Naresh Gaur';
      newCertData.founderSignature = '/images/signatures/naresh_gaur.png';
    }
    if (techSignatory && techSignatory !== 'None') {
      newCertData.techSignatory = techSignatory;
      newCertData.techSignature = `/images/signatures/${techSignatory.toLowerCase().replace(/\s+/g, '_')}.png`;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/certificates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCertData)
      });
      
      const data = await res.json();
      if (data.success) {
        setGeneratedCert(data.data);
        // Reset form except defaults
        setFormData({
          fullName: '',
          role: '',
          department: '',
          program: '',
          duration: '',
          internshipPeriod: '',
          contributions: '',
          conduct: 'Excellent',
          issueDate: new Date().toISOString().split('T')[0],
          completionDate: new Date().toISOString().split('T')[0],
        });
      } else {
        console.error('Server response:', data);
        alert('Failed to generate certificate: ' + (data.error || data.message || JSON.stringify(data)));
      }
    } catch (error) {
      console.error('Error generating certificate:', error);
      alert('Network error occurred while generating certificate.');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Certificate Management</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('issue')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
              activeTab === 'issue'
                ? 'bg-[#1E7A6E] text-white'
                : 'bg-white dark:bg-[#1A1A1A] text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#2A2A2A] border border-gray-200 dark:border-gray-700'
            }`}
          >
            <Plus className="w-4 h-4" /> Issue Certificate
          </button>
          <button
            onClick={() => setActiveTab('list')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
              activeTab === 'list'
                ? 'bg-[#1E7A6E] text-white'
                : 'bg-white dark:bg-[#1A1A1A] text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#2A2A2A] border border-gray-200 dark:border-gray-700'
            }`}
          >
            <List className="w-4 h-4" /> All Certificates
          </button>
        </div>
      </div>

      {activeTab === 'issue' && (
        <div className="bg-white dark:bg-[#1A1A1A] rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-[#1E7A6E]" />
              Generate New Certificate
            </h2>
            <p className="text-sm text-gray-500 mt-1">Issue a new verified certificate for interns, volunteers, or participants.</p>
          </div>

          {generatedCert && (
            <div className="p-6 bg-emerald-50 dark:bg-emerald-900/20 border-b border-emerald-100 dark:border-emerald-800">
              <div className="flex items-start gap-4">
                <div className="bg-emerald-100 dark:bg-emerald-800 p-2 rounded-full">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-emerald-800 dark:text-emerald-300 font-bold text-lg">Certificate Generated Successfully!</h3>
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white dark:bg-[#1A1A1A] p-4 rounded-lg border border-emerald-200 dark:border-emerald-700/50">
                      <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Certificate ID</p>
                      <div className="flex items-center justify-between mt-1">
                        <p className="font-mono font-bold text-lg text-gray-900 dark:text-white">{generatedCert.certificateId}</p>
                        <button onClick={() => copyToClipboard(generatedCert.certificateId)} className="text-gray-400 hover:text-[#1E7A6E]">
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 justify-center">
                      <a 
                        href={`/certificate/${generatedCert.certificateId}`} 
                        target="_blank" rel="noreferrer"
                        className="flex items-center justify-center gap-2 bg-[#1E7A6E] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#155d53] transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" /> View Certificate
                      </a>
                      <a 
                        href={`/verify/${generatedCert.certificateId}`} 
                        target="_blank" rel="noreferrer"
                        className="flex items-center justify-center gap-2 bg-emerald-100 dark:bg-emerald-800/50 text-emerald-700 dark:text-emerald-300 px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-200 dark:hover:bg-emerald-800 transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Verification Page
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="p-6">
            <form onSubmit={handleGenerate} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Full Name *</label>
                  <input required type="text" name="fullName" value={formData.fullName} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-[#0F0F0F] border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#1E7A6E] dark:text-white" placeholder="e.g. John Doe" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Role / Title *</label>
                  <input required type="text" name="role" value={formData.role} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-[#0F0F0F] border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#1E7A6E] dark:text-white" placeholder="e.g. Frontend Development Intern" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Department *</label>
                  <input required type="text" name="department" value={formData.department} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-[#0F0F0F] border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#1E7A6E] dark:text-white" placeholder="e.g. Technology" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Program *</label>
                  <input required type="text" name="program" value={formData.program} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-[#0F0F0F] border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#1E7A6E] dark:text-white" placeholder="e.g. Women Empowerment Initiative" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Internship Period *</label>
                  <input required type="text" name="internshipPeriod" value={formData.internshipPeriod} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-[#0F0F0F] border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#1E7A6E] dark:text-white" placeholder="e.g. April 10, 2026 - May 10, 2026" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Duration *</label>
                  <input required type="text" name="duration" value={formData.duration} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-[#0F0F0F] border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#1E7A6E] dark:text-white" placeholder="e.g. 1 Month" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Contributions *</label>
                  <textarea required name="contributions" value={formData.contributions} onChange={handleChange} rows={2} className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-[#0F0F0F] border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#1E7A6E] dark:text-white" placeholder="e.g. Frontend Development, UI Improvements" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Conduct *</label>
                  <select name="conduct" value={formData.conduct} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-[#0F0F0F] border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#1E7A6E] dark:text-white">
                    <option value="Excellent">Excellent</option>
                    <option value="Very Good">Very Good</option>
                    <option value="Good">Good</option>
                    <option value="Satisfactory">Satisfactory</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Issue Date *</label>
                    <input required type="date" name="issueDate" value={formData.issueDate} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-[#0F0F0F] border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#1E7A6E] dark:text-white" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Completion Date *</label>
                    <input required type="date" name="completionDate" value={formData.completionDate} onChange={handleChange} className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-[#0F0F0F] border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#1E7A6E] dark:text-white" />
                  </div>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="flex items-center gap-3">
                  <input id="founderSig" type="checkbox" checked={includeFounderSignature} onChange={(e)=>setIncludeFounderSignature(e.target.checked)} className="w-4 h-4" />
                  <label htmlFor="founderSig" className="text-sm">Include founder signature (Naresh Gaur)</label>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Tech & Strategy Signatory</label>
                  <select value={techSignatory} onChange={(e)=>setTechSignatory(e.target.value)} className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-[#0F0F0F] border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#1E7A6E] dark:text-white">
                    <option>Meghram Meena</option>
                    <option>Ayush Kumar Tiwari</option>
                    <option>None</option>
                  </select>
                </div>
              </div>
              <div className="pt-4 flex justify-end">
                <button type="submit" disabled={isLoading} className="flex items-center gap-2 bg-[#1E7A6E] text-white px-6 py-2.5 rounded-lg font-medium hover:bg-[#155d53] transition-colors disabled:opacity-50">
                  {isLoading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Award className="w-5 h-5" />}
                  Generate Certificate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'list' && (
        <div className="bg-white dark:bg-[#1A1A1A] rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <List className="w-5 h-5 text-[#1E7A6E]" />
                Issued Certificates
              </h2>
              <p className="text-sm text-gray-500 mt-1">View and manage all generated certificates.</p>
            </div>
            <button onClick={fetchCertificates} disabled={isLoading} className="p-2 text-gray-500 hover:text-[#1E7A6E] rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
              <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 dark:bg-[#0F0F0F] border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">ID & Date</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Name & Role</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Program</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {isLoading && certificates.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">Loading certificates...</td>
                  </tr>
                ) : certificates.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">No certificates issued yet.</td>
                  </tr>
                ) : (
                  certificates.map((cert) => (
                    <tr key={cert.certificateId} className="hover:bg-gray-50 dark:hover:bg-[#2A2A2A] transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-mono font-bold text-gray-900 dark:text-white text-sm">{cert.certificateId}</div>
                        <div className="text-xs text-gray-500 mt-1">{cert.issueDate}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-900 dark:text-white text-sm">{cert.fullName}</div>
                        <div className="text-xs text-gray-500 mt-1">{cert.role}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                        {cert.program}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${cert.status === 'REVOKED' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'}`}>
                          {cert.status || 'VALID'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <a href={`/certificate/${cert.certificateId}`} target="_blank" rel="noreferrer" className="p-2 text-gray-400 hover:text-[#1E7A6E] rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800" title="View Certificate">
                            <ExternalLink className="w-4 h-4" />
                          </a>
                          <a href={`/verify/${cert.certificateId}`} target="_blank" rel="noreferrer" className="p-2 text-gray-400 hover:text-emerald-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800" title="Verify Certificate">
                            <CheckCircle2 className="w-4 h-4" />
                          </a>
                          <button onClick={() => handleDelete(cert.certificateId)} className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800" title="Delete Certificate">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
