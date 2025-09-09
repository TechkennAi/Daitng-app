"use client";

import { Button } from "@heroui/react";
import Link from "next/link";
import { HiSparkles, HiUsers, HiChatBubbleLeftRight } from "react-icons/hi2";
import { IoShieldCheckmark } from "react-icons/io5";
import { GiMilitaryFort, GiMedal } from "react-icons/gi";
import { FaFlag } from "react-icons/fa";
import { useSession } from "next-auth/react";
import Dashboard from "@/components/Dashboard";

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

  // Redirect authenticated users directly to members page
  if (session) {
    // Use window.location.replace to make members the true homepage
    if (typeof window !== 'undefined') {
      window.location.replace('/members');
    }
    return null;
  }

  // Show landing page for non-authenticated users
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-yellow-50 to-red-50 flex flex-col items-center justify-start w-full">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32 w-full">
        <div className="absolute inset-0 bg-gradient-to-r from-green-700/10 via-yellow-600/10 to-red-600/10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center flex flex-col items-center justify-center">
            <div className="flex justify-center items-center mb-8 w-full">
              <div className="relative flex justify-center items-center">
                <div className="w-24 h-24 bg-gradient-to-r from-green-700 to-yellow-600 rounded-full flex items-center justify-center mx-auto">
                  <GiMilitaryFort className="w-12 h-12 text-white" />
                </div>
                <GiMedal className="absolute -top-2 -right-2 w-8 h-8 text-yellow-500 animate-pulse" />
              </div>
            </div>
            <h1 className="text-6xl lg:text-7xl font-bold mb-6">
              <span className="bg-gradient-to-r from-green-700 via-yellow-600 to-red-600 bg-clip-text text-transparent">
                Connect with
              </span>
              <br />
              <span className="text-slate-800">African Military</span>
            </h1>
            <p className="text-xl text-slate-600 mb-12 max-w-3xl mx-auto leading-relaxed">
              The premier dating platform for African military personnel. Connect with verified service members who share your values of honor, duty, and commitment to serving your country.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button
                as={Link}
                href="/register"
                size="lg"
                className="bg-gradient-to-r from-green-700 to-yellow-600 text-white font-semibold px-8 py-4 rounded-full hover:shadow-xl hover:scale-105 transition-all duration-300"
              >
                Join the Mission
              </Button>
              <Button
                as={Link}
                href="/members"
                variant="bordered"
                size="lg"
                className="border-2 border-green-700 text-green-700 font-semibold px-8 py-4 rounded-full hover:bg-green-700 hover:text-white transition-all duration-300"
              >
                Browse Personnel
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white/50 backdrop-blur-sm w-full">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-800 mb-4">
              Why Choose <span className="bg-gradient-to-r from-green-700 to-yellow-600 bg-clip-text text-transparent">UniformConnect</span>?
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Built specifically for African military personnel seeking meaningful connections with those who share their values and commitment.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-r from-green-700 to-yellow-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <IoShieldCheckmark className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-semibold text-slate-800 mb-4">Military Verified</h3>
              <p className="text-slate-600 leading-relaxed">
                Every military profile is manually verified to ensure authentic connections with real service members across Africa.
              </p>
            </div>
            <div className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-r from-yellow-600 to-red-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <FaFlag className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-semibold text-slate-800 mb-4">Service-Based Matching</h3>
              <p className="text-slate-600 leading-relaxed">
                Our advanced algorithm considers military background, values, and lifestyle to find compatible matches within the African military community.
              </p>
            </div>
            <div className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-r from-red-600 to-green-700 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <HiChatBubbleLeftRight className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-semibold text-slate-800 mb-4">Honor & Respect</h3>
              <p className="text-slate-600 leading-relaxed">
                Built on military values of honor, respect, and integrity. Connect with those who understand duty and commitment.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 w-full">
        <div className="max-w-4xl mx-auto text-center px-6 lg:px-8">
          <div className="bg-gradient-to-r from-green-700 to-yellow-600 rounded-3xl p-12 text-white">
            <h2 className="text-4xl font-bold mb-6">
              Ready to Find Your Battle Buddy for Life?
            </h2>
            <p className="text-xl mb-8 opacity-90">
              Join African military personnel who have found meaningful connections through UniformConnect. Your fellow hero awaits.
            </p>
            <Button
              as={Link}
              href="/register"
              size="lg"
              className="bg-white text-green-700 font-semibold px-8 py-4 rounded-full hover:shadow-xl hover:scale-105 transition-all duration-300"
            >
              Enlist Today
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
