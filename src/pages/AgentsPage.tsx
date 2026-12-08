import React from 'react';
import { ArrowRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { AppRoute } from '../components/Navbar';
import { SafeImage } from '../components/SafeImage';
import { useRealEstate } from '../context/RealEstateContext';
import { buildWhatsAppUrl } from '../utils/formatters';

interface AgentsPageProps {
  onNavigate: (path: AppRoute) => void;
}

export function AgentsPage({ onNavigate }: AgentsPageProps) {
  const { agents, properties } = useRealEstate();
  const activeAgents = agents.filter((a) => a.active);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl pb-10">
        <p className="text-xs font-medium tracking-wider uppercase text-[#0F5132]">
          Licensed Advisory Team
        </p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#14171A] text-balance">
          EARB-Registered Kenyan Property Advisors
        </h1>
        <p className="mt-4 text-base text-[#525860] leading-relaxed">
          Every advisor at Acacia &amp; Stone holds active Estate Agents Registration Board (EARB)
          credentials and deep neighborhood expertise across Nairobi and Kenya’s coastal and
          highland corridors.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {activeAgents.map((agent) => {
          const listingCount = properties.filter((p) => p.agentId === agent.id).length;
          return (
            <article
              key={agent.id}
              className="bg-white border border-[#E4E4E0] rounded-xl overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-[#EFEFED] overflow-hidden">
                <SafeImage
                  src={agent.photoUrl}
                  alt={agent.name}
                  fallbackTitle={agent.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#525860]">
                    <span className="font-mono text-[#0F5132] font-medium">
                      {agent.earbLicense}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {listingCount} {listingCount === 1 ? 'Active Mandate' : 'Active Mandates'}
                    </span>
                  </div>

                  <h2 className="mt-2 font-display text-2xl font-semibold text-[#14171A]">
                    {agent.name}
                  </h2>
                  <p className="text-sm font-medium text-[#0F5132]">{agent.role}</p>
                  <p className="mt-1 text-xs text-[#525860]">{agent.specialty}</p>

                  <p className="mt-4 text-sm text-[#525860] leading-relaxed">{agent.bio}</p>
                </div>

                <div className="mt-6 pt-5 border-t border-[#E4E4E0] space-y-2.5 text-xs">
                  <div className="flex items-center gap-2 text-[#525860]">
                    <MapPin className="w-3.5 h-3.5 text-[#0F5132] shrink-0" />
                    <span>{agent.officeLocation}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#14171A] tabular-nums">
                    <Phone className="w-3.5 h-3.5 text-[#0F5132] shrink-0" />
                    <a href={`tel:${agent.phone.replace(/\s/g, '')}`} className="hover:underline">
                      {agent.phone}
                    </a>
                  </div>
                  <div className="flex items-center gap-2 text-[#14171A]">
                    <Mail className="w-3.5 h-3.5 text-[#0F5132] shrink-0" />
                    <a href={`mailto:${agent.email}`} className="hover:underline truncate">
                      {agent.email}
                    </a>
                  </div>

                  <div className="pt-3 flex items-center gap-2.5">
                    <a
                      href={buildWhatsAppUrl(
                        agent.whatsapp,
                        `Hello ${agent.name}, I would like to discuss buying, selling, or leasing property in Kenya.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-white bg-[#0F5132] rounded-lg hover:bg-[#0B3D25] transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp Advisor
                    </a>
                    <button
                      type="button"
                      onClick={() => onNavigate('/listings')}
                      className="inline-flex items-center gap-1 py-2.5 px-3 text-xs font-semibold text-[#14171A] border border-[#E4E4E0] rounded-lg hover:bg-[#EFEFED] transition-colors whitespace-nowrap"
                    >
                      Portfolio
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
