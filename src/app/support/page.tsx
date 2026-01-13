"use client";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { useState } from "react";
import { HelpCircle, Mail, Phone, MessageCircle } from "lucide-react";

export default function SupportPage() {
  const { data: session, status } = useSession();
  const [formData, setFormData] = useState({
    subject: '',
    priority: 'Medium',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  if (status === "loading") {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    redirect("/login");
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const response = await fetch('/api/customer-care', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: session?.user?.email,
          name: session?.user?.name,
          subject: formData.subject,
          priority: formData.priority,
          message: formData.message,
        }),
      });

      if (response.ok) {
        setSubmitStatus('success');
        setFormData({ subject: '', priority: 'Medium', message: '' });
      } else {
        setSubmitStatus('error');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <HelpCircle className="text-purple-600" size={32} />
          <h1 className="text-3xl font-bold text-gray-900">Customer Care</h1>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6">
          {/* Contact Options */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Contact Us</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                <Mail className="text-purple-600" size={20} />
                <div>
                  <h3 className="font-medium text-gray-700">Email Support</h3>
                  <p className="text-sm text-gray-500">support@africanuniformdating.com</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                <Phone className="text-purple-600" size={20} />
                <div>
                  <h3 className="font-medium text-gray-700">Phone Support</h3>
                  <p className="text-sm text-gray-500">+1 (555) 123-4567</p>
                  <p className="text-xs text-gray-400">Mon-Fri 9AM-6PM EST</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                <MessageCircle className="text-purple-600" size={20} />
                <div>
                  <h3 className="font-medium text-gray-700">Live Chat</h3>
                  <p className="text-sm text-gray-500">Available 24/7</p>
                </div>
              </div>
            </div>
          </div>

          {/* FAQ Section */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Frequently Asked Questions</h2>
            <div className="space-y-4">
              <div className="border-b pb-3">
                <h3 className="font-medium text-gray-700 mb-1">How do I update my profile?</h3>
                <p className="text-sm text-gray-500">Go to 'My Profile' from the navigation menu to edit your information and photos.</p>
              </div>
              
              <div className="border-b pb-3">
                <h3 className="font-medium text-gray-700 mb-1">How do I delete my account?</h3>
                <p className="text-sm text-gray-500">Contact our support team via email or phone to request account deletion.</p>
              </div>
              
              <div className="border-b pb-3">
                <h3 className="font-medium text-gray-700 mb-1">How do I report inappropriate behavior?</h3>
                <p className="text-sm text-gray-500">Use the report button on user profiles or contact our support team immediately.</p>
              </div>
              
              <div>
                <h3 className="font-medium text-gray-700 mb-1">How do I change my subscription?</h3>
                <p className="text-sm text-gray-500">Visit Account Settings or contact support to modify your subscription plan.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white rounded-lg shadow-md p-6 mt-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Send us a Message</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            {submitStatus === 'success' && (
              <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
                Your message has been sent successfully! We'll get back to you soon.
              </div>
            )}
            
            {submitStatus === 'error' && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                There was an error sending your message. Please try again.
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                <select 
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  required
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                >
                  <option value="">Select a subject</option>
                  <option value="General Inquiry">General Inquiry</option>
                  <option value="Technical Issue">Technical Issue</option>
                  <option value="Account Problem">Account Problem</option>
                  <option value="Billing Question">Billing Question</option>
                  <option value="Report User">Report User</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                <select 
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <textarea 
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                required
                rows={5} 
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                placeholder="Please describe your issue or question in detail..."
              ></textarea>
            </div>
            
            <button 
              type="submit"
              disabled={isSubmitting}
              className="bg-gradient-to-r from-green-700 to-yellow-600 text-white font-medium px-6 py-2 rounded-full hover:shadow-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}