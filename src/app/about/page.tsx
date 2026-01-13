'use client';

import Link from 'next/link';
import { HiHeart, HiArrowLeft, HiShieldCheck, HiUsers, HiGlobeAlt } from 'react-icons/hi2';

export default function AboutUsPage() {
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
            About African Uniform Singles
          </h1>
          <p className="text-xl text-gray-700 leading-relaxed">
            Connecting hearts across the African continent, one uniform at a time. 💕
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 lg:px-8 pb-20">
        <div className="bg-white rounded-2xl shadow-xl p-8 lg:p-12 mb-12">
          <div className="prose prose-lg max-w-none">
            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Our Mission</h2>
              <p className="text-gray-700 leading-relaxed text-lg">
                African Uniform Singles is dedicated to bringing together the brave men and women who serve in Africa's military forces. We understand the unique challenges faced by military personnel in finding meaningful relationships, and we've created a safe, secure platform where service members can connect with like-minded individuals who share their values of honor, duty, and commitment.
              </p>
            </section>

            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Why We Exist</h2>
              <p className="text-gray-700 leading-relaxed text-lg mb-6">
                Military life can be demanding, with deployments, relocations, and irregular schedules making it difficult to maintain relationships. Traditional dating platforms often don't understand the unique lifestyle and values of military personnel. That's where we come in.
              </p>
              <p className="text-gray-700 leading-relaxed text-lg">
                We created African Uniform Singles specifically for the African military community, providing a platform where service members can find partners who understand and appreciate their dedication to serving their countries.
              </p>
            </section>

            <div className="grid md:grid-cols-3 gap-8 mb-12">
              <div className="text-center p-6 bg-pink-50 rounded-xl">
                <HiShieldCheck className="w-12 h-12 text-pink-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Verified Profiles</h3>
                <p className="text-gray-700">
                  All military personnel are verified to ensure authenticity and safety for our community.
                </p>
              </div>
              <div className="text-center p-6 bg-rose-50 rounded-xl">
                <HiUsers className="w-12 h-12 text-rose-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Community Focus</h3>
                <p className="text-gray-700">
                  Built specifically for African military personnel who understand the military lifestyle.
                </p>
              </div>
              <div className="text-center p-6 bg-red-50 rounded-xl">
                <HiGlobeAlt className="w-12 h-12 text-red-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Pan-African</h3>
                <p className="text-gray-700">
                  Connecting military hearts across all African nations and beyond.
                </p>
              </div>
            </div>

            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Our Values</h2>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-xl font-semibold text-pink-600 mb-3">🛡️ Safety & Security</h3>
                  <p className="text-gray-700 leading-relaxed">
                    We prioritize the safety and security of our members with robust verification processes and privacy protection.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-pink-600 mb-3">🤝 Respect & Honor</h3>
                  <p className="text-gray-700 leading-relaxed">
                    We foster a community built on mutual respect, understanding the sacrifices made by military personnel.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-pink-600 mb-3">💕 Authentic Connections</h3>
                  <p className="text-gray-700 leading-relaxed">
                    We facilitate genuine relationships based on shared values and understanding of military life.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-pink-600 mb-3">🌍 Unity Across Africa</h3>
                  <p className="text-gray-700 leading-relaxed">
                    We celebrate the diversity of African military forces while bringing them together in love.
                  </p>
                </div>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Success Stories</h2>
              <div className="bg-gradient-to-r from-pink-100 to-rose-100 rounded-xl p-8">
                <p className="text-lg text-gray-700 leading-relaxed italic mb-4">
                  "Over 10,000+ military couples have found love through our platform. From Nigeria to South Africa, from Kenya to Ghana, love knows no borders when hearts are united in service."
                </p>
                <p className="text-pink-600 font-semibold">- The African Uniform Singles Team</p>
              </div>
            </section>

            <section>
              <h2 className="text-3xl font-semibold text-gray-900 mb-6">Join Our Community</h2>
              <p className="text-gray-700 leading-relaxed text-lg mb-8">
                Whether you're actively serving, a veteran, or someone who appreciates the military lifestyle, African Uniform Singles welcomes you to join our growing community of love and respect.
              </p>
              <div className="text-center">
                <Link 
                  href="/register"
                  className="inline-block bg-gradient-to-r from-pink-600 to-red-600 text-white font-semibold px-8 py-4 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all duration-300 text-lg"
                >
                  💕 Start Your Love Story Today
                </Link>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}