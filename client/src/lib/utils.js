import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price, { compact = true } = {}) {
  if (price === undefined || price === null || Number.isNaN(Number(price))) return '₹0';
  const num = Number(price);

  if (compact) {
    if (num >= 10000000) {
      const cr = num / 10000000;
      return `₹${cr % 1 === 0 ? cr.toFixed(0) : cr.toFixed(2)} Cr`;
    }
    if (num >= 100000) {
      const lakh = num / 100000;
      return `₹${lakh % 1 === 0 ? lakh.toFixed(0) : lakh.toFixed(2)} L`;
    }
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(num);
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function calculateEMI(
  propertyPrice,
  downPaymentPercent = 20,
  interestRate = 8.5,
  tenureYears = 20
) {
  if (!propertyPrice || Number.isNaN(Number(propertyPrice))) {
    return { monthlyEMI: 0, formattedEMI: '₹0' };
  }
  const principal = (Number(propertyPrice) * (100 - downPaymentPercent)) / 100;
  const monthlyRate = interestRate / 100 / 12;
  const totalMonths = tenureYears * 12;

  if (principal <= 0 || monthlyRate <= 0) {
    return { monthlyEMI: 0, formattedEMI: '₹0' };
  }

  const emi =
    (principal * (monthlyRate * Math.pow(1 + monthlyRate, totalMonths))) /
    (Math.pow(1 + monthlyRate, totalMonths) - 1);

  const rounded = Math.round(emi);
  return {
    monthlyEMI: rounded,
    formattedEMI: formatPrice(rounded, { compact: true }),
  };
}

export function formatPricePerSqft(price, area = 1850) {
  if (!price || !area || Number.isNaN(Number(price)) || Number.isNaN(Number(area))) {
    return '₹0 / sq.ft';
  }
  const rate = Math.round(Number(price) / Number(area));
  return `${new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(rate)} / sq.ft`;
}

export function getBHK(bedrooms) {
  const count = Number(bedrooms) || 1;
  return `${count} BHK`;
}

const INDIAN_STATES_OR_CITIES =
  /\b(india|mumbai|maharashtra|delhi|gurugram|gurgaon|haryana|bengaluru|bangalore|karnataka|hyderabad|telangana|goa|alibaug|pune|chennai|kolkata|noida|jaipur|ahmedabad|kerala)\b/i;

export function isIndianProperty(listing) {
  if (!listing) return false;
  if (INDIAN_STATES_OR_CITIES.test(listing.address || '')) return true;
  if (listing.reraId && /^(P\d|PRM\/|HRERA|MAHARERA|DL-RERA|PRGO)/i.test(listing.reraId)) {
    return true;
  }
  return false;
}

export function formatDate(date) {
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(date));
}
