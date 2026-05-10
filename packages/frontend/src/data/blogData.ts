export interface BlogPost {
  id: number;
  title: string;
  category: string;
  date: string;
  image: string;
  description: string;
  content: string;
  featured?: boolean;
}

export const categories = ['All', 'Education', 'Career', 'Health', 'Environment', 'Women Empowerment'];

export 

  const blogPosts: BlogPost[] = [
    {
      id: 1,
      title: 'Donate Blood, Save Lives',
      category: 'Health',
      date: 'February 15,2026',
      image: '/images/1775275637316.png',
      description: 'The Foundation organized a large-scale Blood Donation & Community Welfare Camp (रक्तदान और सामुदायिक कल्याण शिविर) in February 2026. The camp was held in an open community ground, making it accessible to all members of society. Medical professionals supervised the entire donation process ensuring complete safety and hygiene standards were maintained.',
      content: 'Full blog content here...',
      featured: true
    },
    {
      id: 2,
      title: 'Donate Blood, Save Lives',
      category: 'Health',
      date: 'February 15,2026',
      image: '/images/blood-donation.jpg',
      description: 'The Foundation organized a large-scale Blood Donation & Community Welfare Camp (रक्तदान और सामुदायिक कल्याण शिविर) in February 2026. The camp was held in an open community ground, making it accessible to all members of society. Medical professionals supervised the entire donation process ensuring complete safety and hygiene standards were maintained.',
      content: 'Full blog content here...'
    },
    {
      id: 3,
      title: 'Our Stall at the University of Delhi',
      category: 'Career',
      date: 'Dec 2024',
      image: '/images/stall.jpeg',
      description: 'We are excited to share that our team from Lakhil Raj Welfare Foundation successfully set up a stall at the University of Delhi. This opportunity allowed us to connect with a diverse group of students, faculty members, and visitors, and to spread awareness about our mission and ongoing initiatives.At our stall, we introduced people to the work we are doing in areas such as education, social welfare, and community development. We had meaningful conversations with students who showed great interest in volunteering, internships, and contributing to social change. It was inspiring to see such enthusiasm and willingness among the youth to be a part of something impactful.We also shared information about our current projects and future plans, encouraging people to join us in our journey towards creating a better and more inclusive society. The response we received was overwhelming, and it motivated us to continue working harder.We sincerely thank everyone who visited our stall, supported us, and showed interest in our work. Together, we can make a difference.',
      content: 'Full blog content here...'
    },
    {
      id: 4,
      title: 'The Power of Volunteers',
      category: 'Women Empowerment',
      date: 'Nov 2024',
      image: '/images/Power-of-volunteer.jpeg',
      description: 'Volunteers are the backbone of any successful organization. Their dedication, passion, and selfless efforts drive real change in society. At Lakhil Raj Welfare Foundation, we believe that every volunteer brings unique energy and ideas that help us grow stronger and create a greater impact.The power of volunteers lies not just in the work they do, but in the intention behind it. Whether it is teaching underprivileged children, organizing events, or spreading awareness, every small effort contributes to a larger purpose. Volunteers inspire communities, build connections, and become the voice for those who are unheard.What makes volunteering truly powerful is that it transforms both the giver and the receiver. While communities benefit from support and care, volunteers gain valuable experiences, skills, and a deeper understanding of real-world challenges.We are proud of our volunteers who continuously work with dedication and compassion. Their efforts remind us that change does not require big resources—just a willing heart and the courage to act,',
      content: 'Full blog content here...'
    },
    {
      id: 5,
      title: 'Women Leading Change in Villages ',
      category: 'Women Empowerment',
      date: 'Nov 2024',
      image: '/images/Women-Leading-Change-in-Villages .jpeg',
      description: 'Women are not just the backbone of rural communities—they are powerful agents of change. Across villages, women are stepping forward to lead, inspire, and transform lives.From managing households to running businesses, from educating children to participating in local governance, rural women are breaking barriers every day. With access to education, skills, and opportunities, they are creating a ripple effect of development in their communities.Empowered women uplift entire villages. They promote better health, ensure education for future generations, and contribute to economic growth. When women lead, communities become stronger, more inclusive, and more sustainable.',
      content: 'At Lakhil Raj Welfare Foundation, we are committed to empowering women through education, skill development, and leadership opportunities. Because when a woman rises, the whole village rises with her.<br>Let’s support women. Let’s support change.'
    },
    {
      id: 6,
      title: 'Building Future Leaders ',
      category: 'Youth Empowerment',
      date: 'Oct 2024',
      image: '/images/Building.jpeg',
      description: 'Youth empowerment is not just about education—it is about providing the right skills, confidence, and platform to grow. Skills like communication, digital literacy, leadership, and problem-solving are essential in today’s world. When young people are equipped with these skills, they become self-reliant and capable of contributing to society.One of the major challenges faced by youth is the lack of awareness and direction. Many talented individuals are unable to move forward simply because they do not have access to the right mentorship or opportunities. This is where organizations like Lakhil Raj Welfare Foundation step in.At Lakhil Raj Welfare Foundation, we are committed to empowering youth through skill development programs, workshops, and volunteer opportunities. We aim to create a supportive environment where young minds can explore their potential and build a better future.When youth are empowered, they don’t just improve their own lives—they uplift entire communities.“Today’s youth are not just the future—they are the present driving change.”',
      content: 'Youth are the driving force of any nation. Their energy, creativity, and passion have the power to shape a better future. However, many young individuals, especially in rural areas, lack proper guidance, opportunities, and resources to reach their full potential.'
    },
    {
      id: 7,
      title: 'Bridging the Rural Gap ',
      category: 'Education',
      date: 'Oct 2024',
      image: '/images/images.jpg',
      description: 'The situation becomes even more difficult for girls, who are often deprived of education due to social and economic barriers. Without education, children are unable to break the cycle of poverty and build a better future for themselves.Education is not just about learning to read and write—it is about gaining knowledge, building confidence, and creating opportunities. An educated individual can contribute positively to society and inspire others to grow.At Lakhil Raj Welfare Foundation, we believe that every child deserves the right to education. We work towards spreading awareness, supporting underprivileged children, and creating opportunities for learning and growth.By focusing on education, we are not just helping individuals—we are building stronger communities and a brighter future for the nation.“Education is not a privilege—it is a basic right.”',
      content: 'Education is one of the most powerful tools for transforming lives. Yet, in many rural areas, access to quality education remains a major challenge. Lack of proper infrastructure, shortage of teachers, and low awareness among families often prevent children from going to school.'
    },
      ];