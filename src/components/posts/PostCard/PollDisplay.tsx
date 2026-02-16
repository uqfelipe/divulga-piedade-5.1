
import React, { useState, useEffect } from 'react';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { BarChart3, PieChart as PieChartIcon, BarChart as BarChartIcon, Trophy, CheckCircle2 } from 'lucide-react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface PollDisplayProps {
  postId: string;
  question: string;
  options: string[];
}

// Define a type for poll votes to help TypeScript understand the structure
interface PollVote {
  id: string;
  post_id: string;
  user_id: string;
  option_index: number;
  created_at?: string;
}

export const PollDisplay: React.FC<PollDisplayProps> = ({
  postId,
  question,
  options
}) => {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [voteCounts, setVoteCounts] = useState<Record<string, number>>({});
  const [totalVotes, setTotalVotes] = useState(0);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'bars' | 'pie' | 'chart'>('bars');
  const { user } = useAuth();
  const { toast } = useToast();

  const CHART_COLORS = ['hsl(var(--primary))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

  // Fetch existing votes when component mounts
  useEffect(() => {
    const fetchVotes = async () => {
      try {
        // Check if user has already voted
        if (user) {
          const { data: userVote, error: userVoteError } = await supabase
            .rpc('check_user_vote', { 
              post_id_param: postId,
              user_id_param: user.id
            });

          if (userVoteError) {
            console.error('Error fetching user vote:', userVoteError);
          }

          if (userVote !== null) {
            const { data: votes } = await supabase
              .rpc('get_poll_votes_for_post', { post_id_param: postId });
              
            const userVoteObj = votes?.find((vote: PollVote) => vote.user_id === user.id);
            if (userVoteObj) {
              setSelectedOption(options[userVoteObj.option_index]);
              setHasVoted(true);
            }
          }
        }

        // Get vote counts
        const { data: votes, error: votesError } = await supabase
          .rpc('get_poll_votes_for_post', { post_id_param: postId });

        if (votesError) {
          console.error('Error fetching poll votes:', votesError);
          return;
        }

        // Calculate counts for each option
        const counts: Record<string, number> = {};
        options.forEach((option) => {
          counts[option] = 0;
        });

        if (votes && Array.isArray(votes)) {
          votes.forEach((vote: PollVote) => {
            const option = options[vote.option_index];
            if (option) {
              counts[option] = (counts[option] || 0) + 1;
            }
          });
          setTotalVotes(votes.length);
        }

        setVoteCounts(counts);
      } catch (error) {
        console.error('Error fetching poll votes:', error);
      }
    };

    if (options.length > 0) {
      fetchVotes();
    }
  }, [postId, options, user]);

  // Realtime subscription for vote updates
  useEffect(() => {
    const channel = supabase
      .channel(`poll-votes-${postId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'poll_votes',
          filter: `post_id=eq.${postId}`
        },
        async () => {
          // Refetch votes when any change occurs
          const { data: votes } = await supabase
            .rpc('get_poll_votes_for_post', { post_id_param: postId });

          if (votes && Array.isArray(votes)) {
            const counts: Record<string, number> = {};
            options.forEach((option) => {
              counts[option] = 0;
            });

            votes.forEach((vote: PollVote) => {
              const option = options[vote.option_index];
              if (option) {
                counts[option] = (counts[option] || 0) + 1;
              }
            });

            setVoteCounts(counts);
            setTotalVotes(votes.length);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [postId, options]);

  const handleVote = async () => {
    if (!user) {
      toast({
        title: "Login necessário",
        description: "Você precisa estar logado para votar.",
        variant: "destructive"
      });
      return;
    }

    if (!selectedOption) {
      toast({
        title: "Selecione uma opção",
        description: "Você precisa selecionar uma opção para votar.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const optionIndex = options.indexOf(selectedOption);
      
      // Use RPC functions to bypass TypeScript checking
      // Check if user already voted
      const { data: existingVote, error: checkError } = await supabase
        .rpc('check_user_vote', { 
          post_id_param: postId,
          user_id_param: user.id
        });

      if (checkError) {
        console.error('Error checking existing vote:', checkError);
        throw checkError;
      }

      if (existingVote) {
        // Update existing vote
        const { error: updateError } = await supabase
          .rpc('update_poll_vote', {
            post_id_param: postId,
            user_id_param: user.id,
            option_index_param: optionIndex
          });

        if (updateError) {
          console.error('Error updating vote:', updateError);
          throw updateError;
        }
      } else {
        // Insert new vote
        const { error: insertError } = await supabase
          .rpc('insert_poll_vote', {
            post_id_param: postId,
            user_id_param: user.id,
            option_index_param: optionIndex
          });

        if (insertError) {
          console.error('Error inserting vote:', insertError);
          throw insertError;
        }
      }

      // Update local state
      setHasVoted(true);
      setVoteCounts(prev => {
        const newCounts = { ...prev };
        // If user had already voted for a different option, decrease that count
        if (hasVoted && selectedOption !== options[optionIndex]) {
          Object.keys(newCounts).forEach(opt => {
            if (opt !== selectedOption && newCounts[opt] > 0) {
              newCounts[opt] -= 1;
            }
          });
        } else if (!hasVoted) {
          // If it's a new vote, increment total
          setTotalVotes(prev => prev + 1);
        }
        
        newCounts[selectedOption] = (newCounts[selectedOption] || 0) + 1;
        return newCounts;
      });

      toast({
        title: "Voto registrado",
        description: "Seu voto foi registrado com sucesso."
      });
    } catch (error) {
      console.error('Error submitting vote:', error);
      toast({
        title: "Erro ao votar",
        description: "Não foi possível registrar seu voto.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (!options || options.length === 0) {
    return null;
  }

  const chartData = options.map((option, index) => ({
    name: option,
    value: voteCounts[option] || 0,
    percentage: totalVotes > 0 ? Math.round(((voteCounts[option] || 0) / totalVotes) * 100) : 0,
    color: CHART_COLORS[index % CHART_COLORS.length]
  }));

  const maxVotes = Math.max(...Object.values(voteCounts));
  const winningOptions = options.filter(opt => voteCounts[opt] === maxVotes && maxVotes > 0);

  const renderResults = () => {
    if (viewMode === 'bars') {
      return (
        <div className="space-y-2 animate-fade-in">
          {options.map((option, index) => {
            const voteCount = voteCounts[option] || 0;
            const percentage = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
            const isSelected = selectedOption === option;
            const isWinning = winningOptions.includes(option) && totalVotes > 0;
            
            return (
              <div key={option} className="mb-3">
                <div className="flex justify-between text-sm mb-1.5">
                  <span className={`flex items-center gap-1.5 ${isSelected ? "font-semibold" : ""}`}>
                    {isSelected && <CheckCircle2 className="h-3.5 w-3.5 text-primary" />}
                    {isWinning && <Trophy className="h-3.5 w-3.5 text-yellow-500" />}
                    {option}
                  </span>
                  <span className="font-medium">{percentage}% ({voteCount})</span>
                </div>
                <div className="h-3 bg-muted rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-500 ${
                      isSelected ? 'bg-primary' : 'bg-chart-2'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    if (viewMode === 'pie') {
      return (
        <div className="animate-fade-in">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percentage }) => `${name}: ${percentage}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.color}
                    stroke={selectedOption === entry.name ? 'hsl(var(--primary))' : 'transparent'}
                    strokeWidth={selectedOption === entry.name ? 3 : 0}
                  />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      );
    }

    if (viewMode === 'chart') {
      return (
        <div className="animate-fade-in">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.color}
                    stroke={selectedOption === entry.name ? 'hsl(var(--primary))' : 'transparent'}
                    strokeWidth={selectedOption === entry.name ? 2 : 0}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      );
    }
  };

  return (
    <div className="border-t pt-4 mt-2">
      
      {hasVoted ? (
        <div>
          {renderResults()}
          <div className="text-xs text-muted-foreground mt-3 flex items-center justify-between">
            <span>Total: {totalVotes} {totalVotes === 1 ? 'voto' : 'votos'}</span>
            {winningOptions.length > 0 && totalVotes > 0 && (
              <span className="flex items-center gap-1 text-yellow-600">
                <Trophy className="h-3 w-3" />
                Mais votada{winningOptions.length > 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <RadioGroup 
            value={selectedOption || ""} 
            onValueChange={setSelectedOption}
            className="space-y-2"
          >
            {options.map((option) => (
              <div 
                key={option} 
                className="flex items-center space-x-2 p-2 rounded-md hover:bg-accent/50 transition-colors cursor-pointer"
              >
                <RadioGroupItem value={option} id={`option-${option}`} />
                <label htmlFor={`option-${option}`} className="text-sm cursor-pointer flex-1">
                  {option}
                </label>
              </div>
            ))}
          </RadioGroup>
          
          <Button 
            onClick={handleVote} 
            disabled={!selectedOption || loading}
            className="w-full mt-2"
            size="sm"
          >
            {loading ? "Votando..." : "Votar"}
          </Button>
        </div>
      )}
    </div>
  );
};
