import React from 'react';
import { BusinessProfile } from '@/types/business';

interface BusinessJsonLdProps {
  business: BusinessProfile;
}

const BusinessJsonLd: React.FC<BusinessJsonLdProps> = ({ business }) => {
  if (!business) return null;

  // Build address object
  const address = {
    '@type': 'PostalAddress',
    streetAddress: business.address_street 
      ? `${business.address_street}${business.address_number ? `, ${business.address_number}` : ''}`
      : undefined,
    addressLocality: business.address_city || 'Piedade de Caratinga',
    addressRegion: business.address_state || 'MG',
    postalCode: business.address_zip,
    addressCountry: 'BR',
  };

  // Build opening hours specification
  const openingHoursSpecification = business.opening_hours 
    ? Object.entries(business.opening_hours as Record<string, { open?: string; close?: string; closed?: boolean }>)
        .filter(([_, hours]) => hours && !hours.closed && hours.open && hours.close)
        .map(([day, hours]) => {
          const dayMap: Record<string, string> = {
            monday: 'Monday',
            tuesday: 'Tuesday',
            wednesday: 'Wednesday',
            thursday: 'Thursday',
            friday: 'Friday',
            saturday: 'Saturday',
            sunday: 'Sunday',
          };
          return {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: dayMap[day] || day,
            opens: hours.open,
            closes: hours.close,
          };
        })
    : undefined;

  // Build payment accepted array
  const paymentAccepted: string[] = [];
  if (business.accepts_pix) paymentAccepted.push('PIX');
  if (business.accepts_card) paymentAccepted.push('Credit Card', 'Debit Card');

  // Calculate aggregate rating
  const ratings = business.ratings as { average?: number; count?: number } | null;
  const aggregateRating = ratings && ratings.count && ratings.count > 0
    ? {
        '@type': 'AggregateRating',
        ratingValue: ratings.average?.toFixed(1) || '5.0',
        reviewCount: ratings.count,
        bestRating: '5',
        worstRating: '1',
      }
    : undefined;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `https://divulgacaratinga.com/c/${business.slug}`,
    name: business.name,
    description: business.description || `${business.name} em Piedade de Caratinga, MG`,
    url: `https://divulgacaratinga.com/c/${business.slug}`,
    image: business.cover_image || business.avatar_url || 'https://divulgacaratinga.com/og-image.jpg',
    logo: business.avatar_url || 'https://divulgacaratinga.com/favicon.png',
    telephone: business.phone || business.whatsapp,
    email: undefined, // Email is private
    address: address.streetAddress ? address : {
      '@type': 'PostalAddress',
      addressLocality: 'Piedade de Caratinga',
      addressRegion: 'MG',
      addressCountry: 'BR',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: -19.7614,
      longitude: -42.0875,
    },
    areaServed: {
      '@type': 'City',
      name: 'Piedade de Caratinga',
      containedInPlace: {
        '@type': 'State',
        name: 'Minas Gerais',
      },
    },
    priceRange: '$$',
    currenciesAccepted: 'BRL',
    paymentAccepted: paymentAccepted.length > 0 ? paymentAccepted.join(', ') : undefined,
    openingHoursSpecification,
    aggregateRating,
    sameAs: [
      business.instagram ? `https://instagram.com/${business.instagram.replace('@', '')}` : undefined,
      business.facebook || undefined,
      business.website || undefined,
    ].filter(Boolean),
    hasOfferCatalog: business.delivery || business.takeout ? {
      '@type': 'OfferCatalog',
      name: 'Serviços',
      itemListElement: [
        business.delivery ? { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Delivery' } } : undefined,
        business.takeout ? { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Retirada no Local' } } : undefined,
      ].filter(Boolean),
    } : undefined,
    potentialAction: business.whatsapp ? {
      '@type': 'ContactAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `https://wa.me/55${business.whatsapp.replace(/\D/g, '')}`,
        actionPlatform: ['https://schema.org/MobileWebPlatform'],
      },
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

export default BusinessJsonLd;
