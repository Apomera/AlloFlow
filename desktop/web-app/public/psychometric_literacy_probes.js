// psychometric_literacy_probes.js
// Standardized Literacy Probe Banks — NWF, LNF, RAN
// Fixed Forms A/B/C per Grade Level
// Aligned to DIBELS / AIMSweb CBM Standards
// Generated: 2026-02-23

// ====================================================================
// NWF — Nonsense Word Fluency (K-1)
// Student reads CVC pseudowords aloud. Scored as CLS (Correct Letter Sounds) per minute.
// 50 words per form, 1-minute time limit
// Tests phonetic decoding without sight word memory
// ====================================================================
window.NWF_PROBE_BANKS = {
    'K': {
        'A': {
            timeLimit: 60, scoringUnit: 'CLS', words: [
                'sig', 'het', 'bip', 'wug', 'pev', 'dib', 'biv', 'jit', 'jed', 'div',
                'nav', 'tig', 'deg', 'jat', 'zim', 'mov', 'siv', 'pag', 'tep', 'jud',
                'wod', 'jeg', 'mev', 'lin', 'ped', 'wov', 'fim', 'mav', 'rov', 'vud',
                'jev', 'dob', 'kib', 'vam', 'tav', 'nep', 'zon', 'pib', 'tud', 'fot',
                'kom', 'hib', 'mun', 'leb', 'nid', 'nem', 'sav', 'dav', 'lem', 'zud'
            ]
        },
        'B': {
            timeLimit: 60, scoringUnit: 'CLS', words: [
                'vop', 'rop', 'vin', 'nev', 'tib', 'fav', 'reb', 'jid', 'kab', 'kov',
                'lev', 'pog', 'heb', 'zop', 'sov', 'hun', 'zam', 'bav', 'wid', 'pab',
                'vap', 'mog', 'teb', 'rav', 'lut', 'tob', 'zin', 'kep', 'kop', 'fep',
                'jov', 'sem', 'vun', 'tiv', 'jep', 'kog', 'ked', 'ziv', 'jeb', 'dep',
                'lon', 'ven', 'weg', 'hin', 'zav', 'jiv', 'ket', 'vot', 'sep', 'hev'
            ]
        },
        'C': {
            timeLimit: 60, scoringUnit: 'CLS', words: [
                'wib', 'zad', 'lig', 'lep', 'neb', 'fom', 'ved', 'vad', 'vib', 'bep',
                'ret', 'gan', 'zem', 'kem', 'zab', 'fiv', 'niv', 'hav', 'tid', 'kob',
                'rog', 'wev', 'wem', 'wim', 'dov', 'rab', 'vab', 'bem', 'pov', 'nad',
                'rin', 'kod', 'seb', 'fov', 'zun', 'neg', 'riv', 'pem', 'sib', 'zib',
                'wiv', 'dut', 'kud', 'lod', 'zot', 'wam', 'gav', 'vig', 'ren', 'kig'
            ]
        }
    },
    '1': {
        'A': {
            timeLimit: 60, scoringUnit: 'CLS', words: [
                'stom', 'grev', 'blav', 'clav', 'frim', 'frub', 'grat', 'dreb', 'plob', 'stig',
                'blov', 'pred', 'spid', 'flim', 'drim', 'glab', 'plet', 'frad', 'prob', 'slin',
                'grum', 'stav', 'blep', 'drem', 'brob', 'frug', 'glim', 'frit', 'drev', 'frem',
                'spug', 'glag', 'flep', 'slon', 'stum', 'flad', 'drod', 'crav', 'gliv', 'crit',
                'spem', 'slad', 'plut', 'bliv', 'gron', 'blet', 'slen', 'flib', 'drov', 'sned'
            ]
        },
        'B': {
            timeLimit: 60, scoringUnit: 'CLS', words: [
                'fron', 'triv', 'tren', 'flev', 'flid', 'pleg', 'drup', 'drad', 'drom', 'frun',
                'stad', 'snod', 'pren', 'prup', 'trun', 'trov', 'brup', 'crig', 'trob', 'clin',
                'clet', 'flun', 'trep', 'prug', 'frib', 'breb', 'dren', 'grud', 'frin', 'steb',
                'clig', 'clev', 'greb', 'steg', 'grob', 'pleb', 'brot', 'freg', 'flug', 'glap',
                'trid', 'treb', 'clep', 'sten', 'brin', 'prog', 'plad', 'treg', 'friv', 'glev'
            ]
        },
        'C': {
            timeLimit: 60, scoringUnit: 'CLS', words: [
                'crov', 'prip', 'stog', 'clum', 'drib', 'plib', 'trop', 'flam', 'slan', 'blun',
                'trub', 'gleb', 'glon', 'gret', 'snev', 'plub', 'plev', 'gleg', 'spib', 'clim',
                'frop', 'crub', 'stid', 'frav', 'crod', 'crid', 'frum', 'blim', 'flup', 'crun',
                'brug', 'stup', 'sneg', 'slov', 'slib', 'grom', 'glov', 'prav', 'cliv', 'blup',
                'plun', 'plid', 'flon', 'fleb', 'brov', 'clug', 'clom', 'spav', 'grup', 'slun'
            ]
        }
    }
};

