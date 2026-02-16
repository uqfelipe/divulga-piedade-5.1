import React from 'react';
import Lightbox from 'yet-another-react-lightbox';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import Thumbnails from 'yet-another-react-lightbox/plugins/thumbnails';
import Fullscreen from 'yet-another-react-lightbox/plugins/fullscreen';
import 'yet-another-react-lightbox/styles.css';
import 'yet-another-react-lightbox/plugins/thumbnails.css';

interface ImageLightboxProps {
  images: string[];
  initialIndex?: number;
  alt: string;
  isOpen: boolean;
  onClose: () => void;
  productName?: string;
}

const ImageLightbox: React.FC<ImageLightboxProps> = ({
  images,
  initialIndex = 0,
  alt,
  isOpen,
  onClose,
  productName
}) => {
  const slides = images.map(src => ({ src, alt }));

  return (
    <Lightbox
      open={isOpen}
      close={onClose}
      slides={slides}
      index={initialIndex}
      plugins={[Zoom, Thumbnails, Fullscreen]}
      zoom={{
        maxZoomPixelRatio: 5,
        scrollToZoom: true,
      }}
      thumbnails={{
        position: 'bottom',
        width: 80,
        height: 80,
        border: 2,
        borderRadius: 8,
        padding: 4,
        gap: 8,
      }}
      fullscreen={{
        auto: false,
      }}
      carousel={{
        finite: images.length === 1,
      }}
      controller={{
        closeOnBackdropClick: true,
      }}
      styles={{
        container: {
          backgroundColor: 'rgba(0, 0, 0, 0.95)',
        },
      }}
    />
  );
};

export default ImageLightbox;
