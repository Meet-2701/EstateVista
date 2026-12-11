import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export default function About() {
  const principles = [
    {
      number: '01',
      title: 'Architectural Integrity',
      desc: 'We curate homes defined by deliberate spatial planning, natural light orientation, and enduring materials rather than ephemeral trends.',
    },
    {
      number: '02',
      title: 'Bespoke Verification',
      desc: 'Every deed, deed restriction, and owner identity undergoes legal verification before public cataloging to ensure seamless escrow.',
    },
    {
      number: '03',
      title: 'Discreet Discovery',
      desc: 'Connecting discerning buyers directly with authenticated hosts and estates without intrusive intermediary broker networks.',
    },
    {
      number: '04',
      title: 'Preserving Heritage',
      desc: 'Championing both mid-century masterworks, historic urban conversions, and carbon-conscious modern architectural builds.',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      {/* Editorial Header */}
      <section className="py-24 sm:py-32 px-6 sm:px-8 border-b border-border/70 text-center max-w-4xl mx-auto">
        <span className="text-[10px] uppercase tracking-[0.25em] text-accent font-semibold block mb-4">
          Manifesto & Heritage
        </span>
        <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-light tracking-tight leading-[1.1]">
          We curate spaces that inspire quiet permanence.
        </h1>
        <p className="mt-8 text-sm sm:text-base text-muted-foreground font-light max-w-2xl mx-auto leading-relaxed">
          EstateVista was founded to transcend generic real estate feeds. We treat residential architecture as enduring culture, connecting custodians of remarkable properties with those who appreciate them.
        </p>
      </section>

      {/* Featured Editorial Split */}
      <section className="py-24 max-w-7xl mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-semibold">
              The Standard
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal leading-snug">
              Every residence in our catalog represents a considered viewpoint.
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Mainstream platforms celebrate sheer quantity, resulting in bloated, unverified listings. We intentionally limit our active index to residences where architectural intent is palpable.
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              From cantilevered glass pavilions in the hills to restored brownstones and contemporary urban penthouses, our standard remains singular: authentic quality.
            </p>
          </div>

          <div className="lg:col-span-7 aspect-[16/10] rounded-2xl overflow-hidden bg-muted border border-border/70 shadow-lg">
            <img
              src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=85"
              alt="Curated Architecture"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 4 Pillars Grid */}
      <section className="py-24 bg-card border-y border-border/70">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="max-w-2xl mb-16">
            <span className="text-[10px] uppercase tracking-[0.2em] text-accent font-semibold block mb-2">
              Foundations
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal">Our Guiding Tenets</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {principles.map((p) => (
              <div key={p.number} className="space-y-4 pt-6 border-t border-border/60">
                <span className="font-mono text-xs text-muted-foreground tracking-widest">{p.number}</span>
                <h3 className="font-serif text-xl font-normal text-foreground">{p.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Private Acquisition Call */}
      <section className="py-24 max-w-3xl mx-auto px-6 text-center space-y-6">
        <h2 className="font-serif text-3xl sm:text-4xl font-normal">Begin Your Exploration</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Access the public index of residences or submit your private architectural holding for consideration.
        </p>
        <div className="pt-2 flex justify-center gap-4">
          <Link to="/search">
            <Button size="lg" className="rounded-xl px-7 text-xs uppercase tracking-wider font-semibold">
              Explore Active Residences
            </Button>
          </Link>
          <Link to="/create-listing">
            <Button size="lg" variant="outline" className="rounded-xl px-7 text-xs uppercase tracking-wider font-semibold">
              Submit a Holding
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
