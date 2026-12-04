export interface Theme {
  id: string;
  name: string;
  icon: string;
  colors: {
    bgMain: string;
    bgCard: string;
    bgElevated: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    accent: string;
    accentDeep: string;
    border: string;
    borderSoft: string;
  };
}

export const themes: Theme[] = [
  {
    id: 'dark-rose',
    name: 'Тёмная роза',
    icon: '🌹',
    colors: {
      bgMain: '#1a1a1f',
      bgCard: '#24242a',
      bgElevated: '#1a1a1f',
      textPrimary: '#ffffff',
      textSecondary: '#c9a0a0',
      textMuted: '#888888',
      accent: '#8b2635',
      accentDeep: '#a03040',
      border: '#333333',
      borderSoft: 'rgba(255,255,255,0.05)',
    },
  },
  {
    id: 'light-blush',
    name: 'Светлый румянец',
    icon: '🌸',
    colors: {
      bgMain: '#fdf6f6',
      bgCard: '#ffffff',
      bgElevated: '#f5f0f0',
      textPrimary: '#2d2d2d',
      textSecondary: '#8b2635',
      textMuted: '#999999',
      accent: '#c9a0a0',
      accentDeep: '#8b2635',
      border: '#e8e0e0',
      borderSoft: 'rgba(0,0,0,0.05)',
    },
  },
  {
    id: 'midnight',
    name: 'Полночь',
    icon: '🌙',
    colors: {
      bgMain: '#0a0a0f',
      bgCard: '#15151f',
      bgElevated: '#0a0a0f',
      textPrimary: '#e0e0e0',
      textSecondary: '#6b8cce',
      textMuted: '#666666',
      accent: '#2d4a7a',
      accentDeep: '#3d5a8a',
      border: '#2a2a3a',
      borderSoft: 'rgba(255,255,255,0.03)',
    },
  },
  {
    id: 'sunset',
    name: 'Закат',
    icon: '🌅',
    colors: {
      bgMain: '#1a1520',
      bgCard: '#252030',
      bgElevated: '#1a1520',
      textPrimary: '#ffffff',
      textSecondary: '#d4a574',
      textMuted: '#888888',
      accent: '#c47f4a',
      accentDeep: '#d4956a',
      border: '#3a3040',
      borderSoft: 'rgba(255,255,255,0.05)',
    },
  },
];

export function getThemeById(id: string): Theme {
  return themes.find(t => t.id === id) || themes[0];
}
