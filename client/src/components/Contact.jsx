import { useEffect, useState } from 'react';
import { Mail, Send, User, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

export default function Contact({ listing }) {
  const [landlord, setLandlord] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchLandlord = async () => {
      try {
        const res = await fetch(`/api/user/${listing.userRef}`);
        const data = await res.json();
        setLandlord(data);
      } catch (error) {
        console.error('Error fetching landlord info:', error);
      }
    };
    fetchLandlord();
  }, [listing.userRef]);

  if (!landlord) {
    return (
      <div className="p-6 rounded-2xl border border-border bg-card animate-pulse">
        <div className="h-5 w-40 bg-muted rounded mb-3" />
        <div className="h-20 w-full bg-muted rounded" />
      </div>
    );
  }

  const mailtoHref = `mailto:${landlord.email}?subject=${encodeURIComponent(
    `Inquiry regarding ${listing.name}`
  )}&body=${encodeURIComponent(message)}`;

  return (
    <div className="flex flex-col gap-4 p-6 rounded-2xl bg-card border border-border shadow-sm">
      <div className="flex items-center gap-3">
        <Avatar className="h-12 w-12 border border-border">
          <AvatarImage src={landlord.avatar} alt={landlord.username} />
          <AvatarFallback className="bg-primary/10 text-primary font-bold">
            {landlord.username?.slice(0, 2).toUpperCase() || 'LL'}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-foreground text-base">
              {landlord.username}
            </span>
            <Badge variant="outline" className="text-[10px] px-2 py-0 border-emerald-500/40 text-emerald-500 font-medium">
              Verified Host
            </Badge>
          </div>
          <span className="text-xs text-muted-foreground">
            Contact regarding <span className="font-medium text-foreground">{listing.name}</span>
          </span>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact-msg" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <MessageSquare className="h-3.5 w-3.5" />
          <span>Your Message</span>
        </label>
        <Textarea
          id="contact-msg"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={`Hello ${landlord.username}, I am interested in ${listing.name}. Is it currently available for viewing?`}
          className="rounded-xl resize-none"
        />
      </div>

      <a href={mailtoHref} className="w-full">
        <Button className="w-full gap-2 rounded-xl py-5 font-semibold shadow-md">
          <Send className="h-4 w-4" />
          <span>Send Message to Landlord</span>
        </Button>
      </a>
    </div>
  );
}
