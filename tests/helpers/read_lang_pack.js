import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const io = require(path.resolve(__dirname, '..', '..', 'dev-tools', 'i18n', 'lang_pack_io.cjs'));

export const {
  SHARD_COUNT,
  SHARD_NAMES,
  readShardIndex,
  readFullLangPack,
  readLangStemSubtree,
} = io;

export default io;
