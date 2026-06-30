import { useListLeads } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, Phone, Mail, Globe, MessageSquare } from "lucide-react";
import { Link } from "wouter";

const STATUSES = ['NEW', 'CONTACTED', 'QUALIFIED', 'BOOKED', 'QUOTE_SENT', 'WON', 'LOST'];

export default function Leads() {
  const { data: leads, isLoading } = useListLeads();

  if (isLoading) return <div className="p-8">Loading pipeline...</div>;

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'WHATSAPP': return <MessageCircle size={14} className="text-green-500" />;
      case 'SMS': return <MessageSquare size={14} className="text-blue-500" />;
      case 'EMAIL': return <Mail size={14} className="text-yellow-500" />;
      case 'VOICE': return <Phone size={14} className="text-purple-500" />;
      default: return <Globe size={14} className="text-gray-500" />;
    }
  };

  const getScoreColor = (score: number) => {
    if (score < 40) return 'bg-red-500/20 text-red-500';
    if (score < 70) return 'bg-amber-500/20 text-amber-500';
    return 'bg-green-500/20 text-green-500';
  };

  return (
    <div className="p-8 h-full flex flex-col">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Pipeline</h1>
          <p className="text-muted-foreground">Manage and track your active construction leads.</p>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto flex gap-4 pb-4">
        {STATUSES.map(status => {
          const colLeads = leads?.filter(l => l.status === status) || [];
          return (
            <div key={status} className="flex-none w-80 bg-secondary/30 rounded-lg p-3 flex flex-col gap-3 h-full overflow-hidden border border-border/50">
              <div className="flex justify-between items-center px-1">
                <h3 className="font-semibold text-sm tracking-wider uppercase text-muted-foreground">{status.replace('_', ' ')}</h3>
                <Badge variant="secondary" className="bg-background">{colLeads.length}</Badge>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {colLeads.map(lead => (
                  <Link key={lead.id} href={`/leads/${lead.id}`}>
                    <Card className="cursor-pointer hover:border-primary/50 transition-colors bg-card/80 border-border/50">
                      <CardContent className="p-3 space-y-3">
                        <div className="flex justify-between items-start">
                          <h4 className="font-medium text-sm">{lead.name}</h4>
                          {getChannelIcon(lead.channel)}
                        </div>
                        
                        <div className="flex justify-between items-center text-xs text-muted-foreground">
                          <span className="truncate max-w-[150px]">{lead.service?.replace(/_/g, ' ') || 'Unspecified'}</span>
                          <Badge variant="outline" className={`text-[10px] px-1 py-0 border-0 ${getScoreColor(lead.score)}`}>
                            {lead.score}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
