'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto'),{spawn}=require('child_process');
const archive=require('./remediation_epub_archive.cjs');
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
function readBoundedRegularFile(filePath, maxBytes, encoding) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile()) throw new Error('Expected a regular file: ' + filePath);
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile()) throw new Error('Expected a regular file: ' + filePath);
    if (maxBytes && st.size > maxBytes) throw new Error('File exceeded size limit (' + maxBytes + ' bytes): ' + filePath);
    return encoding ? fs.readFileSync(fd, encoding) : fs.readFileSync(fd);
  } finally {
    fs.closeSync(fd);
  }
}
function writeFileAtomicNoFollow(destPath, data, { exclusive = false } = {}) {
  try {
    const existing = fs.lstatSync(destPath);
    if (exclusive) {
      const err = new Error('Refusing to overwrite existing file: ' + destPath);
      err.code = 'EEXIST';
      throw err;
    }
    if (existing.isSymbolicLink() || existing.isDirectory()) throw new Error('Refusing to overwrite symlink or directory: ' + destPath);
  } catch (err) {
    if (!err || err.code !== 'ENOENT') throw err;
  }
  const buf = Buffer.isBuffer(data) ? data : Buffer.from(String(data), 'utf8');
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  const tmpPath = destPath + '.tmp-' + process.pid + '-' + crypto.randomBytes(6).toString('hex');
  let fd = null;
  let renamed = false;
  try {
    fd = fs.openSync(tmpPath, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL | (fs.constants.O_NOFOLLOW || 0), 0o600);
    let written = 0;
    while (written < buf.length) written += fs.writeSync(fd, buf, written, buf.length - written);
    fs.fsyncSync(fd);
    fs.closeSync(fd);
    fd = null;
    if (exclusive) {
      try {
        fs.linkSync(tmpPath, destPath);
      } catch (err) {
        if (!['ENOTSUP', 'EOPNOTSUPP', 'ENOSYS', 'EPERM', 'EXDEV'].includes(err.code)) throw err;
        fs.copyFileSync(tmpPath, destPath, fs.constants.COPYFILE_EXCL);
      }
      fs.unlinkSync(tmpPath);
    } else {
      fs.renameSync(tmpPath, destPath);
    }
    renamed = true;
  } finally {
    if (fd !== null) { try { fs.closeSync(fd); } catch (_) {} }
    if (!renamed) { try { fs.unlinkSync(tmpPath); } catch (_) {} }
  }
}
const fileDigest=p=>new Promise((resolve,reject)=>{
  try{
    const ls=fs.lstatSync(p);
    if(ls.isSymbolicLink()||!ls.isFile()||ls.size>archive.LIMITS.archiveBytes){
      return reject(Object.assign(Error('EPUB archive rejected: input must be a bounded regular file.'),{code:'ALLOFLOW_EPUB_ARCHIVE_UNSAFE'}));
    }
    const fd=fs.openSync(p,fs.constants.O_RDONLY|(fs.constants.O_NOFOLLOW||0));
    try{
      const st=fs.fstatSync(fd);
      if(!st.isFile()||st.size>archive.LIMITS.archiveBytes){
        return reject(Object.assign(Error('EPUB archive rejected: input must be a bounded regular file.'),{code:'ALLOFLOW_EPUB_ARCHIVE_UNSAFE'}));
      }
      const hash=crypto.createHash('sha256'),buf=Buffer.alloc(1024*1024);
      let total=0,n=0;
      while((n=fs.readSync(fd,buf,0,buf.length,null))>0){
        total+=n;
        if(total>archive.LIMITS.archiveBytes)return reject(Object.assign(Error('EPUB archive rejected: input exceeds size limit.'),{code:'ALLOFLOW_EPUB_ARCHIVE_UNSAFE'}));
        hash.update(buf.subarray(0,n));
      }
      resolve(hash.digest('hex'));
    }finally{fs.closeSync(fd);}
  }catch(err){reject(err);}
});
const {spawnSync}=require('child_process');
let javaProbe=null;
// Java presence is decided by a successful `java -version`, never by a file existing on PATH: macOS
// ships a /usr/bin/java stub that is present (and executable) with no runtime installed and only
// prints "Unable to locate a Java Runtime". A positive result is cached for the process lifetime; a
// negative one is re-probed after 60 s so a runtime installed mid-session is noticed without restart.
// A probe that TIMED OUT is not absence (a cold JVM on a busy machine can take over 15 s): it is
// reported as timedOut and never cached, and the default wait is 60 s (ALLOFLOW_MCP_JAVA_PROBE_TIMEOUT_MS).
function javaProbeTimeoutMs(){
  const n=Number(process.env.ALLOFLOW_MCP_JAVA_PROBE_TIMEOUT_MS);
  return Number.isSafeInteger(n)&&n>0?n:60000;
}
function discoverJavaCandidates(options){
  const o=options||{},env=o.env||process.env,plat=o.platform||process.platform,f=o.fsImpl||fs;
  const exe=plat==='win32'?'java.exe':'java';
  if(o.explicitBin&&String(o.explicitBin).trim())return [String(o.explicitBin).trim()];
  const out=[],seen=new Set();
  const push=(p)=>{if(!p||typeof p!=='string')return;const key=plat==='win32'?p.toLowerCase():p;if(seen.has(key))return;seen.add(key);out.push(p);};
  if(env.JAVA_HOME&&String(env.JAVA_HOME).trim())push(path.join(String(env.JAVA_HOME).trim(),'bin',exe));
  push('java');
  const scanSubdirs=(baseDir,prefixRe,suffixParts)=>{
    try{
      if(!baseDir||!f.existsSync(baseDir))return;
      const entries=f.readdirSync(baseDir,{withFileTypes:true})
        .filter((e)=>e&&!e.isSymbolicLink()&&e.isDirectory()&&(!prefixRe||prefixRe.test(e.name)))
        .map((e)=>e.name)
        .sort((a,b)=>b.localeCompare(a,undefined,{numeric:true,sensitivity:'base'}));
      for(const name of entries){
        const cand=path.join(baseDir,name,...suffixParts);
        try{
          const st=f.lstatSync(cand);
          if(!st.isSymbolicLink()&&st.isFile())push(cand);
        }catch(_){}
      }
    }catch(_){}
  };
  if(plat==='win32'){
    const progFiles=env.ProgramFiles||'C:\\Program Files';
    scanSubdirs(path.join(progFiles,'Eclipse Adoptium'),null,['bin','java.exe']);
    scanSubdirs(path.join(progFiles,'Microsoft'),/^jdk/i,['bin','java.exe']);
    scanSubdirs(path.join(progFiles,'Java'),null,['bin','java.exe']);
    scanSubdirs(path.join(progFiles,'Zulu'),null,['bin','java.exe']);
  }else if(plat==='darwin'){
    for(const brewOpt of ['/opt/homebrew/opt','/usr/local/opt']){
      scanSubdirs(brewOpt,/^openjdk(?:@[\d.]+)?$/i,['libexec','openjdk.jdk','Contents','Home','bin','java']);
      scanSubdirs(brewOpt,/^openjdk(?:@[\d.]+)?$/i,['bin','java']);
    }
    scanSubdirs('/Library/Java/JavaVirtualMachines',null,['Contents','Home','bin','java']);
  }else{
    scanSubdirs('/usr/lib/jvm',null,['bin','java']);
  }
  return out;
}
function javaRuntime(bin,options){
  const o=options||{},run=typeof o.spawnSync==='function'?o.spawnSync:spawnSync;
  const explicit=bin&&String(bin).trim()?String(bin).trim():null;
  const primary=explicit||(process.env.JAVA_HOME?path.join(process.env.JAVA_HOME,'bin',process.platform==='win32'?'java.exe':'java'):'java');
  const now=Date.now(),timeoutMs=Number.isSafeInteger(o.timeoutMs)&&o.timeoutMs>0?o.timeoutMs:javaProbeTimeoutMs();
  const cacheKey=explicit||'auto:'+(process.env.JAVA_HOME||'');
  if(!o.spawnSync&&javaProbe&&javaProbe.cacheKey===cacheKey&&!javaProbe.timedOut&&(javaProbe.present||now-javaProbe.at<60000))return javaProbe;
  const candidates=Array.isArray(o.candidates)?o.candidates:((explicit||o.spawnSync)?[primary]:discoverJavaCandidates({explicitBin:explicit}));
  let lastProbe=null;
  for(const java of candidates){
    let present=false,version=null,error=null,timedOut=false,notFound=false;
    try{
      const r=run(java,['-version'],{encoding:'utf8',timeout:timeoutMs,windowsHide:true,stdio:['ignore','pipe','pipe']});
      const out=(String(r.stderr||'')+String(r.stdout||'')).trim();
      if(r.error){error=r.error.message;timedOut=r.error.code==='ETIMEDOUT'||/ETIMEDOUT/.test(error);notFound=r.error.code==='ENOENT'||/ENOENT/.test(error);}
      else if(r.status!==0)error=out.split(/\r?\n/)[0]||('java -version exited with status '+r.status);
      else{present=true;const m=out.match(/version "([^"]+)"/);version=m?m[1]:null;}
    }catch(e){error=e.message;timedOut=e.code==='ETIMEDOUT'||/ETIMEDOUT/.test(String(error));}
    const probe={java,cacheKey,present,version,error,timedOut,notFound,timeoutMs,at:now};
    if(present||timedOut){if(!o.spawnSync)javaProbe=probe;return probe;}
    if(!lastProbe)lastProbe=probe;
  }
  const finalProbe=lastProbe||{java:primary,cacheKey,present:false,version:null,error:'java not found',timedOut:false,notFound:true,timeoutMs,at:now};
  if(!o.spawnSync)javaProbe=finalProbe;
  return finalProbe;
}
// Non-blocking Java runtime probe for async validation flows so a slow JVM check
// never blocks the Node.js MCP event loop or delays cancellation signals.
async function javaRuntimeAsync(bin,options){
  const o=options||{};
  if(typeof o.spawnSync==='function')return javaRuntime(bin,o);
  const explicit=bin&&String(bin).trim()?String(bin).trim():null;
  const primary=explicit||(process.env.JAVA_HOME?path.join(process.env.JAVA_HOME,'bin',process.platform==='win32'?'java.exe':'java'):'java');
  const now=Date.now(),timeoutMs=Number.isSafeInteger(o.timeoutMs)&&o.timeoutMs>0?o.timeoutMs:javaProbeTimeoutMs();
  const cacheKey=explicit||'auto:'+(process.env.JAVA_HOME||'');
  if(javaProbe&&javaProbe.cacheKey===cacheKey&&!javaProbe.timedOut&&(javaProbe.present||now-javaProbe.at<60000))return javaProbe;
  const candidates=explicit?[primary]:discoverJavaCandidates({explicitBin:explicit});
  let lastProbe=null;
  for(const java of candidates){
    let present=false,version=null,error=null,timedOut=false,notFound=false;
    try{
      const r=await run(java,['-version'],{signal:o.signal,timeoutMs});
      const out=String(r.output||'').trim();
      if(r.code!==0)error=out.split(/\r?\n/)[0]||('java -version exited with status '+r.code);
      else{present=true;const m=out.match(/version "([^"]+)"/);version=m?m[1]:null;}
    }catch(e){
      if(o.signal?.aborted||e.code==='ALLOFLOW_VALIDATION_CANCELLED')throw e;
      error=String(e.message||e);
      timedOut=/timed out|ETIMEDOUT/i.test(error)||e.code==='ETIMEDOUT';
      notFound=e.code==='ENOENT'||/ENOENT/.test(error);
    }
    const probe={java,cacheKey,present,version,error,timedOut,notFound,timeoutMs,at:now};
    if(present||timedOut){javaProbe=probe;return probe;}
    if(!lastProbe)lastProbe=probe;
  }
  const finalProbe=lastProbe||{java:primary,cacheKey,present:false,version:null,error:'java not found',timedOut:false,notFound:true,timeoutMs,at:now};
  javaProbe=finalProbe;
  return finalProbe;
}
// One wording for both validators, so a timeout never reads as "install Java".
function javaUnavailableMessage(probe,tool){
  const p=probe||{},what=tool||'This check';
  if(p.timedOut)return 'Java did not respond in time (`'+(p.java||'java')+' -version` took longer than '+Math.round((p.timeoutMs||60000)/1000)+' s). Java may well be installed; the machine may be busy. '+what+' did not run. Retry when the machine is less busy, or raise ALLOFLOW_MCP_JAVA_PROBE_TIMEOUT_MS.';
  return 'Java runtime not found (`'+(p.java||'java')+' -version` failed: '+(p.error||'unknown error')+'). '+what+' needs Java 11 or newer. Install Java and rerun verification.';
}
function supportsAceNode(version=process.versions.node) {
  const [major,minor]=String(version).split('.').map(Number);
  return Number.isInteger(major)&&Number.isInteger(minor)&&(major>22||(major===22&&minor>=12));
}
function resolveEpubTools() {
  const jar = process.env.ALLOFLOW_MCP_EPUBCHECK_JAR || path.join(__dirname, 'vendor', 'epubcheck', 'epubcheck.jar');
  let ace = null; try { ace = require.resolve('@daisy/ace-cli/bin/ace.js', { paths: [__dirname, path.join(__dirname, 'runtime')] }); } catch (_) {}
  const axePath = [
    path.join(__dirname, 'vendor', 'axe.min.js'),
    path.join(__dirname, 'vendor', 'axe-core', 'axe.min.js'),
  ].find((p) => fs.existsSync(p)) || null;
  return { jar, ace, axePath };
}
function runtimeWithProbe(probe) {
  const { jar, ace } = resolveEpubTools();
  return { jar, ace, java: probe.java, javaPresent: probe.present, javaVersion: probe.version, javaError: probe.error, javaProbe: probe, nodeSupported: supportsAceNode() };
}
function runtime() {
  return runtimeWithProbe(javaRuntime(process.env.ALLOFLOW_MCP_JAVA_BIN || null));
}
async function runtimeAsync(options) {
  return runtimeWithProbe(await javaRuntimeAsync(process.env.ALLOFLOW_MCP_JAVA_BIN || null, options));
}
function capabilitiesFromRuntime(r) {
  return { epubcheck: { installed: fs.existsSync(r.jar), version: '5.3.0', javaAvailable: r.javaPresent, javaVersion: r.javaVersion }, ace: { installed: !!r.ace, version: '1.4.6', nodeSupported: r.nodeSupported }, scope: 'Automated EPUB format and accessibility checks; human review remains necessary.' };
}
function capabilities() {
  return capabilitiesFromRuntime(runtime());
}
async function capabilitiesAsync(options) {
  return capabilitiesFromRuntime(await runtimeAsync(options));
}
function fingerprint() {
  const { jar, ace, axePath } = resolveEpubTools();
  const parts = [__filename, path.join(__dirname, 'remediation_ace_worker.cjs'), path.join(__dirname, 'remediation_ace_browser.cjs'), path.join(__dirname, 'remediation_ace_playwright_runner.cjs'), path.join(__dirname, 'remediation_epub_archive.cjs'), path.join(__dirname, 'vendor', 'manifest.json')];
  // The official MCPB packer omits conventional package-lock.json files; the
  // builder preserves their exact bytes under this explicit evidence filename.
  const lock = [path.join(__dirname, 'runtime', 'package-lock.json'), path.join(__dirname, '..', 'runtime-dependencies.lock.json'), path.join(__dirname, '..', 'package-lock.json')].find(p => fs.existsSync(p)); if (lock) parts.push(lock);
  return digest(JSON.stringify({
    node: process.versions.node,
    auditEngine: String(process.env.ALLOFLOW_MCP_EPUB_AUDIT_ENGINE || ''),
    files: parts.map(p => fs.existsSync(p) ? digest(readBoundedRegularFile(p, 64 * 1024 * 1024)) : null),
    jar: fs.existsSync(jar) ? digest(readBoundedRegularFile(jar, 64 * 1024 * 1024)) : null,
    ace: ace ? digest(readBoundedRegularFile(ace, 16 * 1024 * 1024)) : null,
    axe: axePath ? digest(readBoundedRegularFile(axePath, 16 * 1024 * 1024)) : null,
  }));
}
function parseEpubcheck(report) {
  const count=x=>Number.isSafeInteger(x)&&x>=0?x:null;
  const c=report?.checker;if(!c||!Array.isArray(report.messages))throw Error('EPUBCheck returned an incomplete report.');
  const errors=count(c.nError),fatals=count(c.nFatal),warnings=count(c.nWarning);
  if([errors,fatals,warnings].some(x=>x===null))throw Error('EPUBCheck did not report complete severity counts.');
  const reported={ERROR:0,FATAL:0,WARNING:0};
  for(const message of report.messages){
    if(!message||typeof message!=='object'||typeof message.severity!=='string')throw Error('EPUBCheck returned a malformed message.');
    const severity=message.severity.toUpperCase();
    if(severity in reported)reported[severity]++;
  }
  if(reported.ERROR>errors||reported.FATAL>fatals||reported.WARNING>warnings)throw Error('EPUBCheck severity counts contradict its messages.');
  return {status:errors+fatals>0?'failed':warnings>0?'review-required':'passed',errors,fatals,warnings,version:c.checkerVersion||'5.3.0'};
}
function parseAce(report) {
  if(report?.['@type']!=='earl:report'||!Array.isArray(report.assertions)||report.assertions.length===0)throw Error('Ace returned an invalid report.');
  const normalize=value=>({'earl:passed':'pass','earl:failed':'fail','earl:cantTell':'cantTell','earl:inapplicable':'inapplicable'})[value]||value;
  let failures=0,reviewFindings=0,assertions=0;
  const walk=v=>{if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Ace returned a malformed assertion.');
    const children=v.assertions||v['earl:assertions'];
    if(v!==report&&v['@type']!=='earl:assertion')throw Error('Ace returned an unrecognized assertion.');
    if(children!==undefined&&!Array.isArray(children))throw Error('Ace returned malformed nested assertions.');
    if(v['@type']==='earl:assertion'&&(!Array.isArray(children)||children.length===0)){
      const outcome=normalize(v['earl:result']?.['earl:outcome']);assertions++;
      if(outcome==='fail')failures++;else if(!['pass','inapplicable'].includes(outcome))reviewFindings++;
    }
    if(Array.isArray(children))children.forEach(walk);
  };walk(report);
  if(assertions===0)throw Error('Ace returned no executed assertions.');
  const outcome=normalize(report['earl:result']?.['earl:outcome']);
  if(!['pass','fail','cantTell'].includes(outcome))throw Error('Ace did not report a recognized overall outcome.');
  return {status:outcome==='fail'||failures>0?'failed':outcome==='cantTell'||reviewFindings>0?'review-required':'passed',failures,reviewFindings,assertions,version:'1.4.6'};
}
/**
 * Advisory EPUB Accessibility 1.1 schema.org metadata validator for OPF package XML.
 * Linear-time tag scanner (no backtracking regexes); supports self-closing <meta content="..."/>,
 * namespaced <opf:meta>/<opf:link>, multi-token rel attributes, XML entity decoding, and
 * <meta property="dcterms:conformsTo">. Excludes refining <meta refines="#..."> from package-level checks.
 */
