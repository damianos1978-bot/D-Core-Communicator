import { useGetSettings, useUpdateSettings } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const { data: settings, isLoading } = useGetSettings();
  const updateSettings = useUpdateSettings();
  const { toast } = useToast();

  const form = useForm({
    defaultValues: {
      companyName: "",
      adminPhone: "",
      aiEnabled: true,
      whatsappEnabled: true,
      smsEnabled: true,
      emailEnabled: true,
      aiGreeting: "",
    }
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        companyName: settings.companyName,
        adminPhone: settings.adminPhone,
        aiEnabled: settings.aiEnabled,
        whatsappEnabled: settings.whatsappEnabled,
        smsEnabled: settings.smsEnabled,
        emailEnabled: settings.emailEnabled,
        aiGreeting: settings.aiGreeting || "",
      });
    }
  }, [settings, form]);

  const onSubmit = (data: any) => {
    updateSettings.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Settings saved", description: "Platform configuration updated successfully." });
      }
    });
  };

  if (isLoading) return <div className="p-8">Loading settings...</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Platform Settings</h1>
        <p className="text-muted-foreground">Configure AI agents, channels, and company profile</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card className="bg-card/50">
            <CardHeader>
              <CardTitle>Company Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField control={form.control} name="companyName" render={({ field }) => (
                <FormItem>
                  <FormLabel>Company Name</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                </FormItem>
              )}/>
              <FormField control={form.control} name="adminPhone" render={({ field }) => (
                <FormItem>
                  <FormLabel>Admin Phone (System Notifications)</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                </FormItem>
              )}/>
            </CardContent>
          </Card>

          <Card className="bg-card/50">
            <CardHeader>
              <CardTitle>AI Agent Configuration</CardTitle>
              <CardDescription>Control how the AI responds to incoming leads</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField control={form.control} name="aiEnabled" render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border border-border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Master AI Toggle</FormLabel>
                    <p className="text-sm text-muted-foreground">Enable or disable automated AI responses globally.</p>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}/>
              
              <FormField control={form.control} name="aiGreeting" render={({ field }) => (
                <FormItem>
                  <FormLabel>Default AI Greeting</FormLabel>
                  <FormControl><Textarea rows={3} {...field} placeholder="Hi, thanks for contacting D-Core Construction..." /></FormControl>
                  <FormMessage />
                </FormItem>
              )}/>
            </CardContent>
          </Card>

          <Card className="bg-card/50">
            <CardHeader>
              <CardTitle>Channel Integrations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField control={form.control} name="whatsappEnabled" render={({ field }) => (
                <FormItem className="flex items-center space-x-3">
                  <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                  <FormLabel className="font-normal">WhatsApp Business API</FormLabel>
                </FormItem>
              )}/>
              <FormField control={form.control} name="smsEnabled" render={({ field }) => (
                <FormItem className="flex items-center space-x-3">
                  <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                  <FormLabel className="font-normal">SMS (Twilio)</FormLabel>
                </FormItem>
              )}/>
              <FormField control={form.control} name="emailEnabled" render={({ field }) => (
                <FormItem className="flex items-center space-x-3">
                  <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                  <FormLabel className="font-normal">Email</FormLabel>
                </FormItem>
              )}/>
            </CardContent>
          </Card>

          <Button type="submit" className="w-full" disabled={updateSettings.isPending}>
            Save Configuration
          </Button>
        </form>
      </Form>
    </div>
  );
}
