import React from 'react';
import { Link } from 'react-router-dom';
import SectionHeader from '../SectionHeader';
import NewsCard from '../news/NewsCard';
import { useNews } from '@/hooks/useNews';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { useUserCityContext } from '@/hooks/useUserCityContext';
import { shouldShowByCity } from '@/utils/cityFilter';

const NewsSection: React.FC = () => {
  const { news, isLoading } = useNews();
  const { userCities, userId, isAdminOrMod } = useUserCityContext();
  const filteredNews = news.filter(item =>
    shouldShowByCity((item as any).city, userCities, userId, isAdminOrMod)
  );
  const displayNews = filteredNews.slice(0, 4);

  if (isLoading) {
    return (
      <section className="mb-8">
        <SectionHeader title="Notícias" delay="0.6s" />
        <div className="grid grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-40 w-full rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-full" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (filteredNews.length === 0) {
    return null;
  }

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <SectionHeader title="Notícias" delay="0.6s" />
        <Link to="/news">
          <Button variant="ghost" size="sm" className="text-primary">
            Ver todas
          </Button>
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {displayNews.map((item, index) => (
          <NewsCard key={item.id} news={item} index={index} showAuthor={false} linkTo={`/news?highlight=${item.id}`} dateFormat="short" />
        ))}
      </div>
    </section>
  );
};

export default NewsSection;