function decodeXmlEntities(raw) {
  return String(raw || '').replace(/&(#x[0-9a-fA-F]{1,6}|#[0-9]{1,7}|lt|gt|quot|apos|amp);/g, (whole, ent) => {
    if (ent === 'lt') return '<';
    if (ent === 'gt') return '>';
    if (ent === 'quot') return '"';
    if (ent === 'apos') return "'";
    if (ent === 'amp') return '&';
    if (ent[0] === '#') {
      const cp = ent[1] === 'x' || ent[1] === 'X' ? parseInt(ent.slice(2), 16) : parseInt(ent.slice(1), 10);
      if (Number.isInteger(cp) && cp >= 0 && cp <= 0x10ffff) {
        try { return String.fromCodePoint(cp); } catch (_) { return whole; }
      }
    }
    return whole;
  });
}
function parseXmlAttrs(attrText) {
  const attrs = Object.create(null);
  const re = /([A-Za-z_][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m;
  while ((m = re.exec(attrText)) !== null) {
    const k = m[1].toLowerCase();
    if (!(k in attrs)) attrs[k] = decodeXmlEntities(m[2] !== undefined ? m[2] : m[3]);
  }
  return attrs;
}
function scanXmlTagClose(xml, openIdx) {
  let quote = '';
  for (let i = openIdx + 1; i < xml.length; i += 1) {
    const ch = xml[i];
    if (quote) { if (ch === quote) quote = ''; }
    else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '>') return i;
  }
  return -1;
}
function inspectEpubAccessibilityMetadata(opfXml) {
  const xml = String(opfXml || '');
  const metaMatches = [];
  const linkMatches = [];
  let cursor = 0;
  while (cursor < xml.length) {
    const lt = xml.indexOf('<', cursor);
    if (lt < 0) break;
    if (xml.startsWith('<!--', lt)) {
      const endC = xml.indexOf('-->', lt + 4);
      cursor = endC >= 0 ? endC + 3 : xml.length;
      continue;
    }
    if (xml[lt + 1] === '/' || xml[lt + 1] === '?' || xml[lt + 1] === '!') {
      const gt = scanXmlTagClose(xml, lt);
      cursor = gt >= 0 ? gt + 1 : xml.length;
      continue;
    }
    const gt = scanXmlTagClose(xml, lt);
    if (gt < 0) break;
    const rawInside = xml.slice(lt + 1, gt);
    const selfClosing = /\/\s*$/.test(rawInside);
    const body = selfClosing ? rawInside.replace(/\/\s*$/, '') : rawInside;
    const nameM = /^([A-Za-z_][\w:.-]*)/.exec(body);
    if (!nameM) { cursor = gt + 1; continue; }
    const fullName = nameM[1];
    const localName = fullName.includes(':') ? fullName.slice(fullName.indexOf(':') + 1).toLowerCase() : fullName.toLowerCase();
    const attrText = body.slice(nameM[0].length);
    if (localName === 'meta') {
      const attrs = parseXmlAttrs(attrText);
      const prop = String(attrs.property || '').trim();
      const refines = String(attrs.refines || '').trim();
      let val = '';
      if (selfClosing) {
        val = String(attrs.content || '').trim();
        cursor = gt + 1;
      } else {
        const closeRe = new RegExp(`</${fullName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*>`, 'i');
        closeRe.lastIndex = 0;
        const rest = xml.slice(gt + 1);
        const cm = closeRe.exec(rest);
        if (cm) {
          const inner = rest.slice(0, cm.index).replace(/<[^>]*>/g, '');
          val = decodeXmlEntities(inner).trim();
          cursor = gt + 1 + cm.index + cm[0].length;
        } else {
          val = String(attrs.content || '').trim();
          cursor = gt + 1;
        }
      }
      if (prop && !refines) metaMatches.push({ prop, val });
      continue;
    }
    if (localName === 'link') {
      const attrs = parseXmlAttrs(attrText);
      const rel = String(attrs.rel || '').trim();
      const href = String(attrs.href || '').trim();
      if (rel) linkMatches.push({ rel, href });
    }
    cursor = gt + 1;
  }
  const valuesOf = (prop) => metaMatches.filter((e) => e.prop.toLowerCase() === prop.toLowerCase()).map((e) => e.val).filter(Boolean);
  const accessMode = valuesOf('schema:accessMode');
  const accessModeSufficient = valuesOf('schema:accessModeSufficient');
  const accessibilityFeature = valuesOf('schema:accessibilityFeature');
  const accessibilityHazard = valuesOf('schema:accessibilityHazard');
  const accessibilitySummary = valuesOf('schema:accessibilitySummary');
  const certifiedBy = valuesOf('a11y:certifiedBy');
  const conformsToLinks = linkMatches
    .filter((l) => l.rel.toLowerCase().split(/\s+/).includes('dcterms:conformsto'))
    .map((l) => l.href)
    .filter(Boolean);
  const conformsTo = Array.from(new Set([...conformsToLinks, ...valuesOf('dcterms:conformsTo')]));

  const findings = [];
  if (!accessMode.length) findings.push({ severity: 'fail', code: 'missing-access-mode', detail: 'OPF missing required schema:accessMode metadata.' });
  if (!accessModeSufficient.length) findings.push({ severity: 'warn', code: 'missing-access-mode-sufficient', detail: 'OPF missing recommended schema:accessModeSufficient metadata.' });
  if (!accessibilityFeature.length) findings.push({ severity: 'fail', code: 'missing-accessibility-feature', detail: 'OPF missing required schema:accessibilityFeature metadata.' });
  if (!accessibilityHazard.length) findings.push({ severity: 'fail', code: 'missing-accessibility-hazard', detail: 'OPF missing required schema:accessibilityHazard metadata (e.g., none or unknown).' });
  if (!accessibilitySummary.length) findings.push({ severity: 'warn', code: 'missing-accessibility-summary', detail: 'OPF missing recommended schema:accessibilitySummary description.' });
  if (!conformsTo.length) {
    findings.push({
      severity: certifiedBy.length ? 'warn' : 'info',
      code: 'missing-conforms-to',
      detail: certifiedBy.length
        ? 'OPF declares a11y:certifiedBy but is missing a dcterms:conformsTo link declaration.'
        : 'OPF omits dcterms:conformsTo (expected for uncertified automated exports prior to qualified human/AT review).',
    });
  }
  const VALID_ACCESS_MODES = new Set(['auditory', 'tactile', 'textual', 'visual', 'chartOnVisual', 'chemOnVisual', 'colorDependent', 'diagramOnVisual', 'mathOnVisual', 'musicOnVisual', 'textOnVisual']);
  const VALID_SUFFICIENT_MODES = new Set(['auditory', 'tactile', 'textual', 'visual']);
  for (const modeVal of accessMode) {
    if (!VALID_ACCESS_MODES.has(modeVal)) findings.push({ severity: 'warn', code: 'unrecognized-access-mode', detail: `Unrecognized schema:accessMode value: "${modeVal}".` });
  }
  for (const suffVal of accessModeSufficient) {
    const parts = suffVal.split(',').map((s) => s.trim()).filter(Boolean);
    if (!parts.length || parts.some((p) => !VALID_SUFFICIENT_MODES.has(p))) {
      findings.push({ severity: 'warn', code: 'unrecognized-access-mode-sufficient', detail: `Unrecognized schema:accessModeSufficient value: "${suffVal}".` });
    }
  }
  const VALID_FEATURES = new Set([
    'alternativeText', 'annotations', 'ARIA', 'audioDescription', 'braille', 'captions', 'ChemML',
    'closedCaptions', 'describedMath', 'displayTransformability', 'fullRubyAnnotations', 'highContrastAudio',
    'highContrastDisplay', 'horizontalWriting', 'index', 'largePrint', 'latex', 'latex-chemistry',
    'longDescription', 'MathML', 'MathML-chemistry', 'none', 'openCaptions', 'pageBreakMarkers',
    'pageNavigation', 'printPageNumbers', 'readingOrder', 'rubyAnnotations', 'signLanguage',
    'structuralNavigation', 'synchronizedAudioText', 'tableOfContents', 'taggedPDF', 'tactileGraphic',
    'tactileObject', 'timingControl', 'transcript', 'ttsMarkup', 'unlocked', 'verticalWriting', 'withAdditionalWordSegmentation', 'withoutAdditionalWordSegmentation',
  ]);
  for (const feat of accessibilityFeature) {
    if (!VALID_FEATURES.has(feat)) {
      findings.push({ severity: 'warn', code: 'unrecognized-accessibility-feature', detail: `Unrecognized schema:accessibilityFeature value: "${feat}".` });
    }
  }
  if (accessibilityFeature.includes('none') && accessibilityFeature.length > 1) {
    findings.push({ severity: 'warn', code: 'conflicting-accessibility-feature-none', detail: 'schema:accessibilityFeature="none" must not be combined with other accessibility features.' });
  }
  const VALID_HAZARDS = new Set(['none', 'noFlashingHazard', 'noMotionSimulationHazard', 'noSoundHazard', 'flashing', 'motionSimulation', 'sound', 'unknown']);
  for (const h of accessibilityHazard) {
    if (!VALID_HAZARDS.has(h)) findings.push({ severity: 'warn', code: 'unrecognized-accessibility-hazard', detail: `Unrecognized schema:accessibilityHazard value: "${h}".` });
  }
  for (const cert of certifiedBy) {
    if (/\b(?:alloflow|automated|auto[- ]?generated|ai\b|bot\b)/i.test(cert)) {
      findings.push({ severity: 'warn', code: 'unverified-automated-a11y-certification', detail: `a11y:certifiedBy="${cert}" appears to claim automated certification; legal EPUB Accessibility 1.1 certification requires qualified human/AT review.` });
    }
  }
  const hasFail = findings.some((f) => f.severity === 'fail');
  const hasWarn = findings.some((f) => f.severity === 'warn');
  return {
    standard: 'EPUB Accessibility 1.1 (schema.org)',
    status: hasFail ? 'failed' : (hasWarn ? 'review-required' : 'passed'),
    metadata: { accessMode, accessModeSufficient, accessibilityFeature, accessibilityHazard, accessibilitySummary, conformsTo, ...(certifiedBy.length ? { certifiedBy } : {}) },
    findings,
  };
}
function readZipEntryTextBounded(zipPath, targetName, maxBytes = 2 * 1024 * 1024) {
  const zlib = require('zlib');
  const ls = fs.lstatSync(zipPath);
  if (ls.isSymbolicLink() || !ls.isFile() || ls.size > archive.LIMITS.archiveBytes) return null;
  let buf;
  const fd = fs.openSync(zipPath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size > archive.LIMITS.archiveBytes) return null;
    buf = fs.readFileSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  if (buf.length < 22) return null;
  let eocd = -1;
  for (let p = buf.length - 22; p >= Math.max(0, buf.length - 65557); p -= 1) {
    if (buf.readUInt32LE(p) === 0x06054b50 && p + 22 + buf.readUInt16LE(p + 20) === buf.length) { eocd = p; break; }
  }
  if (eocd < 0) return null;
  const count = buf.readUInt16LE(eocd + 10);
  const cdStart = buf.readUInt32LE(eocd + 16);
  let p = cdStart;
  const want = String(targetName || '').replace(/\\/g, '/').replace(/^\/+/, '');
  for (let i = 0; i < count; i += 1) {
    if (p + 46 > eocd || buf.readUInt32LE(p) !== 0x02014b50) return null;
    const method = buf.readUInt16LE(p + 10);
    const expectedCrc = buf.readUInt32LE(p + 16);
    const compressed = buf.readUInt32LE(p + 20);
    const expanded = buf.readUInt32LE(p + 24);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const offset = buf.readUInt32LE(p + 42);
    if (p + 46 + nameLen + extraLen + commentLen > eocd) return null;
    const name = buf.subarray(p + 46, p + 46 + nameLen).toString('utf8');
    p += 46 + nameLen + extraLen + commentLen;
    if (name !== want) continue;
    if (expanded > maxBytes || offset + 30 > cdStart) return null;
    const lNameLen = buf.readUInt16LE(offset + 26);
    const lExtraLen = buf.readUInt16LE(offset + 28);
    const dataStart = offset + 30 + lNameLen + lExtraLen;
    if (dataStart + compressed > cdStart) return null;
    const slice = buf.subarray(dataStart, dataStart + compressed);
    const data = method === 0 ? slice : (method === 8 ? zlib.inflateRawSync(slice, { maxOutputLength: Math.max(1, expanded) }) : null);
    if (!data || data.length !== expanded) return null;
    if (typeof zlib.crc32 === 'function' && (zlib.crc32(data) >>> 0) !== expectedCrc) return null;
    return data.toString('utf8');
  }
  return null;
}
function inspectEpubPackageMetadata(snapshotPath) {
  try {
    const containerXml = readZipEntryTextBounded(snapshotPath, 'META-INF/container.xml', 256 * 1024);
    if (!containerXml) return null;
    const cleanContainer = containerXml.replace(/<!--[\s\S]*?-->/g, '');
    const rfM = /<(?:\w+:)?rootfile\b[^>]*\bfull-path\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(cleanContainer);
    const opfPath = rfM ? decodeXmlEntities(rfM[1] || rfM[2] || '').trim().replace(/\\/g, '/') : '';
    if (!opfPath || opfPath.startsWith('/') || opfPath.split('/').some((seg) => seg === '..' || !seg)) return null;
    const opfXml = readZipEntryTextBounded(snapshotPath, opfPath, 2 * 1024 * 1024);
    if (!opfXml) return null;
    return { opfPath, ...inspectEpubAccessibilityMetadata(opfXml) };
  } catch (_) {
    return null;
  }
}
function killProcessTree(child, force = false) {
  if (!child) return;
  if (process.platform === 'win32' && Number.isSafeInteger(child.pid) && child.pid > 0) {
    try {
      const killer = spawn('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
      killer.on('error', () => {});
      if (typeof killer.unref === 'function') killer.unref();
    } catch (_) {}
  } else if (process.platform !== 'win32' && Number.isSafeInteger(child.pid) && child.pid > 0) {
    try { process.kill(-child.pid, force ? 'SIGKILL' : 'SIGTERM'); } catch (_) {}
  }
  try { child.kill(force ? 'SIGKILL' : 'SIGTERM'); } catch (_) {}
}
function run(command,args,{signal,timeoutMs=180000,env,cwd,ipc=false}={}) {
  return new Promise((resolve,reject)=>{
    let child,output='',timer,killTimer,stopped=null,done=false;
    const finish=(err,result)=>{if(done)return;done=true;clearTimeout(timer);clearTimeout(killTimer);signal?.removeEventListener('abort',abort);err?reject(err):resolve(result);};
    const stop=err=>{if(done||stopped)return;stopped=err;if(ipc&&child?.connected){try{child.send({type:'cancel'});}catch(_){killProcessTree(child,false);}}else killProcessTree(child,false);killTimer=setTimeout(()=>{killProcessTree(child,true);finish(err);},5000);killTimer.unref?.();};
    const abort=()=>{const e=Error('EPUB validation cancelled');e.code='ALLOFLOW_VALIDATION_CANCELLED';stop(e);};
    if(signal?.aborted)return reject(Object.assign(Error('EPUB validation cancelled'),{code:'ALLOFLOW_VALIDATION_CANCELLED'}));
    try{child=spawn(command,args,{cwd,env,detached:process.platform!=='win32',windowsHide:true,stdio:ipc?['ignore','pipe','pipe','ipc']:['ignore','pipe','pipe']});}catch(e){return finish(e);}
    const collect=d=>{output+=String(d);if(output.length>2*1024*1024)stop(Error('Validator output exceeded the limit.'));};
    child.stdout.on('data',collect);child.stderr.on('data',collect);
    child.on('error',e=>finish(e));child.on('close',code=>finish(stopped,{code,output}));
    signal?.addEventListener('abort',abort,{once:true});timer=setTimeout(()=>stop(Error('EPUB validation timed out.')),timeoutMs);timer.unref?.();
  });
}
async function runPlaywrightAxeEpubAudit({ epubPath, resolveChromium, signal, log, outPath, timeoutMs = 120000 }) {
  const chrome = typeof resolveChromium === 'function' ? resolveChromium() : null;
  if (!chrome || !chrome.installed) throw Error('Chromium is unavailable for Playwright axe-core EPUB audit.');
  const axePath = [
    path.join(__dirname, 'vendor', 'axe.min.js'),
    path.join(__dirname, 'vendor', 'axe-core', 'axe.min.js'),
  ].find((p) => fs.existsSync(p));
  if (!axePath) throw Error('Vendored axe.min.js is unavailable for Playwright EPUB audit.');
  const { CHROMIUM_PRIVACY_ARGS } = require('./remediation_pdf_core.cjs');
  const extractParent = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-epub-axe-'));
  let browser = null;
  try {
    const extractDir = await archive.extract(epubPath, extractParent, { signal });
    const extractReal = fs.realpathSync(extractDir);
    const xhtmlFiles = [];
    const cssFiles = [];
    const imgFiles = [];
    const IMG_MIME_BY_EXT = {
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
      '.avif': 'image/avif',
    };
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.isSymbolicLink()) continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.isFile() && /\.(?:xhtml|html|htm)$/i.test(entry.name)) xhtmlFiles.push(full);
        else if (entry.isFile() && /\.css$/i.test(entry.name)) cssFiles.push(full);
        else if (entry.isFile() && Object.prototype.hasOwnProperty.call(IMG_MIME_BY_EXT, path.extname(entry.name).toLowerCase())) imgFiles.push(full);
      }
    };
    walk(extractDir);
    if (!xhtmlFiles.length) throw Error('EPUB contained no XHTML documents to audit.');
    const sanitizeEpubCssForAudit = (rawCss) => String(rawCss || '')
      .replace(/@import\b[^;]*(?:;|$)/gi, '')
      .replace(/url\s*\(\s*(['"]?)\s*(?:https?:|\/\/|file:|javascript:|vbscript:|data:)[^)]*\)/gi, 'url(about:invalid)');
    const encodeVirtualPath = (relPosix) => relPosix.split('/').map((seg) => encodeURIComponent(seg)).join('/');
    const AUDIT_ORIGIN = 'https://epub-audit.alloflow.invalid';
    const cssByUrl = new Map();
    for (const cssPath of cssFiles) {
      try {
        const real = fs.realpathSync(cssPath);
        if (!real.startsWith(extractReal + path.sep)) continue;
        const rel = path.relative(extractDir, cssPath).replace(/\\/g, '/');
        cssByUrl.set(AUDIT_ORIGIN + '/' + encodeVirtualPath(rel), sanitizeEpubCssForAudit(readBoundedRegularFile(real, 2 * 1024 * 1024, 'utf8')));
      } catch (_) {}
    }
    const imgByUrl = new Map();
    let imgBudgetBytes = 32 * 1024 * 1024;
    for (const imgPath of imgFiles) {
      if (imgBudgetBytes <= 0) break;
      try {
        const real = fs.realpathSync(imgPath);
        if (!real.startsWith(extractReal + path.sep)) continue;
        const bytes = readBoundedRegularFile(real, Math.min(8 * 1024 * 1024, imgBudgetBytes));
        imgBudgetBytes -= bytes.length;
        const rel = path.relative(extractDir, imgPath).replace(/\\/g, '/');
        const ext = path.extname(imgPath).toLowerCase();
        imgByUrl.set(AUDIT_ORIGIN + '/' + encodeVirtualPath(rel), { body: bytes, contentType: IMG_MIME_BY_EXT[ext] });
      } catch (_) {}
    }
    xhtmlFiles.sort((a, b) => {
      const ra = path.relative(extractDir, a).replace(/\\/g, '/');
      const rb = path.relative(extractDir, b).replace(/\\/g, '/');
      return ra < rb ? -1 : (ra > rb ? 1 : 0);
    });
    const sanitizeEpubHtmlForAudit = (raw) => {
      let out = String(raw || '')
        .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '')
        .replace(/<script\b[^>]*\/?>/gi, '')
        .replace(/<(?:iframe|object|embed|base)\b[^>]*>[\s\S]*?<\/(?:iframe|object|embed)\s*>/gi, '')
        .replace(/<(?:iframe|object|embed|base)\b[^>]*\/?>/gi, '')
        .replace(/<meta\b[^>]*\bhttp-equiv\s*=\s*["']?\s*(?:refresh|content-security-policy)\b[^>]*>/gi, '');
      out = out.replace(/<([a-zA-Z][a-zA-Z0-9:-]*)([\s/]+(?:[^>"']|"[^"]*"|'[^']*')*)>/g, (_m, tag, attrs) => {
        const cleaned = attrs
          .replace(/[\s/]+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+)/gi, '')
          .replace(/[\s/]+(href|src|xlink:href|formaction|action)\s*=\s*(?:"\s*(?:javascript|vbscript):[^"]*"|'\s*(?:javascript|vbscript):[^']*')/gi, '');
        return '<' + tag + cleaned + '>';
      });
      return out;
    };
    const MAX_DOCS = 60;
    const truncated = xhtmlFiles.length > MAX_DOCS;
    const auditedFiles = xhtmlFiles.slice(0, MAX_DOCS);
    const deadline = Date.now() + Math.max(5000, Number(timeoutMs) || 180000);
    if (log) log('Checking EPUB accessibility with Playwright + vendored axe-core fallback (' + auditedFiles.length + '/' + xhtmlFiles.length + ' document(s))…');
    browser = await chrome.chromium.launch({ headless: true, args: CHROMIUM_PRIVACY_ARGS.slice() });
    const onAbort = () => { if (browser) browser.close().catch(() => {}); };
    if (signal) {
      if (signal.aborted) throw Object.assign(Error('EPUB validation cancelled'), { code: 'ALLOFLOW_VALIDATION_CANCELLED' });
      signal.addEventListener('abort', onAbort, { once: true });
    }
    try {
      const axeSrc = readBoundedRegularFile(axePath, 16 * 1024 * 1024, 'utf8');
      const AXE_URL = AUDIT_ORIGIN + '/__alloflow_axe__.js';
      const AUDIT_CSP = "default-src 'none'; script-src 'self'; script-src-attr 'none'; connect-src 'none'; frame-src 'none'; child-src 'none'; worker-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; media-src 'none'";
      const currentDocs = new Map();
      let allowAxeScript = false;
      const context = await browser.newContext({ serviceWorkers: 'block', javaScriptEnabled: true });
      await context.route('**/*', (route) => {
        const req = route.request();
        const u = req.url();
        const uNoQuery = u.split(/[?#]/)[0];
        if (currentDocs.has(u) && req.resourceType() === 'document') {
          return route.fulfill({
            status: 200,
            contentType: 'text/html; charset=utf-8',
            headers: { 'Content-Security-Policy': AUDIT_CSP, 'X-Content-Type-Options': 'nosniff' },
            body: currentDocs.get(u),
          });
        }
        if (cssByUrl.has(uNoQuery) && req.resourceType() === 'stylesheet') {
          return route.fulfill({
            status: 200,
            contentType: 'text/css; charset=utf-8',
            headers: { 'X-Content-Type-Options': 'nosniff' },
            body: cssByUrl.get(uNoQuery),
          });
        }
        if (imgByUrl.has(uNoQuery) && req.resourceType() === 'image') {
          const imgAsset = imgByUrl.get(uNoQuery);
          return route.fulfill({
            status: 200,
            contentType: imgAsset.contentType,
            headers: { 'X-Content-Type-Options': 'nosniff' },
            body: imgAsset.body,
          });
        }
        if (allowAxeScript && u === AXE_URL && req.resourceType() === 'script') {
          return route.fulfill({
            status: 200,
            contentType: 'application/javascript; charset=utf-8',
            headers: { 'X-Content-Type-Options': 'nosniff' },
            body: axeSrc,
          });
        }
        if (u === 'about:blank') return route.continue();
        if (req.resourceType() === 'image' && /^data:image\/(?:png|jpeg|jpg|gif|webp|avif);base64,[A-Za-z0-9+/=]+$/i.test(u)) {
          return route.continue();
        }
        return route.abort('blockedbyclient');
      });
      const raceDoc = (promise, ms, label) => {
        Promise.resolve(promise).catch(() => {});
        let tmr = null;
        return Promise.race([
          promise,
          new Promise((_res, rej) => {
            tmr = setTimeout(() => rej(Error('EPUB accessibility fallback timed out during ' + label + '.')), Math.max(100, ms));
            if (tmr.unref) tmr.unref();
          }),
        ]).finally(() => { if (tmr) clearTimeout(tmr); });
      };
      // The same four page-level rules DAISY Ace turns off for EPUB (ace-core ace-axe.js).
      const ACE_OFF_RULES = ['bypass', 'landmark-complementary-is-top-level', 'page-has-heading-one', 'region'];
      let failures = 0, reviewFindings = 0, assertions = 0;
      const perDoc = [];
      let docIndex = 0;
      for (const docPath of auditedFiles) {
        if (signal && signal.aborted) throw Object.assign(Error('EPUB validation cancelled'), { code: 'ALLOFLOW_VALIDATION_CANCELLED' });
        const remainingMs = deadline - Date.now();
        if (remainingMs <= 0) throw Error('EPUB accessibility fallback timed out after ' + Math.round((Number(timeoutMs) || 180000) / 1000) + 's.');
        const html = sanitizeEpubHtmlForAudit(readBoundedRegularFile(docPath, 16 * 1024 * 1024, 'utf8'));
        const relPosix = path.relative(extractDir, docPath).replace(/\\/g, '/');
        const docUrl = AUDIT_ORIGIN + '/' + encodeVirtualPath(relPosix);
        currentDocs.set(docUrl, html);
        const page = await context.newPage();
        try {
          await page.goto(docUrl, { waitUntil: 'load', timeout: Math.min(30000, remainingMs) });
          const leftAfterLoad = deadline - Date.now();
          if (leftAfterLoad <= 0) throw Error('EPUB accessibility fallback timed out.');
          allowAxeScript = true;
          try {
            await raceDoc(page.addScriptTag({ url: AXE_URL }), Math.min(30000, leftAfterLoad), 'axe script injection');
          } finally {
            allowAxeScript = false;
          }
          const leftForAxe = deadline - Date.now();
          if (leftForAxe <= 0) throw Error('EPUB accessibility fallback timed out.');
          const axeRes = await raceDoc(page.evaluate((off) => window.axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
            rules: Object.fromEntries(off.map((id) => [id, { enabled: false }])),
          }), ACE_OFF_RULES), Math.min(60000, leftForAxe), 'axe.run');
          const vCount = Array.isArray(axeRes.violations) ? axeRes.violations.length : 0;
          const incCount = Array.isArray(axeRes.incomplete) ? axeRes.incomplete.length : 0;
          const passCount = Array.isArray(axeRes.passes) ? axeRes.passes.length : 0;
          failures += vCount;
          reviewFindings += incCount;
          assertions += vCount + incCount + passCount;
          perDoc.push({ file: path.relative(extractDir, docPath).replace(/\\/g, '/'), violations: (axeRes.violations || []).map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: (v.nodes || []).length })), incomplete: incCount, passes: passCount });
        } finally {
          currentDocs.delete(docUrl);
          await page.close().catch(() => {});
        }
      }
      const omittedDocuments = Math.max(0, xhtmlFiles.length - auditedFiles.length);
      const reportPayload = {
        engine: 'playwright-axe-fallback',
        auditedAt: new Date().toISOString(),
        documents: perDoc,
        totalDocuments: xhtmlFiles.length,
        auditedDocuments: auditedFiles.length,
        omittedDocuments,
        truncated,
        failures,
        reviewFindings,
        assertions,
      };
      if (outPath) writeFileAtomicNoFollow(outPath, JSON.stringify(reportPayload, null, 2));
      return {
        status: failures > 0 ? 'failed' : ((reviewFindings > 0 || truncated) ? 'review-required' : 'passed'),
        engine: 'playwright-axe-fallback',
        failures,
        reviewFindings,
        assertions,
        truncated,
        totalDocuments: xhtmlFiles.length,
        auditedDocuments: auditedFiles.length,
        omittedDocuments,
        version: 'axe-playwright-fallback',
      };
    } finally {
      if (signal) { try { signal.removeEventListener('abort', onAbort); } catch (_) {} }
    }
  } finally {
    if (browser) await browser.close().catch(() => {});
    try { fs.rmSync(extractParent, { recursive: true, force: true }); } catch (_) {}
  }
}

async function validate(filePath,options={}) {
  // The connector creates its state dir lazily (job runs only); a first export_alt_format on a fresh
  // install reached mkdtemp with no parent and failed with ENOENT (2026-11-02).
  if(options.stateDir)fs.mkdirSync(options.stateDir,{recursive:true});
  const o=options,scratch=fs.mkdtempSync(path.join(o.stateDir||os.tmpdir(),'epub-verify-'));
  // Each validator gets its own budget. The JVM and Ace's Chromium are slow on emulated or memory-starved hosts;
  // an exceeded budget is reported as `unavailable`, never as a pass.
  const envTimeout=Number(process.env.ALLOFLOW_MCP_EPUB_VALIDATION_TIMEOUT_MS);
  const timeoutMs=Number.isSafeInteger(o.timeoutMs)&&o.timeoutMs>0?o.timeoutMs:Number.isSafeInteger(envTimeout)&&envTimeout>0?envTimeout:600000;
  const snapshot=path.join(scratch,'document.epub'),checks={},files={};
  const env={...process.env};
  for(const key of Object.keys(env)){if(/(?:API_KEY|TOKEN|SECRET|PASSWORD|CREDENTIAL|PRIVATE_KEY)/i.test(key)||['NODE_OPTIONS','JAVA_TOOL_OPTIONS','_JAVA_OPTIONS','JDK_JAVA_OPTIONS'].includes(key.toUpperCase()))delete env[key];}
  const signal=o.signal,log=o.onLog||(()=>{});
  const readJson=p=>JSON.parse(readBoundedRegularFile(p,64*1024*1024,'utf8'), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
  const save=(role,name,source)=>{if(o.claimPath&&fs.existsSync(source)){const dest=o.claimPath(name);writeFileAtomicNoFollow(dest,readBoundedRegularFile(source,64*1024*1024),{exclusive:true});files[role]=dest;}};
  const stage=async(name,fn)=>{try{checks[name]=await fn();}catch(e){if(signal?.aborted||e.code==='ALLOFLOW_VALIDATION_CANCELLED')throw e;checks[name]={status:'unavailable',error:String(e.message||e).slice(0,1000)+(/timed out/.test(String(e.message))?' (budget '+timeoutMs+' ms; raise ALLOFLOW_MCP_EPUB_VALIDATION_TIMEOUT_MS on a slow host)':'')};}log(name+': '+checks[name].status);};
  try{
    const before=fs.lstatSync(filePath);
    if(before.isSymbolicLink()||!before.isFile()||before.size>archive.LIMITS.archiveBytes)throw Object.assign(Error('EPUB archive rejected: input must be a bounded regular file.'),{code:'ALLOFLOW_EPUB_ARCHIVE_UNSAFE'});
    archive.snapshot(filePath,snapshot);const after=fs.lstatSync(filePath);
    if(after.isSymbolicLink()||!after.isFile()||before.size!==after.size||before.mtimeMs!==after.mtimeMs)throw Error('EPUB changed during validation snapshot.');
    // Fail closed before Java, Chromium, or any third-party archive reader runs.
    checks.archive=await archive.inspect(snapshot,{signal});log('archive: '+checks.archive.status);
    // Advisory EPUB Accessibility 1.1 OPF discovery check (non-blocking for legacy EPUBs).
    const accessibilityMetadata = inspectEpubPackageMetadata(snapshot);
    const r=await runtimeAsync({signal});
    const inputSha256=await fileDigest(snapshot),inputBytes=fs.statSync(snapshot).size;
    const stem=path.basename(filePath,'.epub');
    await stage('epubcheck',async()=>{
      if(!fs.existsSync(r.jar))throw Error('EPUBCheck is unavailable. Reinstall the full connector and rerun verification.');
      if(!r.javaPresent)throw Error(javaUnavailableMessage(r.javaProbe,'EPUBCheck'));
      const reportPath=path.join(scratch,'epubcheck.json');log('Checking EPUB format with EPUBCheck…');
      const result=await run(r.java,['-jar',r.jar,'--json',reportPath,snapshot],{signal,env,cwd:scratch,timeoutMs});
      const report=readJson(reportPath);const parsed=parseEpubcheck(report);
      if(result.code!==0&&parsed.status==='passed')throw Error('EPUBCheck exited unsuccessfully despite a passing report.');
      save('epubcheckReport',stem+'-epubcheck.json',reportPath);return parsed;
    });
    await stage('ace',async()=>{
      if(checks.epubcheck.status==='failed')return {status:'not-run',reason:'Resolve EPUB format errors before accessibility checking.'};
      const preferPlaywrightAxe = process.env.ALLOFLOW_MCP_EPUB_AUDIT_ENGINE === 'playwright-axe' || o.epubAuditEngine === 'playwright-axe';
      if(preferPlaywrightAxe || !r.ace || !r.nodeSupported){
        const chrome=o.resolveChromium?.();
        if(!chrome?.installed){
          if(!r.ace||!r.nodeSupported)throw Error('Ace is unavailable. Reinstall the full connector with Node.js 22.12 or newer.');
          throw Error('Chromium is unavailable. Run remediation_setup.');
        }
        const fallbackReportPath = path.join(scratch, 'playwright-axe-epub.json');
        const fallbackParsed = await runPlaywrightAxeEpubAudit({ epubPath: snapshot, resolveChromium: o.resolveChromium, signal, log, outPath: fallbackReportPath, timeoutMs });
        save('epubAccessibilityReport', stem + '-ace-fallback.json', fallbackReportPath);
        return fallbackParsed;
      }
      const chrome=o.resolveChromium?.();if(!chrome?.installed)throw Error('Chromium is unavailable. Run remediation_setup.');
      const executable=chrome.chromium.executablePath();
      const out=path.join(scratch,'ace-report');log('Checking EPUB accessibility with Ace by DAISY…');
      const result=await run(process.execPath,[path.join(__dirname,'remediation_ace_worker.cjs'),r.ace,'--silent','--doNotReportMedia','--exiterror2','--outdir',out,'--tempdir',path.join(scratch,'ace-work'),snapshot],
        {signal,env:{...env,PUPPETEER_EXECUTABLE_PATH:executable,PUPPETEER_SKIP_DOWNLOAD:'true',ACE_TIMEOUT_INITIAL:'30000'},cwd:scratch,ipc:true,timeoutMs});
      const reportPath=path.join(out,'report.json');
      if(!fs.existsSync(reportPath))throw Error('Ace produced no report (exit '+result.code+'): '+String(result.output||'').trim().slice(-600));
      const report=readJson(reportPath);const parsed=parseAce(report);
      if((result.code!==0&&result.code!==2)||(result.code===2&&parsed.status==='passed'))throw Error('Ace exited unsuccessfully or contradicted its report.');
      save('epubAccessibilityReport',stem+'-ace.json',reportPath);return Object.assign({ engine: 'daisy-ace' }, parsed);
    });
    if(await fileDigest(filePath)!==inputSha256)throw Error('EPUB changed after its validation snapshot.');
    const reviewRequired=Object.values(checks).some(c=>c.status!=='passed');
    return {status:reviewRequired?'review-required':'complete-for-tested-scope',reviewRequired,humanReviewRequired:true,inputSha256,inputBytes,validatedAt:new Date().toISOString(),checks,files,...(accessibilityMetadata?{accessibilityMetadata}:{}),
      note:'Automated EPUB format and accessibility results are bound to these bytes. Review reading order, descriptions, navigation and read-along behavior with assistive technology.'};
  }finally{
    // This directory is created by this call and contains only its private snapshots/reports.
    const parent=path.resolve(o.stateDir||os.tmpdir()),resolved=path.resolve(scratch);
    if(path.dirname(resolved)===parent&&path.basename(resolved).startsWith('epub-verify-')){
      try{fs.rmSync(resolved,{recursive:true,force:true,maxRetries:5,retryDelay:250});}
      catch(e){log('Could not remove private validation scratch '+resolved+': '+String(e.message||e).slice(0,200));}
    }
  }
}
module.exports={validate,capabilities,capabilitiesAsync,fingerprint,parseEpubcheck,parseAce,inspectEpubAccessibilityMetadata,inspectEpubPackageMetadata,run,runPlaywrightAxeEpubAudit,discoverJavaCandidates,javaRuntime,javaRuntimeAsync,javaUnavailableMessage,supportsAceNode};
