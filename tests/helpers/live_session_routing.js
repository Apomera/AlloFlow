import { readFileSync } from 'node:fs';

// Legacy source slices span the listener and the code it dispatches to.
// Use the current routing bodies at the call sites for these tests only.
export const routingSource = readFileSync('live_session_routing_source.js', 'utf8').replace(/\r\n/g, '\n');

function body(start, end, indent) {
  const a = routingSource.indexOf(start);
  const b = routingSource.indexOf(end, a);
  if (a < 0 || b <= a) throw Error('Missing live routing body at ' + start);
  return routingSource.slice(a, b).replace(/^ +/gm, spaces => indent + spaces);
}

const student = body('    let resourcesToRender = [];', '\n  }\n\n  function routeQuiz(', '              ')
  .replaceAll('deps._alloMbBridgeState', '_alloMbBridgeState');
const quiz = body('    const options = ', '\n  }\n\n  window.AlloModules.LiveSessionRouting', '  ');

export function withLiveRouting(host) {
  return host
    .replace(/                  return routing\.routeStudent\(\{[\s\S]*?\n                  \}\);/, () => student)
    .replace(/          routing\.routeQuiz\(\{[\s\S]*?\n          \}\);/, () => quiz);
}
