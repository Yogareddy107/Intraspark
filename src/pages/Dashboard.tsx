import { useAuth } from '@/hooks/useAuth';
import { Navigate } from 'react-router-dom';
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { MessageSquare, Lightbulb, Megaphone, Trophy, LogOut, Users } from 'lucide-react';
import { useState } from 'react';
import Messages from '@/components/Messages';
import Ideas from '@/components/Ideas';
import Announcements from '@/components/Announcements';
import Leaderboard from '@/components/Leaderboard';

const Dashboard = () => {
  const { user, profile, signOut, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('messages');

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const menuItems = [
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'ideas', label: 'Ideas', icon: Lightbulb },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'messages':
        return <Messages />;
      case 'ideas':
        return <Ideas />;
      case 'announcements':
        return <Announcements />;
      case 'leaderboard':
        return <Leaderboard />;
      default:
        return <Messages />;
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <Sidebar>
          <SidebarContent>
            <div className="p-4 border-b border-sidebar-border">
              <h2 className="text-lg font-semibold text-sidebar-foreground">InternHub CRM</h2>
              <p className="text-sm text-sidebar-foreground/60">
                Welcome, {profile?.full_name}
              </p>
              <p className="text-xs text-sidebar-foreground/40 capitalize">
                {profile?.role}
              </p>
            </div>
            
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {menuItems.map((item) => (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        onClick={() => setActiveTab(item.id)}
                        isActive={activeTab === item.id}
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <div className="mt-auto p-4 border-t border-sidebar-border">
              <Button
                variant="ghost"
                onClick={signOut}
                className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </SidebarContent>
        </Sidebar>

        <main className="flex-1 bg-background">
          <div className="border-b border-border p-4">
            <div className="flex items-center space-x-4">
              <SidebarTrigger />
              <h1 className="text-xl font-semibold text-foreground capitalize">
                {activeTab}
              </h1>
            </div>
          </div>
          
          <div className="p-6">
            {renderContent()}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
};

export default Dashboard;