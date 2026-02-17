import React, { useState } from 'react';
import { CalendarDays, MoreVertical, Pencil, Trash2, Play } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import OptimizedImage from '../common/OptimizedImage';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { News } from '@/hooks/useNews';
import { useAuth } from '@/contexts/AuthContext';
import { useProfileData } from '@/hooks/profile/useProfileData';
import { useNews } from '@/hooks/useNews';
import { logger } from '@/utils/logger';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import ElegantAlert from '@/components/common/ElegantAlert';

interface NewsCardProps {
  news: News;
  index?: number;
  showAuthor?: boolean;
  linkTo?: string;
  dateFormat?: 'short' | 'long';
}

const NewsCard: React.FC<NewsCardProps> = ({ news, index = 0, showAuthor = true, linkTo, dateFormat = 'long' }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile } = useProfileData();
  const { deleteNews } = useNews();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const formattedDate = format(
    new Date(news.created_at), 
    dateFormat === 'short' ? "dd/MM/yy 'às' HH:mm" : "dd MMMM yyyy 'às' HH:mm",
    { locale: ptBR }
  );

  // Usar slug se disponível, caso contrário usar ID
  const identifier = news.slug || news.id;
  
  // Usar linkTo customizado se fornecido, caso contrário usar o link padrão da notícia
  const cardLink = linkTo || `/n/${identifier}`;

  // Verificar se o usuário pode editar/deletar (é o autor ou é jornalista)
  const canManage = user && (
    news.author_id === user.id || 
    profile?.funcao_user === 'jornalista' ||
    profile?.is_verified
  );

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteNews.mutateAsync(news.id);
      setShowDeleteDialog(false);
    } catch (error) {
      logger.error('Erro ao deletar notícia:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/edit-news/${news.id}`);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowDeleteDialog(true);
  };

  return (
    <>
      <Link 
        to={cardLink}
        className="animate-fade-up block group"
        style={{ animationDelay: `${0.3 + index * 0.1}s` }}
      >
        <div className="bg-card rounded-2xl overflow-hidden border border-border/50 shadow-sm hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:border-primary/40 hover:scale-[1.02] group-hover:bg-card/95">
          <div className="relative">
            {/* Prioridade: Foto > Vídeo > Ícone de jornal */}
            {(news.images?.[0] || news.image_url) ? (
              <>
                <div className="overflow-hidden">
                  <OptimizedImage 
                    src={news.images?.[0] || news.image_url || ''}
                    alt={news.title}
                    aspectRatio="video"
                    type="card"
                    clickable={true}
                  />
                </div>
                {news.images && news.images.length > 1 && (
                  <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                    +{news.images.length - 1} fotos
                  </div>
                )}
              </>
            ) : news.video_url ? (
              <div className="relative overflow-hidden">
                <video 
                  src={news.video_url}
                  className="w-full aspect-video object-cover transition-transform duration-500 group-hover:scale-110"
                  controls={false}
                  preload="metadata"
                />
                <div className="absolute top-2 left-2 bg-black/90 text-white text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg">
                  <Play className="w-3 h-3 fill-current" />
                  Vídeo
                </div>
              </div>
            ) : (
              <div className="overflow-hidden">
                <OptimizedImage 
                  src="https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=2070&auto=format&fit=crop"
                  alt={news.title}
                  aspectRatio="video"
                  type="card"
                  clickable={true}
                />
              </div>
            )}
          
          <div className="p-4">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold text-sm line-clamp-2 flex-1 group-hover:text-primary transition-all duration-300 group-hover:translate-x-1">{news.title}</h3>
              {canManage && (
                <DropdownMenu>
                  <DropdownMenuTrigger 
                    onClick={(e) => e.preventDefault()}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={handleEdit}>
                      <Pencil className="mr-2 h-4 w-4" />
                      Editar
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={handleDeleteClick}
                      className="text-destructive"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Excluir
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
            {news.subtitulo && (
              <p className="text-primary font-semibold text-xs mb-2 line-clamp-1">
                {news.subtitulo}
              </p>
            )}
            <p className="text-muted-foreground text-xs mb-3 line-clamp-2 leading-relaxed transition-colors duration-300 group-hover:text-foreground/80">
              {news.summary || 'Sem descrição disponível'}
            </p>
            <div className="flex items-center justify-between pt-2 border-t border-border/50">
              <div className="flex items-center text-muted-foreground text-xs gap-1.5">
                <CalendarDays className="w-3.5 h-3.5" />
                <span className="text-[10px]">{formattedDate}</span>
              </div>
              {showAuthor && news.author_name && (
                <span className="text-xs text-muted-foreground font-medium">
                  {news.author_name}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>

    <ElegantAlert
      isOpen={showDeleteDialog}
      onClose={() => setShowDeleteDialog(false)}
      onConfirm={handleDelete}
      type="error"
      title="Confirmar exclusão"
      message="Tem certeza que deseja excluir esta notícia? Esta ação não pode ser desfeita. Todas as imagens associadas também serão removidas."
      confirmText="Excluir"
      cancelText="Cancelar"
      isLoading={isDeleting}
    />
    </>
  );
};

export default NewsCard;
