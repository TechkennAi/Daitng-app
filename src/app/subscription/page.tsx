"use client";

import { Button } from "@heroui/react";
import Link from "next/link";
import { HiMicrophone, HiPhone, HiVideoCamera } from "react-icons/hi2";
import { useSession } from "next-auth/react";
import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useToast } from "@/contexts/ToastContext";

export default function SubscriptionPage() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const { warning } = useToast();
  const hasShownRef = useRef(false);

  const isLoggedIn = !!session?.user;

  useEffect(() => {
    if (hasShownRef.current) return;
    const reason = searchParams.get("reason");
    if (reason === "military-hub-pro-required") {
      warning(
        "Pro required for Military Hub",
        "Access to Military Hub features requires an active Pro subscription. Upgrade to continue."
      );
      hasShownRef.current = true;
    }
  }, [searchParams, warning]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      <div className="max-w-4xl mx-auto px-6 lg:px-8 py-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl lg:text-5xl font-bold text-slate-900">Pro Membership</h1>
          <p className="mt-4 text-slate-600 text-lg">
            Unlock premium communication features to build deeper connections.
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mb-8">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900">What you get</h2>
              <p className="text-slate-600 mt-1">One simple plan. All the essentials.</p>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold text-pink-600">₦2,000</div>
              <div className="text-slate-500">per month</div>
            </div>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <li className="flex items-start gap-3 bg-pink-50 rounded-2xl p-4">
              <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center">
                <HiMicrophone className="text-pink-600 w-6 h-6" />
              </div>
              <div>
                <div className="font-semibold text-slate-900">Voice Recording</div>
                <div className="text-slate-600 text-sm">Send personal voice notes to express yourself clearly.</div>
              </div>
            </li>
            <li className="flex items-start gap-3 bg-pink-50 rounded-2xl p-4">
              <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center">
                <HiPhone className="text-pink-600 w-6 h-6" />
              </div>
              <div>
                <div className="font-semibold text-slate-900">Audio Calls</div>
                <div className="text-slate-600 text-sm">Enjoy clear audio calls to connect in real time.</div>
              </div>
            </li>
            <li className="flex items-start gap-3 bg-pink-50 rounded-2xl p-4">
              <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center">
                <HiVideoCamera className="text-pink-600 w-6 h-6" />
              </div>
              <div>
                <div className="font-semibold text-slate-900">Video Calls</div>
                <div className="text-slate-600 text-sm">See each other face-to-face with smooth video calling.</div>
              </div>
            </li>
          </ul>

          <div className="mt-10">
            {isLoggedIn ? (
              <Button
                as={Link}
                href="/payment?planName=Pro&amount=2000"
                size="lg"
                className="w-full bg-gradient-to-r from-pink-600 to-red-600 text-white font-bold py-4 rounded-full hover:from-pink-700 hover:to-red-700 transition-all duration-300 text-lg shadow-lg"
              >
                Upgrade to Pro
              </Button>
            ) : (
              <div className="space-y-4">
                <p className="text-center text-slate-600">
                  Please log in to upgrade.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    as={Link}
                    href="/login"
                    size="lg"
                    className="flex-1 bg-slate-900 text-white font-semibold py-4 rounded-full hover:bg-slate-800 transition-all duration-300"
                  >
                    Log In
                  </Button>
                  <Button
                    as={Link}
                    href="/register"
                    size="lg"
                    variant="bordered"
                    className="flex-1 border-2 border-pink-600 text-pink-600 font-semibold py-4 rounded-full hover:bg-pink-600 hover:text-white transition-all duration-300"
                  >
                    Create Account
                  </Button>
                </div>
              </div>
            )}

            <p className="text-xs text-slate-500 mt-4 text-center">
              Cancel anytime. Pro features are subject to availability in your region.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}