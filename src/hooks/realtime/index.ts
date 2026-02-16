// Hooks legados mantidos para compatibilidade
export { useRealtimePosts } from './useRealtimePosts';
export { useRealtimeFavorites } from './useRealtimeFavorites';
export { useRealtimeBusinesses } from './useRealtimeBusinesses';
export { useRealtimeSellItems } from './useRealtimeSellItems';
export { useRealtimeComments } from './useRealtimeComments';

// Hook consolidado (recomendado) - usa um único canal WebSocket
export { useConsolidatedRealtime, useRealtimePostComments } from './useConsolidatedRealtime';
