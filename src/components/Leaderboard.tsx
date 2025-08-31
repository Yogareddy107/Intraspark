import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Trophy, Medal, Award, Star, Lightbulb, CheckCircle, MessageSquare } from 'lucide-react';

interface LeaderboardEntry {
  id: string;
  full_name: string;
  role: string;
  points: number;
  rank?: number;
}

const Leaderboard = () => {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, role, points')
      .eq('role', 'intern')
      .order('points', { ascending: false });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to load leaderboard",
        variant: "destructive",
      });
    } else {
      const rankedData = (data || []).map((entry, index) => ({
        ...entry,
        rank: index + 1
      }));
      setLeaderboard(rankedData);
    }
    setLoading(false);
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-6 w-6 text-yellow-500" />;
      case 2:
        return <Medal className="h-6 w-6 text-gray-400" />;
      case 3:
        return <Award className="h-6 w-6 text-amber-600" />;
      default:
        return <Star className="h-6 w-6 text-blue-500" />;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white';
      case 2:
        return 'bg-gradient-to-r from-gray-300 to-gray-500 text-white';
      case 3:
        return 'bg-gradient-to-r from-amber-400 to-amber-600 text-white';
      default:
        return 'bg-gradient-to-r from-blue-400 to-blue-600 text-white';
    }
  };

  if (loading) {
    return <div className="text-center text-muted-foreground">Loading leaderboard...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-foreground mb-2">🏆 Intern Leaderboard</h2>
        <p className="text-muted-foreground">
          Compete with your fellow interns and climb the ranks!
        </p>
      </div>

      {/* Top 3 Podium */}
      {leaderboard.length >= 3 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {/* 2nd Place */}
          <Card className="order-1 md:order-1">
            <CardContent className="pt-6 text-center">
              <div className="flex justify-center mb-2">
                {getRankIcon(2)}
              </div>
              <h3 className="font-semibold text-lg">{leaderboard[1]?.full_name}</h3>
              <Badge className={getRankColor(2)}>
                {leaderboard[1]?.points} points
              </Badge>
              <p className="text-2xl font-bold text-muted-foreground mt-2">#2</p>
            </CardContent>
          </Card>

          {/* 1st Place */}
          <Card className="order-2 md:order-2 border-yellow-400 border-2">
            <CardContent className="pt-6 text-center">
              <div className="flex justify-center mb-2">
                {getRankIcon(1)}
              </div>
              <h3 className="font-semibold text-xl">{leaderboard[0]?.full_name}</h3>
              <Badge className={getRankColor(1)}>
                {leaderboard[0]?.points} points
              </Badge>
              <p className="text-3xl font-bold text-yellow-500 mt-2">#1</p>
              <p className="text-sm text-muted-foreground">👑 Champion</p>
            </CardContent>
          </Card>

          {/* 3rd Place */}
          <Card className="order-3 md:order-3">
            <CardContent className="pt-6 text-center">
              <div className="flex justify-center mb-2">
                {getRankIcon(3)}
              </div>
              <h3 className="font-semibold text-lg">{leaderboard[2]?.full_name}</h3>
              <Badge className={getRankColor(3)}>
                {leaderboard[2]?.points} points
              </Badge>
              <p className="text-2xl font-bold text-muted-foreground mt-2">#3</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Full Leaderboard */}
      <Card>
        <CardHeader>
          <CardTitle>Complete Rankings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {leaderboard.map((entry) => (
              <div
                key={entry.id}
                className={`flex items-center justify-between p-4 rounded-lg border transition-colors ${
                  entry.id === user?.id ? 'bg-primary/10 border-primary' : 'bg-muted/30'
                }`}
              >
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    {getRankIcon(entry.rank!)}
                    <span className="text-xl font-bold text-foreground">
                      #{entry.rank}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">
                      {entry.full_name}
                      {entry.id === user?.id && (
                        <span className="ml-2 text-sm text-primary">(You)</span>
                      )}
                    </h4>
                    <p className="text-sm text-muted-foreground capitalize">
                      {entry.role}
                    </p>
                  </div>
                </div>
                <Badge className={getRankColor(entry.rank!)}>
                  {entry.points} points
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {leaderboard.length === 0 && (
        <div className="text-center py-12">
          <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No rankings yet</h3>
          <p className="text-muted-foreground">
            Start participating to see your name on the leaderboard!
          </p>
        </div>
      )}

      {/* Points System Info */}
      <Card>
        <CardHeader>
          <CardTitle>How to Earn Points</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="p-4 border rounded-lg">
              <Lightbulb className="h-8 w-8 text-primary mx-auto mb-2" />
              <h4 className="font-semibold">Submit Ideas</h4>
              <p className="text-sm text-muted-foreground">+5 points per submission</p>
            </div>
            <div className="p-4 border rounded-lg">
              <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
              <h4 className="font-semibold">Approved Ideas</h4>
              <p className="text-sm text-muted-foreground">+15 bonus points</p>
            </div>
            <div className="p-4 border rounded-lg">
              <MessageSquare className="h-8 w-8 text-blue-500 mx-auto mb-2" />
              <h4 className="font-semibold">Active Messaging</h4>
              <p className="text-sm text-muted-foreground">+2 points per day</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Leaderboard;