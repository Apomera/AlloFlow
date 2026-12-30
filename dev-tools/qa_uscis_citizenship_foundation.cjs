#!/usr/bin/env node
'use strict';
const { runPaeQa } = require('./pae_foundation_core.cjs');
const spec = require('./uscis_citizenship_data.cjs');
if (require.main === module) runPaeQa(spec);
