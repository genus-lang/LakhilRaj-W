type BloodDonationLanguage = 'en' | 'hi';

type BloodDonationCopy = {
  brand: string;
  hero: {
    title: string;
    subtitle: string;
    quote: string;
    stats: {
      units: string;
      volunteers: string;
      lives: string;
    };
  };
  about: {
    eventTitle: string;
    foundationTitle: string;
    foundationText: string;
    campTitle: string;
    campText: string;
  };
  highlights: {
    title: string;
    items: string[];
  };
  impact: {
    title: string;
    whyTitle: string;
    whyText: string;
    tableTitle: string;
    areaHeading: string;
    detailsHeading: string;
    rows: Array<{ area: string; details: string }>;
  };
  testimonials: {
    title: string;
    voiceTitle: string;
    items: Array<{ quote: string; author: string }>;
  };
  plans: {
    title: string;
    items: string[];
  };
  acknowledgement: {
    title: string;
    text: string;
  };
  cta: string;
};

export const bloodDonationTranslations: Record<BloodDonationLanguage, BloodDonationCopy> = {
  en: {
    brand: 'Lakhil Raj Welfare Foundation',
    hero: {
      title: 'Blood Donation Camp Impact Report',
      subtitle: 'Blood Donation & Community Welfare Camp — February 2026',
      quote: 'Donate Blood, Save Lives',
      stats: {
        units: '50+ Units Donated',
        volunteers: '30+ Volunteers',
        lives: '150+ Lives Impacted'
      }
    },
    about: {
      eventTitle: 'About the Event',
      foundationTitle: 'About Lakhil Raj Welfare Foundation',
      foundationText:
        'Lakhil Raj Welfare Foundation is a non-governmental organization committed to community welfare, social upliftment, and public health awareness. The foundation regularly organizes health camps, blood donation drives, educational support, and relief initiatives across underserved communities.',
      campTitle: 'About the Blood Donation Camp',
      campText:
        'The foundation organized a large-scale Blood Donation & Community Welfare Camp in February 2026 at an open community ground. Medical professionals supervised the entire process and ensured strong safety and hygiene standards for all donors.'
    },
    highlights: {
      title: 'Event Highlights',
      items: [
        'Date: February 15, 2026',
        'Venue: Community Ground (Open-air welfare camp)',
        'Organized by: Lakhil Raj Welfare Foundation',
        'Supervised by trained medical and paramedical staff',
        'Refreshments and nutrition kits provided to all donors',
        'Donor screening conducted prior to donation'
      ]
    },
    impact: {
      title: 'Our Impact',
      whyTitle: 'Why Blood Donation Matters',
      whyText:
        'Every unit of donated blood can save up to three lives. Patients in surgeries, emergencies, cancer treatment, and childbirth depend on timely blood availability. This camp directly strengthened life-saving support in the region.',
      tableTitle: 'Impact at a Glance',
      areaHeading: 'Impact Area',
      detailsHeading: 'Details',
      rows: [
        { area: 'Blood Units Collected', details: '50+ units collected from volunteers' },
        { area: 'Lives That Can Be Saved', details: '150+ patients can potentially benefit' },
        { area: 'Community Reach', details: 'Donors from multiple villages and localities' },
        { area: 'Awareness Generated', details: '500+ people learned about blood donation' },
        { area: 'Refreshments Provided', details: 'Bananas, juice, biscuits given to all donors' },
        { area: 'Certificates Distributed', details: 'All donors received appreciation certificates' }
      ]
    },
    testimonials: {
      title: 'Testimonials & Way Forward',
      voiceTitle: 'Voices from the Camp',
      items: [
        {
          quote:
            'I have been donating blood for 3 years now. This camp by Lakhil Raj Welfare Foundation is one of the most well-organized ones I have attended. Everything was hygienic and the team was incredibly supportive.',
          author: 'Donor Volunteer'
        },
        {
          quote:
            'It is inspiring to see so many young people come forward and donate blood. This foundation is truly doing seva for the community. I urge everyone to participate next time.',
          author: 'Community Member'
        },
        {
          quote:
            'Being part of this team gives me immense joy. Knowing that the blood we collect today can save a life tomorrow is the greatest motivation. Jai Hind!',
          author: 'Foundation Volunteer'
        }
      ]
    },
    plans: {
      title: 'Future Plans',
      items: [
        'Organize quarterly blood donation camps across multiple districts',
        'Partner with government hospitals and blood banks for better coordination',
        'Launch awareness drives in schools and colleges about blood donation',
        'Build a verified volunteer donor database for emergency blood requests',
        'Expand welfare activities including health check-up camps and education support'
      ]
    },
    acknowledgement: {
      title: 'Acknowledgements',
      text:
        'We thank every donor, volunteer, medical professional, and community member who made this camp successful. Together we are building a healthier and more compassionate society.'
    },
    cta: 'Join the next camp'
  },
  hi: {
    brand: 'लखिल राज वेलफेयर फाउंडेशन',
    hero: {
      title: 'रक्तदान शिविर प्रभाव रिपोर्ट',
      subtitle: 'रक्तदान और सामुदायिक कल्याण शिविर — फरवरी 2026',
      quote: 'रक्तदान करें, जीवन बचाएं',
      stats: {
        units: '50+ यूनिट दान',
        volunteers: '30+ स्वयंसेवक',
        lives: '150+ जीवन प्रभावित'
      }
    },
    about: {
      eventTitle: 'कार्यक्रम के बारे में',
      foundationTitle: 'लखिल राज वेलफेयर फाउंडेशन के बारे में',
      foundationText:
        'लखिल राज वेलफेयर फाउंडेशन एक गैर-सरकारी संगठन है जो सामुदायिक कल्याण, सामाजिक उत्थान और जनस्वास्थ्य जागरूकता के लिए समर्पित है। फाउंडेशन नियमित रूप से स्वास्थ्य शिविर, रक्तदान अभियान, शैक्षिक सहयोग और राहत पहलों का आयोजन करता है।',
      campTitle: 'रक्तदान शिविर के बारे में',
      campText:
        'फाउंडेशन ने फरवरी 2026 में खुले सामुदायिक मैदान में बड़े स्तर पर रक्तदान और सामुदायिक कल्याण शिविर आयोजित किया। चिकित्सा विशेषज्ञों ने पूरी प्रक्रिया की निगरानी की और सुरक्षा व स्वच्छता मानकों को सुनिश्चित किया।'
    },
    highlights: {
      title: 'कार्यक्रम की मुख्य विशेषताएं',
      items: [
        'तारीख: 15 फरवरी 2026',
        'स्थान: सामुदायिक मैदान (खुले वातावरण का कल्याण शिविर)',
        'आयोजक: लखिल राज वेलफेयर फाउंडेशन',
        'प्रशिक्षित चिकित्सा और पैरामेडिकल स्टाफ की निगरानी',
        'सभी दाताओं को जलपान और पोषण किट प्रदान की गई',
        'दान से पहले दाता जांच की गई'
      ]
    },
    impact: {
      title: 'हमारा प्रभाव',
      whyTitle: 'रक्तदान क्यों महत्वपूर्ण है',
      whyText:
        'दान किया गया हर एक यूनिट रक्त तीन जीवन तक बचा सकता है। सर्जरी, आपातकाल, कैंसर उपचार और प्रसव में मरीज समय पर रक्त उपलब्धता पर निर्भर रहते हैं। इस शिविर ने क्षेत्र में जीवनरक्षक सहयोग को सीधे मजबूत किया।',
      tableTitle: 'संक्षिप्त प्रभाव',
      areaHeading: 'प्रभाव क्षेत्र',
      detailsHeading: 'विवरण',
      rows: [
        { area: 'एकत्रित रक्त यूनिट', details: 'स्वयंसेवकों से 50+ यूनिट रक्त एकत्रित' },
        { area: 'जीवन बचाने की संभावना', details: '150+ मरीजों को संभावित लाभ' },
        { area: 'सामुदायिक पहुंच', details: 'कई गांवों और स्थानीय क्षेत्रों से दाता' },
        { area: 'जागरूकता', details: '500+ लोगों ने रक्तदान के बारे में सीखा' },
        { area: 'जलपान', details: 'सभी दाताओं को केला, जूस, बिस्कुट दिए गए' },
        { area: 'प्रशंसा प्रमाणपत्र', details: 'सभी दाताओं को प्रमाणपत्र वितरित किए गए' }
      ]
    },
    testimonials: {
      title: 'अनुभव और आगे की योजना',
      voiceTitle: 'शिविर की आवाजें',
      items: [
        {
          quote:
            'मैं पिछले 3 वर्षों से रक्तदान कर रहा हूं। लखिल राज वेलफेयर फाउंडेशन का यह शिविर अब तक के सबसे अच्छे आयोजन में से एक था। सब कुछ स्वच्छ था और टीम बहुत सहयोगी थी।',
          author: 'दाता स्वयंसेवक'
        },
        {
          quote:
            'इतने सारे युवाओं को आगे आकर रक्तदान करते देखना प्रेरणादायक है। यह फाउंडेशन वास्तव में समुदाय के लिए सेवा कर रहा है। मैं सभी से अगली बार भाग लेने का आग्रह करता हूं।',
          author: 'सामुदायिक सदस्य'
        },
        {
          quote:
            'इस टीम का हिस्सा बनकर मुझे बहुत खुशी मिलती है। यह जानना कि आज एकत्रित रक्त कल किसी जीवन को बचा सकता है, सबसे बड़ी प्रेरणा है। जय हिंद!',
          author: 'फाउंडेशन स्वयंसेवक'
        }
      ]
    },
    plans: {
      title: 'भविष्य की योजनाएं',
      items: [
        'कई जिलों में तिमाही रक्तदान शिविर आयोजित करना',
        'बेहतर समन्वय के लिए सरकारी अस्पतालों और ब्लड बैंकों के साथ साझेदारी',
        'स्कूलों और कॉलेजों में रक्तदान जागरूकता अभियान शुरू करना',
        'आपातकालीन रक्त अनुरोध के लिए सत्यापित दाता डेटाबेस बनाना',
        'स्वास्थ्य जांच शिविर और शिक्षा सहयोग सहित कल्याण गतिविधियों का विस्तार करना'
      ]
    },
    acknowledgement: {
      title: 'आभार',
      text:
        'हम प्रत्येक दाता, स्वयंसेवक, चिकित्सा विशेषज्ञ और सामुदायिक सदस्य का धन्यवाद करते हैं जिन्होंने इस शिविर को सफल बनाया। साथ मिलकर हम एक स्वस्थ और अधिक संवेदनशील समाज बना रहे हैं।'
    },
    cta: 'अगले शिविर से जुड़ें'
  }
};