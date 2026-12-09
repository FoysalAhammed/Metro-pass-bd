import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaQrcode, FaTrain, FaArrowRight } from 'react-icons/fa';
import MetroScene from './MetroScene';

const BKASH_LOGO = "https://freepnglogo.com/images/all_img/1701541855%E0%A6%AC%E0%A6%BF%E0%A6%95%E0%A6%BE%E0%A6%B6-%E0%A6%B2%E0%A6%97%E0%A7%8B.png";
const NAGAD_LOGO = 'https://download.logo.wine/logo/Nagad/Nagad-Logo.wine.png';

export default function Hero() {
  return (
    <div className="relative w-full overflow-hidden bg-gradient-to-br from-green-50 via-white to-primary/5">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-3xl space-y-5 text-center sm:space-y-6"
          >
            <h1 className="text-3xl font-bold leading-tight text-gray-900 sm:text-4xl md:text-5xl lg:text-6xl">
              Smart Metro Ticketing{' '}
              <span className="text-primary">Made Simple</span>
            </h1>

            <p className="mx-auto max-w-2xl text-base text-gray-600 sm:text-lg">
              Do not wait in a long queue. Buy your metro ticket online in a few clicks. Payment is fast
              and safe.
            </p>
          </motion.div>

          
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-9 overflow-hidden rounded-3xl border border-white/10 shadow-2xl shadow-primary/20 ring-1 ring-black/5 sm:mt-12"
          >
            <div className="relative">
              <MetroScene variant="banner" duration={26} className="w-full" />

              
              <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4 sm:p-6">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-white/90 backdrop-blur-sm sm:text-xs">
                  <FaTrain /> Live MRT Line-6
                </span>
                <span className="hidden rounded-full border border-white/20 bg-black/30 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-white/90 backdrop-blur-sm sm:inline-flex sm:text-xs">
                  Uttara → Motijheel
                </span>
              </div>
            </div>

            
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#082E12] px-4 py-3 sm:px-6">
              <p className="text-[11px] text-white/70 sm:text-sm">
                <span className="font-semibold text-white/90">Dhaka Metro in motion.</span> Uttara to Mirpur to Motijheel
              </p>
              <Link
                to="/schedule"
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#9BE7A5] transition-colors hover:text-white sm:text-sm"
              >
                View live schedule <FaArrowRight className="text-[10px]" />
              </Link>
            </div>
          </motion.div>

          
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.06 }}
            className="mx-auto mt-9 grid max-w-3xl grid-cols-1 gap-4 sm:mt-12 sm:grid-cols-3 sm:gap-6"
          >
            <PaymentCard
              icon={<FaQrcode className="text-[32px]" />}
              title="Quick Buy"
              description="Scan & Pay Instantly"
              bgColor="bg-[#00A884]"
            />
            <PaymentCard
              icon={
                <div className="bg-white p-2 rounded-lg">
                  <img src={BKASH_LOGO} alt="bKash" className="h-8" />
                </div>
              }
              title="bKash"
              description="Mobile Payment Service"
              bgColor="bg-[#E3106E]"
            />
            <PaymentCard
              icon={
                <div className="bg-white p-2 rounded-lg">
                  <img src={NAGAD_LOGO} alt="Nagad" className="h-8" />
                </div>
              }
              title="Nagad"
              description="Digital Financial Service"
              bgColor="bg-[#FF6B2B]"
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function PaymentCard({ icon, title, description, bgColor }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className={`
        ${bgColor} rounded-2xl overflow-hidden shadow-lg
        cursor-default transition-all duration-300
      `}
    >
      <div className="p-6 text-white">
        <div className="flex flex-col items-center">
          <div className="mb-4">{icon}</div>
          <h3 className="text-xl font-bold text-center mb-2">{title}</h3>
          <p className="text-white/90 text-center text-sm">{description}</p>
        </div>
      </div>
    </motion.div>
  );
}
