import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Plus, Megaphone } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface Announcement {
  id: string;
  title: string;
  body: string;
  created_at: string;
  author_id: string;
}

const Announcements = () => {
  const { user, profile } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [newAnnouncementTitle, setNewAnnouncementTitle] = useState('');
  const [newAnnouncementBody, setNewAnnouncementBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    fetchAnnouncements();
    
    // Subscribe to real-time announcements
    const channel = supabase
      .channel('announcements-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'announcements'
        },
        (payload) => {
          setAnnouncements(prev => [payload.new as Announcement, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchAnnouncements = async () => {
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to load announcements",
        variant: "destructive",
      });
    } else {
      setAnnouncements(data || []);
    }
    setLoading(false);
  };

  const createAnnouncement = async () => {
    if (!newAnnouncementTitle.trim() || !newAnnouncementBody.trim() || !user) return;

    const { error } = await supabase
      .from('announcements')
      .insert({
        title: newAnnouncementTitle,
        body: newAnnouncementBody,
        author_id: user.id,
      });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to create announcement",
        variant: "destructive",
      });
    } else {
      setNewAnnouncementTitle('');
      setNewAnnouncementBody('');
      setIsDialogOpen(false);
      toast({
        title: "Success",
        description: "Announcement created successfully",
      });
    }
  };

  if (loading) {
    return <div className="text-center text-muted-foreground">Loading announcements...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-foreground">Announcements</h2>
        
        {profile?.role === 'admin' && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Announcement
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Announcement</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Input
                    placeholder="Announcement title"
                    value={newAnnouncementTitle}
                    onChange={(e) => setNewAnnouncementTitle(e.target.value)}
                  />
                </div>
                <div>
                  <Textarea
                    placeholder="Announcement content..."
                    value={newAnnouncementBody}
                    onChange={(e) => setNewAnnouncementBody(e.target.value)}
                    rows={4}
                  />
                </div>
                <Button onClick={createAnnouncement} className="w-full">
                  Create Announcement
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="space-y-4">
        {announcements.map((announcement) => (
          <Card key={announcement.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Megaphone className="h-5 w-5 text-primary" />
                <span>{announcement.title}</span>
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {new Date(announcement.created_at).toLocaleDateString()} at{' '}
                {new Date(announcement.created_at).toLocaleTimeString()}
              </p>
            </CardHeader>
            <CardContent>
              <p className="text-foreground whitespace-pre-wrap">{announcement.body}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {announcements.length === 0 && (
        <div className="text-center py-12">
          <Megaphone className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No announcements yet</h3>
          <p className="text-muted-foreground">
            {profile?.role === 'admin' 
              ? 'Create your first announcement to get started!'
              : 'Check back later for updates from your admin.'
            }
          </p>
        </div>
      )}
    </div>
  );
};

export default Announcements;