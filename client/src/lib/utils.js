import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Format currency to Indian Rupees (INR) with Crores (Cr), Lakhs (L), or standard Indian numbering
 * @param {number|string} price
 * @param {object} options { compact: boolean }
 */
export function formatPrice(price, { compact = true } = {}) {
  if (price === undefined || price === null || isNaN(price)) return '₹0';
  const num = Number(price);

  if (compact) {
    if (num >= 10000000) {
      // 1 Crore = 10,000,000
      const cr = num / 10000000;
      return `₹ ${cr % 1 === 0 ? cr.toFixed(0) : cr.toFixed(2)} Cr`;
    }
    if (num >= 100000) {
      // 1 Lakh = 100,000
      const lakh = num / 100000;
      return `₹ ${lakh % 1 === 0 ? lakh.toFixed(0) : lakh.toFixed(2)} L`;
    }
    // Below 1 Lakh (e.g., ₹45,000)
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(num);
  }

  // Full Indian number system formatting (e.g. ₹ 1,45,00,000)
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

/**
 * Calculate estimated monthly EMI for Indian Home Loans (standard 8.5% benchmark for 20 years)
 * @param {number} propertyPrice
 * @param {number} downPaymentPercent (default 20%)
 * @param {number} interestRate (default 8.5%)
 * @param {number} tenureYears (default 20 years)
 */
export function calculateEMI(
  propertyPrice,
  downPaymentPercent = 20,
  interestRate = 8.5,
  tenureYears = 20
) {
  if (!propertyPrice || isNaN(propertyPrice)) return { monthlyEMI: 0, formattedEMI: '₹0' };
  const principal = (propertyPrice * (100 - downPaymentPercent)) / 100;
  const monthlyRate = interestRate / 100 / 12;
  const totalMonths = tenureYears * 12;

  if (principal <= 0 || monthlyRate <= 0) return { monthlyEMI: 0, formattedEMI: '₹0' };

  const emi =
    (principal * (monthlyRate * Math.pow(1 + monthlyRate, totalMonths))) /
    (Math.pow(1 + monthlyRate, totalMonths) - 1);

  const rounded = Math.round(emi);
  return {
    monthlyEMI: rounded,
    formattedEMI: formatPrice(rounded, { compact: true }),
  };
}

/**
 * Calculate rate per square foot
 */
export function formatPricePerSqft(price, area = 1850) {
  if (!price || !area || isNaN(price) || isNaN(area)) return '₹0 / sq.ft';
  const rate = Math.round(price / area);
  return `${new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(rate)} / sq.ft`;
}

/**
 * Format configuration / BHK label
 */
export function getBHK(bedrooms) {
  if (!bedrooms) return '1 BHK';
  if (bedrooms >= 4) return `${bedrooms} BHK Luxury Suite`;
  return `${bedrooms} BHK`;
}

export function formatDate(date) {
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(date));
}

export function truncateText(text, maxLength = 100) {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '...';
}

export function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\w ]+/g, '')
    .replace(/ +/g, '-');
}
