import { useListQuotes } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, FileText, Send, Eye, Edit2 } from "lucide-react";
import { format } from "date-fns";

export default function Quotes() {
  const { data: quotes, isLoading } = useListQuotes();

  if (isLoading) return <div className="p-8">Loading quotes...</div>;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACCEPTED': return 'bg-green-500/20 text-green-500 border-green-500/20';
      case 'SENT': return 'bg-blue-500/20 text-blue-500 border-blue-500/20';
      case 'VIEWED': return 'bg-purple-500/20 text-purple-500 border-purple-500/20';
      case 'REJECTED': 
      case 'EXPIRED': return 'bg-red-500/20 text-red-500 border-red-500/20';
      default: return 'bg-secondary text-secondary-foreground border-border';
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Quotes</h1>
          <p className="text-muted-foreground">Manage estimates and proposals</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Create Quote
        </Button>
      </div>

      <div className="grid gap-4">
        {quotes?.length === 0 ? (
          <div className="text-center py-12 border border-dashed rounded-lg bg-card/30">
            <FileText className="mx-auto h-12 w-12 text-muted-foreground opacity-50 mb-4" />
            <h3 className="font-medium">No quotes</h3>
            <p className="text-sm text-muted-foreground">Create a quote to send an estimate to a lead.</p>
          </div>
        ) : (
          quotes?.map(quote => (
            <Card key={quote.id} className="bg-card/50 hover:bg-card transition-colors">
              <CardContent className="p-6 flex items-center justify-between">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-3">
                    <h3 className="font-bold text-lg">{quote.leadName || 'Unknown Lead'}</h3>
                    <Badge variant="outline" className={getStatusColor(quote.status)}>{quote.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{quote.service.replace(/_/g, ' ')}</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Created {format(new Date(quote.createdAt), 'MMM dd, yyyy')}
                    {quote.validUntil && ` • Valid until ${format(new Date(quote.validUntil), 'MMM dd, yyyy')}`}
                  </p>
                </div>
                
                <div className="flex items-center gap-8">
                  <div className="text-right">
                    <div className="text-2xl font-light">£{quote.amount.toLocaleString()}</div>
                    {quote.vatAmount && (
                      <div className="text-xs text-muted-foreground">+ £{quote.vatAmount.toLocaleString()} VAT</div>
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    {quote.status === 'DRAFT' && (
                      <>
                        <Button variant="outline" size="sm"><Edit2 size={14} className="mr-1"/> Edit</Button>
                        <Button size="sm"><Send size={14} className="mr-1"/> Send</Button>
                      </>
                    )}
                    {quote.status !== 'DRAFT' && (
                      <Button variant="outline" size="sm"><Eye size={14} className="mr-1"/> View</Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
