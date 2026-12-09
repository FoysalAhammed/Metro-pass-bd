import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaCreditCard, 
  FaWallet, 
  FaQrcode,
  FaInfoCircle,
  FaClock,
  FaShieldAlt,
  FaBolt,
  FaTicketAlt,
  FaHeadset,
  FaUser,
  FaHistory,
  FaCheckCircle,
  FaTimesCircle,
  FaIdCard
} from 'react-icons/fa';
import BkashDialog from '../components/payments/BkashDialog';
import NagadDialog from '../components/payments/NagadDialog';
import QRScanner from '../components/payments/QRScanner';
import RechargeSuccessDialog from '../components/payments/RechargeSuccessDialog';
import RapidPassDialog from '../components/payments/RapidPassDialog';
import MetroScene from '../components/MetroScene';

const BKASH_LOGO = "https://freepnglogo.com/images/all_img/1701541855%E0%A6%AC%E0%A6%BF%E0%A6%95%E0%A6%BE%E0%A6%B6-%E0%A6%B2%E0%A6%97%E0%A7%8B.png";
const NAGAD_LOGO = "https://download.logo.wine/logo/Nagad/Nagad-Logo.wine.png";

const PASS_TYPES = [
  {
    name: "Daily Pass",
    price: 200,
    description: "Unlimited rides for 24 hours",
    features: ["Valid for 24 hours", "Unlimited rides", "Best for tourists"]
  },
  {
    name: "Weekly Pass",
    price: 1000,
    description: "7 days of unlimited travel",
    features: ["Valid for 7 days", "Unlimited rides", "15% savings"]
  },
  {
    name: "Monthly Pass",
    price: 3500,
    description: "30 days of unlimited travel",
    features: ["Valid for 30 days", "Unlimited rides", "25% savings"]
  }
];

const CARD_BENEFITS = [
  {
    title: "Instant Recharge",
    description: "Your card is topped up immediately after payment",
    icon: FaBolt
  },
  {
    title: "Secure Transactions",
    description: "End-to-end encrypted payment processing",
    icon: FaShieldAlt
  },
  {
    title: "24/7 Support",
    description: "Get help anytime through our support channels",
    icon: FaHeadset
  }
];

const QUICK_AMOUNTS = [
  { value: 200, label: '৳200' },
  { value: 500, label: '৳500' },
  { value: 1000, label: '৳1000' }
];

const VALID_CARD = "12345678";
const MOCK_USER_INFO = {
  name: "Foysal Ahammed",
  type: "STANDARD",
  balance: "1,250",
  lastRecharge: "2024-03-15",
  status: "Active"
};

