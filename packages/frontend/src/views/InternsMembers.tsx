'use client';

import { useState, useEffect } from 'react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { Search, ChevronDown, CheckCircle2, UserCheck, ShieldCheck, Medal, GraduationCap, Code } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function InternsMembers() {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('All');
  const [selectedProgram, setSelectedProgram] = useState('');
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [verifyId, setVerifyId] = useState('');

  useEffect(() => {
    async function fetchCertificates() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'}/certificates`);
        const json = await res.json();
        
        if (json.success && json.data) {
          // Map DB keys to component keys
          const mapped = json.data.map((c: any) => ({
            id: c.id,
            name: c.fullName,
            role: c.role,
            program: c.program,
            duration: c.duration || c.internshipPeriod || '',
            certId: c.certificateId,
            image: c.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.fullName)}&background=random`,
            status: c.status === 'VALID' ? 'Completed' : c.status,
            type: c.role.toLowerCase().includes('intern') ? 'Intern' : 'Member',
          }));
          setMembers(mapped);
        }
      } catch (error) {
        console.error('Failed to fetch certificates:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchCertificates();
  }, []);

  const filteredMembers = members.filter((member) => {
    const matchesSearch = member.name.toLowerCase().includes(searchTerm.toLowerCase()) || member.certId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === 'All' || member.type === activeTab;
    const matchesProgram = !selectedProgram || member.program === selectedProgram;
    return matchesSearch && matchesTab && matchesProgram;
  });

  const handleVerify = () => {
    if (verifyId.trim()) {
      window.location.href = `/verify/${verifyId.trim()}`;
    }
  };

  return (
    <div className="min-h-screen bg-[#F0FDF4] dark:bg-gray-900">
      <Header />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#E6F4EA] to-white dark:from-green-900/20 dark:to-gray-900 -z-10" />
        <div className="container mx-auto px-4 max-w-7xl relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
              Our <span className="text-[#1E7A6E]">Interns & Members</span>
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
              Recognizing the brilliant minds who power our mission. View profiles, achievements, and verify authentic completion certificates for all our contributors globally.
            </p>
            
            <div className="flex flex-wrap justify-center gap-4">
              <a href="#verify" className="inline-flex items-center gap-2 bg-[#1E7A6E] text-white px-6 py-3 rounded-full font-medium hover:bg-[#145c52] transition-colors shadow-lg shadow-green-900/20">
                <ShieldCheck className="w-5 h-5" />
                Verify Certificate
              </a>
              <a href="/join" className="inline-flex items-center gap-2 bg-white dark:bg-gray-800 text-[#1E7A6E] dark:text-[#4FD1C5] px-6 py-3 rounded-full font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-lg">
                <UserCheck className="w-5 h-5" />
                Join Our Team
              </a>
            </div>
            
            <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6">
              {[ { count: members.length + "+", label: 'Verified Interns' }, { count: '50+', label: 'Active Volunteers' }, { count: '4+', label: 'Core Programs' }, { count: '100%', label: 'Verified Profiles' } ].map((stat, i) => (
                <div key={i} className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-md p-4 rounded-2xl shadow-sm border border-green-100 dark:border-green-900/30">
                  <h3 className="text-3xl font-bold text-[#1E7A6E] dark:text-[#4FD1C5]">{stat.count}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">{stat.label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-7xl flex flex-col lg:flex-row gap-8">
          
          {/* Member Directory */}
          <div className="flex-1">
            <div className="flex flex-col md:flex-row gap-4 mb-8 justify-between items-center">
              <div className="flex gap-2 p-1 bg-white dark:bg-gray-800 rounded-full shadow-sm border border-gray-100 dark:border-gray-700 w-full md:w-auto overflow-x-auto whitespace-nowrap hide-scrollbar">
                {['All', 'Intern', 'Member', 'Volunteer'].map(tab => (
                  <button 
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-6 py-2 rounded-full text-sm font-medium transition-colors ${activeTab === tab ? 'bg-[#1E7A6E] text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              
              <div className="flex gap-4 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input 
                    type="text" 
                    placeholder="Search names or IDs..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#1E7A6E]/50 transition-all dark:text-white"
                  />
                </div>
              </div>
            </div>

            {loading ? (
               <div className="text-center py-20 text-[#1E7A6E]">Loading certificates...</div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                <AnimatePresence>
                    {filteredMembers.map((member) => (
                    <motion.div
                        key={member.id}
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.3 }}
                        className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-xl hover:shadow-green-900/5 transition-all group relative overflow-hidden"
                    >
                        <div className="absolute top-0 left-0 w-1 h-full bg-[#1E7A6E] opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="flex items-start gap-4 mb-4">
                        <div className="relative">
                            <img src={member.image} alt={member.name} className="w-16 h-16 rounded-full object-cover border-2 border-white dark:border-gray-800 shadow-sm" />
                            {member.status === 'Completed' && (
                            <div className="absolute -bottom-1 -right-1 bg-green-100 text-green-600 rounded-full p-1 border-2 border-white dark:border-gray-800" title="Certificate Verified">
                                <CheckCircle2 className="w-4 h-4" />
                            </div>
                            )}
                        </div>
                        <div>
                            <h4 className="font-bold text-gray-900 dark:text-white group-hover:text-[#1E7A6E] transition-colors line-clamp-1">{member.name}</h4>
                            <p className="text-sm text-[#1E7A6E] dark:text-[#4FD1C5] font-medium line-clamp-1">{member.role}</p>
                        </div>
                        </div>
                        
                        <div className="space-y-3 mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 p-2 rounded-lg">
                            <Code className="w-4 h-4 text-[#1E7A6E]/70" />
                            <span className="font-medium">{member.program}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 p-2 rounded-lg">
                            <GraduationCap className="w-4 h-4 text-[#1E7A6E]/70" />
                            <span className="font-medium">{member.duration}</span>
                        </div>
                        <div className="flex items-center justify-between mt-5 pt-2">
                            <span className="text-xs font-mono bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-md text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600 truncate max-w-[120px] select-all cursor-pointer hover:bg-gray-200 transition-colors">
                            {member.certId}
                            </span>
                            <span className={`text-[10px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-full ${member.status === 'Completed' ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400 border border-green-200 dark:border-green-800' : 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400 border border-blue-200 dark:border-blue-800'}`}>
                            {member.status}
                            </span>
                        </div>
                        </div>
                    </motion.div>
                    ))}
                </AnimatePresence>
                </div>
            )}
            
            {!loading && filteredMembers.length === 0 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20 bg-white/50 dark:bg-gray-800/50 rounded-3xl border-2 border-dashed border-gray-300 dark:border-gray-700 flex flex-col items-center"
              >
                <Search className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-4" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No members found</h3>
                <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">We couldn't find anyone matching your search criteria "{searchTerm}". Please try a different name or certificate ID.</p>
              </motion.div>
            )}
          </div>

          {/* Verification Sidebar */}
          <div id="verify" className="w-full lg:w-[340px] space-y-6">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gradient-to-br from-[#1E7A6E] to-[#125047] text-white rounded-3xl p-7 shadow-2xl relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 p-4 opacity-10 transform group-hover:scale-110 transition-transform duration-500">
                <ShieldCheck className="w-32 h-32" />
              </div>
              <div className="relative z-10">
                <div className="bg-white/20 w-12 h-12 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-sm">
                  <ShieldCheck className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Verify Certificate</h3>
                <p className="text-sm text-green-50/90 mb-8 leading-relaxed">Enter a 12-digit certificate ID to verify its authenticity and view the member's profile.</p>
                
                <div className="space-y-4">
                  <div className="relative">
                    <input 
                      type="text"
                      value={verifyId}
                      onChange={(e) => setVerifyId(e.target.value)} 
                      placeholder="e.g. LRWF2026-0012" 
                      className="w-full pl-4 pr-10 py-3.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder:text-white/50 focus:outline-none focus:border-white focus:bg-white/20 transition-all font-mono text-sm uppercase shadow-inner"
                    />
                  </div>
                  <button 
                    onClick={handleVerify}
                    className="w-full bg-white text-[#1E7A6E] font-bold py-3.5 rounded-xl hover:bg-gray-50 transition-all shadow-sm active:scale-95 flex items-center justify-center gap-2">
                    Validate Now
                    <ChevronDown className="w-4 h-4 -rotate-90" />
                  </button>
                </div>
              </div>
            </motion.div>

            {!loading && members.length > 0 && (
                <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700"
                >
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                    <div className="bg-orange-100 dark:bg-orange-900/30 p-2 rounded-lg">
                    <Medal className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                    </div>
                    Recent Alumni '25
                </h3>
                <div className="space-y-1">
                    {members.slice(0,3).map((member, i) => (
                    <div key={i} className="flex items-center gap-4 p-3 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors border max-w-full overflow-hidden border-transparent">
                        <img src={member.image} alt={member.name} className="w-12 h-12 rounded-full object-cover shadow-sm bg-gray-100" />
                        <div className="min-w-0 pr-2">
                        <p className="font-bold text-sm text-gray-900 dark:text-white truncate">{member.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">{member.role}</p>
                        <p className="text-[10px] text-[#1E7A6E] dark:text-[#4FD1C5] font-medium mt-1 truncate">{member.program}</p>
                        </div>
                    </div>
                    ))}
                </div>
                </motion.div>
            )}
          </div>

        </div>
      </section>

      <Footer />
    </div>
  );
}
