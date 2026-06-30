import { useListAppointments } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarIcon, Clock, MapPin, Video, Phone, Plus } from "lucide-react";
import { format } from "date-fns";

export default function Appointments() {
  const { data: appointments, isLoading } = useListAppointments();

  if (isLoading) return <div className="p-8">Loading appointments...</div>;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'SITE_VISIT': return <MapPin size={16} />;
      case 'VIDEO_CALL': return <Video size={16} />;
      case 'PHONE_CALL': return <Phone size={16} />;
      default: return <CalendarIcon size={16} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED': return 'bg-green-500/20 text-green-500';
      case 'SCHEDULED': return 'bg-blue-500/20 text-blue-500';
      case 'COMPLETED': return 'bg-gray-500/20 text-gray-500';
      case 'CANCELLED': 
      case 'NO_SHOW': return 'bg-red-500/20 text-red-500';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Appointments</h1>
          <p className="text-muted-foreground">Site visits, calls, and meetings</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> New Appointment
        </Button>
      </div>

      <div className="grid gap-4">
        {appointments?.length === 0 ? (
          <div className="text-center py-12 border border-dashed rounded-lg bg-card/30">
            <CalendarIcon className="mx-auto h-12 w-12 text-muted-foreground opacity-50 mb-4" />
            <h3 className="font-medium">No appointments</h3>
            <p className="text-sm text-muted-foreground">You don't have any upcoming appointments scheduled.</p>
          </div>
        ) : (
          appointments?.map(apt => (
            <Card key={apt.id} className="bg-card/50 hover:bg-card transition-colors">
              <CardContent className="p-6 flex items-center justify-between">
                <div className="flex items-start gap-6">
                  <div className="text-center min-w-[80px]">
                    <div className="text-sm text-primary font-bold uppercase">{format(new Date(apt.scheduledAt), 'MMM')}</div>
                    <div className="text-3xl font-light">{format(new Date(apt.scheduledAt), 'dd')}</div>
                    <div className="text-xs text-muted-foreground mt-1">{format(new Date(apt.scheduledAt), 'HH:mm')}</div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-lg">{apt.leadName || 'Unknown Lead'}</h3>
                      <Badge variant="outline" className={getStatusColor(apt.status)}>{apt.status}</Badge>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        {getTypeIcon(apt.type)}
                        {apt.type.replace('_', ' ')}
                      </span>
                      {apt.duration && (
                        <span className="flex items-center gap-1">
                          <Clock size={14} />
                          {apt.duration} mins
                        </span>
                      )}
                    </div>

                    {apt.address && (
                      <p className="text-sm flex items-center gap-1 mt-2 text-muted-foreground">
                        <MapPin size={14} /> {apt.address}
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">Edit</Button>
                  <Button variant="default" size="sm">Details</Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
