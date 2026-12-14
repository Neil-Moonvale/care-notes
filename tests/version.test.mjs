import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {productCopy} from '../dist/product-copy.js';
import {clarificationLabels} from '../dist/clarification.js';

const read = path => readFileSync(new URL('../'+path, import.meta.url),'utf8');
test('Android, all Settings and notebook labels, release notes and package versions agree',()=>{
  const {version} = JSON.parse(read('package.json'));
  const lock = JSON.parse(read('package-lock.json'));
  assert.equal(lock.version, version);
  assert.equal(lock.packages[''].version, version);
  const gradle = read('android/app/build.gradle');
  assert.equal(gradle.match(/versionName\s+'([^']+)'/)[1], version);
  const [major, minor, patch] = version.split('.').map(Number);
  assert.equal(Number(gradle.match(/versionCode\s+(\d+)/)[1]), major*10000 + minor*100 + patch);
  const title = 'Care Notes '+version;
  for (const [lang, copy] of Object.entries(productCopy)) {
    assert.equal(copy.about, title, lang+' Settings');
    assert.equal(clarificationLabels(lang).version, title, lang+' notebook');
  }
  assert.ok(read('docs/releases/'+version+'.md').startsWith('# '+title));
  assert.ok(read('dist/sw.js').includes("'./version.js'"));
});
