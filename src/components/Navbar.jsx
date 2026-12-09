import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaBars,
  FaTimes,
  FaCreditCard,
  FaPhoneAlt,
  FaInfoCircle,
  FaCalendarAlt,
  FaMapMarkedAlt,
  FaPenNib,
} from 'react-icons/fa';
import { Link, NavLink, useLocation } from 'react-router-dom';
import logo from '../assets/logo.jpg';

const navLinks = [
  { name: 'Schedule', href: '/schedule', icon: FaCalendarAlt, description: 'Live metro timetable' },
  { name: 'Route Map', href: '/route-map', icon: FaMapMarkedAlt, description: 'Explore MRT Line-6' },
  { name: 'Travel Diary', href: '/travel-diary', icon: FaPenNib, description: 'Share your journey' },
  { name: 'Rapid Pass', href: '/rapid-pass', icon: FaCreditCard, description: 'Recharge your metro card' },
  { name: 'Support', href: '/support', icon: FaPhoneAlt, description: 'Get help and support' },
  { name: 'About Metro', href: '/about', icon: FaInfoCircle, description: 'Learn about metro services' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white/90 backdrop-blur-lg">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          
          <Link to="/" className="flex shrink-0 items-center gap-3">
            <div className="h-10 w-10 overflow-hidden rounded-xl">
              <img src={logo} alt="Metro Logo" className="h-full w-full object-cover" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-base font-bold text-gray-900 sm:text-lg">Dhaka Metro</span>
              <span className="text-[11px] text-primary sm:text-xs">Smart Ticketing</span>
            </div>
          </Link>

          
          <div className="hidden items-center gap-1 lg:flex xl:gap-2">
            {navLinks.map((link) => {
              const active = location.pathname === link.href;
              return (
                <NavLink
                  key={link.name}
                  to={link.href}
                  className={`flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium transition-colors xl:px-3 ${
                    active
                      ? 'bg-primary/10 text-primary'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-primary'
                  }`}
                >
                  <link.icon size={15} />
                  <span className="whitespace-nowrap">{link.name}</span>
                </NavLink>
              );
            })}
          </div>

          
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/5 transition-colors hover:bg-primary/10 lg:hidden"
          >
            {isOpen ? <FaTimes className="text-primary" size={20} /> : <FaBars className="text-primary" size={20} />}
          </motion.button>
        </div>
      </div>

      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-gray-100 bg-white lg:hidden"
          >
            <div className="mx-auto max-h-[70vh] max-w-7xl space-y-2 overflow-y-auto px-4 py-4 sm:px-6">
              {navLinks.map((link) => {
                const active = location.pathname === link.href;
                return (
                  <NavLink
                    key={link.name}
                    to={link.href}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 rounded-xl p-3 transition-colors ${
                      active ? 'bg-primary/10' : 'bg-primary/5 hover:bg-primary/10'
                    }`}
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white">
                      <link.icon className="text-primary" size={17} />
                    </div>
                    <div className="min-w-0">
                      <span className={`block text-sm font-semibold ${active ? 'text-primary' : 'text-gray-800'}`}>
                        {link.name}
                      </span>
                      <span className="block truncate text-[11px] text-gray-400">{link.description}</span>
                    </div>
                  </NavLink>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
