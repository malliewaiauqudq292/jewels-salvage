/**
 * Visual preset — SPACE_COSMOS, copied from design-system/presets.
 * The brief is a deep dive: abyss navy, royal-blue glow, moonstone teal.
 * Only the secondary accent is overridden (teal instead of the preset's
 * purple); the preset `name` field stays untouched (CLAUDE.md rule #11b).
 */
export const theme = {
  name: 'space-cosmos',

  colors: {
    bg: {
      primary: '#050510',
      secondary: '#0A0A20',
      tertiary: '#10103A',
      accent: '#0A1628',
      abyss: '#02040C',
    },
    space: {
      blue: '#4169E1',
      purple: '#7B2FBE',
      nebula: '#C471ED',
      star: '#FFF8DC',
      comet: '#00CED1',
      mars: '#E8533F',
    },
    text: {
      primary: '#EAF2FF',
      secondary: '#9BA8C9',
      muted: '#5E6B8C',
      accent: '#52E0C4',
      star: '#FFF8DC',
    },
    ui: {
      border: 'rgba(255,255,255,0.08)',
      borderAccent: 'rgba(82,224,196,0.22)',
      divider: 'rgba(255,255,255,0.06)',
      overlay: 'rgba(5, 5, 16, 0.88)',
      glass: 'rgba(255,255,255,0.05)',
      surface: 'rgba(10,16,40,0.90)',
      surfaceSoft: 'rgba(10,16,40,0.72)',
    },
    accent: {
      // moonstone teal — the single accent override of the preset
      teal: '#52E0C4',
      tealDeep: '#2BA6A0',
      blue: '#4169E1',
      blueDeep: '#2B49B8',
      warn: '#F2A93B',
      danger: '#FF5C7A',
    },
  },

  gradients: {
    primary: ['#4169E1', '#7B2FBE'],
    surface: ['#0A0A20', '#10103A'],
    button: ['#4169E1', '#2B49B8'],
    buttonTeal: ['#52E0C4', '#2BA6A0'],
    reward: ['#FFF8DC', '#FFD700'],
    header: ['#050510', '#0A1628'],
    aurora: ['#00CED1', '#4169E1', '#7B2FBE'],
    loader: ['#02040C', '#050510', '#0A1628'],
    menuScrim: ['rgba(5,5,16,0.15)', 'rgba(5,5,16,0.55)', 'rgba(10,22,40,0.94)'],
    gameScrim: ['rgba(5,5,16,0.86)', 'rgba(8,14,34,0.92)', 'rgba(5,5,16,0.95)'],
    resultScrim: ['rgba(10,22,40,0.90)', 'rgba(7,10,26,0.94)', 'rgba(5,5,16,0.97)'],
    oxygen: ['#52E0C4', '#4169E1'],
  },

  typography: {
    hero: { fontSize: 34, fontWeight: '800' as const, letterSpacing: 5 },
    title: { fontSize: 30, fontWeight: '800' as const, letterSpacing: 3.2 },
    sectionTitle: { fontSize: 22, fontWeight: '800' as const, letterSpacing: 2.2 },
    subtitle: { fontSize: 15, fontWeight: '600' as const, letterSpacing: 2 },
    body: { fontSize: 13.5, fontWeight: '500' as const, letterSpacing: 0.3 },
    caption: { fontSize: 10.5, fontWeight: '600' as const, letterSpacing: 2 },
    button: { fontSize: 16, fontWeight: '800' as const, letterSpacing: 2.4 },
    score: { fontSize: 44, fontWeight: '800' as const, letterSpacing: 1 },
  },

  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 36, xxl: 56 },

  radius: { sm: 6, md: 10, lg: 18, xl: 24, sheet: 28, pill: 100 },

  shadows: {
    card: {
      shadowColor: '#4169E1',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 16,
      elevation: 6,
    },
    button: {
      shadowColor: '#4169E1',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.42,
      shadowRadius: 22,
      elevation: 10,
    },
    buttonTeal: {
      shadowColor: '#52E0C4',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.38,
      shadowRadius: 20,
      elevation: 10,
    },
  },

  animation: {
    press: { tension: 300, friction: 12 },
    spring: { tension: 180, friction: 11 },
    pop: { tension: 220, friction: 9 },
    smooth: { duration: 420 },
  },
};

export type Theme = typeof theme;

export default theme;
