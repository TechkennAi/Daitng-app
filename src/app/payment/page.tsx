"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@heroui/react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import PaystackPop from "@paystack/inline-js";
import { useToast } from "@/contexts/ToastContext";

export default function PaymentPage() {
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const { success: toastSuccess, error: toastError } = useToast();

  const [email, setEmail] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const qpAmount = searchParams.get("amount") || "";
    const qpEmail = searchParams.get("email") || "";
    if (qpAmount) setAmount(qpAmount);
    if (qpEmail) setEmail(qpEmail);
    // Prefill email from session if available and not provided via query
    if (!qpEmail && session?.user?.email) {
      setEmail(session.user.email);
    }
  }, [searchParams, session?.user?.email]);

  const validate = () => {
    setError(null);
    const emailValid = /[^\s@]+@[^\s@]+\.[^\s@]+/.test(email);
    const amountNum = parseFloat(amount);
    if (!emailValid) {
      setError("Please enter a valid email address.");
      return false;
    }
    if (!amount || isNaN(amountNum) || amountNum <= 0) {
      setError("Please enter a valid amount greater than 0.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setSuccess(null);
    try {
      const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;
      if (!publicKey) {
        setError("Paystack public key is not configured. Please set NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY in .env.local.");
        return;
      }

      const planName = searchParams.get("planName") || "Pro";
      const amountNaira = parseFloat(amount);
      const amountKobo = Math.round(amountNaira * 100);

      const paystack = new PaystackPop();
      paystack.newTransaction({
        key: publicKey,
        email,
        amount: amountKobo,
        currency: "NGN",
        metadata: { planName },
        onSuccess: (transaction: any) => {
          setSuccess(`Payment successful. Reference: ${transaction?.reference || "N/A"}`);
          setError(null);
          // Call server to persist payment and activate subscription
          (async () => {
            try {
              const res = await fetch('/api/payment/success', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  reference: transaction?.reference,
                  amount: amountNaira,
                  planId: '1-month',
                  planName,
                }),
              });
              const data = await res.json();
              if (res.ok && data?.success) {
                try { localStorage.setItem('proEnabled', 'true'); } catch {}
                toastSuccess(
                  'Payment Successful',
                  `Your ${planName} plan is now active. Ref: ${transaction?.reference || 'N/A'}`
                );
              } else {
                toastError('Payment Recorded Locally', data?.error || 'Failed to persist subscription on server.');
              }
            } catch (e) {
              toastError('Server Error', 'Could not update subscription on server.');
            }
          })();
        },
        onCancel: () => {
          setError("Payment cancelled by user.");
          toastError("Payment Cancelled", "You cancelled the payment.");
        },
      });
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      <div className="max-w-xl mx-auto px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Payment</h1>
          <p className="text-slate-600 mt-2">Enter your email and amount to proceed.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-xl p-6 border border-slate-200 space-y-5">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-pink-500"
              required
            />
          </div>
          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-slate-700 mb-1">Amount (NGN)</label>
            <input
              id="amount"
              type="number"
              min={"1"}
              step={"0.01"}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="2000"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-pink-500"
              required
            />
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3">
              {error}
            </div>
          )}
          {success && (
            <div className="rounded-xl bg-green-50 border border-green-200 text-green-700 px-4 py-3">
              {success}
            </div>
          )}

          <div className="flex gap-3 items-center">
            <Button
              type="submit"
              isLoading={loading}
              className="flex-1 bg-gradient-to-r from-pink-600 to-red-600 text-white font-bold py-3 rounded-full hover:from-pink-700 hover:to-red-700 transition-all duration-300"
            >
              Pay Now
            </Button>
            <Button
              as={Link}
              href="/subscription"
              variant="bordered"
              className="flex-1 border-2 border-slate-300 text-slate-700 font-semibold py-3 rounded-full hover:bg-slate-50"
            >
              Back to Subscription
            </Button>
          </div>
        </form>

        <p className="text-xs text-slate-500 mt-4 text-center">
          Payments are processed securely via Paystack. Amounts are in Nigerian Naira (NGN).
        </p>
      </div>
    </div>
  );
}