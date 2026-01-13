"use client";

import { Button } from "@heroui/react";
import Link from "next/link";
import { HiSparkles, HiUsers, HiChatBubbleLeftRight, HiHeart } from "react-icons/hi2";
import { IoShieldCheckmark } from "react-icons/io5";
import { GiMilitaryFort, GiMedal } from "react-icons/gi";
import { FaFlag, FaTiktok, FaInstagram, FaFacebook, FaYoutube, FaQuoteLeft, FaCamera, FaEdit, FaRocket, FaGlobe, FaHeart } from "react-icons/fa";
import { useSession } from "next-auth/react";
// ProSubscriptionBanner removed as part of subscription cleanup


export default function Home() {
  const { data: session, status } = useSession();

  // Show loading state while checking authentication
  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-yellow-50 to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-green-700 to-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <GiMilitaryFort className="w-8 h-8 text-white" />
          </div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect authenticated users directly to home page
  if (session) {
    // Use window.location.replace to make home the true homepage
    if (typeof window !== 'undefined') {
      window.location.replace('/home');
    }
    return null;
  }

  // Show landing page for non-authenticated users
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-red-50 to-orange-50 flex flex-col items-center justify-start w-full">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-4 pb-20 w-full">
        <div className="absolute inset-0 bg-gradient-to-r from-pink-500/10 via-red-500/10 to-orange-500/10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center flex flex-col items-center justify-center">
            <div className="flex justify-center items-center mb-8 w-full">
              <div className="relative flex justify-center items-center">
                <div className="w-28 h-28 bg-gradient-to-r from-pink-400 to-pink-600 rounded-full flex items-center justify-center mx-auto shadow-2xl">
                  <HiHeart className="w-14 h-14 text-white animate-pulse" />
                </div>
                <GiMedal className="absolute -top-3 -right-3 w-10 h-10 text-yellow-500 animate-bounce" />
                <HiSparkles className="absolute -bottom-2 -left-2 w-8 h-8 text-pink-500 animate-pulse" />
              </div>
            </div>
            <h1 className="text-5xl lg:text-7xl font-bold mb-6">
              <span className="bg-gradient-to-r from-pink-600 via-red-600 to-orange-600 bg-clip-text text-transparent">
                Find Love in
              </span>
              <br />
              <span className="text-slate-800">Uniform 💕</span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              Where African military hearts unite! 💖 Connect with verified service members who understand your dedication, share your values, and are ready for meaningful relationships. Love knows no borders! 🌍
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
              <Button
                as={Link}
                href="/register"
                size="lg"
                className="bg-gradient-to-r from-pink-600 to-red-600 text-white font-semibold px-10 py-5 rounded-full hover:shadow-2xl hover:scale-105 transition-all duration-300 text-lg"
              >
                💕 Find Your Soulmate
              </Button>
              <Button
                as={Link}
                href="/members"
                variant="bordered"
                size="lg"
                className="border-2 border-pink-600 text-pink-600 font-semibold px-10 py-5 rounded-full hover:bg-pink-600 hover:text-white transition-all duration-300 text-lg"
              >
                🔍 Browse Singles
              </Button>
            </div>
            
            {/* Social Media Links */}
            <div className="flex gap-6 justify-center items-center">
              <Link href="https://www.tiktok.com/@africauniformsingles?_t=ZM-8zaYpWAsATe&_r=1" target="_blank" className="group">
                <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center hover:scale-110 transition-transform duration-300 group-hover:shadow-lg">
                  <FaTiktok className="w-6 h-6 text-white" />
                </div>
              </Link>
              <Link href="https://www.instagram.com/africanuniformsingles?igsh=NXd5azc5Mzl4bzdz" target="_blank" className="group">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center hover:scale-110 transition-transform duration-300 group-hover:shadow-lg">
                  <FaInstagram className="w-6 h-6 text-white" />
                </div>
              </Link>
              <Link href="https://www.facebook.com/africanuniformsingle?mibextid=ZbWKwL" target="_blank" className="group">
                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center hover:scale-110 transition-transform duration-300 group-hover:shadow-lg">
                  <FaFacebook className="w-6 h-6 text-white" />
                </div>
              </Link>
              <Link href="https://youtube.com/@africanuniformsingles?si=VECYNr-T3Cb0y3ml" target="_blank" className="group">
                <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center hover:scale-110 transition-transform duration-300 group-hover:shadow-lg">
                  <FaYoutube className="w-6 h-6 text-white" />
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ProSubscriptionBanner section removed */}

      {/* Success Stories Section */}
      <section className="py-16 bg-white/70 backdrop-blur-sm w-full">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-slate-800 mb-4">
              💕 <span className="bg-gradient-to-r from-pink-600 to-red-600 bg-clip-text text-transparent">Love Stories</span> That Inspire
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Real couples who found their perfect match through African Uniform Singles
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-shadow duration-300">
              <FaQuoteLeft className="w-8 h-8 text-pink-500 mb-4" />
              <p className="text-slate-600 mb-4 italic">
                "I never thought I'd find someone who truly understands military life. Through this platform, I met my soulmate who shares my values and dedication. We're getting married next month!" 💍
              </p>
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-red-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold">A</span>
                </div>
                <div className="ml-3">
                  <p className="font-semibold text-slate-800">Amara & David</p>
                  <p className="text-sm text-slate-500">Nigerian Army & Air Force</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-shadow duration-300">
              <FaQuoteLeft className="w-8 h-8 text-pink-500 mb-4" />
              <p className="text-slate-600 mb-4 italic">
                "Distance meant nothing when we found each other. From Ghana to Kenya, love conquered all. Now we're planning our future together!" 🌍❤️
              </p>
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-red-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold">K</span>
                </div>
                <div className="ml-3">
                  <p className="font-semibold text-slate-800">Kwame & Grace</p>
                  <p className="text-sm text-slate-500">Ghanaian & Kenyan Forces</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-shadow duration-300">
              <FaQuoteLeft className="w-8 h-8 text-pink-500 mb-4" />
              <p className="text-slate-600 mb-4 italic">
                "Finally, a platform that gets us! We connected over our shared experiences and built something beautiful. Thank you for bringing us together!" 🙏💕
              </p>
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-red-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold">M</span>
                </div>
                <div className="ml-3">
                  <p className="font-semibold text-slate-800">Musa & Fatima</p>
                  <p className="text-sm text-slate-500">Chad Military</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-r from-pink-100/50 to-red-100/50 backdrop-blur-sm w-full">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-800 mb-4">
              Powerful Features for <span className="bg-gradient-to-r from-pink-600 to-red-600 bg-clip-text text-transparent">Military Hearts</span> 💖
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Experience the most advanced dating platform designed specifically for African military personnel! 🎯💕
            </p>
          </div>
          
          {/* Main Features Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-6 mx-auto shadow-lg">
                <FaCamera className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-slate-800 mb-4 text-center">📸 Stories & Moments</h3>
              <p className="text-slate-600 text-center leading-relaxed text-sm">
                Share your daily military life through captivating stories! Show your personality, adventures, and authentic moments that disappear after 24 hours. Let your story tell who you are! ✨
              </p>
            </div>
            
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mb-6 mx-auto shadow-lg">
                <FaEdit className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-slate-800 mb-4 text-center">📝 Social Posts</h3>
              <p className="text-slate-600 text-center leading-relaxed text-sm">
                Create engaging posts about your military journey, thoughts, and experiences. Build connections through meaningful content and discover like-minded souls! 💭
              </p>
            </div>
            
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-orange-500 rounded-full flex items-center justify-center mb-6 mx-auto shadow-lg">
                <FaRocket className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-slate-800 mb-4 text-center">🚀 Smart Algorithm</h3>
              <p className="text-slate-600 text-center leading-relaxed text-sm">
                Our AI-powered matching system analyzes compatibility based on military branch, values, location, and personality. Find your perfect match with precision! 🎯
              </p>
            </div>
            
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-teal-500 rounded-full flex items-center justify-center mb-6 mx-auto shadow-lg">
                <HiChatBubbleLeftRight className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-slate-800 mb-4 text-center">💬 Unlimited Chat</h3>
              <p className="text-slate-600 text-center leading-relaxed text-sm">
                Message your matches without limits! Real-time conversations, photo sharing, and voice messages. Communication is the key to lasting love! 💕
              </p>
            </div>
          </div>
          
          {/* Additional Features */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-red-500 rounded-full flex items-center justify-center mb-6 mx-auto shadow-lg">
                <IoShieldCheckmark className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-semibold text-slate-800 mb-4 text-center">💯 Verified Hearts</h3>
              <p className="text-slate-600 text-center leading-relaxed">
                Every profile is military-verified! Connect with real African service members who are serious about finding love. No fake profiles, just genuine hearts! ✨
              </p>
            </div>
            
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center mb-6 mx-auto shadow-lg">
                <FaGlobe className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-semibold text-slate-800 mb-4 text-center">🌍 Pan-African Network</h3>
              <p className="text-slate-600 text-center leading-relaxed">
                Connect across all African nations! From Nigeria to South Africa, Ghana to Kenya - love knows no borders in our military community! 🌍💘
              </p>
            </div>
            
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
              <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full flex items-center justify-center mb-6 mx-auto shadow-lg">
                <FaHeart className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-semibold text-slate-800 mb-4 text-center">💕 Honor & Love</h3>
              <p className="text-slate-600 text-center leading-relaxed">
                Connect with souls who understand duty, honor, and commitment. Build beautiful relationships based on shared values and military pride! 🏅❤️
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-16 bg-gradient-to-r from-emerald-600 to-teal-600 w-full relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative max-w-4xl mx-auto text-center px-6 lg:px-8">
          <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6">
            💰 Affordable Love for Heroes 💰
          </h2>
          <p className="text-xl text-white/95 mb-8 max-w-2xl mx-auto leading-relaxed">
            Premium features at military-friendly pricing! Because heroes deserve love without breaking the bank! 🎖️💕
          </p>
          
          <div className="bg-white/95 backdrop-blur-sm rounded-3xl p-8 shadow-2xl max-w-md mx-auto transform hover:scale-105 transition-all duration-300">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-pink-500 to-red-500 rounded-full mb-4 shadow-lg">
                <span className="text-3xl">💎</span>
              </div>
              <h3 className="text-3xl font-bold text-slate-800 mb-2">Pro Membership</h3>
              <div className="flex items-center justify-center gap-2 mb-4">
                <span className="text-5xl font-bold text-pink-600">$2</span>
                <span className="text-xl text-slate-600">/month</span>
              </div>
              <p className="text-slate-600 text-sm">Billed monthly • Cancel anytime</p>
            </div>
            
            <div className="space-y-3 mb-8">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">✓</span>
                </div>
                <span className="text-slate-700">Unlimited messaging & chat</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">✓</span>
                </div>
                <span className="text-slate-700">See who liked your profile</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">✓</span>
                </div>
                <span className="text-slate-700">Advanced matching algorithm</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">✓</span>
                </div>
                <span className="text-slate-700">Priority profile visibility</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">✓</span>
                </div>
                <span className="text-slate-700">Ad-free experience</span>
              </div>
            </div>
            
            <Button
              as={Link}
              href="/subscription"
              size="lg"
              className="w-full bg-gradient-to-r from-pink-600 to-red-600 text-white font-bold py-4 rounded-full hover:from-pink-700 hover:to-red-700 transition-all duration-300 text-lg shadow-lg"
            >
              🚀 Upgrade to Pro Now
            </Button>
            
            <p className="text-xs text-slate-500 mt-4 text-center">
              💝 Special military discount applied! Regular price $5/month
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-pink-600/95 via-red-600/95 to-orange-600/95 w-full relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative max-w-4xl mx-auto text-center px-6 lg:px-8">
          <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6">
            💕 Ready to Find Your Soulmate? 💕
          </h2>
          <p className="text-xl text-white/95 mb-10 max-w-2xl mx-auto leading-relaxed">
            Join thousands of African military hearts who found their perfect match! Your love story starts with a single click. Don't let your soulmate wait! 💖✨
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button
              as={Link}
              href="/register"
              size="lg"
              className="bg-white text-pink-600 font-bold px-12 py-6 rounded-full hover:bg-pink-50 hover:scale-105 transition-all duration-300 text-lg shadow-2xl"
            >
              💕 Start My Love Journey
            </Button>
            <Button
              as={Link}
              href="/members"
              variant="bordered"
              size="lg"
              className="border-2 border-white text-white font-bold px-12 py-6 rounded-full hover:bg-white hover:text-pink-600 transition-all duration-300 text-lg"
            >
              👀 Browse Hearts
            </Button>
          </div>
          <p className="text-white/80 mt-6 text-sm">
            💍 Over 10,000+ successful military couples found love here! 💍
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="col-span-2">
              <div className="flex items-center mb-4">
                <HiHeart className="w-8 h-8 text-pink-500 mr-2" />
                <span className="text-2xl font-bold">African Uniform Singles</span>
              </div>
              <p className="text-slate-300 mb-6 max-w-md">
                Where African military hearts unite! The premier dating platform connecting verified service members across the continent. 💕
              </p>
              <div className="flex gap-4">
                <Link href="https://www.tiktok.com/@africauniformsingles?_t=ZM-8zaYpWAsATe&_r=1" target="_blank" className="group">
                  <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center hover:bg-black transition-colors duration-300">
                    <FaTiktok className="w-5 h-5 text-white" />
                  </div>
                </Link>
                <Link href="https://www.instagram.com/africanuniformsingles?igsh=NXd5azc5Mzl4bzdz" target="_blank" className="group">
                  <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center hover:bg-gradient-to-r hover:from-purple-500 hover:to-pink-500 transition-all duration-300">
                    <FaInstagram className="w-5 h-5 text-white" />
                  </div>
                </Link>
                <Link href="https://www.facebook.com/africanuniformsingle?mibextid=ZbWKwL" target="_blank" className="group">
                  <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors duration-300">
                    <FaFacebook className="w-5 h-5 text-white" />
                  </div>
                </Link>
                <Link href="https://youtube.com/@africanuniformsingles?si=VECYNr-T3Cb0y3ml" target="_blank" className="group">
                  <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center hover:bg-red-600 transition-colors duration-300">
                    <FaYoutube className="w-5 h-5 text-white" />
                  </div>
                </Link>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-slate-300">
                <li><Link href="/about" className="hover:text-pink-400 transition-colors">About Us</Link></li>
                <li><Link href="/safety" className="hover:text-pink-400 transition-colors">Safety Tips</Link></li>
                <li><Link href="/success-stories" className="hover:text-pink-400 transition-colors">Success Stories</Link></li>
                <li><Link href="/help" className="hover:text-pink-400 transition-colors">Help Center</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Legal</h3>
              <ul className="space-y-2 text-slate-300">
                <li><Link href="/privacy" className="hover:text-pink-400 transition-colors">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-pink-400 transition-colors">Terms of Service</Link></li>
                <li><Link href="/contact" className="hover:text-pink-400 transition-colors">Contact Us</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-8 pt-8 text-center text-slate-400">
            <p>&copy; 2024 African Uniform Singles. Made with 💕 for African Military Personnel.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
