'use client';
import Image from 'next/image';
import { useState, useMemo } from 'react';
import { useThemeLanguage } from '../contexts/ThemeLanguageContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { 
  X,
  ChevronLeft,
  ChevronRight,
  Tag,
  Calendar,
  Play
} from 'lucide-react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

interface GalleryItem {
  id: number;
  image: string;
  category: string;
  title: string;
  date: string;
  featured?: boolean;
  isVideo?: boolean;
  videoUrl?: string;
}

export default function Gallery() {
  const { t } = useThemeLanguage();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [visibleItems, setVisibleItems] = useState(16);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const categories = ['All', 'Education', 'Workshops', 'Health', 'Environment', 'Women Empowerment', 'Events'];

  const galleryItems: GalleryItem[] = [
    {
      id: 1,
      image: '/images/paper-bag.jpeg',
      category: 'Workshops',
      title: '',
      date: '',
      featured: true
    },
    {
      id: 2,
      image: '/images/jute bage.jpeg',
      category: 'Workshops',
      title: '',
      date: '',
      featured: true
    },
    {
      id: 3,
      image: '/images/p1.jpeg',
      category: 'Workshops',
      title: '',
      date: '',
      featured: false
    },
    {
      id: 4,
      image: '/images/p2.jpeg',
      category: 'Workshops',
      title: '',
      date: ''
    },
    {
      id: 5,
      image: '/images/p3.jpeg',
      category: 'Workshops',
      title: '',
      date: ''
    },
    {
      id: 6,
      image: '/images/p4.jpeg',
      category: 'Workshops',
      title: '',
      date: ''
    },
    {
      id: 7,
      image: '/images/p5.jpeg',
      category: 'Workshops',
      title: '',
      date: ''
    },
    {
      id: 8,
      image: '/images/p6.jpeg',
      category: 'Workshops',
      title: '',
      date: ''
    },
    {
      id: 9,
      image: '/images/p7.jpeg',
      category: 'Workshops',
      title: '',
      date: ''
    },
    {
      id: 10,
      image: '/images/p8.jpeg',
      category: 'Workshops',
      title: '',
      date: ''
    },{
      id: 11,
      image: '/images/p9.jpeg',
      category: 'Workshops',
      title: '',
      date: ''
    },
    {
      id: 11,
      image: '/images/p10.jpeg',
      category: 'Workshops',
      title: '',
      date: ''
    },
    {
      id: 12,
      image: '/images/p11.jpeg',
      category: 'Workshops',
      title: '',
      date: ''
    },
    {
      id: 13,
      image: '/images/p12.jpeg',
      category: 'Workshops',
      title: '',
      date: ''
    },
    {
      id: 14,
      image: '/images/p13.jpeg',
      category: 'Workshops',
      title: '',
      date: ''
    },
    {
      id: 15,
      image: '/images/p14.jpeg',
      category: 'Workshops',
      title: '',
      date: ''
    },
    {
      id: 16,
      image: '/images/p15.jpeg',
      category: 'Workshops',
      title: '',
      date: ''
    },
    {
      id: 17,
      image: '/images/p16.jpeg',
      category: 'Workshops',
      title: '',
      date: ''
    },
    {
      id: 18,
      image: '/images/p17.jpeg',
      category: 'Workshops',
      title: '',
      date: ''
    },{
      id: 19,
      image: '/images/IMG-20260215-WA0042.jpg',
      category: 'Events',
      title: '',
      date: ''
    },{
      id: 20,
      image: '/images/IMG-20260215-WA0043.jpg',
      category: 'Events',
      title: '',
      date: ''
    },
    {
      id: 21,
      image: '/images/IMG-20260215-WA0044.jpg',
      category: 'Events',
      title: '',
      date: ''
    },
    {
      id: 22,
      image: '/images/IMG-20260215-WA0046.jpg',
      category: 'Events',
      title: '',
      date: ''
    },
    {
      id: 23,
      image: '/images/IMG-20260215-WA0047.jpg',
      category: 'Events',
      title: '',
      date: ''
    },
    {
      id: 24,
      image: '/images/Making Change Possible.png',
      category: 'Women Empowerment',
      title: '',
      date: ''
    },
    {
      id: 25,
      image: '/images/1775275637316.png',
      category: 'Health', 
      title: '',
      date: ''
    },
    {
      id: 25,
      image: '/images/blood-donation.jpg',
      category: 'Health',
      title: '',
      date: ''
    },
    {
      id: 26,
      image: '/images/food.jpg',
      category: 'Events',
      title: '',
      date: ''
    },
    {
      id: 27,
      image: '/images/cloth.jpg',
      category: 'Events',
      title: '',
      date: ''
    },
    {
      id: 28,
      image: '/images/VID-20260215-WA0048.png',
      category: 'Health',
      title: '',
      date: '',
      isVideo: true,
      videoUrl: '/videoes/VID-20260215-WA0048.mp4'
    },
    {
      id: 29,
      image: '/images/VID-20260220-WA0010.png',
      category: 'Workshops',
      title: '',
      date: '',
      isVideo: true,
      videoUrl: '/videoes/VID-20260220-WA0010.mp4'
    },
    
  ];

  const filteredItems = useMemo(() => {
    return galleryItems.filter(item => {
      return selectedCategory === 'All' || item.category === selectedCategory;
    });
  }, [selectedCategory]);

  const featuredItems = filteredItems.filter(item => item.featured);
  const regularItems = filteredItems.filter(item => !item.featured);
  const displayedItems = regularItems.slice(0, visibleItems);
  const hasMoreItems = visibleItems < regularItems.length;

  const handleLoadMore = () => {
    setVisibleItems(prev => prev + 12);
  };

  const handleCategoryClick = (category: string) => {
    setSelectedCategory(category);
    setVisibleItems(16);
  };

  const openLightbox = (index: number) => {
    const itemIndex = filteredItems.findIndex(item => !item.featured && item.id === displayedItems[index].id);
    setCurrentImageIndex(itemIndex);
    setLightboxOpen(true);
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
  };

  const goToPrevious = () => {
    setCurrentImageIndex((prev) => (prev > 0 ? prev - 1 : filteredItems.length - 1));
  };

  const goToNext = () => {
    setCurrentImageIndex((prev) => (prev < filteredItems.length - 1 ? prev + 1 : 0));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') goToPrevious();
    if (e.key === 'ArrowRight') goToNext();
    if (e.key === 'Escape') closeLightbox();
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 bg-white dark:bg-[#0D1F1C]">
        <div className="max-w-[1280px] mx-auto px-6 py-12">
          
          {/* Header */}
          <div className="mb-10">
            <h1 className="text-4xl font-semibold text-[#111827] dark:text-white mb-3">
              📸 Moments & Impact
            </h1>
            <p className="text-lg text-[#6B7280] dark:text-[#9CA3AF]">
              A glimpse of our work, activities, and community engagement.
            </p>
          </div>

          {/* Filter Categories */}
          <div className="mb-10 overflow-x-auto pb-2">
            <div className="flex gap-2 min-w-max md:min-w-0">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => handleCategoryClick(category)}
                  className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                    selectedCategory === category
                      ? 'bg-[#1E7A6E] dark:bg-[#4FD1C5] text-white dark:text-[#0D1F1C]'
                      : 'bg-white dark:bg-[#112F2B] text-[#6B7280] dark:text-[#9CA3AF] border border-[#E5E7EB] dark:border-[#1F4D47] hover:border-[#1E7A6E] dark:hover:border-[#4FD1C5]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Featured Section */}
          {featuredItems.length > 0 && selectedCategory === 'All' && (
            <div className="mb-10">
              <div className="flex items-center gap-3 mb-5">
                <Tag size={20} className="text-[#1E7A6E] dark:text-[#4FD1C5]" />
                <h2 className="text-xl font-semibold text-[#111827] dark:text-white">
                  Featured Moments
                </h2>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {featuredItems.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => openLightbox(filteredItems.indexOf(item))}
                    className="relative overflow-hidden rounded-xl group cursor-pointer"
                  >
                    <ImageWithFallback
                      src={item.image}
                      alt={item.title}
                      className="w-full h-72 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
                      <div className="p-5 w-full">
                        <p className="text-xs text-white/80 mb-1 flex items-center gap-2">
                          <Calendar size={12} />
                          {item.date}
                        </p>
                        <h3 className="text-white font-semibold mb-1">{item.title}</h3>
                        <span className="inline-block px-2.5 py-1 rounded-full text-xs bg-[#1E7A6E] text-white">
                          {item.category}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Gallery Grid */}
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-xl font-semibold text-[#111827] dark:text-white">
                {selectedCategory === 'All' ? 'All Moments' : selectedCategory}
              </h2>
              <span className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                ({filteredItems.length})
              </span>
            </div>

            {displayedItems.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-lg text-[#6B7280] dark:text-[#9CA3AF]">
                  No images found in this category.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {displayedItems.map((item, index) => (
                  <div
                    key={item.id}
                    onClick={() => item.isVideo ? window.open(item.videoUrl, '_blank') : openLightbox(index)}
                    className="relative overflow-hidden rounded-lg group cursor-pointer"
                  >
                    <ImageWithFallback
                      src={item.image}
                      alt={item.title}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {item.isVideo && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/50 transition-colors duration-300">
                        <div className="w-14 h-14 rounded-full bg-white/90 flex items-center justify-center">
                          <Play size={24} className="text-[#1E7A6E] ml-1" fill="currentColor" />
                        </div>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
                      <div className="p-3 w-full">
                        <p className="text-xs text-white/90 font-medium line-clamp-1">{item.title}</p>
                        <p className="text-xs text-white/70">{item.date}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Load More */}
            {hasMoreItems && (
              <div className="flex justify-center mt-8">
                <button
                  onClick={handleLoadMore}
                  className="px-8 py-3 bg-white dark:bg-[#112F2B] hover:bg-[#F9FAFB] dark:hover:bg-[#1F4D47] text-[#1E7A6E] dark:text-[#4FD1C5] border border-[#E5E7EB] dark:border-[#1F4D47] rounded-lg font-medium transition-all duration-200"
                >
                  Load More
                </button>
              </div>
            )}
          </div>

          {/* CTA */}
          <div className="bg-[#F9FAFB] dark:bg-[#112F2B] rounded-xl p-10 text-center border border-[#E5E7EB] dark:border-[#1F4D47]">
            <h2 className="text-2xl font-semibold text-[#111827] dark:text-white mb-3">
              Be part of these moments
            </h2>
            <p className="text-base text-[#6B7280] dark:text-[#9CA3AF] mb-6 max-w-2xl mx-auto">
              Join us in creating positive impact and memorable experiences in our community.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <a
                href="/volunteer"
                className="inline-flex items-center justify-center px-8 py-3 bg-[#1E7A6E] hover:bg-[#166558] text-white rounded-lg font-medium transition-all duration-200"
              >
                Join as Volunteer
              </a>
              <a
                href="/donate"
                className="inline-flex items-center justify-center px-8 py-3 bg-white dark:bg-[#0D1F1C] hover:bg-[#F9FAFB] dark:hover:bg-[#1F4D47] text-[#1E7A6E] dark:text-[#4FD1C5] border border-[#E5E7EB] dark:border-[#1F4D47] rounded-lg font-medium transition-all duration-200"
              >
                Support Us
              </a>
            </div>
          </div>

        </div>
      </main>

      <Footer />

      {/* Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 bg-black/95 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={closeLightbox}
          onKeyDown={handleKeyDown}
          tabIndex={0}
        >
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <X size={32} className="text-white" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              goToPrevious();
            }}
            className="absolute left-4 p-3 hover:bg-white/10 rounded-lg transition-colors"
          >
            <ChevronLeft size={40} className="text-white" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              goToNext();
            }}
            className="absolute right-4 p-3 hover:bg-white/10 rounded-lg transition-colors"
          >
            <ChevronRight size={40} className="text-white" />
          </button>

          <div className="max-w-5xl w-full" onClick={(e) => e.stopPropagation()}>
            <ImageWithFallback
              src={filteredItems[currentImageIndex]?.image}
              alt={filteredItems[currentImageIndex]?.title}
              className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
            />
            <div className="mt-5 text-center">
              <h3 className="text-xl font-semibold text-white mb-2">
                {filteredItems[currentImageIndex]?.title}
              </h3>
              <div className="flex items-center justify-center gap-3 text-sm text-white/70">
                <span className="px-3 py-1 rounded-full bg-[#1E7A6E]">
                  {filteredItems[currentImageIndex]?.category}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar size={14} />
                  {filteredItems[currentImageIndex]?.date}
                </span>
              </div>
              <p className="text-sm text-white/50 mt-3">
                {currentImageIndex + 1} / {filteredItems.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
