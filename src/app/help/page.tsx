'use client';

import Link from 'next/link';
import { HiHeart, HiArrowLeft, HiQuestionMarkCircle, HiChatBubbleLeft, HiShieldCheck, HiUser } from 'react-icons/hi2';
import { useState } from 'react';

export default function HelpCenterPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const faqs = [
    {
      id: 1,
      question: "How do I verify my military status?",
      answer: "To verify your military status, upload a clear photo of your military ID (with sensitive information blurred), service certificate, or official military documentation. Our verification team reviews submissions within 24-48 hours."
    },
    {
      id: 2,
      question: "Is my personal information safe?",
      answer: "Yes, we use military-grade encryption to protect your data. We never share your personal information with third parties, and you control what information is visible on your profile."
    },
    {
      id: 3,
      question: "How does the matching system work?",
      answer: "Our algorithm considers your military branch, location, interests, values, and preferences to suggest compatible matches. You can also browse profiles and use filters to find specific criteria."
    },
    {
      id: 4,
      question: "Can I use the platform while deployed?",
      answer: "Absolutely! Our platform is designed with military personnel in mind. You can access it from anywhere with internet connection, and we understand the unique challenges of military schedules."
    },
    {
      id: 5,
      question: "What if I encounter a fake profile?",
      answer: "Report any suspicious profiles immediately using the report button. We have a zero-tolerance policy for fake profiles and investigate all reports within 24 hours."
    },
    {
      id: 6,
      question: "How much does the service cost?",
      answer: "Basic membership is free and includes profile creation, browsing, and limited messaging. Premium membership offers unlimited messaging, advanced search filters, and priority customer support."
    },
    {
      id: 7,
      question: "Can veterans join the platform?",
      answer: "Yes! We welcome both active military personnel and veterans from all African armed forces. Your service to your country makes you part of our community."
    },
    {
      id: 8,
      question: "How do I delete my account?",
      answer: "You can delete your account anytime from your settings page. All your data will be permanently removed within 30 days, except for information required for legal compliance."
    }
  ];

  const helpCategories = [
    {
      icon: HiUser,
      title: "Account & Profile",
      description: "Help with account setup, profile verification, and profile management",
      topics: ["Creating your profile", "Verification process", "Privacy settings", "Account deletion"]
    },
    {
      icon: HiChatBubbleLeft,
      title: "Messaging & Matching",
      description: "Learn about our matching system and messaging features",
      topics: ["How matching works", "Sending messages", "Video chat features", "Blocking users"]
    },
    {
      icon: HiShieldCheck,
      title: "Safety & Security",
      description: "Stay safe while using our platform",
      topics: ["Safety tips", "Reporting users", "Privacy protection", "Scam prevention"]
    },
    {
      icon: HiQuestionMarkCircle,
      title: "Technical Support",
      description: "Get help with technical issues and platform features",
      topics: ["Login problems", "App issues", "Payment support", "Feature requests"]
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
            Help Center
          </h1>
          <p className="text-xl text-gray-700 leading-relaxed mb-8">
            Get the support you need to make the most of your African Uniform Singles experience. 🤝
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <input
                type="text"
                placeholder="Search for help topics..."
                className="w-full px-6 py-4 text-lg border-2 border-pink-200 rounded-xl focus:border-pink-500 focus:outline-none"
              />
              <button className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-gradient-to-r from-pink-600 to-red-600 text-white px-6 py-2 rounded-lg hover:shadow-lg transition-all duration-300">
                Search
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Help Categories */}
      <section className="max-w-6xl mx-auto px-6 lg:px-8 pb-12">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Browse Help Topics</h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {helpCategories.map((category, index) => {
            const IconComponent = category.icon;
            return (
              <div key={index} className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
                <div className="flex items-center mb-4">
                  <IconComponent className="w-8 h-8 text-pink-600 mr-3" />
                  <h3 className="text-lg font-semibold text-gray-900">{category.title}</h3>
                </div>
                <p className="text-gray-600 mb-4">{category.description}</p>
                <ul className="space-y-2">
                  {category.topics.map((topic, topicIndex) => (
                    <li key={topicIndex} className="text-sm text-pink-600 hover:text-pink-700 cursor-pointer">
                      • {topic}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="max-w-4xl mx-auto px-6 lg:px-8 pb-12">
        <div className="bg-white rounded-2xl shadow-xl p-8 lg:p-12">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Frequently Asked Questions</h2>
          
          <div className="space-y-4">
            {faqs.map((faq) => (
              <div key={faq.id} className="border border-gray-200 rounded-xl overflow-hidden">
                <button
                  className="w-full px-6 py-4 text-left bg-gray-50 hover:bg-gray-100 transition-colors duration-200 flex items-center justify-between"
                  onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)}
                >
                  <span className="font-semibold text-gray-900">{faq.question}</span>
                  <span className={`transform transition-transform duration-200 ${openFaq === faq.id ? 'rotate-180' : ''}`}>
                    ▼
                  </span>
                </button>
                {openFaq === faq.id && (
                  <div className="px-6 py-4 bg-white border-t border-gray-200">
                    <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Support */}
      <section className="max-w-6xl mx-auto px-6 lg:px-8 pb-20">
        <div className="bg-gradient-to-r from-pink-600 to-red-600 rounded-2xl p-8 lg:p-12 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">Still Need Help?</h2>
          <p className="text-xl mb-8 opacity-90">
            Our support team is here 24/7 to assist you with any questions or concerns.
          </p>
          
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white/10 rounded-xl p-6">
              <HiChatBubbleLeft className="w-8 h-8 mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Live Chat</h3>
              <p className="text-sm opacity-90 mb-4">Get instant help from our support team</p>
              <button className="bg-white text-pink-600 px-4 py-2 rounded-lg font-semibold hover:shadow-lg transition-all duration-300">
                Start Chat
              </button>
            </div>
            
            <div className="bg-white/10 rounded-xl p-6">
              <HiQuestionMarkCircle className="w-8 h-8 mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Email Support</h3>
              <p className="text-sm opacity-90 mb-4">Send us a detailed message</p>
              <Link 
                href="/contact"
                className="inline-block bg-white text-pink-600 px-4 py-2 rounded-lg font-semibold hover:shadow-lg transition-all duration-300"
              >
                Contact Us
              </Link>
            </div>
            
            <div className="bg-white/10 rounded-xl p-6">
              <HiShieldCheck className="w-8 h-8 mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Safety Center</h3>
              <p className="text-sm opacity-90 mb-4">Learn about staying safe online</p>
              <Link 
                href="/safety"
                className="inline-block bg-white text-pink-600 px-4 py-2 rounded-lg font-semibold hover:shadow-lg transition-all duration-300"
              >
                Safety Tips
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="max-w-4xl mx-auto px-6 lg:px-8 pb-20">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">Quick Links</h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Getting Started</h3>
              <ul className="space-y-2 text-pink-600">
                <li><Link href="/register" className="hover:text-pink-700">• Create Your Profile</Link></li>
                <li><Link href="/about" className="hover:text-pink-700">• About Our Platform</Link></li>
                <li><Link href="/safety" className="hover:text-pink-700">• Safety Guidelines</Link></li>
                <li><Link href="/success-stories" className="hover:text-pink-700">• Success Stories</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Legal & Privacy</h3>
              <ul className="space-y-2 text-pink-600">
                <li><Link href="/terms" className="hover:text-pink-700">• Terms of Service</Link></li>
                <li><Link href="/privacy" className="hover:text-pink-700">• Privacy Policy</Link></li>
                <li><Link href="/contact" className="hover:text-pink-700">• Contact Information</Link></li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}