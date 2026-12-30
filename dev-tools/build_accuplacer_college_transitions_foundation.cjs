#!/usr/bin/env node
'use strict';
const { buildPaePack } = require('./pae_foundation_core.cjs');
const spec = require('./accuplacer_college_transitions_data.cjs');
if (require.main === module) buildPaePack(spec);
module.exports = { spec };
