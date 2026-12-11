import { useEffect, useState } from 'react';
import { Send, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

export default function Contact({ listing }) {
  const [landlord, setLandlord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    const fetchLandlord = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/user/${listing.userRef}`);
        const data = await res.json();
        if (!active) return;
        if (res.ok && data && data._id) {
          setLandlord(data);
        } else {
          setLandlord({
            username: 'EstateVista Advisory',
            email: 'inquiries@estatevista.com',
            avatar: '',
          });
        }
      } catch {
        if (active) {
          setLandlord({
            username: 'EstateVista Advisory',
            email: 'inquiries@estatevista.com',
            avatar: '',
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchLandlord();
    return () => {
      active = false;
    };
  }, [listing.userRef]);

  if (loading || !landlord) {
    return (
      <div className="p-5 rounded-xl border border-border bg-muted/30 animate-pulse space-y-3">
        <div className="h-5 w-40 bg-muted rounded" />
        <div className="h-20 w-full bg-muted rounded" />
      </div>
    );
  }

  const defaultBody =
    message.trim() ||
    `Hello ${landlord.username}, I am interested in "${listing.name}" (${listing.address}). Please share availability and next steps.`;

  const mailtoHref = `mailto:${landlord.email}?subject=${encodeURIComponent(
    `Property Inquiry: ${listing.name}`
  )}&body=${encodeURIComponent(defaultBody)}`;

  return (
    <div className="flex flex-col gap-4 p-4 rounded-xl bg-muted/30 border border-border">
      <div className="flex items-center gap-3">
        <Avatar className="h-11 w-11 border border-border">
          <AvatarImage src={landlord.avatar} alt={landlord.username} />
          <AvatarFallback className="bg-secondary text-foreground font-semibold text-xs">
            {landlord.username?.slice(0, 2).toUpperCase() || 'EV'}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-foreground text-sm truncate">
              {landlord.username}
            </span>
            <Badge
              variant="outline"
              className="text-[10px] px-2 py-0 border-emerald-500/40 text-emerald-600 dark:text-emerald-400 font-medium shrink-0"
            >
              Listed Owner
            </Badge>
          </div>
          <span className="text-xs text-muted-foreground truncate">{landlord.email}</span>
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="contact-msg"
          className="text-xs font-medium text-foreground flex items-center gap-1.5"
        >
          <MessageSquare className="h-3.5 w-3.5 text-muted-foreground" />
          <span>Your message</span>
        </label>
        <Textarea
          id="contact-msg"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={`Hi ${landlord.username}, I'm interested in ${listing.name}. Is it available for a viewing?`}
          className="rounded-xl resize-none bg-card text-xs"
        />
      </div>

      <a href={mailtoHref} className="w-full">
        <Button className="w-full gap-2 rounded-xl h-11 text-xs font-medium">
          <Send className="h-3.5 w-3.5" />
          <span>Send Email Inquiry</span>
        </Button>
      </a>
    </div>
  );
}
