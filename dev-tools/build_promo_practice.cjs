'use strict';

// Rebuild the public practice samples from the packet players and bundled recordings.
// Run from this checkout with ffmpeg available. Review the three outputs before publication.
const fs = require('node:fs');
const path = require('node:path');
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const { loader, core, dictionary, wordlist, builder } = tool.loadParts();
const V = require('../packet_vocab_builder.js');
const definitions = {
    evaporation: { def: 'Liquid water changes into a gas.' },
    condensation: { def: 'Water vapor cools and changes into liquid drops.' },
    precipitation: { def: 'Water falls from clouds as rain or snow.' },
    collection: { def: 'Water gathers in places like rivers and lakes.' }
};
const rows = V.draftRows({ words: Object.keys(definitions), edits: { words: definitions } });
const input = { loader, rows, types: ['word'], mode: 'practice', title: 'Four words for the water cycle', learner: 'Demo', readAloud: false };
const lesson = V.lessonFromVocab(input);
const vocab = V.buildVocabPacket({ ...input, lesson });

const stem = require('../packet_stem_lab_builder.js');
const starter = stem.starterById('circuit_series_basics');
const science = stem.buildStemLabPacket({
    loader, ...starter, mode: 'practice', learner: 'Demo', adaptiveScaffold: true
});

async function buildSamples() {
    const phonics = await builder.buildPacket({
        core, dictionary, wordlist, loader, banks: tool.loadBanks({ shards: false }),
        words: ['cat', 'sun', 'dog', 'map', 'pig'], activities: ['blending'],
        seed: 7, title: 'Blend five words', learnerLabel: 'Demo', toWav: tool.ffmpegToWav()
    });
    const samples = { phonics, vocab, science };
    for (const [name, result] of Object.entries(samples)) {
        if (!result.html || !result.html.includes("connect-src 'none'")) throw Error('Check offline build for ' + name);
    }
    for (const [name, result] of Object.entries(samples)) {
        const file = path.resolve(__dirname, '../assets/examples/' + name + '.html');
        fs.writeFileSync(file, result.html);
        console.log(name, Buffer.byteLength(result.html));
    }
}

buildSamples().catch(error => { console.error(error); process.exitCode = 1; });
