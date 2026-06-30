import { useListTasks, useUpdateTask } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Calendar, AlertCircle } from "lucide-react";
import { format } from "date-fns";

export default function Tasks() {
  const { data: tasks, isLoading } = useListTasks();
  const updateTask = useUpdateTask();

  if (isLoading) return <div className="p-8">Loading tasks...</div>;

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT': return 'bg-red-500/20 text-red-500 border-red-500/50';
      case 'HIGH': return 'bg-amber-500/20 text-amber-500 border-amber-500/50';
      case 'MEDIUM': return 'bg-blue-500/20 text-blue-500 border-blue-500/50';
      default: return 'bg-secondary text-secondary-foreground border-border';
    }
  };

  const handleToggle = (id: number, currentStatus: string) => {
    const newStatus = currentStatus === 'DONE' ? 'TODO' : 'DONE';
    updateTask.mutate({ id, data: { status: newStatus as any } });
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Tasks</h1>
          <p className="text-muted-foreground">Action items and to-dos</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Add Task
        </Button>
      </div>

      <div className="space-y-3">
        {tasks?.length === 0 ? (
          <div className="text-center py-12 border border-dashed rounded-lg bg-card/30">
            <h3 className="font-medium">All caught up!</h3>
            <p className="text-sm text-muted-foreground">You don't have any pending tasks.</p>
          </div>
        ) : (
          tasks?.map(task => (
            <Card key={task.id} className={`bg-card/50 transition-colors ${task.status === 'DONE' ? 'opacity-60' : ''}`}>
              <CardContent className="p-4 flex items-start gap-4">
                <div className="mt-1">
                  <Checkbox 
                    checked={task.status === 'DONE'} 
                    onCheckedChange={() => handleToggle(task.id, task.status)}
                    className={task.status === 'DONE' ? 'border-primary bg-primary' : ''}
                  />
                </div>
                
                <div className="flex-1 space-y-1">
                  <h3 className={`font-medium ${task.status === 'DONE' ? 'line-through text-muted-foreground' : ''}`}>
                    {task.title}
                  </h3>
                  {task.description && (
                    <p className="text-sm text-muted-foreground line-clamp-1">{task.description}</p>
                  )}
                  <div className="flex items-center gap-3 pt-2">
                    <Badge variant="outline" className={`text-[10px] ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </Badge>
                    {task.leadName && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        Related: {task.leadName}
                      </span>
                    )}
                    {task.dueAt && (
                      <span className={`text-xs flex items-center gap-1 ${new Date(task.dueAt) < new Date() && task.status !== 'DONE' ? 'text-destructive font-medium' : 'text-muted-foreground'}`}>
                        <Calendar size={12} />
                        {format(new Date(task.dueAt), 'MMM dd, yyyy')}
                      </span>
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
