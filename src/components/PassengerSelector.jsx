import React from 'react';
import { motion } from 'framer-motion';
import { FaUser, FaChild } from 'react-icons/fa';
import { MAX_TICKETS_PER_ORDER } from '../utils/fareData';

export default function PassengerSelector({
  adults,
  children,
  onSelectAdults,
  onSelectChildren,
  maxAdults = MAX_TICKETS_PER_ORDER,
  maxChildren = MAX_TICKETS_PER_ORDER - adults,
  title = 'Passengers',
  helperText = `Up to ${MAX_TICKETS_PER_ORDER} tickets per purchase`,
  emptyChildrenHint = null,
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="inline-flex items-center gap-2 px-4 py-2 bg-primary/5 rounded-full">
          <FaUser className="text-primary" />
          <span className="text-sm font-medium text-gray-700">{title}</span>
        </label>
        <span className="text-xs text-gray-500">{helperText}</span>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        {Array.from({ length: maxAdults }, (_, index) => index + 1).map((count) => (
          <motion.button
            key={count}
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelectAdults(count)}
            className={`
              py-3 rounded-xl border-2 font-medium transition-all duration-200
              ${adults === count
                ? 'border-primary bg-primary/5 text-primary shadow-lg shadow-primary/10'
                : 'border-gray-200 text-gray-700 hover:border-primary/50 hover:shadow-md'
              }
            `}
          >
            {count} {count === 1 ? 'Person' : 'Persons'}
          </motion.button>
        ))}
      </div>

      {maxChildren > 0 ? (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <FaChild className="text-primary" />
            <span>Children</span>
            <span className="text-xs font-normal text-gray-500">(half fare)</span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
            {Array.from({ length: maxChildren + 1 }, (_, index) => index).map((count) => (
              <motion.button
                key={count}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelectChildren(count)}
                className={`
                  py-3 rounded-xl border-2 font-medium transition-all duration-200
                  ${children === count
                    ? 'border-primary bg-primary/5 text-primary shadow-lg shadow-primary/10'
                    : 'border-gray-200 text-gray-700 hover:border-primary/50 hover:shadow-md'
                  }
                `}
              >
                {count === 0 ? 'No Children' : `${count} ${count === 1 ? 'Child' : 'Children'}`}
              </motion.button>
            ))}
          </div>
        </div>
      ) : (
        emptyChildrenHint && <p className="text-xs text-gray-500">{emptyChildrenHint}</p>
      )}
    </div>
  );
}
