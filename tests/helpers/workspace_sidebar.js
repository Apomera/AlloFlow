import { readFileSync } from 'node:fs';

const source = readFileSync('view_sidebar_tabs_nav_source.jsx', 'utf8');

// Check the host mount before testing the JSX now owned by the sidebar.
export function sidebarView(host, name) {
  const start = source.indexOf('function ' + name + '({');
  const end = source.indexOf('\n}', source.indexOf('}) {', start));
  if (!host.includes('moduleKey="SidebarTabsNav.' + name + '"') || start < 0 || end < 0) {
    throw Error('Missing sidebar view or host mount for ' + name);
  }
  return source.slice(start, end + 2);
}
