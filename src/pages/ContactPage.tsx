import React from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm';
import { KenyaPropertyMap } from '../components/KenyaPropertyMap';
import { useRealEstate } from '../context/RealEstateContext';
import { buildWhatsAppUrl } from '../utils/formatters';

export function ContactPage() {
  const { properties } = useRealEstate();

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl pb-10">
        <p className="text-xs font-medium tracking-wider uppercase text-[#0F5132]">
          Client Advisory Desk
        </p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#14171A]">
          Contact Acacia &amp; Stone Realty
        </h1>
        <p className="mt-4 text-base text-[#525860] leading-relaxed">
          Visit our Westlands or Karen advisory offices, arrange a private property tour, or reach
          our Kenyan team directly via WhatsApp or telephone.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E4E4E0] rounded-xl p-6 space-y-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#14171A]">
                Nairobi Offices
              </h2>
              <p className="mt-1 text-xs text-[#525860]">
                In-person consultations available Monday through Saturday by appointment.
              </p>
            </div>

            <div className="space-y-4 text-sm text-[#14171A]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#0F5132] shrink-0 mt-1" />
                <div>
                  <div className="font-semibold">Westlands Head Office</div>
                  <div className="text-[#525860]">
                    4th Floor, Riverside Green Suites, Riverside Drive, Nairobi
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#0F5132] shrink-0 mt-1" />
                <div>
                  <div className="font-semibold">Karen Private Client Desk</div>
                  <div className="text-[#525860]">
                    Karen Hardy Courtyard, Lang’ata South Road, Nairobi
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-2 border-t border-[#E4E4E0]">
                <Phone className="w-4 h-4 text-[#0F5132] shrink-0 mt-1" />
                <div className="tabular-nums">
                  <div className="font-semibold">+254 722 482 100</div>
                  <div className="text-xs text-[#525860]">Direct Nairobi Advisory Line</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#0F5132] shrink-0 mt-1" />
                <div>
                  <div className="font-semibold">advisory@acaciaandstone.co.ke</div>
                  <div className="text-xs text-[#525860]">General &amp; Diplomatic Leasing</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#0F5132] shrink-0 mt-1" />
                <div>
                  <div className="font-semibold">Mon – Sat · 8:30 AM – 5:30 PM EAT</div>
                  <div className="text-xs text-[#525860]">Sunday viewings by prior arrangement</div>
                </div>
              </div>
            </div>

            <a
              href={buildWhatsAppUrl(
                '254722482100',
                'Hello Acacia & Stone Realty, I would like to schedule a consultation.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D25] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Message Us on WhatsApp
            </a>
          </div>

          <KenyaPropertyMap
            properties={properties.slice(0, 4)}
            onOpenProperty={(id) => {
              window.location.hash = `#/property/${id}`;
            }}
            heightClass="h-[280px]"
          />
        </div>

        <div className="lg:col-span-7">
          <EnquiryForm enquiryType="general" />
        </div>
      </div>
    </div>
  );
}
