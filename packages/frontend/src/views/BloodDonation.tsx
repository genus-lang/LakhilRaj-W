'use client';

import Image from 'next/image';
import { Heart, Users, Activity, CalendarDays, MapPin, Shield, HandHeart } from 'lucide-react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { useThemeLanguage } from '../contexts/ThemeLanguageContext';
import { bloodDonationTranslations } from '../translations/bloodDonationTranslations';

type Stat = {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
};

type ImpactRow = {
  area: string;
  details: string;
};

export default function BloodDonation() {
  const { language } = useThemeLanguage();
  const copy = bloodDonationTranslations[language === 'hi' ? 'hi' : 'en'];

  const eventHighlights = [
    { icon: CalendarDays, text: copy.highlights.items[0] },
    { icon: MapPin, text: copy.highlights.items[1] },
    { icon: HandHeart, text: copy.highlights.items[2] },
    { icon: Shield, text: copy.highlights.items[3] },
    { icon: Heart, text: copy.highlights.items[4] },
    { icon: Activity, text: copy.highlights.items[5] }
  ];

  const impactRows: ImpactRow[] = copy.impact.rows;

  const testimonials = copy.testimonials.items;

  const futurePlans = copy.plans.items;

  const stats: Stat[] = [
    { icon: Activity, label: copy.hero.stats.units },
    { icon: Users, label: copy.hero.stats.volunteers },
    { icon: Heart, label: copy.hero.stats.lives }
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#0B1F1D]">
      <Header />

      <main>
        <section className="px-4 pt-16 pb-10 bg-gradient-to-b from-[#F0FDF9] to-white dark:from-[#0E2A27] dark:to-[#0B1F1D]">
          <div className="max-w-[1000px] mx-auto text-center">
            <p className="text-[14px] text-[#1E7A6E] dark:text-[#4FD1C5] font-semibold mb-2">{copy.brand}</p>
            <h1 className="text-[34px] md:text-[44px] font-bold text-[#111827] dark:text-white leading-tight mb-3">
              {copy.hero.title}
            </h1>
            <p className="text-[15px] md:text-[17px] text-[#4B5563] dark:text-[#D1D5DB] mb-8">
              {copy.hero.subtitle}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
              {stats.map((stat, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#D1FAE5] dark:border-[#1F4D47] bg-white/90 dark:bg-[#112F2B] p-4"
                >
                  <stat.icon className="w-5 h-5 text-[#1E7A6E] dark:text-[#4FD1C5] mx-auto mb-2" />
                  <p className="text-[15px] font-semibold text-[#111827] dark:text-white">{stat.label}</p>
                </div>
              ))}
            </div>

            <p className="text-[18px] italic text-[#1E7A6E] dark:text-[#4FD1C5]">"{copy.hero.quote}"</p>
          </div>
        </section>

        <section className="px-4 py-12">
          <div className="max-w-[1000px] mx-auto grid lg:grid-cols-2 gap-10">
            <div>
              <h2 className="text-[28px] font-bold text-[#111827] dark:text-white mb-4">{copy.about.eventTitle}</h2>

              <h3 className="text-[18px] font-semibold text-[#1E7A6E] dark:text-[#4FD1C5] mb-2">
                {copy.about.foundationTitle}
              </h3>
              <p className="text-[15px] leading-relaxed text-[#4B5563] dark:text-[#D1D5DB] mb-5">
                {copy.about.foundationText}
              </p>

              <h3 className="text-[18px] font-semibold text-[#1E7A6E] dark:text-[#4FD1C5] mb-2">
                {copy.about.campTitle}
              </h3>
              <p className="text-[15px] leading-relaxed text-[#4B5563] dark:text-[#D1D5DB]">
                {copy.about.campText}
              </p>
            </div>

            <div className="grid gap-4">
              <a
                href="/images/BD1.jpg"
                target="_blank"
                rel="noopener noreferrer"
                className="group block min-h-[260px] overflow-hidden rounded-2xl border border-[#A7F3D0] dark:border-[#1F4D47] bg-[#F9FAFB] dark:bg-[#112F2B]"
              >
                <Image
                  src="/images/BD1.jpg"
                  alt="Blood donation camp event image 1"
                  width={1000}
                  height={700}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </a>
              <a
                href="/images/BD2.jpg"
                target="_blank"
                rel="noopener noreferrer"
                className="group block min-h-[260px] overflow-hidden rounded-2xl border border-[#A7F3D0] dark:border-[#1F4D47] bg-[#F9FAFB] dark:bg-[#112F2B]"
              >
                <Image
                  src="/images/BD2.jpg"
                  alt="Blood donation camp event image 2"
                  width={1000}
                  height={700}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </a>
            </div>

            <div>
              <h3 className="text-[20px] font-semibold text-[#111827] dark:text-white mb-4">
                {copy.highlights.title}
              </h3>
              <ul className="space-y-3">
                {eventHighlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3 rounded-lg bg-[#F9FAFB] dark:bg-[#112F2B] p-3">
                    <item.icon className="w-5 h-5 mt-0.5 text-[#1E7A6E] dark:text-[#4FD1C5]" />
                    <span className="text-[14px] text-[#374151] dark:text-[#D1D5DB]">{item.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="px-4 py-12 bg-[#F9FAFB] dark:bg-[#0F2A27]">
          <div className="max-w-[1000px] mx-auto">
            <h2 className="text-[28px] font-bold text-[#111827] dark:text-white mb-3">{copy.impact.title}</h2>
            <h3 className="text-[19px] font-semibold text-[#1E7A6E] dark:text-[#4FD1C5] mb-2">
              {copy.impact.whyTitle}
            </h3>
            <p className="text-[15px] leading-relaxed text-[#4B5563] dark:text-[#D1D5DB] mb-8">
              {copy.impact.whyText}
            </p>

            <h3 className="text-[19px] font-semibold text-[#111827] dark:text-white mb-4">
              {copy.impact.tableTitle}
            </h3>
            <div className="overflow-x-auto rounded-xl border border-[#E5E7EB] dark:border-[#1F4D47] bg-white dark:bg-[#112F2B]">
              <table className="min-w-full text-left text-[14px]">
                <thead>
                  <tr className="bg-[#F3F4F6] dark:bg-[#1B3B36] text-[#111827] dark:text-white">
                    <th className="px-4 py-3 font-semibold">{copy.impact.areaHeading}</th>
                    <th className="px-4 py-3 font-semibold">{copy.impact.detailsHeading}</th>
                  </tr>
                </thead>
                <tbody>
                  {impactRows.map((row, idx) => (
                    <tr key={idx} className="border-t border-[#E5E7EB] dark:border-[#1F4D47]">
                      <td className="px-4 py-3 text-[#111827] dark:text-white">{row.area}</td>
                      <td className="px-4 py-3 text-[#4B5563] dark:text-[#D1D5DB]">{row.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="px-4 py-12">
          <div className="max-w-[1000px] mx-auto grid lg:grid-cols-2 gap-10">
            <div>
              <h2 className="text-[28px] font-bold text-[#111827] dark:text-white mb-2">
                {copy.testimonials.title}
              </h2>
              <h3 className="text-[18px] font-semibold text-[#1E7A6E] dark:text-[#4FD1C5] mb-4">
                {copy.testimonials.voiceTitle}
              </h3>
              <div className="space-y-4">
                {testimonials.map((item, idx) => (
                  <blockquote key={idx} className="rounded-xl border border-[#E5E7EB] dark:border-[#1F4D47] p-4">
                    <p className="text-[14px] text-[#374151] dark:text-[#D1D5DB] mb-2">"{item.quote}"</p>
                    <footer className="text-[13px] font-semibold text-[#1E7A6E] dark:text-[#4FD1C5]">- {item.author}</footer>
                  </blockquote>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-[20px] font-semibold text-[#111827] dark:text-white mb-4">{copy.plans.title}</h3>
              <ul className="space-y-3 mb-8">
                {futurePlans.map((plan, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-[14px] text-[#374151] dark:text-[#D1D5DB]">
                    <span className="text-[#1E7A6E] dark:text-[#4FD1C5] mt-[2px]">•</span>
                    <span>{plan}</span>
                  </li>
                ))}
              </ul>

              <h3 className="text-[20px] font-semibold text-[#111827] dark:text-white mb-2">{copy.acknowledgement.title}</h3>
              <p className="text-[14px] leading-relaxed text-[#4B5563] dark:text-[#D1D5DB] mb-6">
                {copy.acknowledgement.text}
              </p>

              <a
                href="/contact"
                className="inline-flex items-center gap-2 bg-[#1E7A6E] hover:bg-[#176b60] text-white px-5 py-2.5 rounded-lg text-[14px] font-semibold transition-colors"
              >
                {copy.cta}
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
