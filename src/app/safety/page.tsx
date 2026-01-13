'use client';

import Link from 'next/link';
import { HiHeart, HiArrowLeft, HiShieldCheck, HiExclamationTriangle, HiEye, HiChatBubbleLeft } from 'react-icons/hi2';

export default function SafetyTipsPage() {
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
            Safety Tips
          </h1>
          <p className="text-xl text-gray-700 leading-relaxed">
            Your safety is our priority. Stay protected while finding love. 🛡️
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 lg:px-8 pb-20">
        <div className="bg-white rounded-2xl shadow-xl p-8 lg:p-12">
          <div className="prose prose-lg max-w-none">
            
            {/* Online Safety */}
            <section className="mb-12">
              <div className="flex items-center mb-6">
                <HiShieldCheck className="w-8 h-8 text-pink-600 mr-3" />
                <h2 className="text-3xl font-semibold text-gray-900">Online Safety</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-pink-50 rounded-xl p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">🔒 Protect Your Personal Information</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• Never share your full name, address, or phone number in your profile</li>
                    <li>• Don't reveal your military unit, base location, or deployment details</li>
                    <li>• Keep financial information private</li>
                    <li>• Use the platform's messaging system initially</li>
                  </ul>
                </div>
                
                <div className="bg-rose-50 rounded-xl p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">🚩 Recognize Red Flags</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• Requests for money or financial assistance</li>
                    <li>• Pressure to move conversations off the platform quickly</li>
                    <li>• Inconsistent stories about military service</li>
                    <li>• Refusal to video chat or meet in person</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Communication Safety */}
            <section className="mb-12">
              <div className="flex items-center mb-6">
                <HiChatBubbleLeft className="w-8 h-8 text-pink-600 mr-3" />
                <h2 className="text-3xl font-semibold text-gray-900">Communication Safety</h2>
              </div>
              
              <div className="bg-gradient-to-r from-pink-100 to-rose-100 rounded-xl p-8 mb-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">💬 Safe Messaging Practices</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-pink-600 mb-2">DO:</h4>
                    <ul className="space-y-1 text-gray-700">
                      <li>• Use the platform's built-in messaging</li>
                      <li>• Ask questions about their military experience</li>
                      <li>• Trust your instincts</li>
                      <li>• Report suspicious behavior</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-red-600 mb-2">DON'T:</h4>
                    <ul className="space-y-1 text-gray-700">
                      <li>• Share intimate photos</li>
                      <li>• Give out personal contact information too quickly</li>
                      <li>• Send money or gifts</li>
                      <li>• Ignore warning signs</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            {/* Meeting in Person */}
            <section className="mb-12">
              <div className="flex items-center mb-6">
                <HiEye className="w-8 h-8 text-pink-600 mr-3" />
                <h2 className="text-3xl font-semibold text-gray-900">Meeting in Person</h2>
              </div>
              
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-pink-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">📍 Choose Safe Locations</h3>
                  <ul className="space-y-2 text-gray-700 text-sm">
                    <li>• Meet in public places</li>
                    <li>• Choose busy restaurants or cafes</li>
                    <li>• Avoid isolated locations</li>
                    <li>• Consider military-friendly venues</li>
                  </ul>
                </div>
                
                <div className="bg-rose-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">👥 Tell Someone</h3>
                  <ul className="space-y-2 text-gray-700 text-sm">
                    <li>• Inform a friend or family member</li>
                    <li>• Share your location</li>
                    <li>• Set check-in times</li>
                    <li>• Have an exit strategy</li>
                  </ul>
                </div>
                
                <div className="bg-red-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">🚗 Transportation</h3>
                  <ul className="space-y-2 text-gray-700 text-sm">
                    <li>• Drive yourself or use rideshare</li>
                    <li>• Don't let them pick you up</li>
                    <li>• Have your own way home</li>
                    <li>• Keep your car keys with you</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Military-Specific Safety */}
            <section className="mb-12">
              <div className="flex items-center mb-6">
                <HiExclamationTriangle className="w-8 h-8 text-pink-600 mr-3" />
                <h2 className="text-3xl font-semibold text-gray-900">Military-Specific Safety</h2>
              </div>
              
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">⚠️ Beware of Military Romance Scams</h3>
                <p className="text-gray-700 mb-4">
                  Scammers often impersonate military personnel. Be especially cautious of:
                </p>
                <ul className="space-y-2 text-gray-700">
                  <li>• Claims of being deployed in remote locations without internet</li>
                  <li>• Requests for money for "emergency leave" or "communication fees"</li>
                  <li>• Stories about needing funds to return home</li>
                  <li>• Inability to video chat due to "military restrictions"</li>
                </ul>
              </div>
              
              <div className="bg-green-50 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">✅ Verify Military Status</h3>
                <ul className="space-y-2 text-gray-700">
                  <li>• Ask specific questions about military life</li>
                  <li>• Look for inconsistencies in their stories</li>
                  <li>• Real military personnel can video chat</li>
                  <li>• Military members don't need money for leave or communication</li>
                </ul>
              </div>
            </section>

            {/* Reporting and Support */}
            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">🚨 Reporting and Support</h2>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-red-50 rounded-xl p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">Report Suspicious Activity</h3>
                  <p className="text-gray-700 mb-4">
                    If you encounter suspicious behavior, inappropriate content, or potential scams:
                  </p>
                  <ul className="space-y-2 text-gray-700">
                    <li>• Use the report button on profiles or messages</li>
                    <li>• Contact our support team immediately</li>
                    <li>• Block the user if necessary</li>
                    <li>• Don't engage further with suspicious accounts</li>
                  </ul>
                </div>
                
                <div className="bg-blue-50 rounded-xl p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">Get Help</h3>
                  <p className="text-gray-700 mb-4">
                    Our support team is here to help:
                  </p>
                  <ul className="space-y-2 text-gray-700">
                    <li>• 24/7 customer support</li>
                    <li>• Safety resources and guidance</li>
                    <li>• Assistance with reporting</li>
                    <li>• Emergency support when needed</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Emergency Contacts */}
            <section className="bg-red-100 rounded-xl p-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">🆘 Emergency Contacts</h2>
              <p className="text-gray-700 mb-4">
                If you're in immediate danger, contact local emergency services. For non-emergency safety concerns:
              </p>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Platform Support:</h3>
                  <p className="text-gray-700">Use the in-app reporting system or contact us through our Help Center</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Scam Reporting:</h3>
                  <p className="text-gray-700">Report military romance scams to local authorities and our platform</p>
                </div>
              </div>
            </section>

            <div className="mt-12 text-center">
              <p className="text-gray-600 mb-6">
                Remember: Your safety is more important than any potential relationship. Trust your instincts.
              </p>
              <Link 
                href="/contact"
                className="inline-block bg-gradient-to-r from-pink-600 to-red-600 text-white font-semibold px-8 py-3 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all duration-300"
              >
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}