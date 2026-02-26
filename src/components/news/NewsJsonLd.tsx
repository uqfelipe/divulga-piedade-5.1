import React from 'react';

interface NewsItem {
  id: string;
  title: string;
  slug?: string | null;
  subtitulo?: string | null;
  summary?: string | null;
  image_url?: string | null;
  images?: string[] | null;
  video_url?: string | null;
  author_id?: string | null;
  author_name?: string;
  created_at: string;
  updated_at: string;
  is_active: boolean;
}

interface NewsJsonLdProps {
  news: NewsItem;
}

const NewsJsonLd: React.FC<NewsJsonLdProps> = ({ news }) => {
  if (!news) return null;

  const articleUrl = `https://divulgacaratinga.com/n/${news.slug || news.id}`;
  
  // Get the main image
  const mainImage = news.images && news.images.length > 0 
    ? news.images[0] 
    : news.image_url;

  // Build all images array
  const allImages = news.images && news.images.length > 0 
    ? news.images 
    : news.image_url 
      ? [news.image_url] 
      : ['https://divulgacaratinga.com/og-image.jpg'];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    '@id': articleUrl,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
    headline: news.title,
    alternativeHeadline: news.subtitulo || undefined,
    description: news.subtitulo || news.summary?.substring(0, 160) || news.title,
    image: allImages,
    datePublished: news.created_at,
    dateModified: news.updated_at,
    author: {
      '@type': 'Person',
      name: news.author_name || 'Divulga Caratinga',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Divulga Caratinga',
      logo: {
        '@type': 'ImageObject',
        url: 'https://divulgacaratinga.com/favicon.png',
        width: 96,
        height: 96,
      },
    },
    url: articleUrl,
    articleBody: news.summary || undefined,
    articleSection: 'Notícias Locais',
    inLanguage: 'pt-BR',
    isAccessibleForFree: true,
    isPartOf: {
      '@type': 'WebSite',
      '@id': 'https://divulgacaratinga.com',
      name: 'Divulga Caratinga',
      url: 'https://divulgacaratinga.com',
    },
    about: {
      '@type': 'Place',
      name: 'Piedade de Caratinga',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Piedade de Caratinga',
        addressRegion: 'MG',
        addressCountry: 'BR',
      },
    },
    video: news.video_url ? {
      '@type': 'VideoObject',
      contentUrl: news.video_url,
      name: news.title,
      description: news.subtitulo || news.title,
      thumbnailUrl: mainImage,
      uploadDate: news.created_at,
    } : undefined,
  };

  // Clean undefined values
  const cleanJsonLd = JSON.parse(JSON.stringify(jsonLd));

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(cleanJsonLd, null, 0) }}
    />
  );
};

export default NewsJsonLd;
