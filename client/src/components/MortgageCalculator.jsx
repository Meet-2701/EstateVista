import { useState, useEffect, useMemo } from 'react';
import { formatPrice } from '@/lib/utils';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';

export function MortgageCalculator({ price = 15000000 }) {
  const [homePrice, setHomePrice] = useState(price);
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [interestRate, setInterestRate] = useState(8.5);
  const [loanTermYears, setLoanTermYears] = useState(20);

  useEffect(() => {
    setHomePrice(price);
  }, [price]);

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
    <div className="w-full rounded-2xl border border-border bg-card p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-border gap-4">
        <div>
          <h3 className="font-serif text-2xl font-normal text-foreground">
            EMI & Home Loan Calculator
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Estimate monthly payments based on down payment, interest rate, and tenure.
          </p>
        </div>
        <div className="text-left sm:text-right">
          <span className="text-xs text-muted-foreground block">Estimated Monthly EMI</span>
          <span className="font-display text-2xl sm:text-3xl font-semibold text-foreground">
            {formatPrice(calculations.monthlyPayment)}
            <span className="text-xs text-muted-foreground font-normal ml-1">/mo</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground block">
              Property Price (₹)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">
                ₹
              </span>
              <Input
                type="number"
                value={homePrice}
                onChange={(e) => setHomePrice(Math.max(0, Number(e.target.value)))}
                className="pl-8 rounded-xl font-medium"
              />
            </div>
            <span className="text-[11px] text-muted-foreground block">
              {formatPrice(homePrice, { compact: false })} ({formatPrice(homePrice)})
            </span>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground font-medium">
                Down Payment ({downPaymentPercent}%)
              </span>
              <span className="font-semibold text-foreground">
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

          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground font-medium">Interest Rate</span>
              <span className="font-semibold text-foreground">{interestRate}% p.a.</span>
            </div>
            <Slider
              value={[interestRate]}
              onValueChange={([val]) => setInterestRate(val)}
              min={6}
              max={14}
              step={0.1}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground block">Loan Tenure</label>
            <div className="grid grid-cols-4 gap-2">
              {[10, 15, 20, 30].map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setLoanTermYears(term)}
                  className={`py-2 text-xs font-medium rounded-lg border transition-colors ${
                    loanTermYears === term
                      ? 'border-foreground bg-foreground text-background font-semibold'
                      : 'border-border bg-muted/30 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {term} yrs
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-muted/40 border border-border flex flex-col justify-between space-y-4">
          <span className="text-xs font-semibold text-foreground">Loan Breakdown</span>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between pb-2 border-b border-border/60">
              <span className="text-muted-foreground">Loan Principal</span>
              <span className="font-medium text-foreground">
                {formatPrice(calculations.principal)}
              </span>
            </div>
            <div className="flex justify-between pb-2 border-b border-border/60">
              <span className="text-muted-foreground">Down Payment</span>
              <span className="font-medium text-foreground">
                {formatPrice(calculations.downPayment)}
              </span>
            </div>
            <div className="flex justify-between pb-2 border-b border-border/60">
              <span className="text-muted-foreground">Total Interest Payable</span>
              <span className="font-medium text-foreground">
                {formatPrice(calculations.totalInterest)}
              </span>
            </div>
            <div className="flex justify-between pt-1">
              <span className="font-semibold text-foreground">Total Loan Repayment</span>
              <span className="font-semibold text-foreground">
                {formatPrice(calculations.totalCost)}
              </span>
            </div>
          </div>

          <p className="text-[11px] text-muted-foreground leading-relaxed pt-2 border-t border-border/50">
            Indicative figures only. Actual EMI and fees depend on lender terms, stamp duty, and registration charges.
          </p>
        </div>
      </div>
    </div>
  );
}

export default MortgageCalculator;
