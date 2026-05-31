import { useState } from "react";
import { useListConversations, useGetConversation, useSendMessage } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, Phone, Mail, Send, Bot, User, PhoneCall } from "lucide-react";

export default function Conversations() {
  const { data: conversations, isLoading: convsLoading } = useListConversations();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [msgContent, setMsgContent] = useState("");

  const { data: chatData, isLoading: chatLoading } = useGetConversation(selectedId as number, { 
    query: { enabled: !!selectedId } 
  });
  const sendMessage = useSendMessage();

  const handleSend = () => {
    if (!msgContent.trim() || !selectedId) return;
    sendMessage.mutate({ 
      data: { content: msgContent, role: 'AGENT' } 
    }, {
      onSuccess: () => setMsgContent("")
    });
  };

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'WHATSAPP': return <MessageCircle size={16} className="text-green-500" />;
      case 'SMS': return <Phone size={16} className="text-blue-500" />;
      case 'EMAIL': return <Mail size={16} className="text-yellow-500" />;
      case 'VOICE': return <PhoneCall size={16} className="text-purple-500" />;
      default: return <MessageCircle size={16} />;
    }
  };

  return (
    <div className="flex h-full bg-background border-t border-border">
      {/* List Sidebar */}
      <div className="w-80 border-r border-border bg-card/30 flex flex-col">
        <div className="p-4 border-b border-border">
          <h2 className="font-bold text-lg">Inbox</h2>
        </div>
        <ScrollArea className="flex-1">
          <div className="divide-y divide-border/50">
            {convsLoading ? (
              <div className="p-4 text-center text-muted-foreground">Loading...</div>
            ) : conversations?.map(conv => (
              <div 
                key={conv.id} 
                onClick={() => setSelectedId(conv.id)}
                className={`p-4 cursor-pointer hover:bg-secondary/50 transition-colors ${selectedId === conv.id ? 'bg-secondary' : ''}`}
              >
                <div className="flex justify-between items-start mb-1">
                  <div className="flex items-center gap-2">
                    {getChannelIcon(conv.channel)}
                    <span className="font-medium text-sm">{conv.leadName || 'Unknown Lead'}</span>
                  </div>
                  {conv.unreadCount ? <Badge className="bg-primary text-primary-foreground text-xs">{conv.unreadCount}</Badge> : null}
                </div>
                <p className="text-xs text-muted-foreground truncate">{conv.lastMessage || 'No messages yet'}</p>
                <div className="flex gap-2 mt-2">
                  <Badge variant="outline" className="text-[10px] uppercase">{conv.status}</Badge>
                  {conv.aiHandled && <Badge variant="secondary" className="text-[10px] bg-primary/20 text-primary">AI Active</Badge>}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-background">
        {selectedId ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-border bg-card/50 flex justify-between items-center">
              <div>
                <h3 className="font-bold">{chatData?.leadName || 'Loading...'}</h3>
                <p className="text-xs text-muted-foreground">{chatData?.leadPhone}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{chatData?.channel}</Badge>
              </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {chatLoading ? (
                  <div className="text-center text-muted-foreground">Loading messages...</div>
                ) : chatData?.messages?.map(msg => {
                  const isAgent = msg.role === 'AGENT' || msg.role === 'AI';
                  return (
                    <div key={msg.id} className={`flex ${isAgent ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[70%] rounded-lg p-3 ${isAgent ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>
                        <div className="flex items-center gap-2 mb-1 opacity-70">
                          {msg.role === 'AI' ? <Bot size={12}/> : msg.role === 'AGENT' ? <User size={12}/> : null}
                          <span className="text-[10px] uppercase tracking-wider font-semibold">{msg.role}</span>
                        </div>
                        <p className="text-sm leading-relaxed">{msg.content}</p>
                        <div className="text-[10px] text-right mt-1 opacity-50">
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </ScrollArea>

            {/* Input */}
            <div className="p-4 border-t border-border bg-card/30 flex gap-2">
              <Input 
                value={msgContent}
                onChange={e => setMsgContent(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                placeholder="Type your message..."
                className="flex-1 bg-background"
              />
              <Button onClick={handleSend} disabled={!msgContent.trim() || sendMessage.isPending}>
                <Send size={16} />
              </Button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <MessageCircle size={48} className="mx-auto mb-4 opacity-20" />
              <p>Select a conversation to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
