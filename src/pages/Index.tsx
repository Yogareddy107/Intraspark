import { useAuth } from '@/hooks/useAuth';
import { Navigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Building2, Users, MessageSquare, Lightbulb, Trophy } from 'lucide-react';

const Index = () => {
  const { user, loading } = useAuth();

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

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <Building2 className="mx-auto h-16 w-16 text-primary mb-6" />
          <h1 className="text-5xl font-bold mb-6 text-foreground">InternHub CRM</h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Connect, innovate, and grow together. The ultimate platform for interns, employees, and admins to collaborate and share ideas.
          </p>
          <Button size="lg" onClick={() => window.location.href = '/auth'}>
            Get Started
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <div className="text-center p-6 border border-border rounded-lg bg-card">
            <MessageSquare className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2 text-foreground">Real-time Messaging</h3>
            <p className="text-muted-foreground">Connect instantly with team members and mentors</p>
          </div>
          
          <div className="text-center p-6 border border-border rounded-lg bg-card">
            <Lightbulb className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2 text-foreground">Innovation Ideas</h3>
            <p className="text-muted-foreground">Submit and review creative solutions and proposals</p>
          </div>
          
          <div className="text-center p-6 border border-border rounded-lg bg-card">
            <Users className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2 text-foreground">Announcements</h3>
            <p className="text-muted-foreground">Stay updated with company news and important updates</p>
          </div>
          
          <div className="text-center p-6 border border-border rounded-lg bg-card">
            <Trophy className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2 text-foreground">Leaderboard</h3>
            <p className="text-muted-foreground">Compete and track your progress with gamification</p>
          </div>
        </div>

        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4 text-foreground">Ready to join InternHub?</h2>
          <p className="text-muted-foreground mb-8">
            Choose your role and start collaborating with your team today.
          </p>
          <Button size="lg" onClick={() => window.location.href = '/auth'}>
            Sign Up Now
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Index;
