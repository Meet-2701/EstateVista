import { useState, useMemo } from 'react';
import { Calculator, Percent, Calendar, ShieldCheck, IndianRupee } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';

export function MortgageCalculator({ price = 15000000 }) {
  const [homePrice, setHomePrice] = useState(price);
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [interestRate, setInterestRate] = useState(8.5); // Standard Indian home loan benchmark
  const [loanTermYears, setLoanTermYears] = useState(20); // 20 years standard Indian tenure

  const calculations = useMemo(() => {
    const downPayment = (homePrice * downPaymentPercent) / 100;
    const principal = homePrice - downPayment;
    const monthlyRate = interestRate / 100 / 12;
    const totalPayments = loanTermYears * 12;

    let monthlyPayment = 0;
    let totalInterest = 0;
    let totalCost = 0;

    if (principal > 0 && monthlyRate > 0 && totalPayments > 0) {
      monthlyPayment =
        (principal * (monthlyRate * Math.pow(1 + monthlyRate, totalPayments))) /
        (Math.pow(1 + monthlyRate, totalPayments) - 1);
      totalCost = monthlyPayment * totalPayments;
      totalInterest = totalCost - principal;
    } else if (principal > 0 && monthlyRate === 0 && totalPayments > 0) {
      monthlyPayment = principal / totalPayments;
      totalCost = principal;
      totalInterest = 0;
    }

    return {
      monthlyPayment: Math.round(monthlyPayment),
      totalInterest: Math.round(totalInterest),
      totalCost: Math.round(totalCost),
      downPayment: Math.round(downPayment),
      principal: Math.round(principal),
    };
  }, [homePrice, downPaymentPercent, interestRate, loanTermYears]);

  return (
    <div className="w-full rounded-2xl border border-border/80 bg-card p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-border/70 gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-[0.25em] text-accent font-semibold block mb-1">
            Indian Home Loan EMI Modeling
          </span>
          <h4 className="font-serif text-2xl font-normal text-foreground">
            Home Loan & EMI Estimation
          </h4>
          <p className="text-xs text-muted-foreground mt-0.5">
            Calibrated to prevailing Indian banking rates (SBI, HDFC, ICICI benchmark).
          </p>
        </div>
        <div className="text-left sm:text-right">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground block">Estimated Monthly EMI</span>
          <span className="font-serif text-3xl font-normal text-foreground">
            {formatPrice(calculations.monthlyPayment)}
            <span className="text-xs text-muted-foreground font-sans ml-1">/mo</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Controls */}
        <div className="space-y-6">
          {/* Property Price */}
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wider text-muted-foreground font-medium block">
              Property Value (₹)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground text-sm font-semibold">₹</span>
              <Input
                type="number"
                value={homePrice}
                onChange={(e) => setHomePrice(Math.max(0, Number(e.target.value)))}
                className="pl-8 rounded-xl font-medium"
              />
            </div>
            <span className="text-[11px] text-muted-foreground block">
              Formatted: {formatPrice(homePrice, { compact: false })} ({formatPrice(homePrice)})
            </span>
          </div>

          {/* Down Payment */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-wider text-muted-foreground font-medium">
                Down Payment ({downPaymentPercent}%)
              </span>
              <span className="font-medium text-foreground">
                {formatPrice(calculations.downPayment)}
              </span>
            </div>
            <Slider
              value={[downPaymentPercent]}
              onValueChange={([val]) => setDownPaymentPercent(val)}
              min={10}
              max={80}
              step={1}
            />
          </div>

          {/* Interest Rate */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-wider text-muted-foreground font-medium">
                Home Loan Interest Rate
              </span>
              <span className="font-medium text-foreground">{interestRate}% p.a.</span>
            </div>
            <Slider
              value={[interestRate]}
              onValueChange={([val]) => setInterestRate(val)}
              min={6}
              max={14}
              step={0.1}
            />
          </div>

          {/* Loan Term */}
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wider text-muted-foreground font-medium block">
              Loan Tenure
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[10, 15, 20, 30].map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setLoanTermYears(term)}
                  className={`py-2 text-xs font-semibold rounded-lg border transition-all ${
                    loanTermYears === term
                      ? 'border-foreground bg-foreground text-background shadow-sm'
                      : 'border-border bg-muted/30 text-muted-foreground hover:bg-muted'
                  }`}
                >
                  {term} Yrs
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Breakdown Summary Card */}
        <div className="p-6 rounded-xl bg-muted/40 border border-border/60 flex flex-col justify-between space-y-4">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">
            Capital Allocation Breakdown (INR)
          </span>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between pb-2 border-b border-border/50">
              <span className="text-muted-foreground">Principal Loan Financed</span>
              <span className="font-medium text-foreground">{formatPrice(calculations.principal)}</span>
            </div>
            <div className="flex justify-between pb-2 border-b border-border/50">
              <span className="text-muted-foreground">Initial Down Payment</span>
              <span className="font-medium text-foreground">{formatPrice(calculations.downPayment)}</span>
            </div>
            <div className="flex justify-between pb-2 border-b border-border/50">
              <span className="text-muted-foreground">Cumulative Interest Payable</span>
              <span className="font-medium text-foreground">{formatPrice(calculations.totalInterest)}</span>
            </div>
            <div className="flex justify-between pt-1">
              <span className="font-semibold text-foreground">Total Capital Committed</span>
              <span className="font-semibold text-foreground">{formatPrice(calculations.totalCost)}</span>
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-border/40">
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium leading-relaxed">
              * Tax advantages: Deductions up to ₹1.5 Lakh under Sec 80C (Principal) & up to ₹2 Lakh under Sec 24b (Interest) per financial year.
            </p>
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              Excludes state stamp duty, GST (if under-construction), and registration fees.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MortgageCalculator;