// ====================================================================
// LNF — Letter Naming Fluency (K)
// Student names randomly arranged letters (upper and lowercase mixed).
// Scored as letters correct per minute.
// 100 letters per form, 1-minute time limit
// ====================================================================
window.LNF_PROBE_BANKS = {
    'K': {
        'A': {
            timeLimit: 60, scoringUnit: 'LPM', letters: [
                'S', 'a', 'T', 'm', 'B', 'o', 'R', 'i', 'D', 'p',
                'N', 'e', 'L', 'u', 'G', 's', 'K', 'a', 'F', 't',
                'H', 'n', 'C', 'd', 'W', 'r', 'J', 'l', 'V', 'b',
                'M', 'g', 'P', 'k', 'E', 'f', 'A', 'h', 'O', 'c',
                'I', 'w', 'U', 'j', 'Y', 'v', 'Q', 'm', 'Z', 's',
                'b', 'T', 'n', 'D', 'r', 'L', 'g', 'P', 'k', 'F',
                'a', 'H', 'e', 'C', 'i', 'W', 'o', 'J', 'u', 'V',
                'd', 'M', 'l', 'B', 'f', 'K', 's', 'A', 't', 'G',
                'h', 'N', 'c', 'R', 'm', 'E', 'p', 'I', 'b', 'O',
                'w', 'S', 'j', 'D', 'v', 'T', 'n', 'F', 'r', 'L'
            ]
        },
        'B': {
            timeLimit: 60, scoringUnit: 'LPM', letters: [
                'M', 'e', 'P', 'a', 'D', 'o', 'K', 'i', 'T', 'u',
                'B', 's', 'N', 'r', 'G', 'l', 'F', 't', 'H', 'c',
                'W', 'm', 'J', 'd', 'V', 'n', 'C', 'g', 'R', 'p',
                'L', 'b', 'S', 'k', 'A', 'f', 'E', 'h', 'I', 'w',
                'O', 'j', 'U', 'v', 'Q', 's', 'Y', 'a', 'Z', 't',
                'n', 'D', 'r', 'M', 'g', 'B', 'k', 'P', 'f', 'T',
                'e', 'H', 'i', 'K', 'o', 'N', 'u', 'F', 'd', 'G',
                'l', 'W', 's', 'C', 't', 'J', 'a', 'V', 'm', 'R',
                'c', 'L', 'p', 'S', 'b', 'A', 'h', 'E', 'w', 'I',
                'j', 'O', 'v', 'U', 'n', 'Q', 'r', 'Y', 'g', 'Z'
            ]
        },
        'C': {
            timeLimit: 60, scoringUnit: 'LPM', letters: [
                'T', 'o', 'B', 'a', 'N', 'i', 'F', 'u', 'R', 'e',
                'D', 's', 'K', 'm', 'G', 'l', 'H', 't', 'P', 'c',
                'W', 'n', 'J', 'd', 'M', 'r', 'V', 'g', 'C', 'p',
                'L', 'b', 'S', 'k', 'A', 'f', 'E', 'h', 'I', 'w',
                'O', 'j', 'U', 'v', 'Q', 'a', 'Y', 's', 'Z', 't',
                'r', 'D', 'm', 'B', 'g', 'N', 'k', 'F', 'f', 'T',
                'e', 'R', 'i', 'K', 'o', 'G', 'u', 'H', 'd', 'P',
                'l', 'W', 's', 'J', 't', 'M', 'a', 'V', 'n', 'C',
                'c', 'L', 'p', 'S', 'b', 'A', 'h', 'E', 'w', 'I',
                'j', 'O', 'v', 'U', 'r', 'Q', 'm', 'Y', 'g', 'Z'
            ]
        }
    }
};

