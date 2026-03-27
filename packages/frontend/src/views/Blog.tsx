'use client';
import { useState, useMemo } from 'react';
import { useThemeLanguage } from '../contexts/ThemeLanguageContext';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { 
  Search,
  Filter,
  Calendar,
  ArrowRight,
  Tag,
  BookOpen,
  TrendingUp,
  Send
} from 'lucide-react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

interface BlogPost {
  id: number;
  title: string;
  category: string;
  date: string;
  image: string;
  description: string;
  content: string;
  featured?: boolean;
}

export default function Blog() {
  const { t } = useThemeLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [visiblePosts, setVisiblePosts] = useState(9);

  const categories = ['All', 'Education', 'Career', 'Health', 'Environment', 'Women Empowerment'];

  const blogPosts: BlogPost[] = [
    {
      id: 1,
      title: 'How Education is Changing Rural Lives',
      category: 'Education',
      date: 'Jan 2025',
      image: 'https://images.unsplash.com/photo-1709290749293-c6152a187b14?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlZHVjYXRpb24lMjBzdHVkZW50cyUyMGxlYXJuaW5nJTIwaW5kaWElMjBydXJhbHxlbnwxfHx8fDE3NzQzODQzMjh8MA&ixlib=rb-4.1.0&q=80&w=1080',
      description: 'A look at how access to learning is transforming student confidence and opportunities.',
      content: 'Full blog content here...',
      featured: true
    },
    {
      id: 2,
      title: 'Why Career Guidance Matters Early',
      category: 'Career',
      date: 'Dec 2024',
      image: 'https://images.unsplash.com/photo-1758273240360-76b908e7582a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYXJlZXIlMjBndWlkYW5jZSUyMGNvdW5zZWxpbmclMjBtZW50b3JzaGlwfGVufDF8fHx8MTc3NDM4NDMyOXww&ixlib=rb-4.1.0&q=80&w=1080',
      description: 'Understanding how early guidance helps students make better life decisions.',
      content: 'Full blog content here...'
    },
    {
      id: 3,
      title: 'Small Steps Towards a Greener Future',
      category: 'Environment',
      date: 'Dec 2024',
      image: 'https://images.unsplash.com/photo-1641941672934-9e33a79ec482?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbnZpcm9ubWVudCUyMHN1c3RhaW5hYmlsaXR5JTIwZ3JlZW4lMjBuYXR1cmV8ZW58MXx8fHwxNzc0MzQzNzU4fDA&ixlib=rb-4.1.0&q=80&w=1080',
      description: 'How awareness and action can create a sustainable environment.',
      content: 'Full blog content here...'
    },
    {
      id: 4,
      title: 'Building Health Awareness in Communities',
      category: 'Health',
      date: 'Nov 2024',
      image: 'https://images.unsplash.com/photo-1758205308181-d52b41e00cef?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoZWFsdGglMjB3ZWxsbmVzcyUyMGh5Z2llbmUlMjBhd2FyZW5lc3N8ZW58MXx8fHwxNzc0Mzg0MzMwfDA&ixlib=rb-4.1.0&q=80&w=1080',
      description: 'Promoting hygiene and wellness through education and outreach.',
      content: 'Full blog content here...'
    },
    {
      id: 5,
      title: 'Women Leading Change in Villages',
      category: 'Women Empowerment',
      date: 'Nov 2024',
      image: 'https://images.unsplash.com/photo-1637743408313-c9d5e869d9db?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b21lbiUyMGVtcG93ZXJtZW50JTIwc2tpbGxzJTIwdHJhaW5pbmd8ZW58MXx8fHwxNzc0MjU1NjA0fDA&ixlib=rb-4.1.0&q=80&w=1080',
      description: 'Stories of women who are creating opportunities and inspiring others.',
      content: 'Full blog content here...'
    },
    {
      id: 6,
      title: 'The Impact of Community Development Programs',
      category: 'Education',
      date: 'Oct 2024',
      image: 'https://images.unsplash.com/photo-1634936564306-8a905be6429a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb21tdW5pdHklMjBkZXZlbG9wbWVudCUyMHNvY2lhbCUyMHdvcmt8ZW58MXx8fHwxNzc0Mzg0MzMwfDA&ixlib=rb-4.1.0&q=80&w=1080',
      description: 'How grassroots initiatives are bringing positive change to local communities.',
      content: 'Full blog content here...'
    },
    {
      id: 7,
      title: 'Digital Literacy: Bridging the Gap',
      category: 'Career',
      date: 'Oct 2024',
      image: 'https://images.unsplash.com/photo-1771408427146-09be9a1d4535?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkaWdpdGFsJTIwbGl0ZXJhY3klMjB0ZWNobm9sb2d5JTIwbGVhcm5pbmd8ZW58MXx8fHwxNzc0Mzg0MzMxfDA&ixlib=rb-4.1.0&q=80&w=1080',
      description: 'Teaching essential digital skills to prepare students for the modern world.',
      content: 'Full blog content here...'
    },
    {
      id: 8,
      title: 'The Power of Volunteering',
      category: 'Education',
      date: 'Sep 2024',
      image: 'https://images.unsplash.com/photo-1758599668547-2b1192c10abb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx2b2x1bnRlZXIlMjBoZWxwaW5nJTIwaGFuZHMlMjBjaGFyaXR5fGVufDF8fHx8MTc3NDM4NDMzMXww&ixlib=rb-4.1.0&q=80&w=1080',
      description: 'How volunteers are making a difference in our programs and communities.',
      content: 'Full blog content here...'
    },
    {
      id: 9,
      title: 'Interactive Workshops: Learning by Doing',
      category: 'Career',
      date: 'Sep 2024',
      image: 'https://images.unsplash.com/photo-1733758283615-224f76ab0792?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b3Jrc2hvcCUyMHRyYWluaW5nJTIwc2VtaW5hciUyMGNsYXNzcm9vbXxlbnwxfHx8fDE3NzQzODQzMzF8MA&ixlib=rb-4.1.0&q=80&w=1080',
      description: 'Hands-on training sessions that build practical skills and confidence.',
      content: 'Full blog content here...'
    },
    {
      id: 10,
      title: 'Mental Health Matters: Breaking the Silence',
      category: 'Health',
      date: 'Aug 2024',
      image: 'https://images.unsplash.com/photo-1758205308181-d52b41e00cef?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoZWFsdGglMjB3ZWxsbmVzcyUyMGh5Z2llbmUlMjBhd2FyZW5lc3N8ZW58MXx8fHwxNzc0Mzg0MzMwfDA&ixlib=rb-4.1.0&q=80&w=1080',
      description: 'Addressing mental health awareness and support in our communities.',
      content: 'Full blog content here...'
    },
    {
      id: 11,
      title: 'Sustainable Practices for Schools',
      category: 'Environment',
      date: 'Aug 2024',
      image: 'https://images.unsplash.com/photo-1641941672934-9e33a79ec482?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbnZpcm9ubWVudCUyMHN1c3RhaW5hYmlsaXR5JTIwZ3JlZW4lMjBuYXR1cmV8ZW58MXx8fHwxNzc0MzQzNzU4fDA&ixlib=rb-4.1.0&q=80&w=1080',
      description: 'Simple eco-friendly practices that schools can adopt for a better tomorrow.',
      content: 'Full blog content here...'
    },
    {
      id: 12,
      title: 'Empowering Women Through Skills Training',
      category: 'Women Empowerment',
      date: 'Jul 2024',
      image: 'https://images.unsplash.com/photo-1637743408313-c9d5e869d9db?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b21lbiUyMGVtcG93ZXJtZW50JTIwc2tpbGxzJTIwdHJhaW5pbmd8ZW58MXx8fHwxNzc0MjU1NjA0fDA&ixlib=rb-4.1.0&q=80&w=1080',
      description: 'How vocational training is helping women achieve financial independence.',
      content: 'Full blog content here...'
    }
  ];

  const filteredPosts = useMemo(() => {
    return blogPosts.filter(post => {
      const matchesCategory = selectedCategory === 'All' || post.category === selectedCategory;
      const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           post.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  const featuredPost = blogPosts.find(post => post.featured);
  const regularPosts = filteredPosts.filter(post => !post.featured);
  const displayedPosts = regularPosts.slice(0, visiblePosts);
  const hasMorePosts = visiblePosts < regularPosts.length;

  const handleLoadMore = () => {
    setVisiblePosts(prev => prev + 6);
  };

  const handleCategoryClick = (category: string) => {
    setSelectedCategory(category);
    setVisiblePosts(9);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 bg-white dark:bg-[#0D1F1C]">
        <div className="max-w-[1280px] mx-auto px-6 py-12">
          
          {/* Header */}
          <div className="mb-10">
            <h1 className="text-4xl font-semibold text-[#111827] dark:text-white mb-3">
              📝 Insights & Stories
            </h1>
            <p className="text-lg text-[#6B7280] dark:text-[#9CA3AF]">
              Articles, updates, and insights from our programs and community.
            </p>
          </div>

          {/* Search + Filter */}
          <div className="mb-10 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#9CA3AF]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="👉 Search articles..."
                className="w-full pl-12 pr-4 py-3 rounded-lg border border-[#E5E7EB] dark:border-[#1F4D47] bg-white dark:bg-[#112F2B] text-[#111827] dark:text-white text-base focus:outline-none focus:border-[#1E7A6E] dark:focus:border-[#4FD1C5] transition-colors"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => handleCategoryClick(category)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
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

          {/* Categories Section (Optional) */}
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-4">
              <Tag size={20} className="text-[#1E7A6E] dark:text-[#4FD1C5]" />
              <h2 className="text-xl font-semibold text-[#111827] dark:text-white">
                Browse by Category
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.filter(c => c !== 'All').map((category) => (
                <button
                  key={category}
                  onClick={() => handleCategoryClick(category)}
                  className="px-4 py-2 rounded-full text-sm bg-[#F9FAFB] dark:bg-[#112F2B] text-[#111827] dark:text-white border border-[#E5E7EB] dark:border-[#1F4D47] hover:border-[#1E7A6E] dark:hover:border-[#4FD1C5] transition-all duration-200"
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Featured Blog */}
          {featuredPost && selectedCategory === 'All' && !searchQuery && (
            <div className="mb-12">
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp size={20} className="text-[#1E7A6E] dark:text-[#4FD1C5]" />
                <h2 className="text-xl font-semibold text-[#111827] dark:text-white">
                  Featured Article
                </h2>
              </div>
              <div className="border border-[#E5E7EB] dark:border-[#1F4D47] rounded-xl overflow-hidden bg-white dark:bg-[#112F2B] hover:shadow-xl transition-all duration-300">
                <div className="grid md:grid-cols-2 gap-0">
                  <div className="h-64 md:h-auto">
                    <ImageWithFallback
                      src={featuredPost.image}
                      alt={featuredPost.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-8 flex flex-col justify-center">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#1E7A6E]/10 dark:bg-[#4FD1C5]/10 text-[#1E7A6E] dark:text-[#4FD1C5]">
                        {featuredPost.category}
                      </span>
                      <span className="text-sm text-[#6B7280] dark:text-[#9CA3AF] flex items-center gap-1">
                        <Calendar size={14} />
                        {featuredPost.date}
                      </span>
                    </div>
                    <h3 className="text-2xl font-semibold text-[#111827] dark:text-white mb-3">
                      {featuredPost.title}
                    </h3>
                    <p className="text-base text-[#6B7280] dark:text-[#9CA3AF] mb-4">
                      {featuredPost.description}
                    </p>
                    <a
                      href="#"
                      className="inline-flex items-center gap-2 text-[#1E7A6E] dark:text-[#4FD1C5] font-medium hover:gap-3 transition-all duration-200"
                    >
                      Read More <ArrowRight size={16} />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Blog Grid */}
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-6">
              <BookOpen size={20} className="text-[#1E7A6E] dark:text-[#4FD1C5]" />
              <h2 className="text-xl font-semibold text-[#111827] dark:text-white">
                {selectedCategory === 'All' ? 'All Articles' : `${selectedCategory} Articles`}
              </h2>
              <span className="text-sm text-[#6B7280] dark:text-[#9CA3AF]">
                ({filteredPosts.length} {filteredPosts.length === 1 ? 'article' : 'articles'})
              </span>
            </div>

            {displayedPosts.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-lg text-[#6B7280] dark:text-[#9CA3AF]">
                  No articles found. Try adjusting your search or filters.
                </p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayedPosts.map((post) => (
                  <div
                    key={post.id}
                    className="border border-[#E5E7EB] dark:border-[#1F4D47] rounded-xl overflow-hidden bg-white dark:bg-[#112F2B] hover:shadow-lg transition-all duration-300 group"
                  >
                    <div className="h-48 overflow-hidden">
                      <ImageWithFallback
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-5 space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#F9FAFB] dark:bg-[#0D1F1C] text-[#1E7A6E] dark:text-[#4FD1C5] border border-[#E5E7EB] dark:border-[#1F4D47]">
                          {post.category}
                        </span>
                        <span className="text-xs text-[#6B7280] dark:text-[#9CA3AF] flex items-center gap-1">
                          <Calendar size={12} />
                          {post.date}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-[#111827] dark:text-white line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] line-clamp-2">
                        {post.description}
                      </p>
                      <a
                        href="#"
                        className="inline-flex items-center gap-2 text-sm text-[#1E7A6E] dark:text-[#4FD1C5] font-medium hover:gap-3 transition-all duration-200"
                      >
                        Read More <ArrowRight size={14} />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Load More */}
          {hasMorePosts && (
            <div className="flex justify-center mb-12">
              <button
                onClick={handleLoadMore}
                className="px-8 py-3 bg-white dark:bg-[#112F2B] hover:bg-[#F9FAFB] dark:hover:bg-[#1F4D47] text-[#1E7A6E] dark:text-[#4FD1C5] border border-[#E5E7EB] dark:border-[#1F4D47] rounded-lg font-medium transition-all duration-200"
              >
                Load More Articles
              </button>
            </div>
          )}

          {/* CTA */}
          <div className="bg-[#F9FAFB] dark:bg-[#112F2B] rounded-xl p-10 text-center border border-[#E5E7EB] dark:border-[#1F4D47]">
            <h2 className="text-2xl font-semibold text-[#111827] dark:text-white mb-3">
              Want to contribute an article?
            </h2>
            <p className="text-base text-[#6B7280] dark:text-[#9CA3AF] mb-6 max-w-2xl mx-auto">
              Share your insights, stories, and experiences with our community.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <button className="inline-flex items-center justify-center gap-2 px-8 py-3 bg-[#1E7A6E] hover:bg-[#166558] text-white rounded-lg font-medium transition-all duration-200">
                <Send size={18} />
                Submit Blog
              </button>
              <a
                href="/contact"
                className="inline-flex items-center justify-center px-8 py-3 bg-white dark:bg-[#0D1F1C] hover:bg-[#F9FAFB] dark:hover:bg-[#1F4D47] text-[#1E7A6E] dark:text-[#4FD1C5] border border-[#E5E7EB] dark:border-[#1F4D47] rounded-lg font-medium transition-all duration-200"
              >
                Contact Us
              </a>
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
