#!/usr/bin/env node
'use strict';
const { runPaeQa } = require('./pae_foundation_core.cjs');
const spec = require('./hiset_complete_data.cjs');
if (require.main === module) runPaeQa(spec);
