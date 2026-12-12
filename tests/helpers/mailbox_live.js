import { readFileSync } from 'node:fs';

export const mailboxLiveSource = readFileSync('mailbox_live_module.js', 'utf8');

export function loadMailboxLive(win = { AlloModules: {} }) {
  new Function('window', mailboxLiveSource)(win);
  return win.AlloModules.MailboxLive;
}
