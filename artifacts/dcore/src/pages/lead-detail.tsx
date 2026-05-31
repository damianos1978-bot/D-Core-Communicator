import { useRoute } from "wouter";
import { useGetLead, useQualifyLead, useUpdateLead } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Phone, Mail, MapPin, Calendar, Clock, CheckCircle2, MessageSquare, Briefcase } from "lucide-react";
import { format } from "date-fns";

export default function LeadDetail() {
  const [, params] = useRoute("/leads/:id");
  const id = parseInt(params?.id || "0");
  
  const { data: lead, isLoading } = useGetLead(id, { query: { enabled: !!id } });
  const qualifyLead = useQualifyLead();
  
  if (isLoading) return <div className="p-8">Loading lead...</div>;
  if (!lead) return <div className="p-8">Lead not found</div>;

  const handleQualify = () => {
    qualifyLead.mutate({ id, data: { responses: {} } });
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">{lead.name}</h1>
          <div className="flex items-center gap-3 mt-2 text-muted-foreground">
            <Badge variant="outline">{lead.status.replace('_', ' ')}</Badge>
            <span className="flex items-center gap-1"><Phone size={14}/> {lead.phone}</span>
            {lead.email && <span className="flex items-center gap-1"><Mail size={14}/> {lead.email}</span>}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleQualify} disabled={qualifyLead.isPending}>
            <CheckCircle2 className="mr-2 h-4 w-4" />
            AI Qualify
          </Button>
          <Button>Edit Lead</Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <Card className="bg-card/50">
            <CardHeader>
              <CardTitle className="text-lg">AI Qualification Summary</CardTitle>
            </CardHeader>
            <CardContent>
              {lead.aiSummary ? (
                <p className="text-sm leading-relaxed">{lead.aiSummary}</p>
              ) : (
                <p className="text-sm text-muted-foreground italic">No AI summary available yet. Run AI Qualify to generate insights.</p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-card/50">
            <CardHeader>
              <CardTitle className="text-lg">Project Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-muted-foreground block mb-1">Service Required</span>
                  <div className="flex items-center gap-2 font-medium">
                    <Briefcase size={16} className="text-primary"/>
                    {lead.service?.replace(/_/g, ' ') || 'Unspecified'}
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground block mb-1">Estimated Budget</span>
                  <div className="font-medium">
                    {lead.budget ? `£${lead.budget.toLocaleString()}` : 'Not provided'}
                  </div>
                </div>
                <div className="col-span-2">
                  <span className="text-muted-foreground block mb-1">Address</span>
                  <div className="flex items-center gap-2 font-medium">
                    <MapPin size={16} className="text-muted-foreground"/>
                    {lead.address ? `${lead.address}${lead.postcode ? `, ${lead.postcode}` : ''}` : 'No address provided'}
                  </div>
                </div>
              </div>
              {lead.notes && (
                <div className="pt-4 border-t border-border/50">
                  <span className="text-muted-foreground block mb-1">Notes</span>
                  <p>{lead.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-card/50">
            <CardHeader>
              <CardTitle className="text-lg">Lead Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold mb-2">{lead.score} <span className="text-sm text-muted-foreground font-normal">/ 100</span></div>
              <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                <div 
                  className={`h-full ${lead.score > 70 ? 'bg-green-500' : lead.score > 40 ? 'bg-amber-500' : 'bg-red-500'}`} 
                  style={{ width: `${lead.score}%` }}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50">
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="secondary" className="w-full justify-start"><MessageSquare className="mr-2 h-4 w-4"/> View Conversation</Button>
              <Button variant="secondary" className="w-full justify-start"><Calendar className="mr-2 h-4 w-4"/> Schedule Appointment</Button>
              <Button variant="secondary" className="w-full justify-start"><Clock className="mr-2 h-4 w-4"/> Create Task</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
