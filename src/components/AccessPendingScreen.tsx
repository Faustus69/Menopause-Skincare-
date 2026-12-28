/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Leaf, 
  Lock, 
  LogOut, 
  ExternalLink, 
  ShieldCheck
} from 'lucide-react';
import { User } from 'firebase/auth';
import { logout } from '../firebase';

interface AccessPendingScreenProps {
  user: User;
  onRefreshStatus?: () => Promise<{ isPaid: boolean } | null>;
}

export default function AccessPendingScreen({
  user,
  onRefreshStatus
}: AccessPendingScreenProps) {
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const checkInProgress = React.useRef(false);

  // Existing customers who have already paid can retrieve their updated access.
  const handleCheckStatus = async () => {
    if (!onRefreshStatus || checkInProgress.current) return;
    checkInProgress.current = true;
    setCheckingStatus(true);
    setStatusNotice(null);
    try {
      const result = await onRefreshStatus();
      if (!result) {
        setStatusNotice('Could not check your access just now. Please try again in a moment.');
      } else if (!result.isPaid) {
        setStatusNotice('Your access has not been activated yet. If you have already paid, please allow up to 24 hours for activation.');
      }
    } catch {
      setStatusNotice('Could not check your access just now. Please try again in a moment.');
    } finally {
      checkInProgress.current = false;
      setCheckingStatus(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex flex-col min-h-full w-full bg-[#F9F7F3] text-[#1A2622] relative overflow-x-hidden px-4 py-6 sm:px-6 sm:py-8 box-border select-none"
    >
      {/* Decorative watercolor blobs (fully constrained to avoid mobile overflow) */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] max-w-[200px] h-[50vw] max-h-[200px] rounded-full bg-[#E2C7C1] opacity-25 blur-[50px] pointer-events-none"></div>
      <div className="absolute top-[35%] right-[-10%] w-[40vw] max-w-[180px] h-[40vw] max-h-[180px] rounded-full bg-[#C9D6C3] opacity-30 blur-[50px] pointer-events-none"></div>

      <div className="w-full max-w-[460px] mx-auto flex-1 flex flex-col justify-center relative z-10 box-border">

        {/* Brand Header */}
        <div className="text-center mb-5 sm:mb-6">
          <div className="inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#D1DEC8] mb-2 sm:mb-3 shadow-2xs">
            <Leaf className="w-5 h-5 sm:w-6 sm:h-6 stroke-[1.75] text-[#4A5D48]" />
          </div>
          <h1 className="font-serif text-[24px] sm:text-[28px] font-medium tracking-tight text-[#1A2622] leading-tight">
            The Menopause<br />Skincare Decoder
          </h1>
          <p className="font-serif italic text-[15px] sm:text-[16px] text-[#CD8B80] mt-1">
            WiseBloom Customer Access
          </p>
        </div>

        {/* Status Card */}
        <div className="w-full bg-[#F6F4EE] border border-[#EBE7DF] rounded-2xl sm:rounded-[24px] p-4 sm:p-5 shadow-[0_4px_20px_rgba(0,0,0,0.04)] text-center relative overflow-hidden box-border">
          
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#E2C7C1]/40 mx-auto flex items-center justify-center text-[#CD8B80] mb-2.5">
            <Lock className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.75]" />
          </div>

          <div className="inline-block bg-[#E9EFE6] text-[#4A5D48] text-[10px] sm:text-[11px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full mb-2 max-w-full truncate">
            Purchase Required
          </div>

          <h2 className="font-serif text-lg sm:text-xl font-medium text-[#1A2622] mb-1">
            Get Lifetime Access
          </h2>

          <p className="text-xs text-[#556953] leading-relaxed mb-3.5 break-words">
            Logged in as <span className="text-[#1A2622] font-semibold break-all inline-block">{user.email}</span>.
          </p>

          {/* Access Step Information */}
          <div className="p-3 rounded-xl bg-[#EBF1E8] border border-[#CFDCC9] text-left text-xs mb-3.5 w-full overflow-hidden box-border">
            <div className="flex items-center gap-1.5 font-semibold text-[#2F442E] mb-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#4A5D48] shrink-0" />
              <span>Full App Access</span>
            </div>
            <p className="text-[11px] text-[#2F442E]/90 leading-relaxed">
              Access to the Barrier Profiler, Ingredient A–Z Decoder, and Routine Builder is enabled for purchasers once payment is confirmed.
            </p>
          </div>

          {/* Primary Action Button: Stripe Checkout */}
          <div className="w-full">
            <a
              href="https://buy.stripe.com/7sY3cu6cn9MC97afr49fW00"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-[#67795E] hover:bg-[#5A6A52] text-white py-3.5 px-4 rounded-xl font-medium text-xs tracking-wider uppercase transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer text-center"
            >
              <span>Buy Lifetime Access – £12</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
            <p className="mt-2.5 text-[11px] text-[#556953] leading-relaxed">
              One payment. Lifetime access. No subscription. Use the same email address at checkout as shown above. Your account will be activated within 24 hours of payment.
            </p>
            {onRefreshStatus && (
              <button
                type="button"
                onClick={handleCheckStatus}
                disabled={checkingStatus}
                className="mt-3 text-xs font-semibold text-[#4A5D48] hover:text-[#1A2622] underline underline-offset-2 disabled:opacity-50 cursor-pointer"
              >
                {checkingStatus ? 'Checking access...' : 'Already paid? Check access status'}
              </button>
            )}
            {statusNotice && (
              <p role="status" className="mt-2 text-[11px] text-[#556953] leading-snug bg-[#F9F7F3] p-2 rounded-lg border border-[#EBE7DF]">
                {statusNotice}
              </p>
            )}
          </div>

          {/* Sign Out */}
          <div className="mt-3.5 pt-3 border-t border-[#EBE7DF]">
            <button
              type="button"
              onClick={() => logout()}
              className="inline-flex items-center justify-center max-w-full gap-1.5 text-xs text-[#556953] hover:text-[#1A2622] font-semibold py-1 px-2 rounded-lg hover:bg-black/5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate max-w-[200px]">Sign Out ({user.email})</span>
            </button>
          </div>
        </div>

        <div className="mt-5 text-center text-xs text-[#556953]/80">
          <p>WiseBloom &bull; The Menopause Skincare Decoder</p>
        </div>

      </div>
    </motion.div>
  );
}
