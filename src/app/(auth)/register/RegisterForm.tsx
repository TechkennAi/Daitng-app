"use client";
import React from "react";
import { Card, CardBody, Button, Input } from "@heroui/react";
import { HiUser, HiEnvelope, HiLockClosed, HiEye, HiEyeSlash } from "react-icons/hi2";
import { FaGoogle } from "react-icons/fa";
import { useForm } from "react-hook-form";
import { registerSchema, RegisterSchema } from "@/lib/schemas/RegisterSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useToast } from "@/contexts/ToastContext";
import { z } from "zod";

const registerWithOtpSchema = registerSchema.extend({
  otp: z.string().length(6, 'OTP must be 6 digits'),
});

type RegisterWithOtpSchema = z.infer<typeof registerWithOtpSchema>;

const RegisterForm = () => {
  const [isVisible, setIsVisible] = React.useState(false);
  const [isVerificationStep, setIsVerificationStep] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [isOtpSent, setIsOtpSent] = React.useState(false);
  const [isOtpVerified, setIsOtpVerified] = React.useState(false);
  const [otpCode, setOtpCode] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const toggleVisibility = () => setIsVisible(!isVisible);
  const { success, error } = useToast();

  const {
    register,
    handleSubmit,
    formState: { isValid, errors, isSubmitting },
    getValues,
    setValue,
  } = useForm<RegisterWithOtpSchema>({
    resolver: zodResolver(isVerificationStep ? registerWithOtpSchema : registerSchema),
    mode: "onTouched",
  });

  const sendOtp = async () => {
    const emailValue = getValues("email");
    const nameValue = getValues("name");
    
    if (!emailValue) {
      error('Validation Error', "Please enter your email address");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          email: emailValue,
          name: nameValue 
        }),
      });

      const result = await response.json();

      if (response.ok) {
        success('OTP Sent', "Verification code sent to your email. If you don't see it, check your Spam/Junk folder.");
        setEmail(emailValue);
        setIsOtpSent(true);
        setIsVerificationStep(true);
      } else {
        error('OTP Error', result.error || "Failed to send verification code");
      }
    } catch (err) {
      error('OTP Error', "An error occurred while sending verification code");
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOtp = async () => {
    if (!otpCode || otpCode.length !== 6) {
      error('Validation Error', "Please enter a valid 6-digit code");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          email,
          otp: otpCode 
        }),
      });

      const result = await response.json();

      if (response.ok) {
        success('Email Verified', "Email verified successfully!");
        setIsOtpVerified(true);
        setValue("otp", otpCode);
      } else {
        error('Verification Error', result.error || "Invalid verification code");
      }
    } catch (err) {
      error('Verification Error', "An error occurred during verification");
    } finally {
      setIsLoading(false);
    }
  };

  const resendOtp = async () => {
    const nameValue = getValues("name");
    
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          email,
          name: nameValue 
        }),
      });

      const result = await response.json();

      if (response.ok) {
        success('Code Resent', "New verification code sent to your email. If missing, check your Spam/Junk folder (Gmail: Promotions tab).");
        setOtpCode(""); // Clear the current OTP input
      } else {
        error('Resend Error', result.error || "Failed to resend verification code");
      }
    } catch (err) {
      error('Resend Error', "An error occurred while resending verification code");
    } finally {
      setIsLoading(false);
    }
  };
  
  const onSubmit = async (data: RegisterWithOtpSchema) => {
    if (!isOtpVerified) {
      error('Verification Required', "Please verify your email first");
      return;
    }

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...data,
          otp: otpCode,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        // Registration successful
        console.log('Registration successful:', result);
        success('Registration Successful', 'Your account has been created successfully! Please sign in.');
        // Redirect to login page after showing success message
        setTimeout(() => {
          window.location.href = '/login';
        }, 1500);
      } else {
        // Handle registration error
        console.error('Registration failed:', result.error);
        error('Registration Failed', result.error || 'Registration failed');
      }
    } catch (err) {
      console.error('Registration error:', err);
      error('Registration Error', 'An error occurred during registration');
    }
  };

  return (
    <Card className="backdrop-blur-md bg-white/80 border border-white/20 shadow-xl">
      <CardBody className="p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Enlist Today</h1>
          <p className="text-slate-600">Join the premier platform for African military personnel</p>
        </div>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-4">
            <Input
              label="Full Name"
              placeholder="Enter your full name"
              variant="bordered"
              startContent={
                <HiUser className="text-slate-400 pointer-events-none flex-shrink-0" />
              }
              classNames={{
                input: "text-slate-900",
                inputWrapper: "border-slate-200 hover:border-pink-300 focus-within:border-pink-600 bg-white/80",
                label: "text-slate-600 font-medium",
              }}
              {...register("name")}
              isInvalid={!!errors.name}
              errorMessage={errors.name?.message}
              isDisabled={isVerificationStep}
            />
            
            <div className="space-y-2">
              <Input
                label="Email Address"
                placeholder="Enter your email"
                variant="bordered"
                startContent={
                  <HiEnvelope className="text-slate-400 pointer-events-none flex-shrink-0" />
                }
                classNames={{
                  input: "text-slate-900",
                  inputWrapper: "border-slate-200 hover:border-pink-300 focus-within:border-pink-600 bg-white/80",
                  label: "text-slate-600 font-medium",
                }}
                {...register("email")}
                isInvalid={!!errors.email}
                errorMessage={errors.email?.message}
                isDisabled={isVerificationStep}
              />
              
              {!isVerificationStep && (
                <Button
                  type="button"
                  onClick={sendOtp}
                  isLoading={isLoading}
                  className="w-full bg-blue-600 text-white font-medium py-2 rounded-lg hover:bg-blue-700 transition-colors duration-300"
                  size="sm"
                >
                  {isLoading ? "Sending..." : "Send Verification Code"}
                </Button>
              )}
            </div>

            {isVerificationStep && (
              <div className="space-y-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="text-center">
                  <p className="text-sm text-blue-800 font-medium">
                    Verification code sent to {email}
                  </p>
                  <p className="text-xs text-blue-600 mt-1">
                    Check your email and enter the 6-digit code below
                  </p>
                  <p className="text-xs text-blue-600 mt-1">
                    If you don't find it, check your Spam/Junk folder. In Gmail, also check the Promotions tab.
                  </p>
                </div>
                
                <Input
                  label="Verification Code"
                  placeholder="Enter 6-digit code"
                  variant="bordered"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  maxLength={6}
                  classNames={{
                    input: "text-slate-900 text-center text-lg font-mono tracking-widest",
                    inputWrapper: "border-blue-200 hover:border-blue-300 focus-within:border-blue-600 bg-white",
                    label: "text-blue-700 font-medium",
                  }}
                />
                
                <div className="flex gap-2">
                  <Button
                    type="button"
                    onClick={verifyOtp}
                    isLoading={isLoading}
                    isDisabled={otpCode.length !== 6}
                    className="flex-1 bg-green-600 text-white font-medium py-2 rounded-lg hover:bg-green-700 transition-colors duration-300"
                    size="sm"
                  >
                    {isLoading ? "Verifying..." : "Verify Code"}
                  </Button>
                  
                  <Button
                    type="button"
                    onClick={() => {
                      setIsVerificationStep(false);
                      setIsOtpSent(false);
                      setIsOtpVerified(false);
                      setOtpCode("");
                    }}
                    variant="bordered"
                    className="border-slate-300 text-slate-600 hover:bg-slate-50"
                    size="sm"
                  >
                    Change Email
                  </Button>
                </div>
                
                {isOtpVerified && (
                  <div className="text-center p-2 bg-green-100 rounded-lg border border-green-200">
                    <p className="text-sm text-green-800 font-medium">
                      ✓ Email verified successfully!
                    </p>
                  </div>
                )}
              </div>
            )}
            
            <Input
              label="Password"
              placeholder="Create a strong password"
              variant="bordered"
              type={isVisible ? "text" : "password"}
              startContent={
                <HiLockClosed className="text-slate-400 pointer-events-none flex-shrink-0" />
              }
              endContent={
                <button
                  className="focus:outline-none"
                  type="button"
                  onClick={toggleVisibility}
                >
                  {isVisible ? (
                    <HiEyeSlash className="text-slate-400 pointer-events-none" />
                  ) : (
                    <HiEye className="text-slate-400 pointer-events-none" />
                  )}
                </button>
              }
              classNames={{
                input: "text-slate-900",
                inputWrapper: "border-slate-200 hover:border-pink-300 focus-within:border-pink-600 bg-white/80",
                label: "text-slate-600 font-medium",
              }}
              {...register("password")}
              isInvalid={!!errors.password}
              errorMessage={errors.password?.message}
              isDisabled={!isOtpVerified && isVerificationStep}
            />
          </div>
          
          <div className="text-sm text-slate-600">
            <p>
              By creating an account, you agree to our{" "}
              <button type="button" className="text-pink-600 hover:text-pink-700 font-medium transition-colors duration-300">
                Terms of Service
              </button>
              {" "}and{" "}
              <button type="button" className="text-pink-600 hover:text-pink-700 font-medium transition-colors duration-300">
                Privacy Policy
              </button>
            </p>
          </div>
          
          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-pink-600 to-red-600 text-white font-semibold py-3 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all duration-300"
            isDisabled={!isValid || (!isOtpVerified && isVerificationStep)}
            isLoading={isSubmitting}
            size="lg"
          >
            {isSubmitting ? "Creating Account..." : "Create Account"}
          </Button>
        </form>
        
        {/* Divider */}
        <div className="flex items-center my-6">
          <div className="flex-1 border-t border-slate-200"></div>
          <span className="px-4 text-sm text-slate-500 font-medium">OR</span>
          <div className="flex-1 border-t border-slate-200"></div>
        </div>
        
        {/* Google Sign Up */}
        <Button
          onClick={() => signIn('google', { callbackUrl: '/' })}
          className="w-full bg-white border border-slate-200 text-slate-700 font-semibold py-3 rounded-xl hover:bg-slate-50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300"
          startContent={<FaGoogle className="text-red-500" />}
          size="lg"
        >
          Continue with Google
        </Button>
      </CardBody>
    </Card>
  );
};

export default RegisterForm;
