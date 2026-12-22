// Sidebar structure. Each page module lives in src/pages/<slug>.js.
export const nav = [
  {
    title: 'Getting started',
    items: [
      { slug: 'introduction', title: 'Introduction' },
      { slug: 'installation', title: 'Installation' },
      { slug: 'theming', title: 'Theming' },
      { slug: 'ai-agents', title: 'For AI agents' },
    ],
  },
  {
    title: 'Foundations',
    items: [
      { slug: 'foundations/colors', title: 'Colors' },
      { slug: 'foundations/typography', title: 'Typography' },
      { slug: 'foundations/spacing', title: 'Spacing and grid' },
      { slug: 'foundations/density', title: 'Density' },
      { slug: 'foundations/elevation', title: 'Elevation' },
      { slug: 'foundations/motion', title: 'Motion' },
      { slug: 'foundations/icons', title: 'Icons' },
    ],
  },
  {
    title: 'Components',
    items: [
      { slug: 'components/button', title: 'Button' },
      { slug: 'components/text-field', title: 'Text field' },
      { slug: 'components/textarea', title: 'Textarea' },
      { slug: 'components/select', title: 'Select' },
      { slug: 'components/checkbox', title: 'Checkbox' },
      { slug: 'components/radio', title: 'Radio' },
      { slug: 'components/switch', title: 'Switch' },
      { slug: 'components/icon', title: 'Icon' },
      { slug: 'components/badge', title: 'Badge' },
      { slug: 'components/alert', title: 'Alert' },
      { slug: 'components/tooltip', title: 'Tooltip' },
      { slug: 'components/popover', title: 'Popover' },
      { slug: 'components/dropdown-menu', title: 'Dropdown menu' },
      { slug: 'components/drawer', title: 'Drawer' },
      { slug: 'components/modal', title: 'Modal' },
      { slug: 'components/toast', title: 'Toast' },
      { slug: 'components/tabs', title: 'Tabs' },
      { slug: 'components/breadcrumb', title: 'Breadcrumb' },
      { slug: 'components/card', title: 'Card' },
      { slug: 'components/avatar', title: 'Avatar' },
      { slug: 'components/progress', title: 'Progress and spinner' },
      { slug: 'components/skeleton', title: 'Skeleton' },
      { slug: 'components/empty-state', title: 'Empty state' },
      { slug: 'components/accordion', title: 'Accordion' },
      { slug: 'components/pagination', title: 'Pagination' },
      { slug: 'components/table', title: 'Table' },
      { slug: 'components/divider', title: 'Divider' },
      { slug: 'components/tag', title: 'Tag' },
    ],
  },
];

export const pages = nav.flatMap((g) => g.items.map((i) => ({ ...i, group: g.title })));
