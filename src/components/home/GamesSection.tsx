import React from 'react';
import SectionHeader from '../SectionHeader';
import GameCard, { Game } from '../GameCard';

interface GamesSectionProps {
  games: Game[];
}

const GamesSection: React.FC<GamesSectionProps> = ({ games }) => {
  return (
    <section className="mb-8">
      <SectionHeader title="Jogos" delay="0.4s" />
      <div className="w-full">
        {games.map((game, index) => (
          <GameCard key={game.id} game={game} index={index} />
        ))}
      </div>
    </section>
  );
};

export default GamesSection;
