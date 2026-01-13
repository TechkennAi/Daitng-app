"use client"

import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardBody, CardHeader, Input } from '@heroui/react';
import toast from 'react-hot-toast';
import { useEffect } from 'react';



const schema = z.object({
    email: z.string().email("Invalid email address"),
    amount: z
        .number()
        .min(100, "Minimum amount is 100")
        .max(1000000, "Maximum amount is 1000000")
});
type FormData = z.infer<typeof schema>;

export default function PayStackPayment() {
    const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || "";

    if (!publicKey) {
        toast.error("PayStack public key is not set");
    }

    const { 
        register,
        handleSubmit,
        formState: { errors }, 
        reset, 
        watch } = useForm<FormData>({
            resolver: zodResolver(schema)
        });

        const email = watch('email');
        const amount = watch('amount');

        const loadPaystackScript = () => new Promise<void>((resolve, reject) => {
            if (typeof window === 'undefined') return reject(new Error('Window not available'));
            if ((window as any).PaystackPop) return resolve();
            const script = document.createElement('script');
            script.src = 'https://js.paystack.co/v1/inline.js';
            script.async = true;
            script.onload = () => resolve();
            script.onerror = () => reject(new Error('Failed to load Paystack script'));
            document.body.appendChild(script);
        });

        useEffect(() => {
            loadPaystackScript().catch(() => {});
        }, []);

        const handlePaystackPayment = async () => {
            if (!publicKey) {
                toast.error('PayStack public key is not set');
                return;
            }
            if (!email || typeof amount !== 'number' || isNaN(amount)) {
                toast.error('Please enter a valid email and amount');
                return;
            }
            if (amount < 100) {
                toast.error('Minimum amount is ₦100');
                return;
            }

            try {
                await loadPaystackScript();
                const PaystackPop = (window as any).PaystackPop;
                if (!PaystackPop) {
                    toast.error('Paystack is unavailable');
                    return;
                }

                const handler = PaystackPop.setup({
                    key: publicKey,
                    email,
                    amount: amount * 100,
                    currency: 'NGN',
                    metadata: {
                        custom_fields: [
                            { display_name: 'Email', variable_name: 'email', value: email },
                            { display_name: 'Amount', variable_name: 'amount', value: amount }
                        ]
                    },
                    callback: async (response: any) => {
                        try {
                            const res = await fetch('/api/payment/success', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                    reference: response.reference,
                                    amount,
                                    planId: 'basic',
                                    planName: 'Basic Plan'
                                })
                            });
                            if (res.ok) {
                                toast.success('Payment successful!');
                            } else {
                                toast.error('Payment successful but failed to update subscription. Please contact support.');
                            }
                        } catch (err) {
                            console.error('Error updating subscription:', err);
                            toast.error('Payment successful but failed to update subscription. Please contact support.');
                        }
                        reset({ email: '', amount: undefined });
                    },
                    onClose: () => {
                        toast.error('Payment cancelled');
                    }
                });
                handler.openIframe();
            } catch (e) {
                console.error(e);
                toast.error('Payment failed');
            }
        };

    return (
        <div className="flex justify-center items-center min-h-screen bg-gray-100">
            <Card className='w-full max-w-md shadow-xl bg-white p-6'>
                <CardHeader className='text-center py-6'>
                    <h2 className='text-2xl font-bold text-gray-800'>Pay with PayStack</h2>
                </CardHeader>
                <CardBody>
                    <div className='flex flex-col space-y-4 text-gray-600'>
                        <Input
                            {...register('email')}
                            label='Email Address'
                            type='email'
                            variant='faded'
                            size='lg'
                            isRequired
                        />
                        {errors.email && <p className='text-sm text-red-500'>{errors.email.message}</p>}
                        <Input
                            {...register('amount', { valueAsNumber: true })}
                            label='Amount (NGN)'
                            type='number'
                            variant='faded'
                            size='lg'
                            isRequired
                        />
                        {errors.amount && <p className='text-sm text-red-500'>{errors.amount.message}</p>}
                   {email && amount !== undefined && (
                    <button
                        onClick={handlePaystackPayment}
                        className='bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-600 transition-colors duration-200'
                    >
                        Pay Now
                    </button>
                   )}
                    </div>
                </CardBody>
            </Card>

        </div>
    )
}
