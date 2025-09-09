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

const RegisterForm = () => {
  const [isVisible, setIsVisible] = React.useState(false);
  const toggleVisibility = () => setIsVisible(!isVisible);
  const { success, error } = useToast();

  const {
    register,
    handleSubmit,
    formState: { isValid, errors, isSubmitting },
  } = useForm<RegisterSchema>({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
  });
  
  const onSubmit = async (data: RegisterSchema) => {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok) {
        // Registration successful
        console.log('Registration successful:', result);
        // TODO: Redirect to login page or auto-login
        window.location.href = '/login';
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
      <CardBody className="p-4 sm:p-6 lg:p-8">
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-2">Enlist Today</h1>
          <p className="text-sm sm:text-base text-slate-600">Join the premier platform for African military personnel</p>
        </div>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6">
          <div className="space-y-3 sm:space-y-4">
            <Input
              label="Full Name"
              placeholder="Enter your full name"
              variant="bordered"
              startContent={
                <HiUser className="text-slate-400 pointer-events-none flex-shrink-0" />
              }
              classNames={{
                input: "text-slate-700",
                inputWrapper: "border-slate-200 hover:border-green-300 focus-within:border-green-700 bg-white/50",
                label: "text-slate-600 font-medium",
              }}
              {...register("name")}
              isInvalid={!!errors.name}
              errorMessage={errors.name?.message}
            />
            
            <Input
              label="Email Address"
              placeholder="Enter your email"
              variant="bordered"
              startContent={
                <HiEnvelope className="text-slate-400 pointer-events-none flex-shrink-0" />
              }
              classNames={{
                input: "text-slate-700",
                inputWrapper: "border-slate-200 hover:border-green-300 focus-within:border-green-700 bg-white/50",
                label: "text-slate-600 font-medium",
              }}
              {...register("email")}
              isInvalid={!!errors.email}
              errorMessage={errors.email?.message}
            />
            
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
                input: "text-slate-700",
                inputWrapper: "border-slate-200 hover:border-green-300 focus-within:border-green-700 bg-white/50",
                label: "text-slate-600 font-medium",
              }}
              {...register("password")}
              isInvalid={!!errors.password}
              errorMessage={errors.password?.message}
            />
          </div>
          
          <div className="text-xs sm:text-sm text-slate-600">
            <p>
              By creating an account, you agree to our{" "}
              <button type="button" className="text-green-700 hover:text-green-800 font-medium transition-colors duration-300">
                Terms of Service
              </button>
              {" "}and{" "}
              <button type="button" className="text-green-700 hover:text-green-800 font-medium transition-colors duration-300">
                Privacy Policy
              </button>
            </p>
          </div>
          
          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-green-700 to-yellow-600 text-white font-semibold py-2 sm:py-3 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all duration-300"
            isDisabled={!isValid}
            isLoading={isSubmitting}
            size="md"
          >
            {isSubmitting ? "Creating Account..." : "Create Account"}
          </Button>
        </form>
        
        {/* Divider */}
        <div className="flex items-center my-4 sm:my-6">
          <div className="flex-1 border-t border-slate-200"></div>
          <span className="px-3 sm:px-4 text-xs sm:text-sm text-slate-500 font-medium">OR</span>
          <div className="flex-1 border-t border-slate-200"></div>
        </div>
        
        {/* Google Sign Up */}
        <Button
          onClick={() => signIn('google', { callbackUrl: '/' })}
          className="w-full bg-white border border-slate-200 text-slate-700 font-semibold py-2 sm:py-3 rounded-xl hover:bg-slate-50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300"
          startContent={<FaGoogle className="text-red-500 w-4 h-4 sm:w-5 sm:h-5" />}
          size="md"
        >
          Continue with Google
        </Button>
      </CardBody>
    </Card>
  );
};

export default RegisterForm;
