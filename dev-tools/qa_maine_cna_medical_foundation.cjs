#!/usr/bin/env node
'use strict';
const { runPaeQa } = require('./pae_foundation_core.cjs');
const spec = require('./maine_cna_medical_data.cjs');
if (require.main === module) runPaeQa(spec);
