/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Leaf, Camera, ShoppingBag, ArrowDown } from 'lucide-react';
import { Screen } from '../types';
import { User } from 'firebase/auth';

interface WelcomeScreenProps {
  onNavigate: (screen: Screen) => void;
  user?: User | null;
  onSignInClick?: () => void;
}

export default function WelcomeScreen({ onNavigate, user, onSignInClick }: WelcomeScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex flex-col min-h-full bg-[#F9F7F3] text-[#1A2622] relative overflow-hidden"
    >
      {/* Decorative background blobs to simulate watercolor */}
      <div className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] rounded-full bg-[#E2C7C1] opacity-20 blur-[80px] pointer-events-none"></div>
      <div className="absolute top-[10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-[#C9D6C3] opacity-30 blur-[80px] pointer-events-none"></div>
      <div className="absolute bottom-[20%] left-[-10%] w-[70vw] h-[70vw] rounded-full bg-[#E2C7C1] opacity-20 blur-[80px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] rounded-full bg-[#C9D6C3] opacity-30 blur-[80px] pointer-events-none"></div>

      <div className="flex-1 flex flex-col justify-center max-w-[460px] mx-auto w-full py-6 sm:py-8 px-4 sm:px-6 relative z-10">
        
        {/* Header */}
        <div className="mb-10 text-center flex flex-col items-center">
          <Leaf className="w-8 h-8 stroke-[1.5] text-[#556953] mb-4" />
          <h1 className="font-serif text-[36px] md:text-4xl font-medium tracking-tight leading-[1.1] text-[#1A2622] mb-3">
            The Menopause<br />Skincare Decoder
          </h1>
          <p className="font-serif italic text-[24px] text-[#CD8B80] leading-tight">
            Know Before You Buy
          </p>
        </div>

        {/* Cards */}
        <div className="flex flex-col gap-3">
          
          {/* Card 1 */}
          <div className="relative">
            <div className="bg-[#F6F4EE] rounded-[24px] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#EBE7DF] flex items-center gap-4 relative z-10">
              <div className="w-[72px] h-[72px] rounded-full bg-[#D1DEC8] flex items-center justify-center shrink-0">
                <Leaf className="w-8 h-8 stroke-[1.5] text-[#4A5D48]" />
              </div>
              <div className="flex-1 pt-1">
                <h2 className="text-[14px] uppercase tracking-[0.1em] font-bold text-[#6D8A68] mb-1">
                  MY SKIN
                </h2>
                <h3 className="font-bold text-[17px] text-[#1A2622] mb-1 leading-tight">Get reacquainted</h3>
                <p className="text-[14px] text-[#1A2622]/80 leading-snug">
                  Your skin has changed<br />Discover what it needs today
                </p>
              </div>
            </div>
            {/* Down Arrow separator */}
            <div className="absolute -bottom-[22px] left-1/2 -translate-x-1/2 w-8 h-8 bg-[#F6F4EE] rounded-full flex items-center justify-center shadow-sm border border-[#EBE7DF] z-20">
              <ArrowDown className="w-4 h-4 text-[#6D8A68]" strokeWidth={2} />
            </div>
          </div>

          <div className="h-5"></div> {/* Spacer for arrow */}

          {/* Card 2 */}
          <div className="relative">
            <div 
              id="welcome_card_my_scan"
              role="button"
              tabIndex={0}
              onClick={() => onNavigate('product_analyzer')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onNavigate('product_analyzer');
                }
              }}
              className="bg-[#FEF9F8] hover:bg-[#FDF2F0] rounded-[24px] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-md border border-[#F2E8E6] hover:border-[#C27E77] flex items-center gap-4 relative z-10 cursor-pointer transition-all duration-200 active:scale-[0.98] select-none group"
            >
              <div className="w-[72px] h-[72px] rounded-full bg-[#C27E77] flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
                <Camera className="w-8 h-8 stroke-[1.5] text-white" />
              </div>
              <div className="flex-1 pt-1">
                <h2 className="text-[14px] uppercase tracking-[0.1em] font-bold text-[#C27E77] mb-1">
                  MY SCAN
                </h2>
                <h3 className="font-bold text-[17px] text-[#1A2622] mb-1 leading-tight">Decode.</h3>
                <p className="text-[14px] text-[#1A2622]/80 leading-snug">
                  Photograph an ingredients<br />list and uncover the truth—<br />not the hype
                </p>
              </div>
            </div>
            {/* Down Arrow separator */}
            <div className="absolute -bottom-[22px] left-1/2 -translate-x-1/2 w-8 h-8 bg-[#FEF9F8] rounded-full flex items-center justify-center shadow-sm border border-[#F2E8E6] z-20 pointer-events-none">
              <ArrowDown className="w-4 h-4 text-[#8C9C8A]" strokeWidth={2} />
            </div>
          </div>

          <div className="h-5"></div> {/* Spacer for arrow */}

          {/* Card 3 */}
          <div className="relative">
            <div className="bg-[#F8F9F5] rounded-[24px] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-[#E9EBE4] flex items-center gap-4 relative z-10">
              <div className="w-[72px] h-[72px] rounded-full bg-[#7C9075] flex items-center justify-center shrink-0">
                <ShoppingBag className="w-8 h-8 stroke-[1.5] text-white" />
              </div>
              <div className="flex-1 pt-1">
                <h2 className="text-[14px] uppercase tracking-[0.1em] font-bold text-[#7C9075] mb-1">
                  MY SHOP
                </h2>
                <h3 className="font-bold text-[17px] text-[#1A2622] mb-1 leading-tight">Trust yourself</h3>
                <p className="text-[14px] text-[#1A2622]/80 leading-snug">
                  You know what your skin<br />needs now<br />Choose with confidence
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Footer CTA */}
        <div className="mt-10 flex flex-col items-center gap-3">
          <button
            onClick={() => {
              if (!user) {
                onNavigate('auth');
              } else {
                onNavigate('home');
              }
            }}
            className="w-full max-w-[360px] bg-[#67795E] hover:bg-[#5A6A52] text-white py-4 px-8 rounded-full font-sans font-medium text-[15px] tracking-[0.1em] transition-all active:scale-[0.98] shadow-md flex items-center justify-center gap-3 cursor-pointer uppercase"
          >
            {user ? "Let's dive in" : "Sign In & Enter"} <ArrowRight className="w-5 h-5 stroke-[2]" />
          </button>

          {!user ? (
            <button
              onClick={() => onNavigate('auth')}
              className="text-xs text-[#556953] hover:text-[#1A2622] font-semibold underline underline-offset-4 cursor-pointer py-1"
            >
              Sign In or Create Account
            </button>
          ) : (
            <span className="text-[11px] text-[#556953]/80">
              Signed in as <strong className="text-[#1A2622]">{user.email || 'WiseBloom Guest Pass'}</strong>
            </span>
          )}
        </div>

        <footer className="mt-6 text-center text-xs text-[#556953]">
          <nav aria-label="WiseBloom information" className="flex flex-wrap justify-center gap-x-3 gap-y-2">
            <a className="underline" href="https://wisebloom.co.uk/about.html">About</a>
            <a className="underline" href="https://wisebloom.co.uk/contact.html">Contact</a>
            <a className="underline" href="https://wisebloom.co.uk/terms.html">Terms</a>
            <a className="underline" href="https://wisebloom.co.uk/privacy.html">Privacy</a>
            <a className="underline" href="https://wisebloom.co.uk/digital-policy.html">Refunds</a>
          </nav>
          <a className="inline-block mt-2 underline" href="mailto:contact@wisebloom.co.uk">contact@wisebloom.co.uk</a>
        </footer>

      </div>
    </motion.div>
  );
}

