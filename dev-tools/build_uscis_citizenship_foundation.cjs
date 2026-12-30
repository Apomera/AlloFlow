#!/usr/bin/env node
'use strict';
const { buildPaePack } = require('./pae_foundation_core.cjs');
const spec = require('./uscis_citizenship_data.cjs');
if (require.main === module) buildPaePack(spec);
module.exports = { spec };
