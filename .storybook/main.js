/** @type { import('@storybook/web-components-vite').StorybookConfig } */
const config = {
  stories: ['../stories/**/*.stories.js', '../packages/components/src/**/*.stories.@(js|ts)'],
  framework: {
    name: '@storybook/web-components-vite',
    options: {},
  },
  storySorts: [
    {
      order: ['Foundations', ['Overview', 'Color', 'Typography', 'Spacing', 'Radius', 'Elevation', 'Motion', 'Animations', 'Density', 'Layout'], 'Components'],
    },
  ],
  core: {
    disableTelemetry: true,
  },
};

export default config;
