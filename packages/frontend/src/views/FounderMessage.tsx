'use client';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { ChatBot } from '../components/ChatBot';
import { BackToTop } from '../components/BackToTop';
import { useThemeLanguage } from '../contexts/ThemeLanguageContext';

export default function FounderMessage() {
  const { language } = useThemeLanguage();

  return (
    <div className="min-h-screen bg-white dark:bg-[#0B1F1D] transition-colors duration-200">
      {/* Header - Sticky */}
      <Header />

      {/* Main Content */}
      <main className="pt-20 pb-16">
        {/* Page Hero Section */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
          <div className="text-center mb-12">
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Welcome to Lakhil Raj Welfare Foundation
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              A message from our founders about our mission and vision
            </p>
          </div>
        </section>

        {/* Founder Message Content */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
          <div className="bg-gradient-to-br from-blue-50 to-teal-50 dark:from-[#1a3a38] dark:to-[#0f2f2d] rounded-lg p-8 sm:p-12">
            <div className="prose dark:prose-invert max-w-none">
              {/* Message Body */}
              <div className="space-y-6 text-gray-700 dark:text-gray-300">
                <p className="text-lg leading-relaxed font-semibold">
                  This organization was not built just as an idea - it was built from real struggles, real conversations, and a deep desire to create change where it truly matters. Every day, we see people, especially youth, full of potential but held back by lack of guidance, opportunities, and support. That is where our journey begins.
                </p>

                <p className="leading-relaxed">
                  I believe change is not created by waiting for the right moment, but by taking responsibility in the present. This foundation stands on one simple principle - if there is a problem in society, we will not ignore it, we will work on it.
                </p>

                <p className="leading-relaxed">
                  We are not here just to talk about change, we are here to build it. Step by step. Person by person. Impact by impact.
                </p>

                <p className="leading-relaxed">
                  There will be challenges, there will be limitations, but there will never be a lack of intent. Because when a group of determined people come together with a shared purpose, even the smallest effort can create a powerful transformation.
                </p>

                <p className="leading-relaxed">
                  This is more than an NGO - it is a movement of people who care, who act, and who refuse to give up.
                </p>

                <p className="leading-relaxed">
                  I invite you to be a part of this journey. Not as a spectator, but as a contributor. Because the future we want will only be created by the actions we take today.
                </p>

                <p className="text-lg leading-relaxed font-semibold">
                  Let's rise, let's act, and let's make a difference - together.
                </p>

                <p className="text-lg font-semibold mt-8 text-gray-900 dark:text-white">
                  Pushpa Rani and Naresh Gaur
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Founder Images Section */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Image 1 - Pushpa Rani */}
            <div className="rounded-lg overflow-hidden shadow-lg">
              <img 
                src="/images/PushpaRani.jpeg" 
                alt="Founder Pushpa Rani" 
                className="w-full h-80 object-cover rounded-lg"
              />
            </div>

            {/* Image 2 - Naresh Gaur */}
            <div className="rounded-lg overflow-hidden shadow-lg">
              <img 
                src="/images/NareshGaur.jpeg" 
                alt="Founder Naresh Gaur" 
                className="w-full h-80 object-cover rounded-lg"
              />
            </div>
          </div>
        </section>

        {/* Call to Action Section */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
          <div className="bg-gradient-to-r from-blue-600 to-teal-600 rounded-lg p-8 sm:p-12 text-center text-white">
            <h2 className="text-3xl font-bold mb-4">Ready to Make a Difference?</h2>
            <p className="text-lg mb-8 text-blue-100">
              Join us in creating sustainable positive impact in communities that need it most
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/get-involved"
                className="bg-white text-blue-600 hover:bg-blue-50 font-bold py-3 px-8 rounded-lg transition-colors duration-200"
              >
                Get Involved
              </a>
              <a
                href="/donate"
                className="bg-blue-700 hover:bg-blue-800 text-white font-bold py-3 px-8 rounded-lg transition-colors duration-200 border-2 border-white"
              >
                Support Us
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer />

      {/* Chat Bot */}
      <ChatBot />

      {/* Back to Top */}
      <BackToTop />
    </div>
  );
}
