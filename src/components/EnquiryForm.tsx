import React, { useState } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { createEnquiryInFirestore } from '../services/firestoreService';
import { buildWhatsAppUrl, isValidKenyanPhone } from '../utils/formatters';

interface EnquiryFormProps {
  enquiryType: 'property' | 'general';
  propertyId?: string;
  propertyTitle?: string;
  agentName?: string;
  agentWhatsapp?: string;
}

export function EnquiryForm({
  enquiryType,
  propertyId = '',
  propertyTitle = '',
  agentName = 'Acacia & Stone Desk',
  agentWhatsapp = '254722482100',
}: EnquiryFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState(
    propertyTitle
      ? `Hello ${agentName}, I would like to request viewing details and title documentation for ${propertyTitle}.`
      : ''
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!isValidKenyanPhone(phone.trim()) && phone.trim().length < 8) {
      setError('Please provide a valid Kenyan phone number (e.g., +254 722 000 000 or 0722 000 000).');
      return;
    }
    if (message.trim().length < 5) {
      setError('Please include a brief message about your enquiry.');
      return;
    }

    setSubmitting(true);
    try {
      const id = await createEnquiryInFirestore({
        enquiryType,
        propertyId,
        propertyTitle,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        preferredDate: preferredDate.trim(),
        message: message.trim(),
      });
      setSubmittedId(id);
      setFullName('');
      setEmail('');
      setPhone('');
      setPreferredDate('');
    } catch (err) {
      console.error(err);
      setError('Unable to submit your enquiry right now. Please try WhatsApp or call us directly.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappHref = buildWhatsAppUrl(
    agentWhatsapp,
    propertyTitle
      ? `Hello ${agentName}, I am enquiring about ${propertyTitle} listed with Acacia & Stone Realty.`
      : 'Hello Acacia & Stone Realty, I would like to speak with an advisor.'
  );

  if (submittedId) {
    return (
      <div className="bg-white border border-[#E4E4E0] rounded-xl p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#0F5132] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-base font-semibold text-[#14171A]">Enquiry Received</h3>
            <p className="mt-1 text-sm text-[#525860] leading-relaxed">
              Reference <span className="font-mono text-[#14171A]">{submittedId}</span> has been
              logged with {agentName}. Our advisory desk responds within 2 business hours.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setSubmittedId(null)}
                className="px-4 py-2 text-xs font-semibold border border-[#E4E4E0] rounded-lg text-[#14171A] hover:bg-[#EFEFED]"
              >
                Send Another Enquiry
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0F5132] text-white rounded-lg hover:bg-[#0B3D25]"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-[#E4E4E0] rounded-xl p-6 space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-[#14171A]">
          {enquiryType === 'property' ? 'Request Viewing & Dossier' : 'Direct Advisory Enquiry'}
        </h3>
        <p className="mt-1 text-xs text-[#525860]">
          Verified response from {agentName}. Kenyan phone (+254 / 07xx) supported.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
          {error}
        </div>
      )}

      <div>
        <label className="block text-xs font-medium text-[#525860] mb-1">Full Name</label>
        <input
          type="text"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="e.g. Kamau Njoroge"
          className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg text-[#14171A] focus:outline-none focus:border-[#0F5132]"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-[#525860] mb-1">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.co.ke"
            className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg text-[#14171A] focus:outline-none focus:border-[#0F5132]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#525860] mb-1">
            Phone / WhatsApp (+254)
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+254 722 000 000"
            className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg text-[#14171A] tabular-nums focus:outline-none focus:border-[#0F5132]"
          />
        </div>
      </div>

      {enquiryType === 'property' && (
        <div>
          <label className="block text-xs font-medium text-[#525860] mb-1">
            Preferred Viewing Date (Optional)
          </label>
          <input
            type="date"
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg text-[#14171A] focus:outline-none focus:border-[#0F5132]"
          />
        </div>
      )}

      <div>
        <label className="block text-xs font-medium text-[#525860] mb-1">Message</label>
        <textarea
          rows={3}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us your preferred viewing window or questions about title, service charge, or lease terms..."
          className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4E0] rounded-lg text-[#14171A] focus:outline-none focus:border-[#0F5132]"
        />
      </div>

      <div className="pt-1 flex flex-col sm:flex-row gap-2.5">
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 py-2.5 px-4 text-sm font-medium text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D25] disabled:opacity-60 transition-colors whitespace-nowrap"
        >
          {submitting ? 'Submitting...' : 'Submit Enquiry'}
        </button>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium text-[#0F5132] bg-[#0F5132]/8 border border-[#0F5132]/25 rounded-lg hover:bg-[#0F5132]/15 transition-colors whitespace-nowrap shrink-0"
        >
          <MessageCircle className="w-4 h-4" />
          WhatsApp
        </a>
      </div>
    </form>
  );
}
