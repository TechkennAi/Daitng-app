"use client";
import React from "react";
import { Card, CardBody, Button, Input } from "@heroui/react";
import { HiEnvelope, HiLockClosed, HiEye, HiEyeSlash } from "react-icons/hi2";
import { FaGoogle } from "react-icons/fa";
import { useForm } from "react-hook-form";
import { loginSchema, LoginSchema } from "@/lib/schemas/LoginSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useToast } from "@/contexts/ToastContext";

const LoginForm = () => {
  const [isVisible, setIsVisible] = React.useState(false);
  const [error, setError] = React.useState<string>('');
  const toggleVisibility = () => setIsVisible(!isVisible);
  const { success, error: showError } = useToast();

  const {
    register,
    handleSubmit,
    formState: { isValid, errors, isSubmitting },
  } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
  });
  
  const onSubmit = async (data: LoginSchema) => {
    setError(''); // Clear previous errors
    try {
      const result = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        console.error('Login failed:', result.error);
        
        // Provide user-friendly error messages based on error type
        switch (result.error) {
          case 'CredentialsSignin':
            setError('Invalid email or password. Please check your credentials and try again.');
            break;
          case 'UserNotFound':
            setError('No account found with this email address. Please register first or check your email.');
            break;
          case 'InvalidCredentials':
            setError('The email or password you entered is incorrect. Please try again.');
            break;
          case 'AccountNotVerified':
            setError('Please verify your email address before signing in.');
            break;
          case 'TooManyAttempts':
            setError('Too many failed login attempts. Please try again later.');
            break;
          default:
            setError('Unable to sign in. Please check your credentials and try again.');
        }
      } else {
        console.log('Login successful');
        success('Login Successful', 'Welcome back! You have been successfully logged in.');
        // Redirect to dashboard or home page
        setTimeout(() => {
          window.location.href = '/';
        }, 1500);
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('A network error occurred. Please check your connection and try again.');
    }
  };

  return (
    <Card className="backdrop-blur-md bg-white/80 border border-white/20 shadow-xl">
      <CardBody className="p-6 sm:p-8">
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-800 mb-3 sm:mb-2 leading-tight">Welcome Back, Hero</h1>
          <p className="text-sm sm:text-base text-slate-600 px-2">Sign in to reconnect with your fellow service members</p>
        </div>
        
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-red-800">{error}</p>
              </div>
            </div>
          </div>
        )}
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 sm:space-y-8">
          <div className="space-y-4 sm:space-y-6">
            <Input
              label="Email Address"
              placeholder="Enter your email"
              variant="bordered"
              size="lg"
              startContent={
                <HiEnvelope className="text-slate-400 pointer-events-none flex-shrink-0 w-5 h-5" />
              }
              classNames={{
                input: "text-slate-900 text-base touch-manipulation",
                inputWrapper: "border-slate-200 hover:border-pink-300 focus-within:border-pink-600 bg-white/80 min-h-[56px]",
                label: "text-slate-600 font-medium text-sm sm:text-base",
              }}
              {...register("email")}
              isInvalid={!!errors.email}
              errorMessage={errors.email?.message}
            />
            
            <Input
              label="Password"
              placeholder="Enter your password"
              variant="bordered"
              size="lg"
              type={isVisible ? "text" : "password"}
              startContent={
                <HiLockClosed className="text-slate-400 pointer-events-none flex-shrink-0 w-5 h-5" />
              }
              endContent={
                <button
                  className="focus:outline-none touch-manipulation min-w-[44px] min-h-[44px] flex items-center justify-center"
                  type="button"
                  onClick={toggleVisibility}
                >
                  {isVisible ? (
                    <HiEyeSlash className="text-slate-400 pointer-events-none w-5 h-5" />
                  ) : (
                    <HiEye className="text-slate-400 pointer-events-none w-5 h-5" />
                  )}
                </button>
              }
              classNames={{
                input: "text-slate-900 text-base touch-manipulation",
                inputWrapper: "border-slate-200 hover:border-pink-300 focus-within:border-pink-600 bg-white/80 min-h-[56px]",
                label: "text-slate-600 font-medium text-sm sm:text-base",
              }}
              {...register("password")}
              isInvalid={!!errors.password}
              errorMessage={errors.password?.message}
            />
          </div>
          
          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-sm sm:text-base text-pink-600 hover:text-pink-700 font-medium transition-colors duration-300 touch-manipulation py-2 px-1"
            >
              Forgot password?
            </Link>
          </div>
          
          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-pink-600 to-red-600 text-white font-semibold py-4 sm:py-3 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all duration-300 touch-manipulation min-h-[56px] text-base sm:text-lg"
            isDisabled={!isValid}
            isLoading={isSubmitting}
            size="lg"
          >
            {isSubmitting ? "Signing In..." : "Sign In"}
          </Button>
        </form>
        
        {/* Divider */}
        <div className="flex items-center my-6 sm:my-8">
          <div className="flex-1 border-t border-slate-200"></div>
          <span className="px-4 text-sm sm:text-base text-slate-500 font-medium">OR</span>
          <div className="flex-1 border-t border-slate-200"></div>
        </div>
        
        {/* Google Sign In */}
        <Button
          onClick={() => signIn('google', { callbackUrl: '/' })}
          className="w-full bg-white border border-slate-200 text-slate-700 font-semibold py-4 sm:py-3 rounded-xl hover:bg-slate-50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300 touch-manipulation min-h-[56px] text-base sm:text-lg"
          startContent={<FaGoogle className="text-red-500 w-5 h-5" />}
          size="lg"
        >
          Continue with Google
        </Button>
      </CardBody>
    </Card>
  );
};

export default LoginForm;