const SecurityChip = () => (
  <div className="relative h-9 w-12 overflow-hidden rounded-md bg-gradient-to-br from-[#FFE27A] via-[#FFD700] to-[#C9A400] ring-1 ring-black/10 shadow-inner sm:h-10 sm:w-14">
    <div className="absolute inset-1.5 rounded-sm border border-[#9C7A00]/40" />
    <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-[#9C7A00]/30" />
    <div className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-[#9C7A00]/30" />
  </div>
);

const MetroCard = ({ cardNumber, amount }) => {
  return (
    <div className="relative w-full" style={{ perspective: '1000px' }}>
      <motion.div
        className="relative w-full transform-gpu overflow-hidden rounded-3xl shadow-2xl"
        style={{ transformStyle: 'preserve-3d' }}
        animate={{ 
          rotateX: [0, 1.5, 0],
          rotateY: [0, 3, 0],
        }}
        transition={{
          repeat: Infinity,
          duration: 5,
          ease: "easeInOut"
        }}
      >
        
        <div className="bg-gradient-to-br from-[#2E7D32] via-[#388E3C] to-[#1B5E20]">
          
          <div className="flex items-center justify-between gap-3 bg-black/20 px-4 py-3 backdrop-blur-sm sm:px-6">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="h-6 w-6 rounded-full bg-white sm:h-7 sm:w-7" />
              <div className="h-6 w-6 rounded-full bg-white opacity-60 sm:h-7 sm:w-7" />
              <div className="h-6 w-6 rounded-full bg-white opacity-30 sm:h-7 sm:w-7" />
            </div>
            <span className="text-base font-bold text-white sm:text-xl">Rapid Pass</span>
          </div>

          
          <MetroScene variant="card" duration={16} />

          
          <div className="px-4 pb-4 pt-3 sm:px-6 sm:pb-6 sm:pt-4">
            
            <div className="mb-3 flex items-center justify-between gap-3 sm:mb-4">
              <SecurityChip />
              <span className="text-[10px] font-medium uppercase tracking-widest text-white/60 sm:text-xs">
                DHK · MRT-6
              </span>
            </div>

            <div>
              <p className="mb-1 text-xs text-white/60 sm:text-sm">Card Number</p>
              <p className="font-mono text-base tracking-[0.16em] text-white sm:text-xl sm:tracking-wider">
                {cardNumber || '•••• •••• •••• ••••'}
              </p>
            </div>

            <div className="mt-4 flex items-end justify-between gap-3 sm:mt-6">
              <div>
                <p className="mb-1 text-xs text-white/60 sm:text-sm">Balance</p>
                <p className="text-xl font-bold text-white sm:text-2xl">
                  ৳ {amount || '0.00'}
                </p>
              </div>
              <div className="text-right">
                <p className="mb-1 text-xs text-white/60 sm:text-sm">Card Price</p>
                <p className="font-mono text-base text-white sm:text-xl">৳ 500</p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-white/60">
              <span className="text-[10px] uppercase tracking-widest sm:text-xs">Standard</span>
              <span className="text-[10px] sm:text-xs">Valid · Active</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const UserInfoSidebar = ({ userInfo }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="fixed right-6 top-24 z-40 hidden w-72 rounded-2xl border border-white/20 bg-white/90 p-6 shadow-xl backdrop-blur-xl md:block"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
            <FaUser className="text-2xl text-primary" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">{userInfo.name}</h3>
            <p className="text-sm text-primary font-medium">{userInfo.type} Card</p>
          </div>
        </div>

        <div className="space-y-3">
          {[
            { label: "Current Balance", value: `৳${userInfo.balance}`, icon: FaWallet },
            { label: "Last Recharge", value: userInfo.lastRecharge, icon: FaHistory },
            { label: "Card Status", value: userInfo.status, icon: FaCheckCircle }
          ].map((item, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary/5 rounded-lg flex items-center justify-center">
                <item.icon className="text-primary" />
              </div>
              <div>
                <p className="text-xs text-gray-500">{item.label}</p>
                <p className="font-medium text-gray-900">{item.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            Card verified successfully. Please proceed with recharge.
          </p>
        </div>
      </div>
    </motion.div>
  );
};

const UserInfoPopup = ({ userInfo }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-xl border border-gray-100 p-4 w-64 z-50"
    >
      <div className="space-y-3">
        <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
            <FaUser className="text-primary" />
          </div>
          <div>
            <div className="font-medium text-gray-900">{userInfo.name}</div>
            <div className="text-sm text-primary">{userInfo.type}</div>
          </div>
        </div>
        
        {[
          { label: "Balance", value: `৳${userInfo.balance}`, icon: FaWallet },
          { label: "Last Recharge", value: userInfo.lastRecharge, icon: FaHistory },
          { label: "Status", value: userInfo.status, icon: FaCheckCircle }
        ].map((item, index) => (
          <div key={index} className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary/5 rounded-lg flex items-center justify-center">
              <item.icon className="text-primary text-sm" />
            </div>
            <div>
              <div className="text-xs text-gray-500">{item.label}</div>
              <div className="text-sm font-medium text-gray-900">{item.value}</div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default function RapidPass() {
  const [cardNumber, setCardNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedPayment, setSelectedPayment] = useState('');
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [isValidCard, setIsValidCard] = useState(false);
  const [userInfo, setUserInfo] = useState(null);
  const [showUserInfo, setShowUserInfo] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [showApplyDialog, setShowApplyDialog] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (cardNumber && amount && selectedPayment) {
      setShowPaymentDialog(true);
    }
  };

  const handleCardNumberChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 8);
    setCardNumber(value);
    
    if (value.length === 8) {
      if (value === VALID_CARD) {
        setIsValidCard(true);
        setUserInfo(MOCK_USER_INFO);
        setShowUserInfo(true);
      } else {
        setIsValidCard(false);
        setUserInfo(null);
        setShowUserInfo(false);
      }
    } else {
      setIsValidCard(false);
      setUserInfo(null);
      setShowUserInfo(false);
    }
  };

  const handlePaymentSuccess = () => {
    setShowSuccessDialog(true);
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-green-50 via-white to-primary/5 py-12 sm:py-16">
      
      <div className="absolute inset-0 z-0">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-primary/10 to-transparent rounded-full translate-x-1/2 -translate-y-1/2 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[32rem] h-[32rem] bg-gradient-to-tl from-primary/10 to-transparent rounded-full -translate-x-1/2 translate-y-1/2 blur-3xl" />
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8 sm:mb-12"
        >
          <div className="inline-flex items-center justify-center gap-2 bg-primary/10 px-4 py-2 rounded-full mb-4">
            <FaCreditCard className="text-primary" />
            <span className="text-primary font-semibold">Rapid Pass</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Recharge Your <span className="text-primary">Rapid Pass</span>
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Top up your metro card in a moment with our secure payment options
          </p>
        </motion.div>

        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          
          <MetroCard cardNumber={cardNumber} amount={amount} />

          
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl p-5 sm:p-6 border border-white/20">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Card Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FaCreditCard className={`${isValidCard ? 'text-primary' : 'text-gray-400'}`} />
                  </div>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    className={`
                      block w-full pl-10 pr-12 py-3 border-2 rounded-xl 
                      transition-colors bg-white/70
                      ${isValidCard 
                        ? 'border-primary focus:ring-2 focus:ring-primary/20' 
                        : 'border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20'
                      }
                    `}
                    placeholder="Enter 8-digit card number"
                    required
                  />
                  {cardNumber.length === 8 && (
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                      {isValidCard ? (
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => setShowUserInfo(!showUserInfo)}
                            className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center hover:bg-primary/20 transition-colors"
                          >
                            <FaUser className="text-primary" />
                          </button>
                          <AnimatePresence>
                            {showUserInfo && (
                              <UserInfoPopup userInfo={userInfo} />
                            )}
                          </AnimatePresence>
                        </div>
                      ) : (
                        <FaTimesCircle className="text-red-500" />
                      )}
                    </div>
                  )}
                </div>
              </div>

              
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Quick Recharge
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {QUICK_AMOUNTS.map((quickAmount) => (
                    <button
                      key={quickAmount.value}
                      type="button"
                      onClick={() => setAmount(quickAmount.value)}
                      className={`
                        py-3 rounded-xl border-2 transition-all duration-200
                        ${amount === quickAmount.value.toString() 
                          ? 'border-primary bg-primary text-white' 
                          : 'border-gray-200 hover:border-primary/50 text-gray-700'
                        }
                      `}
                    >
                      {quickAmount.label}
                    </button>
                  ))}
                </div>
              </div>

              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Custom Amount
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FaWallet className="text-gray-400" />
                  </div>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border-2 border-gray-200 rounded-xl 
                           focus:ring-2 focus:ring-primary/20 focus:border-primary 
                           transition-colors bg-white/70"
                    placeholder="Enter amount"
                    required
                  />
                </div>
              </div>

              
              <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-700">
                  Payment Method
                </label>
                <div className="grid grid-cols-3 gap-2 sm:gap-4">
                  {[
                    { id: 'bkash', logo: BKASH_LOGO, name: 'bKash' },
                    { id: 'nagad', logo: NAGAD_LOGO, name: 'Nagad' },
                    { id: 'qr', icon: FaQrcode, name: 'Scan QR' }
                  ].map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setSelectedPayment(method.id)}
                      className={`
                        p-4 rounded-xl border-2 transition-all duration-200
                        ${selectedPayment === method.id 
                          ? 'border-primary bg-primary/5' 
                          : 'border-gray-200 hover:border-primary/50'
                        }
                      `}
                    >
                      <div className="flex flex-col items-center gap-2">
                        {method.logo ? (
                          <img src={method.logo} alt={method.name} className="h-8 object-contain" />
                        ) : (
                          <method.icon className="text-2xl text-primary" />
                        )}
                        <span className="text-sm font-medium text-gray-700">
                          {method.name}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                className="w-full bg-gradient-to-r from-primary to-primary/90 text-white 
                         py-3 rounded-xl font-medium shadow-lg shadow-primary/20 
                         hover:shadow-xl hover:shadow-primary/30 transition-all duration-200"
              >
                Recharge Now
              </motion.button>
            </form>
          </div>

          
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-5 sm:p-8 border border-white/20 text-center">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center gap-2 bg-primary/10 px-4 py-2 rounded-full mb-4">
                <FaCreditCard className="text-primary" />
                <span className="text-primary font-semibold">Apply for New Card</span>
              </div>
            </div>

            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
              {PASS_TYPES.map((pass) => (
                <motion.div
                  key={pass.name}
                  whileHover={{ y: -4 }}
                  className="bg-white/70 backdrop-blur-sm rounded-2xl p-4 sm:p-6 border border-white/20 
                            shadow-lg shadow-black/5 text-center"
                >
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-xl flex items-center justify-center 
                                mx-auto mb-3 sm:mb-4">
                    <FaTicketAlt className="text-primary text-lg sm:text-xl" />
                  </div>
                  <h4 className="text-lg sm:text-xl font-bold text-gray-900 mb-1 sm:mb-2">{pass.name}</h4>
                  <div className="text-xl sm:text-2xl font-bold text-primary mb-2 sm:mb-3">
                    ৳{pass.price}
                  </div>
                  <p className="text-sm text-gray-600 mb-3 sm:mb-4">{pass.description}</p>
                  <ul className="text-xs sm:text-sm text-gray-500 space-y-1.5 sm:space-y-2">
                    {pass.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-primary/60 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>

            
            <div className="text-center px-4 sm:px-0">
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowApplyDialog(true)}
                className="inline-flex items-center gap-2 bg-primary text-white px-6 sm:px-8 py-3 sm:py-4 
                          rounded-xl font-medium shadow-lg shadow-primary/20 
                          hover:shadow-xl hover:shadow-primary/30 transition-all duration-200
                          w-full sm:w-auto"
              >
                <FaIdCard className="text-xl" />
                <span>Apply Now</span>
              </motion.button>
              <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-gray-500">
                Get your Rapid Pass today and start saving on your daily commute
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      
      <BkashDialog 
        isOpen={showPaymentDialog && selectedPayment === 'bkash'} 
        onClose={() => setShowPaymentDialog(false)}
        amount={amount}
        onSuccess={handlePaymentSuccess}
      />
      <NagadDialog 
        isOpen={showPaymentDialog && selectedPayment === 'nagad'} 
        onClose={() => setShowPaymentDialog(false)}
        amount={amount}
        onSuccess={handlePaymentSuccess}
      />
      <QRScanner 
        isOpen={showPaymentDialog && selectedPayment === 'qr'} 
        onClose={() => setShowPaymentDialog(false)}
        onSuccess={handlePaymentSuccess}
      />

      
      <RechargeSuccessDialog
        isOpen={showSuccessDialog}
        onClose={() => {
          setShowSuccessDialog(false);
          setCardNumber('');
          setAmount('');
          setSelectedPayment('');
          setUserInfo(null);
          setShowUserInfo(false);
        }}
        amount={amount}
        cardNumber={cardNumber}
      />

      
      <RapidPassDialog
        isOpen={showApplyDialog}
        onClose={() => setShowApplyDialog(false)}
        onSuccess={() => {
          setShowApplyDialog(false);
        }}
      />

      
      <AnimatePresence>
        {showUserInfo && userInfo && (
          <UserInfoSidebar userInfo={userInfo} />
        )}
      </AnimatePresence>
    </div>
  );
} 