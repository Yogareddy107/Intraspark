import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Plus, Lightbulb, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface Idea {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  user_id: string;
  profiles?: {
    full_name: string;
  };
}

const Ideas = () => {
  const { user, profile } = useAuth();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [newIdeaTitle, setNewIdeaTitle] = useState('');
  const [newIdeaDescription, setNewIdeaDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    fetchIdeas();
  }, []);

  const fetchIdeas = async () => {
    // Cast to any to work around TypeScript issues with table not in types
    const { data, error } = await (supabase as any)
      .from('ideas')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to load ideas",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    // Fetch profile names for each idea
    const ideasWithProfiles = await Promise.all(
      (data || []).map(async (idea: any) => {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', idea.user_id)
          .single();
        
        return {
          ...idea,
          profiles: profileData
        };
      })
    );

    setIdeas(ideasWithProfiles);
    setLoading(false);
  };

  const submitIdea = async () => {
    if (!newIdeaTitle.trim() || !newIdeaDescription.trim() || !user) return;

    const { error } = await (supabase as any)
      .from('ideas')
      .insert({
        title: newIdeaTitle,
        description: newIdeaDescription,
        user_id: user.id,
        status: 'pending',
      });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to submit idea",
        variant: "destructive",
      });
    } else {
      setNewIdeaTitle('');
      setNewIdeaDescription('');
      setIsDialogOpen(false);
      fetchIdeas();
      toast({
        title: "Success",
        description: "Idea submitted successfully",
      });
    }
  };

  const updateIdeaStatus = async (ideaId: string, status: 'approved' | 'rejected') => {
    const { error } = await (supabase as any)
      .from('ideas')
      .update({ status })
      .eq('id', ideaId);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to update idea status",
        variant: "destructive",
      });
    } else {
      fetchIdeas();
      toast({
        title: "Success",
        description: `Idea ${status} successfully`,
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  if (loading) {
    return <div className="text-center text-muted-foreground">Loading ideas...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-foreground">Innovation Ideas</h2>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Submit Idea
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Submit New Idea</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Input
                  placeholder="Idea title"
                  value={newIdeaTitle}
                  onChange={(e) => setNewIdeaTitle(e.target.value)}
                />
              </div>
              <div>
                <Textarea
                  placeholder="Describe your idea in detail..."
                  value={newIdeaDescription}
                  onChange={(e) => setNewIdeaDescription(e.target.value)}
                  rows={4}
                />
              </div>
              <Button onClick={submitIdea} className="w-full">
                Submit Idea
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ideas.map((idea) => (
          <Card key={idea.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-lg flex items-center space-x-2">
                  <Lightbulb className="h-5 w-5 text-primary" />
                  <span>{idea.title}</span>
                </CardTitle>
                <div className="flex items-center space-x-1">
                  {getStatusIcon(idea.status)}
                  <Badge className={getStatusColor(idea.status)}>
                    {idea.status}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">{idea.description}</p>
              
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>By {idea.profiles?.full_name}</span>
                <span>{new Date(idea.created_at).toLocaleDateString()}</span>
              </div>

              {profile?.role === 'admin' && idea.status === 'pending' && (
                <div className="flex space-x-2 mt-4">
                  <Button
                    size="sm"
                    onClick={() => updateIdeaStatus(idea.id, 'approved')}
                    className="flex-1"
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => updateIdeaStatus(idea.id, 'rejected')}
                    className="flex-1"
                  >
                    <XCircle className="h-4 w-4 mr-1" />
                    Reject
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {ideas.length === 0 && (
        <div className="text-center py-12">
          <Lightbulb className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No ideas yet</h3>
          <p className="text-muted-foreground">Be the first to submit an innovative idea!</p>
        </div>
      )}
    </div>
  );
};

export default Ideas;