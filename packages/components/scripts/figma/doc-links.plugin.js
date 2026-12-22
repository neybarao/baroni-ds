// Figma Plugin API script (run with the Figma MCP `use_figma` tool on the Baroni DS file).
// Free stand-in for Code Connect (needs an Organization plan, see D120): every component set and standalone component
// gets a documentation link to its docs site page (shown in Dev Mode) and a "Docs: <url>" line in its description,
// which already names the code tag. The page slug comes from the Figma page name, with the overrides below.
// Safe to re-run: the link is replaced and the line is added only once.
const SITE = 'https://www.neybarao.com/baroni-ds/components/';
const BY_PAGE = { 'Side navigation': 'side-nav' };
const BY_NAME = {
  'Range slider': 'range-slider',
  'Multi-select': 'multi-select',
  'Date range picker': 'date-range-picker',
  'Calendar range day': 'date-range-picker',
};
const slug = (page, name) => BY_NAME[name] || BY_PAGE[page] || page.toLowerCase().replace(/\s+/g, '-');
const done = [];
for (const page of figma.root.children) {
  if (page.name === 'Cover' || page.name === 'Icon') continue;
  await page.loadAsync();
  const nodes = page.findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT'] })
    .filter((n) => n.type === 'COMPONENT_SET' || n.parent.type !== 'COMPONENT_SET');
  for (const n of nodes) {
    const uri = `${SITE}${slug(page.name, n.name)}/`;
    n.documentationLinks = [{ uri }];
    if (!n.description.includes('Docs: ')) n.description = `${n.description.trimEnd()}\nDocs: ${uri}`;
    done.push(`${n.name} -> ${uri.slice(SITE.length)}`);
  }
}
return done;
