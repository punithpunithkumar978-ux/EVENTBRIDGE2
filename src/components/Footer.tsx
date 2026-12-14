import React from 'react';
import { AppRoute } from '../types/domain';
import { RegistrationMark } from './EditorialGraphics';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#101010] text-[#F1E9D8] border-t border-[#291713]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#F1E9D8]/12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3 mb-3">
              <RegistrationMark className="w-5 h-5 text-[#F5A623]" />
              <span className="font-display text-3xl tracking-wider text-[#F5A623]">
                EVENTBRIDGE
              </span>
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FFB52E] mb-4">
              THE PEOPLE BEHIND EVERY GREAT EVENT.
            </p>
            <p className="text-sm text-[#F1E9D8]/75 max-w-sm leading-relaxed">
              An event discovery, team recruitment, and talent networking platform connecting
              builders, mentors, speakers, and volunteers with the organizations shaping live
              experiences.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#F1E9D8]/60 mb-4">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('discover')}
                  className="text-[#F1E9D8]/85 hover:text-[#FFB52E] transition-colors"
                >
                  Discover Events
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('talent')}
                  className="text-[#F1E9D8]/85 hover:text-[#FFB52E] transition-colors"
                >
                  Explore Talent
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('organizations')}
                  className="text-[#F1E9D8]/85 hover:text-[#FFB52E] transition-colors"
                >
                  For Organizations
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="text-[#F1E9D8]/85 hover:text-[#FFB52E] transition-colors"
                >
                  About EVENTBRIDGE
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#F1E9D8]/60 mb-4">
              Accounts & Trust
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('register')}
                  className="text-[#F1E9D8]/85 hover:text-[#FFB52E] transition-colors"
                >
                  Create Individual Profile
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('register')}
                  className="text-[#F1E9D8]/85 hover:text-[#FFB52E] transition-colors"
                >
                  Register Organization
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="text-[#F1E9D8]/85 hover:text-[#FFB52E] transition-colors"
                >
                  Sign In to Dashboard
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="text-[#F1E9D8]/85 hover:text-[#FFB52E] transition-colors"
                >
                  Privacy & Verification Standards
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#F1E9D8]/60">
          <p>© {new Date().getFullYear()} EVENTBRIDGE. Built for real events and real teams.</p>
          <p>Separate Individual & Organization Workflows · Verified-Only Organization Status</p>
        </div>
      </div>
    </footer>
  );
};
