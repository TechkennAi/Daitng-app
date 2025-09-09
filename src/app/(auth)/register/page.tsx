"use client";
import React from "react";
import RegisterForm from "./RegisterForm";
import Link from "next/link";
import { GiMilitaryFort, GiMedal } from "react-icons/gi";

const RegisterPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-yellow-50 to-red-50 flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-md">
        {/* Logo Section */}
        <div className="text-center mb-6 sm:mb-8">
          <Link href="/" className="inline-flex items-center gap-2 sm:gap-3 group">
            <div className="relative">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-green-700 to-yellow-600 rounded-xl sm:rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <GiMilitaryFort className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
              </div>
              <GiMedal className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 text-yellow-500 animate-pulse" />
            </div>
            <span className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-green-700 to-yellow-600 bg-clip-text text-transparent leading-tight">
              African Uniform Dating
            </span>
          </Link>
        </div>
        
        {/* Register Form */}
        <RegisterForm />
        
        {/* Sign In Link */}
        <div className="text-center mt-4 sm:mt-6">
          <p className="text-sm sm:text-base text-slate-600">
            Already have an account?{" "}
            <Link 
              href="/login" 
              className="text-green-700 hover:text-green-800 font-medium transition-colors duration-300"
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
