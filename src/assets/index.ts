/**
 * The fixed Codex asset contract. These file names are the only ones that
 * ever exist in assets/ — never invent another, the build would fail on it.
 * `icon_1024.png` is the launcher icon and is deliberately NOT re-exported:
 * it must never be rendered inside the app.
 */
export const assets = {
  bgGame: require('../../assets/bg_game.png'),
  logo: require('../../assets/logo.png'),
  iconHome: require('../../assets/icon_home.png'),
  iconPause: require('../../assets/icon_pause.png'),
  sprite1: require('../../assets/sprite_1.png'), // moonstone
  sprite2: require('../../assets/sprite_2.png'), // artifact fragment
  sprite3: require('../../assets/sprite_3.png'), // air pocket
  sprite4: require('../../assets/sprite_4.png'), // collapsed shaft
  sprite5: require('../../assets/sprite_5.png'), // diver
  buttonRect: require('../../assets/button_rect.png'),
  buttonRound: require('../../assets/button_round.png'),
};

export const SALVAGE_LEGEND = [
  { key: 'moonstone', source: assets.sprite1, label: 'MOONSTONE' },
  { key: 'fragment', source: assets.sprite2, label: 'FRAGMENT' },
  { key: 'air', source: assets.sprite3, label: 'AIR POCKET' },
  { key: 'shaft', source: assets.sprite4, label: 'SHAFT' },
  { key: 'diver', source: assets.sprite5, label: 'YOU' },
];

export default assets;
