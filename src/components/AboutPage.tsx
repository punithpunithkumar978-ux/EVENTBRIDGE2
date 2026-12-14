import React from 'react';
import { Lock, ShieldCheck, Users } from 'lucide-react';
import { AppRoute } from '../types/domain';
import { EditorialImage } from './EditorialGraphics';

interface AboutPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-[#F1E9D8] text-[#101010] pt-24 sm:pt-28 pb-20">
      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#BC382A] mb-3">
          About EVENTBRIDGE
        </p>
        <h1
          className="font-display text-[clamp(2.6rem,5.5vw,4.5rem)] leading-[0.94] uppercase text-[#101010] max-w-4xl mb-8"
          style={{ textWrap: 'balance' }}
        >
          THE PEOPLE BEHIND EVERY GREAT EVENT DESERVE REAL INFRASTRUCTURE.
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch mb-16">
          <div className="lg:col-span-6">
            <div className="bg-[#291713] p-2.5 rounded-2xl h-full">
              <EditorialImage
                src="/src/assets/images/about_community_craft_1796969995897.jpg"
                alt="Event organizers and technical crew preparing a stage and workshop tables"
                fallbackTitle="ABOUT EVENTBRIDGE"
                fallbackVariant="cream"
                className="w-full h-full min-h-[280px] object-cover rounded-xl"
              />
            </div>
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5 text-base text-[#252525] leading-relaxed">
            <p>
              Events fail or thrive on the strength of their teams: the volunteer at the check-in
              desk, the technical mentor guiding teams at 2:00 AM, the workshop instructor testing
              live sandboxes, and the coordinator orchestrating every room change.
            </p>
            <p>
              EVENTBRIDGE brings together event discovery and team recruitment without collapsing
              them into the same workflow. Attendees register cleanly with one click, while crew
              candidates apply to structured roles with screening questions and clear application
              status tracking.
            </p>
            <div className="pt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('discover')}
                className="px-6 py-3 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#BC382A] transition-colors"
              >
                Discover Events
              </button>
              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="px-6 py-3 border border-[#101010] text-[#101010] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#FFFFFF] transition-colors"
              >
                Create Account
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12 border-t border-[#291713]/20">
          <div>
            <Users className="w-5 h-5 text-[#BC382A] mb-3" aria-hidden="true" />
            <h2 className="font-display text-2xl uppercase mb-2">SEPARATE ACCOUNT BOUNDARIES</h2>
            <p className="text-sm text-[#252525] leading-relaxed">
              Individual and organization accounts operate under distinct authorization rules.
              Permissions are enforced server-side in Firestore rules, never via client flags.
            </p>
          </div>
          <div>
            <Lock className="w-5 h-5 text-[#BC382A] mb-3" aria-hidden="true" />
            <h2 className="font-display text-2xl uppercase mb-2">PRIVACY-FIRST PROFILES</h2>
            <p className="text-sm text-[#252525] leading-relaxed">
              Individuals decide which fields appear in public talent searches. Private contact
              details like email addresses and phone numbers remain strictly isolated.
            </p>
          </div>
          <div>
            <ShieldCheck className="w-5 h-5 text-[#BC382A] mb-3" aria-hidden="true" />
            <h2 className="font-display text-2xl uppercase mb-2">HONEST VERIFICATION</h2>
            <p className="text-sm text-[#252525] leading-relaxed">
              Organizations earn verified status only after completing administrator review. We
              never render placeholder metrics, fake testimonials, or unverified badges.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
