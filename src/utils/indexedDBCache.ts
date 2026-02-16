/**
 * Cache de imagens desabilitado
 * Os métodos são mantidos para compatibilidade mas não armazenam dados
 */

class ImageCache {
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  async init(): Promise<void> {}

  // Não armazena nada - cache desabilitado
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async set(_url: string, _blob: Blob, _ttl?: number): Promise<void> {
    return;
  }

  // Sempre retorna null - cache desabilitado
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async get(_url: string): Promise<Blob | null> {
    return null;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async delete(_url: string): Promise<void> {
    return;
  }

  async clear(): Promise<void> {
    return;
  }

  async getTotalSize(): Promise<number> {
    return 0;
  }

  async evictOldest(): Promise<void> {
    return;
  }

  async cleanExpired(): Promise<number> {
    return 0;
  }
}

export const imageCache = new ImageCache();
