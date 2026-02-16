
import { useTheme } from "@/components/ThemeProvider";

export const useThemeActions = () => {
  const { theme, setTheme } = useTheme();
  
  const handleThemeToggle = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  return {
    theme,
    handleThemeToggle
  };
};
