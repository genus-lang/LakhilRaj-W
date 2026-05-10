'use client';
import { useState, useMemo } from 'react';
import { useThemeLanguage } from '../contexts/ThemeLanguageContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';

import axios from 'axios';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
const BASE_URL = API_URL.endsWith('/api/v1') ? API_URL : `${API_URL}/api/v1`;
import { 
  Calendar,
  MapPin,
  Tag,
  ArrowRight,
  TrendingUp,
  Clock,
  Users,
  CheckCircle,
  X
} from 'lucide-react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

interface Event {
  id: number;
  title: string;
  date: string;
  location: string;
  type: string;
  image: string;
  description: string;
  status: 'upcoming' | 'ongoing' | 'past';
  featured?: boolean;
  pdf?: string;
}

export default function Events() {
  const { t } = useThemeLanguage();
  const [selectedTab, setSelectedTab] = useState<'upcoming' | 'ongoing' | 'past'>('upcoming');
  const [selectedType, setSelectedType] = useState('All');
  const [visibleEvents, setVisibleEvents] = useState(8);
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const types = ['All', 'Workshops', 'Campaigns', 'Awareness', 'Training'];

  const events: Event[] = [
    {/*
      id: 1,
      title: 'Career Guidance Workshop',
      date: 'March 15, 2025',
      location: 'Bhagalpur',
      type: 'Workshops',
      image:  ' ',
      description: 'Helping students explore career options and make informed decisions.',
      status: 'upcoming',
      featured: true
    */},
    {
      id: 2,
      title: 'Food Distribution',
      date: 'May 30, 2026',
      location: 'Village Area',
      type: '',
      image: '/images/food.jpg',
      description: 'Lakhil Raj Welfare Foundation organized a food distribution drive to ensure that no one sleeps hungry.',
      status: 'upcoming'
    },
    
    {
      id: 3,
      title: ' Cloth Distribution',
      date: 'June 11, 2026',
      location: 'Village Area',
      type: '',
      image: '/images/cloth.jpg',
      description: 'Clothes were distributed by the foundation to support those in need and provide comfort during difficult times.',
      status: 'upcoming'
    },
    {
      id: 4,
      title: 'Blood Donation Camp',
      date: 'February, 2026',
      location: 'Bhagalpur',
      type: '',
      image: '/images/1775275637316.png',
      description: 'Lakhil Raj Welfare Foundation Organize a successful blood donation drive by emphasizing that one donation can save up to three lives, focusing on themes of community, altruism, and saving lives. Promote the event using catchy slogans like "Give Blood, Give Hope," and provide clear details on eligibility, preparation (hydration/healthy meal), and the quick, safe process',
      status: 'past',
      pdf: '/pdf/Lakhil_Raj_Blood_Donation_Report.pdf'
    },
    
  ];

  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      const matchesTab = event.status === selectedTab;
      const matchesType = selectedType === 'All' || event.type === selectedType;
      return matchesTab && matchesType;
    });
  }, [selectedTab, selectedType]);

  const featuredEvent = events.find(event => event.featured && event.status === selectedTab);
  const regularEvents = filteredEvents.filter(event => !event.featured);
  const displayedEvents = regularEvents.slice(0, visibleEvents);
  const hasMoreEvents = visibleEvents < regularEvents.length;

  const upcomingTimeline = events.filter(e => e.status === 'upcoming').slice(0, 5);

  const handleLoadMore = () => {
    setVisibleEvents(prev => prev + 6);
  };

  const handleTabClick = (tab: 'upcoming' | 'ongoing' | 'past') => {
    setSelectedTab(tab);
    setVisibleEvents(8);
  };

  const handleTypeClick = (type: string) => {
    setSelectedType(type);
    setVisibleEvents(8);
  };

  const handleRegister = (event: Event) => {
    setSelectedEvent(event);
    setShowRegistrationForm(true);
    setFormSubmitted(false);
  };
  const handleViewDetails = (event: Event) => {
  if (event.pdf) {
    window.open(event.pdf, '_blank'); // opens PDF in new tab
  } else {
    setSelectedEvent(event);
    setShowDetailsModal(true); // fallback if no PDF
  }
};

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
      try {
        await axios.post(`${BASE_URL}/forms/event-registration`, {
          ...formData,
          eventId: selectedEvent ? selectedEvent.id : null,
          eventName: selectedEvent ? selectedEvent.title : 'General'
        });
        setFormSubmitted(true);
        setTimeout(() => {
          setShowRegistrationForm(false);
          setFormData({ name: '', email: '', phone: '', message: '' });
        }, 2000);
      } catch (error) {
        console.error('Error submitting form:', error);
        alert('Failed to submit application. Please try again.');
        return;
      }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 bg-white dark:bg-[#0D1F1C]">
        <div className="max-w-[1280px] mx-auto px-6 py-12">
          
          {/* Header */}
          <div className="mb-10">
            <h1 className="text-4xl font-semibold text-[#111827] dark:text-white mb-3">
              📅 Events & Workshops
            </h1>
            <p className="text-lg text-[#6B7280] dark:text-[#9CA3AF]">
              Explore our upcoming and past events, workshops, and community activities.
            </p>
          </div>

          {/* Filter + Tabs */}
          <div className="mb-10">
            {/* Tabs */}
            <div className="flex flex-wrap gap-3 mb-5">
              {(['upcoming', 'ongoing', 'past'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => handleTabClick(tab)}
                  className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 capitalize ${
                    selectedTab === tab
                      ? 'bg-[#1E7A6E] dark:bg-[#4FD1C5] text-white dark:text-[#0D1F1C]'
                      : 'bg-white dark:bg-[#112F2B] text-[#6B7280] dark:text-[#9CA3AF] border border-[#E5E7EB] dark:border-[#1F4D47] hover:border-[#1E7A6E] dark:hover:border-[#4FD1C5]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2">
              {types.map((type) => (
                <button
                  key={type}
                  onClick={() => handleTypeClick(type)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    selectedType === type
                      ? 'bg-[#F4B400] text-[#111827]'
                      : 'bg-[#F9FAFB] dark:bg-[#112F2B] text-[#6B7280] dark:text-[#9CA3AF] border border-[#E5E7EB] dark:border-[#1F4D47] hover:border-[#F4B400]'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Featured Event */}
          {featuredEvent && selectedType === 'All' && (
            <div className="mb-12">
              <div className="flex items-center gap-3 mb-5">
                <TrendingUp size={20} className="text-[#1E7A6E] dark:text-[#4FD1C5]" />
                <h2 className="text-xl font-semibold text-[#111827] dark:text-white">
                  Featured Event
                </h2>
              </div>
              <div className="border border-[#E5E7EB] dark:border-[#1F4D47] rounded-xl overflow-hidden bg-white dark:bg-[#112F2B] hover:shadow-xl transition-all duration-300">
                <div className="grid md:grid-cols-2 gap-0">
                  <div className="h-64 md:h-auto">
                    <ImageWithFallback
                      src={featuredEvent.image}
                      alt={featuredEvent.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-8 flex flex-col justify-center">
                    <div className="flex flex-wrap items-center gap-3 mb-4">
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#1E7A6E]/10 dark:bg-[#4FD1C5]/10 text-[#1E7A6E] dark:text-[#4FD1C5]">
                        {featuredEvent.type}
                      </span>
                      <span className="text-sm text-[#6B7280] dark:text-[#9CA3AF] flex items-center gap-1">
                        <Calendar size={14} />
                        {featuredEvent.date}
                      </span>
                      <span className="text-sm text-[#6B7280] dark:text-[#9CA3AF] flex items-center gap-1">
                        <MapPin size={14} />
                        {featuredEvent.location}
                      </span>
                    </div>
                    <h3 className="text-2xl font-semibold text-[#111827] dark:text-white mb-3">
                      {featuredEvent.title}
                    </h3>
                    <p className="text-base text-[#6B7280] dark:text-[#9CA3AF] mb-5">
                      {featuredEvent.description}
                    </p>
                    <button
                      onClick={() => handleRegister(featuredEvent)}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#1E7A6E] hover:bg-[#166558] text-white rounded-lg font-medium transition-all duration-200 w-fit"
                    >
                      Register Now <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Main Content Grid: Events + Timeline */}
          <div className="grid lg:grid-cols-3 gap-10 mb-12">
            
            {/* Events Grid */}
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <Calendar size={20} className="text-[#1E7A6E] dark:text-[#4FD1C5]" />
                <h2 className="text-xl font-semibold text-[#111827] dark:text-white capitalize">
                  {selectedTab} Events
                </h2>
                <span className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                  ({filteredEvents.length})
                </span>
              </div>

              {displayedEvents.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-lg text-[#6B7280] dark:text-[#9CA3AF]">
                    No events found in this category.
                  </p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-6">
                  {displayedEvents.map((event) => (
                    <div
                      key={event.id}
                      className="border border-[#E5E7EB] dark:border-[#1F4D47] rounded-xl overflow-hidden bg-white dark:bg-[#112F2B] hover:shadow-lg transition-all duration-300 group"
                    >
                      <div className="h-48 overflow-hidden">
                        <ImageWithFallback
                          src={event.image}
                          alt={event.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="p-5 space-y-3">
                        <h3 className="text-lg font-semibold text-[#111827] dark:text-white line-clamp-1">
                          {event.title}
                        </h3>
                        <div className="flex flex-wrap gap-2 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                          <span className="flex items-center gap-1">
                            <Calendar size={12} />
                            {event.date}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <MapPin size={12} />
                            {event.location}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Tag size={12} />
                            {event.type}
                          </span>
                        </div>
                        <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] line-clamp-2">
                          {event.description}
                        </p>
                        <button
                          onClick={() => {
                            if (event.status === 'past') {
                            handleViewDetails(event);
                             } else {
                              handleRegister(event);
                              }
                          }}
                          className={`w-full py-2.5 px-4 rounded-lg text-sm font-medium transition-all duration-200 ${
                            event.status === 'upcoming'
                              ? 'bg-[#1E7A6E] hover:bg-[#166558] text-white'
                              : event.status === 'ongoing'
                              ? 'bg-[#F4B400] hover:bg-[#D99F00] text-[#111827]'
                              : 'bg-[#F9FAFB] dark:bg-[#0D1F1C] text-[#6B7280] dark:text-[#9CA3AF] border border-[#E5E7EB] dark:border-[#1F4D47]'
                          }`}
                        >
                          {event.status === 'upcoming' ? 'Register Now' : event.status === 'ongoing' ? 'Join Event' : 'View Details'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Load More */}
              {hasMoreEvents && (
                <div className="flex justify-center mt-8">
                  <button
                    onClick={handleLoadMore}
                    className="px-8 py-3 bg-white dark:bg-[#112F2B] hover:bg-[#F9FAFB] dark:hover:bg-[#1F4D47] text-[#1E7A6E] dark:text-[#4FD1C5] border border-[#E5E7EB] dark:border-[#1F4D47] rounded-lg font-medium transition-all duration-200"
                  >
                    Load More Events
                  </button>
                </div>
              )}
            </div>

            {/* Timeline Section */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <Clock size={20} className="text-[#1E7A6E] dark:text-[#4FD1C5]" />
                <h2 className="text-xl font-semibold text-[#111827] dark:text-white">
                  Upcoming Timeline
                </h2>
              </div>
              <div className="border border-[#E5E7EB] dark:border-[#1F4D47] rounded-xl p-6 bg-white dark:bg-[#112F2B] sticky top-6">
                <div className="space-y-5">
                  {upcomingTimeline.map((item, index) => (
                    <div key={item.id} className="relative pl-6">
                      {/* Timeline line */}
                      {index !== upcomingTimeline.length - 1 && (
                        <div className="absolute left-2 top-6 bottom-0 w-0.5 bg-[#E5E7EB] dark:bg-[#1F4D47]"></div>
                      )}
                      {/* Timeline dot */}
                      <div className="absolute left-0 top-1.5 w-4 h-4 rounded-full bg-[#1E7A6E] dark:bg-[#4FD1C5] border-2 border-white dark:border-[#112F2B]"></div>
                      
                      <div>
                        <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mb-1">
                          {item.date}
                        </p>
                        <h4 className="text-sm font-semibold text-[#111827] dark:text-white mb-1">
                          {item.title}
                        </h4>
                        <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] mb-2">
                          📍 {item.location}
                        </p>
                        <button
                          onClick={() => handleRegister(item)}
                          className="inline-flex items-center gap-1 text-xs text-[#1E7A6E] dark:text-[#4FD1C5] font-medium hover:gap-2 transition-all duration-200"
                        >
                          Register <ArrowRight size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>

          {/* CTA */}
          <div className="bg-[#F9FAFB] dark:bg-[#112F2B] rounded-xl p-10 text-center border border-[#E5E7EB] dark:border-[#1F4D47]">
            <h2 className="text-2xl font-semibold text-[#111827] dark:text-white mb-3">
              Stay updated with our events
            </h2>
            <p className="text-base text-[#6B7280] dark:text-[#9CA3AF] mb-6 max-w-2xl mx-auto">
              Join our community to receive updates about upcoming events and activities.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <button className="inline-flex items-center justify-center gap-2 px-8 py-3 bg-[#1E7A6E] hover:bg-[#166558] text-white rounded-lg font-medium transition-all duration-200">
                <Users size={18} />
                Join Community
              </button>
              <a
                href="/volunteer"
                className="inline-flex items-center justify-center px-8 py-3 bg-white dark:bg-[#0D1F1C] hover:bg-[#F9FAFB] dark:hover:bg-[#1F4D47] text-[#1E7A6E] dark:text-[#4FD1C5] border border-[#E5E7EB] dark:border-[#1F4D47] rounded-lg font-medium transition-all duration-200"
              >
                Volunteer
              </a>
            </div>
          </div>

        </div>
      </main>

      <Footer />
      {/* View Details Modal */}
       {selectedEvent?.pdf && (
  <a
    href={selectedEvent.pdf}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-block mt-4 px-4 py-2 bg-[#1E7A6E] text-white rounded-lg"
  >
    View PDF
  </a>
)}

      {/* Registration Form Modal */}
      {showRegistrationForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#112F2B] rounded-xl max-w-md w-full p-6 relative border border-[#E5E7EB] dark:border-[#1F4D47]">
            <button
              onClick={() => setShowRegistrationForm(false)}
              className="absolute top-4 right-4 p-2 hover:bg-[#F9FAFB] dark:hover:bg-[#0D1F1C] rounded-lg transition-colors"
            >
              <X size={20} className="text-[#6B7280] dark:text-[#9CA3AF]" />
            </button>

            {formSubmitted ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-[#1E7A6E]/10 dark:bg-[#4FD1C5]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle size={32} className="text-[#1E7A6E] dark:text-[#4FD1C5]" />
                </div>
                <h3 className="text-xl font-semibold text-[#111827] dark:text-white mb-2">
                  Registration Successful!
                </h3>
                <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                  We'll send you event details via email.
                </p>
              </div>
            ) : (
              <>
                <h3 className="text-xl font-semibold text-[#111827] dark:text-white mb-2">
                  Event Registration
                </h3>
                <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mb-6">
                  {selectedEvent?.title}
                </p>

                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[#111827] dark:text-white mb-2">
                      Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleFormChange}
                      required
                      className="w-full px-4 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-[#1F4D47] bg-white dark:bg-[#0D1F1C] text-[#111827] dark:text-white text-sm focus:outline-none focus:border-[#1E7A6E] dark:focus:border-[#4FD1C5] transition-colors"
                      placeholder="Your full name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#111827] dark:text-white mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleFormChange}
                      required
                      className="w-full px-4 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-[#1F4D47] bg-white dark:bg-[#0D1F1C] text-[#111827] dark:text-white text-sm focus:outline-none focus:border-[#1E7A6E] dark:focus:border-[#4FD1C5] transition-colors"
                      placeholder="your@email.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#111827] dark:text-white mb-2">
                      Phone *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleFormChange}
                      required
                      className="w-full px-4 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-[#1F4D47] bg-white dark:bg-[#0D1F1C] text-[#111827] dark:text-white text-sm focus:outline-none focus:border-[#1E7A6E] dark:focus:border-[#4FD1C5] transition-colors"
                      placeholder="+91 1234567890"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#111827] dark:text-white mb-2">
                      Message (Optional)
                    </label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleFormChange}
                      rows={3}
                      className="w-full px-4 py-2.5 rounded-lg border border-[#E5E7EB] dark:border-[#1F4D47] bg-white dark:bg-[#0D1F1C] text-[#111827] dark:text-white text-sm focus:outline-none focus:border-[#1E7A6E] dark:focus:border-[#4FD1C5] transition-colors resize-none"
                      placeholder="Any questions or special requirements?"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 bg-[#1E7A6E] hover:bg-[#166558] text-white rounded-lg font-medium transition-all duration-200"
                  >
                    Register
                  </button>
                </form>
                 
              </>
            )}
          </div>
        </div>
      )}
    </div>
   
  );
}
