'use client';

import Image from 'next/image';
import { useState, useEffect } from "react";
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';

import bloodDonation from '../assets/blood-donation.jpg';

export default function EventPage() {

  const [reviews, setReviews] = useState([]);
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState(5);
  const [user, setUser] = useState(null); // 👈 logged-in user

  // // Load reviews + user
  // useEffect(() => {
  //   const storedReviews = JSON.parse(localStorage.getItem("reviews") || "[]");
  //   setReviews(storedReviews);

  //   const storedUser = JSON.parse(localStorage.getItem("user"));
  //   setUser(storedUser);
  // }, []);

  // // Submit
  // const handleSubmit = (e) => {
  //   e.preventDefault();

  //   if (!user) {
  //     alert("Please login first");
  //     return;
  //   }

  //   const newReview = {
  //     name: user.name, // 👈 auto name
  //     message,
  //     rating,
  //   };

  //   const updated = [...reviews, newReview];

  //   setReviews(updated);
  //   localStorage.setItem("reviews", JSON.stringify(updated));

  //   setMessage("");
  //   setRating(5);
  // };

  const galleryItems: any[] = [
    // {
    //   id: 1,
    //   image: '/images/blood-donation.jpg',
    //   category: 'Events',
    //   title: 'Blood Donation Camp',
    //   content:
    //     'Lakhil Raj Welfare Foundation Organize a successful blood donation drive by emphasizing that one donation can save up to three lives, focusing on themes of community, altruism, and saving lives. Promote the event using catchy slogans like "Give Blood, Give Hope," and provide clear details on eligibility, preparation (hydration/healthy meal), and the quick, safe process',
    //   date: 'Feb 2026',
    // },
    // {
    //   id: 2,
    //   image: '/images/food.jpg',
    //   category: 'Health',
    //   title: 'Food Donation ',
    //   content:
    //     'Organize a successful NGO food donation drive by collecting staples or holding a virtual fundraiser, targeting community hubs like schools and offices. Use compelling, empathetic messaging emphasizing that small donations create massive impact, providing sustenance to vulnerable children, elderly, and families while fighting hunger',
    //   date: 'May 2026',
    // },
  ];
  const messages = [
  { name: "Rahul Sharma", text: "Bahut acha event tha, mujhe participate karke acha laga." },
  { name: "Priya Verma", text: "Food donation drive ne kaafi logon ki help ki. Great work!" },
  { name: "Amit Singh", text: "Blood donation camp well organized tha." },
  { name: "Neha Gupta", text: "Volunteers bahut helpful the." },
  { name: "Ravi Kumar", text: "Amazing initiative for society." },
  { name: "Sneha Joshi", text: "Mujhe yeh NGO ka kaam bahut pasand aaya." },
];

  return (
    <>
      <Header />

      {/* Events */}
      <div className="p-6 flex flex-wrap justify-center gap-6">
  {galleryItems.map((item) => (
    <div
      key={item.id}
      className="w-full max-w-sm bg-white dark:bg-[#112F2B] rounded-xl shadow-md overflow-hidden"
    >
            <div className="relative w-full h-48">
              <Image
                src={item.image}
                alt={item.title}
                fill
                className="object-cover"
              />
            </div>

            <div className="p-4">
              <h3 className="text-lg font-semibold text-[#111827] dark:text-white">
                {item.title}
              </h3>

              <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mt-2">
                {item.content}
              </p>

              <p className="text-xs text-gray-400 mt-2">
                {item.date}
              </p>
            </div>
          </div>
        ))}
      </div>
      
      <div className="px-6 py-10 bg-gray-100 dark:bg-[#0D1F1C] text-center">
  <h2 className="text-2xl font-bold text-[#111827] dark:text-white mb-4">
    Together for a Better Tomorrow
  </h2>

  <p className="max-w-3xl mx-auto text-[#4B5563] dark:text-[#9CA3AF]">
   "At Lakhil Raj Welfare Foundation, we believe that true progress happens when the community comes together to support its own. Awareness is the first step toward lasting change."
We are reaching out to call upon every citizen, volunteer, and community member to join hands in building a stronger, healthier, and more empathetic society.

  </p>

  <h3 className="text-xl font-semibold mt-6 text-[#111827] dark:text-white">
    Empowerment through Education
  </h3>

  <p className="max-w-3xl mx-auto mt-2 text-[#4B5563] dark:text-[#9CA3AF]">
    Education is not just about literacy; it is the empowerment to make informed choices. We urge everyone to support the education of children, especially the underprivileged.
Skill Development for Independence: Our foundation believes working women and youth are the backbone of change. We encourage you to support skill-building initiatives that help individuals stand on their own feet.
Health and Hygiene Awareness: A healthy community is a productive community. Let’s raise awareness about sanitation, personal health, and the importance of mental wellness.
Caring for the Vulnerable: Let us ensure our senior citizens live with dignity and that no child is left without a future.
Environmental Responsibility: Protecting our environment is not a choice; it is our duty. Small actions like planting trees and reducing plastic use make a huge difference.
  </p>
  <h3 className="text-xl font-semibold mt-6 text-[#111827] dark:text-white">
    Our Pledge
  </h3>
  <p className="max-w-3xl mx-auto mt-2 text-[#4B5563] dark:text-[#9CA3AF]">
To provide resources and guidance, but we need YOU to be the change.
"We may not be able to help everyone—but together, we can help someone."
  </p>
<h3 className="text-xl font-semibold mt-6 text-[#111827] dark:text-white">
    Get Involved
  </h3>
  <p className="max-w-3xl mx-auto mt-2 text-[#4B5563] dark:text-[#9CA3AF]">
Spread Awareness. Empower Lives.
Warm regards,
Lakhil Raj Welfare Foundation
Let's Create a Happier Place To Live In.
  </p>
</div>

    
<div className="px-6 py-10 bg-gray-100 dark:bg-[#0D1F1C] text-center">
<h1 className="text-2xl font-bold text-[#111827] dark:text-white mb-4">
   Reviews
  </h1>
  
<div className="px-6 py-10 bg-gray-100 dark:bg-[#0D1F1C]">
  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
    
    {messages.map((msg, index) => (
      <div
        key={index}
        className="bg-white dark:bg-[#112F2B] p-4 rounded-xl shadow-md"
      >
        <h3 className="text-lg font-semibold text-[#111827] dark:text-white">
          {msg.name}
        </h3>

        <p className="text-[#4B5563] dark:text-[#9CA3AF] mt-2">
          {msg.text}
        </p>
      </div>
    ))}

  </div>
</div>
</div>
      
      <Footer />
    </>
  );
}
