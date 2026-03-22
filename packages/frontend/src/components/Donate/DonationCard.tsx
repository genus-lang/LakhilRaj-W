'use client';

import { useState, useEffect } from 'react';
import { useThemeLanguage } from '../../contexts/ThemeLanguageContext';
import { donateTranslations } from '../../translations/donateTranslations';
import { CreditCard, Smartphone, ShieldCheck, CheckCircle, Loader2 } from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
const RAZORPAY_KEY = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';

interface Campaign {
  id: string;
  title: string;
  description: string;
  goalAmount: number;
  currentAmount: number;
}

interface FormData {
  fullName: string;
  dob: string;
  email: string;
  mobile: string;
  address: string;
  pincode: string;
  city: string;
  state: string;
  country: string;
  pan: string;
}

interface FormErrors {
  [key: string]: string;
}

// Load Razorpay script dynamically
function loadRazorpayScript(): Promise<boolean> {
  return new Promise(resolve => {
    if ((window as any).Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function DonationCard() {
  const { language } = useThemeLanguage();
  const t = (key: any) => donateTranslations[key]?.[language] || key;

  const [donationType, setDonationType] = useState<'monthly' | 'onetime'>('monthly');
  const [selectedAmount, setSelectedAmount] = useState<number>(500);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [isCustom, setIsCustom] = useState(false);
  const [agreed, setAgreed] = useState(false);

  // Campaign state
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<string>('');

  // Payment state
  const [paying, setPaying] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  // Fetch campaigns on mount
  useEffect(() => {
    fetch(`${API}/donations/campaigns`)
      .then(res => res.json())
      .then(data => {
        const list = Array.isArray(data) ? data : (data.campaigns ?? []);
        setCampaigns(list);
        if (list.length > 0) setSelectedCampaign(list[0].id);
      })
      .catch(() => {});
  }, []);

  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    dob: '',
    email: '',
    mobile: '',
    address: '',
    pincode: '',
    city: '',
    state: '',
    country: 'India',
    pan: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Set<string>>(new Set());

  const presetAmounts = [100, 500, 1000, 2000, 5000];

  // Validation functions
  const validateEmail = (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validateMobile = (mobile: string): boolean => {
    return /^\d{10}$/.test(mobile);
  };

  const validatePincode = (pincode: string): boolean => {
    return /^\d{6}$/.test(pincode);
  };

  const validatePAN = (pan: string): boolean => {
    return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan);
  };

  const validateField = (name: string, value: string): string => {
    // PAN is optional, so only validate if value is provided
    if (name === 'pan') {
      if (!value.trim()) return '';
      return validatePAN(value.toUpperCase()) ? '' : t('donate.validation.pan');
    }

    if (!value.trim()) {
      return t('donate.validation.required');
    }

    switch (name) {
      case 'email':
        return validateEmail(value) ? '' : t('donate.validation.email');
      case 'mobile':
        return validateMobile(value) ? '' : t('donate.validation.mobile');
      case 'pincode':
        return validatePincode(value) ? '' : t('donate.validation.pincode');
      default:
        return '';
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Validate on change if field was touched
    if (touched.has(name)) {
      const error = validateField(name, value);
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setTouched(prev => new Set(prev).add(name));
    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleAmountSelect = (amount: number) => {
    setSelectedAmount(amount);
    setIsCustom(false);
    setCustomAmount('');
  };

  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    setCustomAmount(value);
    setIsCustom(true);
    if (value && parseInt(value) >= 100) {
      setSelectedAmount(parseInt(value));
    }
  };

  const isFormValid = (): boolean => {
    const requiredFields: (keyof FormData)[] = [
      'fullName',
      'dob',
      'email',
      'mobile',
      'address',
      'pincode',
      'city',
      'state',
      'country',
    ];

    const allFieldsFilled = requiredFields.every(field => formData[field].trim() !== '');
    const noErrors = Object.values(errors).every(error => !error);
    const amountValid = isCustom ? parseInt(customAmount) >= 100 : selectedAmount >= 100;

    return allFieldsFilled && noErrors && agreed && amountValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid()) return;
    if (!selectedCampaign) {
      setPaymentError('No campaign selected');
      return;
    }

    setPaying(true);
    setPaymentError('');
    setPaymentSuccess(false);

    try {
      // 1. Load Razorpay script
      const loaded = await loadRazorpayScript();
      if (!loaded)
        throw new Error('Failed to load Razorpay SDK. Please check your internet connection.');

      const finalAmount = isCustom ? parseInt(customAmount) : selectedAmount;
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

      // 2. Create order on backend
      const orderRes = await fetch(`${API}/payments/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: 'include',
        body: JSON.stringify({
          campaignId: selectedCampaign,
          amount: finalAmount,
          donorName: formData.fullName,
          donorEmail: formData.email,
          donorPhone: formData.mobile,
          donorPan: formData.pan || undefined,
          donorAddress: `${formData.address}, ${formData.city}, ${formData.state} ${formData.pincode}, ${formData.country}`,
          message: '',
          isAnonymous: false,
        }),
      });

      if (!orderRes.ok) {
        const err = await orderRes.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to create payment order');
      }

      const orderData = await orderRes.json();

      // 3. Open Razorpay checkout
      const options = {
        key: RAZORPAY_KEY || orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'Lakhil Raj Welfare Foundation',
        description: `Donation - ${donationType === 'monthly' ? 'Monthly' : 'One-time'}`,
        order_id: orderData.orderId,
        handler: async (response: any) => {
          // 4. Verify payment
          try {
            const verifyRes = await fetch(`${API}/payments/verify`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            if (!verifyRes.ok) throw new Error('Verification failed');
            const result = await verifyRes.json();

            if (result.success) {
              setPaymentSuccess(true);
              setFormData({
                fullName: '',
                dob: '',
                email: '',
                mobile: '',
                address: '',
                pincode: '',
                city: '',
                state: '',
                country: 'India',
                pan: '',
              });
              setAgreed(false);
              setSelectedAmount(500);
              setIsCustom(false);
              setCustomAmount('');
            } else {
              throw new Error('Payment could not be verified');
            }
          } catch (verifyErr: any) {
            setPaymentError(
              verifyErr.message ||
                'Payment verification failed. If you were charged, contact support.'
            );
          } finally {
            setPaying(false);
          }
        },
        prefill: {
          name: formData.fullName,
          email: formData.email,
          contact: formData.mobile,
        },
        notes: {
          donationType,
          address: `${formData.city}, ${formData.state}`,
        },
        theme: {
          color: '#1E7A6E',
        },
        modal: {
          ondismiss: () => {
            setPaying(false);
          },
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', (resp: any) => {
        setPaymentError(resp.error?.description || 'Payment failed. Please try again.');
        setPaying(false);
      });
      rzp.open();
    } catch (err: any) {
      console.error('Payment error:', err);
      setPaymentError(err.message || 'Something went wrong. Please try again.');
      setPaying(false);
    }
  };

  return (
    <div className="w-full max-w-[440px] mx-auto bg-white dark:bg-[#0F2E2A] rounded-2xl shadow-lg p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Donation Type Toggle */}
        <div className="flex gap-2 p-1 bg-[#F3F4F6] dark:bg-[#1A3935] rounded-lg">
          <button
            type="button"
            onClick={() => setDonationType('monthly')}
            className={`flex-1 py-2.5 px-4 rounded-md text-[13px] font-medium transition-all ${
              donationType === 'monthly'
                ? 'bg-[#1E7A6E] dark:bg-[#4FD1C5] text-white dark:text-[#0F2E2A]'
                : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#1E7A6E] dark:hover:text-[#4FD1C5]'
            }`}
          >
            {t('donate.card.monthly')}
          </button>
          <button
            type="button"
            onClick={() => setDonationType('onetime')}
            className={`flex-1 py-2.5 px-4 rounded-md text-[13px] font-medium transition-all ${
              donationType === 'onetime'
                ? 'bg-[#1E7A6E] dark:bg-[#4FD1C5] text-white dark:text-[#0F2E2A]'
                : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#1E7A6E] dark:hover:text-[#4FD1C5]'
            }`}
          >
            {t('donate.card.onetime')}
          </button>
        </div>

        {/* Amount Selection */}
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {presetAmounts.map(amount => (
              <button
                key={amount}
                type="button"
                onClick={() => handleAmountSelect(amount)}
                className={`py-2.5 px-4 rounded-lg text-[14px] font-medium border-2 transition-all ${
                  selectedAmount === amount && !isCustom
                    ? 'border-[#1E7A6E] dark:border-[#4FD1C5] bg-[#1E7A6E]/5 dark:bg-[#4FD1C5]/10 text-[#1E7A6E] dark:text-[#4FD1C5]'
                    : 'border-[#E5E7EB] dark:border-[#1F4D47] text-[#6B7280] dark:text-[#9CA3AF] hover:border-[#1E7A6E] dark:hover:border-[#4FD1C5]'
                }`}
              >
                ₹{amount}
              </button>
            ))}
          </div>
          <input
            type="text"
            placeholder={`₹ ${t('donate.card.otherAmount')}`}
            value={customAmount}
            onChange={handleCustomAmountChange}
            onFocus={() => setIsCustom(true)}
            className={`w-full py-2.5 px-4 rounded-lg border-2 text-[14px] bg-white dark:bg-[#0F2E2A] transition-all ${
              isCustom && customAmount
                ? 'border-[#1E7A6E] dark:border-[#4FD1C5]'
                : 'border-[#E5E7EB] dark:border-[#1F4D47]'
            } text-[#1F2937] dark:text-[#F9FAFB] placeholder:text-[#9CA3AF] dark:placeholder:text-[#6B7280] focus:outline-none focus:border-[#1E7A6E] dark:focus:border-[#4FD1C5]`}
          />
          {isCustom && customAmount && parseInt(customAmount) < 100 && (
            <p className="text-[12px] text-red-600 dark:text-red-400">
              {t('donate.validation.amount')}
            </p>
          )}
        </div>

        {/* Campaign Selector */}
        {campaigns.length > 0 && (
          <div className="space-y-1">
            <label className="text-[12px] font-medium text-[#6B7280] dark:text-[#9CA3AF]">
              Select Campaign
            </label>
            <select
              value={selectedCampaign}
              onChange={e => setSelectedCampaign(e.target.value)}
              className="w-full py-2.5 px-3 rounded-lg border-2 text-[13px] bg-white dark:bg-[#0F2E2A] border-[#E5E7EB] dark:border-[#1F4D47] text-[#1F2937] dark:text-[#F9FAFB] focus:outline-none focus:border-[#1E7A6E] dark:focus:border-[#4FD1C5]"
            >
              {campaigns.map(c => (
                <option key={c.id} value={c.id}>
                  {c.title} (₹{c.currentAmount.toLocaleString()} / ₹{c.goalAmount.toLocaleString()})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Payment Success */}
        {paymentSuccess && (
          <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
            <p className="text-[13px] text-green-700 dark:text-green-300 font-medium">
              Thank you! Your donation was successful. A receipt will be sent to your email.
            </p>
          </div>
        )}

        {/* Payment Error */}
        {paymentError && (
          <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-[13px] text-red-600 dark:text-red-400">{paymentError}</p>
          </div>
        )}

        {/* Donor Details Form */}
        <div className="space-y-3 pt-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <input
                type="text"
                name="fullName"
                placeholder={`${t('donate.card.fullName')}*`}
                value={formData.fullName}
                onChange={handleInputChange}
                onBlur={handleBlur}
                className={`w-full py-2 px-3 rounded-lg border text-[13px] bg-white dark:bg-[#0F2E2A] ${
                  errors.fullName && touched.has('fullName')
                    ? 'border-red-500'
                    : 'border-[#E5E7EB] dark:border-[#1F4D47]'
                } text-[#1F2937] dark:text-[#F9FAFB] placeholder:text-[#9CA3AF] dark:placeholder:text-[#6B7280] focus:outline-none focus:border-[#1E7A6E] dark:focus:border-[#4FD1C5]`}
              />
              {errors.fullName && touched.has('fullName') && (
                <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">{errors.fullName}</p>
              )}
            </div>

            <div>
              <input
                type="date"
                name="dob"
                placeholder={`${t('donate.card.dob')}*`}
                value={formData.dob}
                onChange={handleInputChange}
                onBlur={handleBlur}
                className={`w-full py-2 px-3 rounded-lg border text-[13px] bg-white dark:bg-[#0F2E2A] ${
                  errors.dob && touched.has('dob')
                    ? 'border-red-500'
                    : 'border-[#E5E7EB] dark:border-[#1F4D47]'
                } text-[#1F2937] dark:text-[#F9FAFB] focus:outline-none focus:border-[#1E7A6E] dark:focus:border-[#4FD1C5]`}
              />
              {errors.dob && touched.has('dob') && (
                <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">{errors.dob}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <input
                type="email"
                name="email"
                placeholder={`${t('donate.card.email')}*`}
                value={formData.email}
                onChange={handleInputChange}
                onBlur={handleBlur}
                className={`w-full py-2 px-3 rounded-lg border text-[13px] bg-white dark:bg-[#0F2E2A] ${
                  errors.email && touched.has('email')
                    ? 'border-red-500'
                    : 'border-[#E5E7EB] dark:border-[#1F4D47]'
                } text-[#1F2937] dark:text-[#F9FAFB] placeholder:text-[#9CA3AF] dark:placeholder:text-[#6B7280] focus:outline-none focus:border-[#1E7A6E] dark:focus:border-[#4FD1C5]`}
              />
              {errors.email && touched.has('email') && (
                <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <input
                type="tel"
                name="mobile"
                placeholder={`${t('donate.card.mobile')}*`}
                value={formData.mobile}
                onChange={handleInputChange}
                onBlur={handleBlur}
                maxLength={10}
                className={`w-full py-2 px-3 rounded-lg border text-[13px] bg-white dark:bg-[#0F2E2A] ${
                  errors.mobile && touched.has('mobile')
                    ? 'border-red-500'
                    : 'border-[#E5E7EB] dark:border-[#1F4D47]'
                } text-[#1F2937] dark:text-[#F9FAFB] placeholder:text-[#9CA3AF] dark:placeholder:text-[#6B7280] focus:outline-none focus:border-[#1E7A6E] dark:focus:border-[#4FD1C5]`}
              />
              {errors.mobile && touched.has('mobile') && (
                <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">{errors.mobile}</p>
              )}
            </div>
          </div>

          <div>
            <input
              type="text"
              name="address"
              placeholder={`${t('donate.card.address')}*`}
              value={formData.address}
              onChange={handleInputChange}
              onBlur={handleBlur}
              className={`w-full py-2 px-3 rounded-lg border text-[13px] bg-white dark:bg-[#0F2E2A] ${
                errors.address && touched.has('address')
                  ? 'border-red-500'
                  : 'border-[#E5E7EB] dark:border-[#1F4D47]'
              } text-[#1F2937] dark:text-[#F9FAFB] placeholder:text-[#9CA3AF] dark:placeholder:text-[#6B7280] focus:outline-none focus:border-[#1E7A6E] dark:focus:border-[#4FD1C5]`}
            />
            {errors.address && touched.has('address') && (
              <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">{errors.address}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <input
                type="text"
                name="pincode"
                placeholder={`${t('donate.card.pincode')}*`}
                value={formData.pincode}
                onChange={handleInputChange}
                onBlur={handleBlur}
                maxLength={6}
                className={`w-full py-2 px-3 rounded-lg border text-[13px] bg-white dark:bg-[#0F2E2A] ${
                  errors.pincode && touched.has('pincode')
                    ? 'border-red-500'
                    : 'border-[#E5E7EB] dark:border-[#1F4D47]'
                } text-[#1F2937] dark:text-[#F9FAFB] placeholder:text-[#9CA3AF] dark:placeholder:text-[#6B7280] focus:outline-none focus:border-[#1E7A6E] dark:focus:border-[#4FD1C5]`}
              />
              {errors.pincode && touched.has('pincode') && (
                <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">{errors.pincode}</p>
              )}
            </div>

            <div>
              <input
                type="text"
                name="city"
                placeholder={`${t('donate.card.city')}*`}
                value={formData.city}
                onChange={handleInputChange}
                onBlur={handleBlur}
                className={`w-full py-2 px-3 rounded-lg border text-[13px] bg-white dark:bg-[#0F2E2A] ${
                  errors.city && touched.has('city')
                    ? 'border-red-500'
                    : 'border-[#E5E7EB] dark:border-[#1F4D47]'
                } text-[#1F2937] dark:text-[#F9FAFB] placeholder:text-[#9CA3AF] dark:placeholder:text-[#6B7280] focus:outline-none focus:border-[#1E7A6E] dark:focus:border-[#4FD1C5]`}
              />
              {errors.city && touched.has('city') && (
                <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">{errors.city}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <input
                type="text"
                name="state"
                placeholder={`${t('donate.card.state')}*`}
                value={formData.state}
                onChange={handleInputChange}
                onBlur={handleBlur}
                className={`w-full py-2 px-3 rounded-lg border text-[13px] bg-white dark:bg-[#0F2E2A] ${
                  errors.state && touched.has('state')
                    ? 'border-red-500'
                    : 'border-[#E5E7EB] dark:border-[#1F4D47]'
                } text-[#1F2937] dark:text-[#F9FAFB] placeholder:text-[#9CA3AF] dark:placeholder:text-[#6B7280] focus:outline-none focus:border-[#1E7A6E] dark:focus:border-[#4FD1C5]`}
              />
              {errors.state && touched.has('state') && (
                <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">{errors.state}</p>
              )}
            </div>

            <div>
              <input
                type="text"
                name="country"
                placeholder={`${t('donate.card.country')}*`}
                value={formData.country}
                onChange={handleInputChange}
                onBlur={handleBlur}
                className={`w-full py-2 px-3 rounded-lg border text-[13px] bg-white dark:bg-[#0F2E2A] ${
                  errors.country && touched.has('country')
                    ? 'border-red-500'
                    : 'border-[#E5E7EB] dark:border-[#1F4D47]'
                } text-[#1F2937] dark:text-[#F9FAFB] placeholder:text-[#9CA3AF] dark:placeholder:text-[#6B7280] focus:outline-none focus:border-[#1E7A6E] dark:focus:border-[#4FD1C5]`}
              />
              {errors.country && touched.has('country') && (
                <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">{errors.country}</p>
              )}
            </div>
          </div>

          <div>
            <input
              type="text"
              name="pan"
              placeholder={`${t('donate.card.pan')} (Optional)`}
              value={formData.pan}
              onChange={handleInputChange}
              onBlur={handleBlur}
              maxLength={10}
              className={`w-full py-2 px-3 rounded-lg border text-[13px] bg-white dark:bg-[#0F2E2A] uppercase ${
                errors.pan && touched.has('pan')
                  ? 'border-red-500'
                  : 'border-[#E5E7EB] dark:border-[#1F4D47]'
              } text-[#1F2937] dark:text-[#F9FAFB] placeholder:text-[#9CA3AF] dark:placeholder:text-[#6B7280] focus:outline-none focus:border-[#1E7A6E] dark:focus:border-[#4FD1C5]`}
            />
            {errors.pan && touched.has('pan') && (
              <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">{errors.pan}</p>
            )}
          </div>
        </div>

        {/* Compliance Text */}
        <div className="bg-[#F9FAFB] dark:bg-[#1A3935] p-3 rounded-lg">
          <p className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed">
            {t('donate.card.complianceText')}
          </p>
        </div>

        {/* Declaration Checkbox */}
        <label className="flex items-start gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={agreed}
            onChange={e => setAgreed(e.target.checked)}
            className="mt-0.5 w-4 h-4 text-[#1E7A6E] border-[#D1D5DB] dark:border-[#1F4D47] rounded focus:ring-[#1E7A6E] dark:focus:ring-[#4FD1C5]"
          />
          <span className="text-[12px] text-[#374151] dark:text-[#D1D5DB] leading-relaxed">
            {t('donate.card.declaration')}
          </span>
        </label>

        {/* Payment Methods */}
        <div className="border-t border-[#E5E7EB] dark:border-[#1F4D47] pt-3 space-y-2">
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Smartphone className="w-5 h-5 text-[#6B7280] dark:text-[#9CA3AF]" />
            <CreditCard className="w-5 h-5 text-[#6B7280] dark:text-[#9CA3AF]" />
            <ShieldCheck className="w-5 h-5 text-[#6B7280] dark:text-[#9CA3AF]" />
          </div>
          <p className="text-[11px] text-center text-[#6B7280] dark:text-[#9CA3AF]">
            {t('donate.card.securePayments')}
          </p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!isFormValid() || paying || paymentSuccess}
          className={`w-full py-3 rounded-lg text-[14px] font-semibold transition-all flex items-center justify-center gap-2 ${
            isFormValid() && !paying && !paymentSuccess
              ? 'bg-[#1E7A6E] dark:bg-[#4FD1C5] text-white dark:text-[#0F2E2A] hover:bg-[#176758] dark:hover:bg-[#3DB9AD] shadow-md'
              : 'bg-[#E5E7EB] dark:bg-[#1F4D47] text-[#9CA3AF] dark:text-[#6B7280] cursor-not-allowed'
          }`}
        >
          {paying ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Processing...
            </>
          ) : paymentSuccess ? (
            <>
              <CheckCircle className="w-4 h-4" />
              Donation Complete!
            </>
          ) : (
            <>
              Donate ₹{(isCustom ? parseInt(customAmount) || 0 : selectedAmount).toLocaleString()}
            </>
          )}
        </button>
      </form>
    </div>
  );
}
