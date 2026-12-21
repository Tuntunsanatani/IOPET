/* Tests the IOPET ID rules (iopet-id.rules) on the Firestore emulator, with the very requests the app sends (REST :commit).
   Run from this folder:  npx -y firebase-tools@13 emulators:exec --only firestore --project demo-iopet "node test.js"
   (needs Java; run ./make-test-rules.sh first: it wraps iopet-id.rules into test.rules, which firebase.json names). */
'use strict';
var http = require('http'), fs = require('fs'), path = require('path');
var HOST = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':'), PROJECT = 'demo-iopet';
var ROOT = 'projects/' + PROJECT + '/databases/(default)/documents';
function b64(o) { return Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_'); }
function token(uid, verified) {
  var now = Math.floor(Date.now() / 1000);
  return b64({ alg: 'none', typ: 'JWT' }) + '.' + b64({ iss: 'https://securetoken.google.com/' + PROJECT, aud: PROJECT, auth_time: now, iat: now, exp: now + 3600,
    sub: uid, user_id: uid, email: uid + '@example.com', email_verified: verified, firebase: { sign_in_provider: 'password', identities: {} } }) + '.';
}
function req(method, p, body, tok) {
  return new Promise(function (ok) {
    var data = body ? JSON.stringify(body) : '';
    var r = http.request({ host: HOST[0], port: +HOST[1], method: method, path: '/v1/' + p, headers: Object.assign({ 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }, tok ? { 'Authorization': 'Bearer ' + tok } : {}) }, function (res) {
      var t = ''; res.on('data', function (c) { t += c; }); res.on('end', function () { var j = null; try { j = JSON.parse(t); } catch (e) {} ok({ status: res.statusCode, j: j }); });
    });
    r.end(data);
  });
}
function name(p) { return ROOT + '/' + p; }
/* the app's writes (index.html, ACTIONS['handle-save'] and dropMyHandle) */
function setWrites(uid, h, old) {
  var w = [
    { update: { name: name('handles/' + h), fields: { uid: { stringValue: uid } } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } },
    { update: { name: name('handleOf/' + uid), fields: { h: { stringValue: h } } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] }
  ];
  if (old) w.push({ 'delete': name('handles/' + old) });
  return w;
}
function dropWrites(uid, h) {
  return [{ 'delete': name('handles/' + h) }, { update: { name: name('handleOf/' + uid), fields: { h: { stringValue: '' } } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] }];
}
function commit(tok, writes) { return req('POST', ROOT + ':commit', { writes: writes }, tok); }
var A = token('alice', true), B = token('bob', true), U = token('una', false), fails = 0;
function state(r) { var s = r.j && r.j.error ? r.j.error.status : ''; return r.status === 200 ? 'ok' : r.status === 403 ? 'denied' : (s === 'FAILED_PRECONDITION' || s === 'ALREADY_EXISTS' || r.status === 409) ? 'conflict' : 'other ' + r.status + ' ' + s; }
async function expect(label, p, want) {
  var r = await p, got = state(r);
  if (got !== want) { fails++; console.log('FAIL  ' + label + ': ' + got + ' (wanted ' + want + ')' + (r.j && r.j.error ? ' ' + r.j.error.message.slice(0, 200) : '')); }
  else console.log('ok    ' + label + ': ' + got);
}
/* moves an account's last change 15 days back (as the owner of the database; the rules are not asked) */
async function age(uid) {
  var r = await req('GET', ROOT + '/handleOf/' + uid, null, 'owner'), f = r.j.fields;
  f.at = { timestampValue: new Date(Date.now() - 15 * 864e5).toISOString() };
  await req('PATCH', ROOT + '/handleOf/' + uid, { fields: f }, 'owner');
}
(async function () {
  await req('DELETE', 'projects/' + PROJECT + '/databases/(default)/documents', null, 'owner');
  await expect('an unconfirmed account cannot take an ID', commit(U, setWrites('una', 'una.k')), 'denied');
  await expect('alice takes ravi.kumar', commit(A, setWrites('alice', 'ravi.kumar')), 'ok');
  await expect('bob cannot take ravi.kumar (taken)', commit(B, setWrites('bob', 'ravi.kumar')), 'conflict');
  for (var bad of ['ab', 'a234567890123456789012', 'bad..name', '.dot', 'end_', 'Ravi', 'ra vi', '9876543210', 'iopet.team', 'the_admin', 'supporthub', 'official1', 'modteam.moderator'])
    await expect('bob cannot take "' + bad + '"', commit(B, setWrites('bob', bad)), 'denied');
  await expect('bob cannot take an ID in alice\'s name', commit(B, [
    { update: { name: name('handles/bob.fake'), fields: { uid: { stringValue: 'alice' } } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } },
    { update: { name: name('handleOf/bob'), fields: { h: { stringValue: 'bob.fake' } } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] }]), 'denied');
  await expect('bob cannot write alice\'s handleOf', commit(B, [{ update: { name: name('handleOf/alice'), fields: { h: { stringValue: 'x.y.z' } } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] }]), 'denied');
  await expect('an ID with an extra field is refused', commit(B, [
    { update: { name: name('handles/bob.k'), fields: { uid: { stringValue: 'bob' }, email: { stringValue: 'b@x' } } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } },
    { update: { name: name('handleOf/bob'), fields: { h: { stringValue: 'bob.k' } } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] }]), 'denied');
  await expect('an ID with a made-up time is refused', commit(B, [
    { update: { name: name('handles/bob.k'), fields: { uid: { stringValue: 'bob' }, at: { timestampValue: '2020-01-01T00:00:00Z' } } }, currentDocument: { exists: false } },
    { update: { name: name('handleOf/bob'), fields: { h: { stringValue: 'bob.k' }, at: { timestampValue: '2020-01-01T00:00:00Z' } } } }]), 'denied');
  await expect('bob takes bob_2027', commit(B, setWrites('bob', 'bob_2027')), 'ok');
  await expect('alice reads her own ID', req('GET', ROOT + '/handles/ravi.kumar', null, A), 'ok');
  await expect('bob cannot read alice\'s ID', req('GET', ROOT + '/handles/ravi.kumar', null, B), 'denied');
  await expect('bob cannot read alice\'s handleOf', req('GET', ROOT + '/handleOf/alice', null, B), 'denied');
  await expect('no one can list the IDs', req('POST', ROOT + ':runQuery', { structuredQuery: { from: [{ collectionId: 'handles' }] } }, A), 'denied');
  await expect('a guest (no login) cannot read an ID', req('GET', ROOT + '/handles/ravi.kumar', null, null), 'denied');
  await expect('alice cannot change within 14 days', commit(A, setWrites('alice', 'ravi.k', 'ravi.kumar')), 'denied');
  await expect('alice cannot hold a second ID', commit(A, [setWrites('alice', 'ravi.two')[0]]), 'denied');
  await expect('alice cannot delete her ID alone', commit(A, [{ 'delete': name('handles/ravi.kumar') }]), 'denied');
  await expect('alice cannot delete her handleOf', commit(A, [{ 'delete': name('handleOf/alice') }]), 'denied');
  await expect('bob cannot delete alice\'s ID', commit(B, [{ 'delete': name('handles/ravi.kumar') }]), 'denied');
  await age('alice');
  await expect('after 14 days, keeping the old ID too is refused', commit(A, setWrites('alice', 'ravi.k')), 'denied');
  await expect('after 14 days alice changes to ravi.k', commit(A, setWrites('alice', 'ravi.k', 'ravi.kumar')), 'ok');
  await expect('bob cannot change within his 14 days, even to a free ID', commit(B, setWrites('bob', 'ravi.kumar', 'bob_2027')), 'denied');
  await expect('alice lets her ID go (her account is deleted)', commit(A, dropWrites('alice', 'ravi.k')), 'ok');
  await expect('letting go again is refused (nothing to let go)', commit(A, [{ update: { name: name('handleOf/alice'), fields: { h: { stringValue: '' } } }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] }]), 'denied');
  await age('bob');
  await expect('ravi.k is free: bob changes to it', commit(B, setWrites('bob', 'ravi.k', 'bob_2027')), 'ok');
  await expect('a new account takes bob_2027, now free', commit(token('carol', true), setWrites('carol', 'bob_2027')), 'ok');
  console.log(fails ? fails + ' FAILED' : 'all rules tests passed');
  process.exit(fails ? 1 : 0);
})();
