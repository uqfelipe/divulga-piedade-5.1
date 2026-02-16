
export interface ReactionType {
  emoji: string;
  label: string;
  color: string;
}

export const reactions: ReactionType[] = [
  { emoji: "👍", label: "Gostei", color: "text-blue-500" },
  { emoji: "❤️", label: "Amei", color: "text-red-500" },
  { emoji: "😂", label: "Engraçado", color: "text-yellow-500" },
  { emoji: "👀", label: "Só observo", color: "text-purple-500" },
  { emoji: "😢", label: "Tristeza", color: "text-blue-400" },
  { emoji: "🤢", label: "Enjoo", color: "text-green-500" },
  { emoji: "👎", label: "Não gostei", color: "text-gray-500" },
];
