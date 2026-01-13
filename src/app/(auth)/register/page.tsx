"use client";
import React from "react";
import RegisterForm from "./RegisterForm";
import Link from "next/link";
import { GiMilitaryFort } from "react-icons/gi";
import { FaHeart } from "react-icons/fa";

const RegisterPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-red-50 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md sm:max-w-lg">
        {/* Logo Section */}
        <div className="text-center mb-6 sm:mb-8">
          <Link href="/" className="inline-flex items-center gap-3 sm:gap-4 group touch-manipulation">
            <div className="relative">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-r from-pink-600 to-red-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <GiMilitaryFort className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
              </div>
              <FaHeart className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 text-pink-500 animate-pulse" />
            </div>
            <span className="text-xl sm:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-pink-600 to-red-600 bg-clip-text text-transparent leading-tight">
              African Uniform Dating
            </span>
          </Link>
        </div>
        
        {/* Register Form */}
        <RegisterForm />
        
        {/* Sign In Link */}
        <div className="text-center mt-6 sm:mt-8">
          <p className="text-sm sm:text-base text-slate-600">
            Already have an account?{" "}
            <Link 
              href="/login" 
              className="text-pink-600 hover:text-pink-700 font-medium transition-colors duration-300 touch-manipulation py-1 px-1"
            >
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
