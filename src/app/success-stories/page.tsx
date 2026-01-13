'use client';

import Link from 'next/link';
import { HiHeart, HiArrowLeft, HiStar } from 'react-icons/hi2';
import Image from 'next/image';

export default function SuccessStoriesPage() {
  const stories = [
    {
      id: 1,
      names: "Captain Amara & Lieutenant Kwame",
      countries: "Ghana & Nigeria",
      story: "We met through African Uniform Singles while I was stationed in Accra and Kwame was in Lagos. Despite the distance, we connected over our shared values and love for service. After 8 months of video calls and messages, we finally met in person. Now we're planning our wedding for next year!",
      duration: "Together for 14 months",
      emoji: "🇬🇭💕🇳🇬"
    },
    {
      id: 2,
      names: "Sergeant Fatima & Corporal Ahmed",
      countries: "Morocco & Algeria",
      story: "As a female sergeant, I found it difficult to meet someone who understood the demands of military life. Ahmed not only understood but shared the same dedication to service. Our first date was at a military museum - perfect for us! We've been inseparable ever since.",
      duration: "Married for 6 months",
      emoji: "🇲🇦❤️🇩🇿"
    },
    {
      id: 3,
      names: "Major Thandiwe & Captain Sipho",
      countries: "South Africa",
      story: "Both of us were focused on our careers and had given up on finding love. African Uniform Singles changed that. We discovered we were stationed just 50km apart! Our shared experiences in the SANDF brought us together, and now we're expecting our first child.",
      duration: "Engaged after 10 months",
      emoji: "🇿🇦💍"
    },
    {
      id: 4,
      names: "Lieutenant Aisha & Sergeant David",
      countries: "Kenya & Uganda",
      story: "Long-distance relationships are tough, but when you find your soulmate, distance becomes just a number. We spent months getting to know each other through the platform before meeting at the border. Now David has transferred to Kenya, and we're planning our traditional wedding.",
      duration: "Together for 18 months",
      emoji: "🇰🇪💕🇺🇬"
    },
    {
      id: 5,
      names: "Colonel Mariam & Major Hassan",
      countries: "Egypt & Sudan",
      story: "At our age and rank, we thought finding love was impossible. African Uniform Singles proved us wrong. We bonded over our leadership experiences and shared vision for Africa's future. Our wedding was attended by officers from across the continent!",
      duration: "Married for 1 year",
      emoji: "🇪🇬👑🇸🇩"
    },
    {
      id: 6,
      names: "Private Zara & Corporal Emmanuel",
      countries: "Senegal & Mali",
      story: "We were both new to military service and feeling overwhelmed. Finding each other on the platform gave us not just love, but also a support system. We help each other through the challenges of military life while building our future together.",
      duration: "Together for 8 months",
      emoji: "🇸🇳💝🇲🇱"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-red-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-pink-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center">
              <HiHeart className="w-8 h-8 text-pink-500 mr-2" />
              <span className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-red-600 bg-clip-text text-transparent">
                African Uniform Singles
              </span>
            </Link>
            <Link 
              href="/"
              className="flex items-center text-pink-600 hover:text-pink-700 font-medium transition-colors"
            >
              <HiArrowLeft className="w-4 h-4 mr-1" />
              Back to Home
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-pink-600 to-red-600 bg-clip-text text-transparent mb-6">
            Success Stories
          </h1>
          <p className="text-xl text-gray-700 leading-relaxed mb-8">
            Real love stories from African military couples who found each other through our platform. 💕
          </p>
          <div className="bg-gradient-to-r from-pink-100 to-rose-100 rounded-2xl p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">10,000+ Couples Connected</h2>
            <p className="text-lg text-gray-700">
              Across 54 African countries, love knows no borders when hearts are united in service.
            </p>
          </div>
        </div>
      </section>

      {/* Success Stories */}
      <main className="max-w-6xl mx-auto px-6 lg:px-8 pb-20">
        <div className="grid gap-8">
          {stories.map((story, index) => (
            <div key={story.id} className={`bg-white rounded-2xl shadow-xl p-8 lg:p-12 ${index % 2 === 1 ? 'lg:ml-12' : 'lg:mr-12'}`}>
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{story.names}</h3>
                  <p className="text-pink-600 font-semibold">{story.countries}</p>
                  <p className="text-gray-600">{story.duration}</p>
                </div>
                <div className="text-4xl">{story.emoji}</div>
              </div>
              
              <blockquote className="text-gray-700 leading-relaxed text-lg italic border-l-4 border-pink-300 pl-6">
                "{story.story}"
              </blockquote>
              
              <div className="flex items-center mt-6">
                {[...Array(5)].map((_, i) => (
                  <HiStar key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                ))}
                <span className="ml-2 text-gray-600">Verified Couple</span>
              </div>
            </div>
          ))}
        </div>

        {/* Statistics Section */}
        <div className="mt-20 bg-white rounded-2xl shadow-xl p-8 lg:p-12">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Our Impact Across Africa</h2>
          
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div className="p-6">
              <div className="text-4xl font-bold text-pink-600 mb-2">10,000+</div>
              <div className="text-gray-700">Couples Connected</div>
            </div>
            <div className="p-6">
              <div className="text-4xl font-bold text-rose-600 mb-2">54</div>
              <div className="text-gray-700">African Countries</div>
            </div>
            <div className="p-6">
              <div className="text-4xl font-bold text-red-600 mb-2">2,500+</div>
              <div className="text-gray-700">Marriages</div>
            </div>
            <div className="p-6">
              <div className="text-4xl font-bold text-pink-600 mb-2">98%</div>
              <div className="text-gray-700">Satisfaction Rate</div>
            </div>
          </div>
        </div>

        {/* Testimonials */}
        <div className="mt-16 grid md:grid-cols-2 gap-8">
          <div className="bg-gradient-to-br from-pink-100 to-rose-100 rounded-2xl p-8">
            <h3 className="text-xl font-bold text-gray-900 mb-4">What Our Members Say</h3>
            <blockquote className="text-gray-700 italic mb-4">
              "This platform understands military life like no other. The verification process made me feel safe, and the community is incredibly supportive."
            </blockquote>
            <cite className="text-pink-600 font-semibold">- Captain Sarah, Nigerian Army</cite>
          </div>
          
          <div className="bg-gradient-to-br from-rose-100 to-red-100 rounded-2xl p-8">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Military Families</h3>
            <blockquote className="text-gray-700 italic mb-4">
              "We've built not just a marriage, but a military family. Our children are proud of both their parents' service to Africa."
            </blockquote>
            <cite className="text-red-600 font-semibold">- Major & Mrs. Okonkwo, Ghana Armed Forces</cite>
          </div>
        </div>

        {/* Call to Action */}
        <div className="mt-16 text-center bg-gradient-to-r from-pink-600 to-red-600 rounded-2xl p-12 text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to Write Your Love Story?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of African military personnel who have found love through our platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/register"
              className="bg-white text-pink-600 font-semibold px-8 py-4 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all duration-300"
            >
              💕 Start Your Journey
            </Link>
            <Link 
              href="/about"
              className="border-2 border-white text-white font-semibold px-8 py-4 rounded-xl hover:bg-white hover:text-pink-600 transition-all duration-300"
            >
              Learn More About Us
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}