// ====================================================================
// RAN — Rapid Automatized Naming (K-2)
// Student names items (colors, numbers, letters, objects) as fast as possible.
// Tests processing speed and automaticity — a key predictor of reading fluency.
// 50 items per form, untimed (record completion time)
// 5 items repeated in random order across rows
// ====================================================================
window.RAN_PROBE_BANKS = {
    'K': {
        // RAN Colors — 5 colors repeated 10x in random arrangement
        'A': {
            timeLimit: null, type: 'colors', scoringUnit: 'seconds', items: [
                'red', 'blue', 'green', 'yellow', 'black',
                'yellow', 'red', 'black', 'blue', 'green',
                'blue', 'green', 'red', 'black', 'yellow',
                'green', 'black', 'yellow', 'red', 'blue',
                'black', 'yellow', 'blue', 'green', 'red',
                'red', 'green', 'black', 'yellow', 'blue',
                'yellow', 'blue', 'red', 'green', 'black',
                'green', 'red', 'blue', 'black', 'yellow',
                'blue', 'black', 'green', 'yellow', 'red',
                'black', 'yellow', 'red', 'blue', 'green'
            ]
        },
        'B': {
            timeLimit: null, type: 'colors', scoringUnit: 'seconds', items: [
                'blue', 'red', 'yellow', 'green', 'black',
                'green', 'black', 'blue', 'red', 'yellow',
                'red', 'yellow', 'green', 'black', 'blue',
                'black', 'blue', 'red', 'yellow', 'green',
                'yellow', 'green', 'black', 'blue', 'red',
                'blue', 'red', 'green', 'black', 'yellow',
                'green', 'yellow', 'blue', 'red', 'black',
                'red', 'black', 'yellow', 'green', 'blue',
                'black', 'green', 'red', 'yellow', 'blue',
                'yellow', 'blue', 'black', 'green', 'red'
            ]
        },
        'C': {
            timeLimit: null, type: 'colors', scoringUnit: 'seconds', items: [
                'green', 'yellow', 'black', 'red', 'blue',
                'red', 'blue', 'green', 'yellow', 'black',
                'black', 'red', 'yellow', 'blue', 'green',
                'yellow', 'green', 'blue', 'black', 'red',
                'blue', 'black', 'red', 'green', 'yellow',
                'green', 'red', 'black', 'yellow', 'blue',
                'black', 'yellow', 'blue', 'red', 'green',
                'yellow', 'blue', 'green', 'black', 'red',
                'red', 'green', 'yellow', 'blue', 'black',
                'blue', 'black', 'red', 'green', 'yellow'
            ]
        }
    },
    '1': {
        // RAN Letters — 5 lowercase letters repeated 10x
        'A': {
            timeLimit: null, type: 'letters', scoringUnit: 'seconds', items: [
                'a', 's', 'd', 'o', 'p',
                'o', 'a', 'p', 's', 'd',
                'd', 'p', 'a', 'o', 's',
                'p', 's', 'o', 'd', 'a',
                's', 'd', 'p', 'a', 'o',
                'a', 'o', 's', 'p', 'd',
                'o', 'd', 'a', 's', 'p',
                'd', 'a', 'p', 'o', 's',
                'p', 's', 'd', 'a', 'o',
                's', 'o', 'a', 'p', 'd'
            ]
        },
        'B': {
            timeLimit: null, type: 'letters', scoringUnit: 'seconds', items: [
                's', 'o', 'a', 'd', 'p',
                'd', 'p', 's', 'a', 'o',
                'a', 'd', 'o', 'p', 's',
                'o', 's', 'p', 'a', 'd',
                'p', 'a', 'd', 'o', 's',
                's', 'd', 'a', 'p', 'o',
                'a', 'o', 'p', 's', 'd',
                'd', 'p', 's', 'o', 'a',
                'o', 'a', 'd', 'p', 's',
                'p', 's', 'o', 'a', 'd'
            ]
        },
        'C': {
            timeLimit: null, type: 'letters', scoringUnit: 'seconds', items: [
                'd', 'a', 'p', 'o', 's',
                'o', 's', 'a', 'd', 'p',
                's', 'p', 'd', 'a', 'o',
                'a', 'd', 'o', 'p', 's',
                'p', 'o', 's', 'd', 'a',
                'd', 's', 'p', 'a', 'o',
                'o', 'a', 'd', 's', 'p',
                'a', 'p', 'o', 'd', 's',
                's', 'd', 'a', 'p', 'o',
                'p', 'o', 's', 'a', 'd'
            ]
        }
    },
    '2': {
        // RAN Numbers — 5 single digits repeated 10x
        'A': {
            timeLimit: null, type: 'numbers', scoringUnit: 'seconds', items: [
                2, 7, 4, 9, 3,
                9, 2, 3, 7, 4,
                4, 3, 2, 9, 7,
                3, 7, 9, 4, 2,
                7, 4, 3, 2, 9,
                2, 9, 7, 3, 4,
                9, 4, 2, 7, 3,
                4, 2, 3, 9, 7,
                3, 7, 4, 2, 9,
                7, 9, 2, 4, 3
            ]
        },
        'B': {
            timeLimit: null, type: 'numbers', scoringUnit: 'seconds', items: [
                7, 2, 9, 4, 3,
                4, 3, 7, 2, 9,
                2, 9, 4, 3, 7,
                9, 7, 3, 4, 2,
                3, 4, 2, 9, 7,
                7, 9, 4, 2, 3,
                2, 3, 7, 9, 4,
                4, 7, 9, 3, 2,
                9, 2, 3, 4, 7,
                3, 4, 2, 7, 9
            ]
        },
        'C': {
            timeLimit: null, type: 'numbers', scoringUnit: 'seconds', items: [
                4, 9, 2, 3, 7,
                3, 7, 4, 9, 2,
                9, 2, 7, 4, 3,
                2, 4, 3, 7, 9,
                7, 3, 9, 2, 4,
                4, 2, 3, 9, 7,
                9, 7, 4, 3, 2,
                3, 4, 2, 7, 9,
                2, 9, 7, 4, 3,
                7, 3, 9, 2, 4
            ]
        }
    }
};
