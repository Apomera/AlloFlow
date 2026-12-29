#!/usr/bin/env node
'use strict';
const { buildPaePack } = require('./pae_foundation_core.cjs');
const spec = require('./maine_driver_cdl_b_data.cjs');
if (require.main === module) buildPaePack(spec);
module.exports = { spec };
