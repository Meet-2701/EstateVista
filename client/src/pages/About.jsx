import { Link } from 'react-router-dom';
import { ShieldCheck, Building2, Users, LineChart } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function About() {
  const highlights = [
    {
      icon: Building2,
      title: 'Quality over clutter',
      desc: 'Each property includes clear floor dimensions, accurate photos, and straightforward contract details—no duplicate spam listings.',
    },
    {
      icon: ShieldCheck,
      title: 'Transparent details',
      desc: 'Upfront pricing in Indian Rupees, per-square-foot benchmarks, and registration references where applicable.',
    },
    {
      icon: Users,
      title: 'Direct owner connection',
      desc: 'Schedule an on-site visit or send an inquiry straight to the property owner without middleman call centers.',
    },
    {
      icon: LineChart,
      title: 'Practical financing tools',
      desc: 'Built-in EMI and down-payment modeling on every sale listing so you can evaluate real monthly costs right away.',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <section className="py-16 sm:py-24 px-5 sm:px-8 border-b border-border text-center max-w-4xl mx-auto">
        <p className="text-xs uppercase tracking-widest text-brand font-semibold mb-3">
          About EstateVista
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight leading-[1.12]">
          A calmer, clearer way to buy, rent, and list homes.
        </h1>
        <p className="mt-6 text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          EstateVista brings together well-designed homes across leading Indian cities and international destinations, pairing clean presentation with practical tools for buyers, tenants, and property owners.
        </p>
      </section>

      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="font-serif text-3xl sm:text-4xl font-normal leading-snug">
              Built for real decisions, not endless scrolling.
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Traditional property portals bury important details behind pop-ups, duplicate broker uploads, and vague pricing. We focus on accurate specifications, crisp photography, and honest numbers.
            </p>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Whether you&apos;re comparing urban apartments, looking for a long-term rental, or listing your own property, everything you need is available in one clean workspace.
            </p>
          </div>

          <div className="lg:col-span-7 aspect-[16/10] rounded-2xl overflow-hidden bg-muted border border-border">
            <img
              src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=85"
              alt="Contemporary residence with pool"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-card border-y border-border">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-xl mb-12">
            <h2 className="font-serif text-3xl sm:text-4xl font-normal">What sets us apart</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="space-y-3 pt-5 border-t border-border">
                  <Icon className="h-5 w-5 text-brand" />
                  <h3 className="font-serif text-xl font-normal text-foreground">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 max-w-2xl mx-auto px-5 text-center space-y-5">
        <h2 className="font-serif text-3xl sm:text-4xl font-normal">Ready to get started?</h2>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
          Explore available homes across all categories or publish your property in minutes.
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link to="/search">
            <Button size="lg" className="rounded-xl px-7 text-xs font-semibold">
              Browse Properties
            </Button>
          </Link>
          <Link to="/create-listing">
            <Button size="lg" variant="outline" className="rounded-xl px-7 text-xs font-semibold">
              List a Property
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
