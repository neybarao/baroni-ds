import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import '@neybarao/baroni-tokens/tokens.css';
import './preview.css';

/** Applies the theme and density toolbar choices to the whole page, like an app would. */
const withModes = (story, context) => {
  const root = document.documentElement;
  const { theme, density } = context.globals;
  if (theme === 'system') delete root.dataset.theme;
  else root.dataset.theme = theme;
  root.dataset.density = density;
  return story();
};

/** @type { import('@storybook/web-components-vite').Preview } */
const preview = {
  decorators: [withModes],
  globalTypes: {
    theme: {
      description: 'Color theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
          { value: 'system', title: 'Follow OS' },
        ],
        dynamicTitle: true,
      },
    },
    density: {
      description: 'Density',
      toolbar: {
        title: 'Density',
        icon: 'component',
        items: [
          { value: 'compact', title: 'Compact' },
          { value: 'default', title: 'Default' },
          { value: 'comfortable', title: 'Comfortable' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
    density: 'default',
  },
  parameters: {
    layout: 'fullscreen',
    backgrounds: { disable: true },
  },
};

export default preview;
