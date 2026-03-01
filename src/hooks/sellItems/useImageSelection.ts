import { useState, useCallback } from "react";

interface UseImageSelectionOptions {
  maxImages?: number;
  initialExisting?: string[];
  onError?: (message: string) => void;
}

export function useImageSelection({
  maxImages = 5,
  initialExisting = [],
  onError,
}: UseImageSelectionOptions = {}) {
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([]);
  const [existingImageUrls, setExistingImageUrls] = useState<string[]>(initialExisting);

  const totalImages = selectedImages.length + existingImageUrls.length;

  const handleImageChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!e.target.files) return;
      const filesArray = Array.from(e.target.files);
      const currentTotal = selectedImages.length + existingImageUrls.length;

      if (currentTotal + filesArray.length > maxImages) {
        onError?.(`Você pode adicionar no máximo ${maxImages} imagens.`);
        return;
      }

      const newImages = [...selectedImages, ...filesArray];
      setSelectedImages(newImages);

      const newUrls = filesArray.map((file) => URL.createObjectURL(file));
      setImagePreviewUrls((prev) => [...prev, ...newUrls]);
    },
    [selectedImages, existingImageUrls, maxImages, onError]
  );

  const removeImage = useCallback(
    (index: number) => {
      setSelectedImages((prev) => {
        const next = [...prev];
        next.splice(index, 1);
        return next;
      });
      setImagePreviewUrls((prev) => {
        const next = [...prev];
        URL.revokeObjectURL(next[index]);
        next.splice(index, 1);
        return next;
      });
    },
    []
  );

  const removeExistingImage = useCallback((index: number) => {
    setExistingImageUrls((prev) => prev.filter((_, i) => i !== index));
  }, []);

  return {
    selectedImages,
    imagePreviewUrls,
    existingImageUrls,
    setExistingImageUrls,
    totalImages,
    handleImageChange,
    removeImage,
    removeExistingImage,
  };
}
