import { useEffect } from 'react';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'product' | 'place';
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
}

const BASE_URL = 'https://divulgacaratinga.com';
const DEFAULT_IMAGE = 'https://storage.googleapis.com/gpt-engineer-file-uploads/8OTYGwfrtDWwxNjmpyTRJylckBH3/social-images/social-1764588341457-banner app.jpeg';
const DEFAULT_TITLE = 'Divulga Caratinga | Plataforma Digital de Piedade de Caratinga';
const DEFAULT_DESCRIPTION = 'Divulga Caratinga — a plataforma digital completa de Piedade de Caratinga, Minas Gerais. Encontre comércios, serviços, motoristas, notícias e conecte-se com a comunidade local.';
const DEFAULT_KEYWORDS = 'Piedade de Caratinga, Caratinga, Minas Gerais, MG, comércios locais, serviços, motoristas, entregadores, notícias locais, comunidade, divulga caratinga, guia comercial, cidade';

// Local SEO constants
const GEO_REGION = 'BR-MG';
const GEO_PLACENAME = 'Piedade de Caratinga';
const GEO_POSITION = '-19.758889;-42.075833';

export const useSEO = ({
  title,
  description,
  keywords,
  image,
  url,
  type = 'website',
  author,
  publishedTime,
  modifiedTime,
}: SEOProps = {}) => {
  useEffect(() => {
    const fullTitle = title ? `${title} | Divulga Caratinga` : DEFAULT_TITLE;
    const fullDescription = description || DEFAULT_DESCRIPTION;
    const fullKeywords = keywords ? `${keywords}, ${DEFAULT_KEYWORDS}` : DEFAULT_KEYWORDS;
    const fullImage = image || DEFAULT_IMAGE;
    const fullUrl = url ? `${BASE_URL}${url}` : BASE_URL;

    // Update document title
    document.title = fullTitle;

    // Helper function to update or create meta tag
    const setMetaTag = (selector: string, content: string, attribute = 'content') => {
      let element = document.querySelector(selector) as HTMLMetaElement;
      if (element) {
        element.setAttribute(attribute, content);
      } else {
        element = document.createElement('meta');
        const [attr, value] = selector.replace(/[\[\]'"]/g, '').split('=');
        if (attr === 'name' || attr === 'property') {
          element.setAttribute(attr, value);
        }
        element.setAttribute(attribute, content);
        document.head.appendChild(element);
      }
    };

    // Update basic meta tags
    setMetaTag('meta[name="description"]', fullDescription);
    setMetaTag('meta[name="keywords"]', fullKeywords);
    
    // Local SEO meta tags
    setMetaTag('meta[name="geo.region"]', GEO_REGION);
    setMetaTag('meta[name="geo.placename"]', GEO_PLACENAME);
    setMetaTag('meta[name="geo.position"]', GEO_POSITION);
    setMetaTag('meta[name="ICBM"]', GEO_POSITION.replace(';', ', '));

    // Update Open Graph tags
    setMetaTag('meta[property="og:title"]', fullTitle);
    setMetaTag('meta[property="og:description"]', fullDescription);
    setMetaTag('meta[property="og:image"]', fullImage);
    setMetaTag('meta[property="og:url"]', fullUrl);
    setMetaTag('meta[property="og:type"]', type);
    setMetaTag('meta[property="og:locale"]', 'pt_BR');
    setMetaTag('meta[property="og:site_name"]', 'Divulga Caratinga');

    // Article specific tags
    if (type === 'article') {
      if (author) setMetaTag('meta[property="article:author"]', author);
      if (publishedTime) setMetaTag('meta[property="article:published_time"]', publishedTime);
      if (modifiedTime) setMetaTag('meta[property="article:modified_time"]', modifiedTime);
    }

    // Update Twitter Card tags
    setMetaTag('meta[name="twitter:card"]', 'summary_large_image');
    setMetaTag('meta[name="twitter:title"]', fullTitle);
    setMetaTag('meta[name="twitter:description"]', fullDescription);
    setMetaTag('meta[name="twitter:image"]', fullImage);
    setMetaTag('meta[name="twitter:url"]', fullUrl);

    // Update canonical link
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (canonical) {
      canonical.href = fullUrl;
    }

    // Cleanup function to reset to defaults when component unmounts
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [title, description, keywords, image, url, type, author, publishedTime, modifiedTime]);
};

export default useSEO;
