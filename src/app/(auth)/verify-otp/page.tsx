'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { Button } from '@heroui/react';
import { Input } from '@heroui/react';
import { Card, CardBody, CardHeader } from '@heroui/react';
import { Alert } from '@heroui/react';

const verifyOtpSchema = z.object({
  otp: z.string().min(6, 'OTP must be 6 digits').max(6, 'OTP must be 6 digits')
});

type VerifyOtpForm = z.infer<typeof verifyOtpSchema>;

export default function VerifyOtpPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [canResend, setCanResend] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<VerifyOtpForm>({
    resolver: zodResolver(verifyOtpSchema)
  });

  useEffect(() => {
    // Get email and token from session storage
    const storedEmail = sessionStorage.getItem('resetEmail');
    const storedToken = sessionStorage.getItem('resetToken');
    
    if (!storedEmail || !storedToken) {
      router.push('/forgot-password');
      return;
    }
    
    setEmail(storedEmail);
    setToken(storedToken);
    
    // Start countdown for resend
    setCountdown(60);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setCanResend(true);
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [router]);

  const onSubmit = async (data: VerifyOtpForm) => {
    setIsLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          otp: data.otp
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage(result.message);
        // Store the new token for password reset
        if (result.resetToken) {
          sessionStorage.setItem('resetToken', result.resetToken);
          // Redirect to reset password page
          setTimeout(() => {
            router.push('/reset-password');
          }, 1500);
        }
      } else {
        setError(result.error || 'Invalid OTP');
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!canResend) return;
    
    setIsLoading(true);
    setError('');
    setMessage('');
    
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage('New OTP sent to your email');
        if (result.token) {
          sessionStorage.setItem('resetToken', result.token);
          setToken(result.token);
        }
        // Reset countdown
        setCanResend(false);
        setCountdown(60);
        const timer = setInterval(() => {
          setCountdown((prev) => {
            if (prev <= 1) {
              setCanResend(true);
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        setError(result.error || 'Failed to resend OTP');
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-rose-50 to-red-50 px-4">
      <div className="w-full max-w-md">
        <Card className="shadow-xl">
          <CardHeader className="flex flex-col items-center pb-6">
            <div className="text-4xl mb-4">💌</div>
            <h1 className="text-2xl font-bold text-gray-900">Verify Your Email</h1>
            <p className="text-gray-600 text-center mt-2">
              We've sent a 6-digit code to
            </p>
            <p className="text-pink-600 font-medium">{email}</p>
            <p className="text-gray-500 text-center mt-1 text-sm">
              If you can't find it, check your Spam/Junk folder. In Gmail, also check the Promotions tab.
            </p>
          </CardHeader>
          
          <CardBody className="pt-0">
            {message && (
              <Alert color="success" className="mb-4">
                {message}
              </Alert>
            )}
            
            {error && (
              <Alert color="danger" className="mb-4">
                {error}
              </Alert>
            )}
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <Input
                {...register('otp')}
                type="text"
                label="Verification Code"
                placeholder="Enter 6-digit code"
                variant="bordered"
                maxLength={6}
                isInvalid={!!errors.otp}
                errorMessage={errors.otp?.message}
                startContent={
                  <svg
                    className="w-4 h-4 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                }
                className="text-center text-lg tracking-widest"
              />
              
              <Button
                type="submit"
                size="lg"
                className="w-full bg-gradient-to-r from-pink-600 to-red-600 text-white font-semibold py-3 rounded-xl hover:shadow-lg hover:scale-[1.02] transition-all duration-300"
                isLoading={isLoading}
                disabled={isLoading}
              >
                {isLoading ? 'Verifying...' : 'Verify Code'}
              </Button>
            </form>
            
            <div className="mt-6 text-center">
              <p className="text-gray-600 mb-2">
                Didn't receive the code?
              </p>
              <p className="text-gray-500 text-sm mb-2">
                Please check your Spam/Junk folder. On Gmail, look under the Promotions tab.
              </p>
              
              {canResend ? (
                <Button
                  variant="light"
                  className="text-pink-600 hover:text-pink-700"
                  onClick={handleResendOtp}
                  disabled={isLoading}
                >
                  Resend Code
                </Button>
              ) : (
                <p className="text-gray-500">
                  Resend in {countdown} seconds
                </p>
              )}
            </div>
            
            <div className="mt-4 text-center">
              <Link 
                href="/forgot-password" 
                className="text-pink-600 hover:text-pink-700 font-medium"
              >
                ← Back to forgot password
              </Link>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}