import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computePasswordVersion,
  constantTimeStringMatch,
  createCaptchaChallenge,
  createLoginThrottle,
  hashPasswordScrypt,
  isHoneypotTriggered,
  parseMasterCredentialInput,
  signMasterSessionToken,
  verifyCaptchaChallenge,
  verifyMasterSessionToken,
  verifyPasswordScrypt,
} from './masterAuth.ts';

test('scrypt hashes and verifies passwords with unique random salts', () => {
  const hashA = hashPasswordScrypt('SandiAman2026!');
  const hashB = hashPasswordScrypt('SandiAman2026!');

  assert.notEqual(hashA, hashB);
  assert.ok(hashA.startsWith('scrypt$'));
  assert.equal(verifyPasswordScrypt('SandiAman2026!', hashA), true);
  assert.equal(verifyPasswordScrypt('SandiSalah2026!', hashA), false);
  assert.equal(verifyPasswordScrypt('SandiAman2026!', 'plain$invalid'), false);
});

test('constantTimeStringMatch handles equal and unequal length inputs', () => {
  assert.equal(constantTimeStringMatch('master321@gmail.com', 'master321@gmail.com'), true);
  assert.equal(constantTimeStringMatch('master321@gmail.com', 'master'), false);
  assert.equal(constantTimeStringMatch('', 'a'), false);
});

test('signMasterSessionToken and verifyMasterSessionToken validate integrity and expiry', () => {
  const signed = signMasterSessionToken({
    email: 'Master321@Gmail.com',
    displayName: 'Master Administrator FIK',
  });

  const verified = verifyMasterSessionToken(signed.token);
  assert.ok(verified);
  assert.equal(verified.email, 'master321@gmail.com');
  assert.equal(verified.typ, 'master-admin');

  const parts = signed.token.split('.');
  assert.equal(parts.length, 3);
  const tamperedToken = `${parts[0]}.${parts[1]}.tamperedsig`;
  assert.equal(verifyMasterSessionToken(tamperedToken), null);

  const expired = signMasterSessionToken({
    email: 'master321@gmail.com',
    displayName: 'Master',
    ttlMs: -1000,
  });
  assert.equal(verifyMasterSessionToken(expired.token), null);
  assert.equal(verifyMasterSessionToken('Bearer invalid'), null);

  // Pastikan sidik jari versi kata sandi ikut tersimpan dan berubah saat hash berbeda
  const hash1 = hashPasswordScrypt('SandiLama2026!');
  const hash2 = hashPasswordScrypt('SandiBaru2026!');
  const v1 = computePasswordVersion(hash1);
  const v2 = computePasswordVersion(hash2);
  assert.equal(v1.length, 16);
  assert.notEqual(v1, v2);
  assert.equal(computePasswordVersion(null), '');
  const signedWithVer = signMasterSessionToken({
    email: 'operator@jayabaya.ac.id',
    displayName: 'Operator',
    pwdVer: v1,
  });
  const verifiedWithVer = verifyMasterSessionToken(signedWithVer.token);
  assert.equal(verifiedWithVer?.pwdVer, v1);
});

test('parseMasterCredentialInput enforces email format, length, and confirmation', () => {
  const okSetup = parseMasterCredentialInput(
    {
      email: 'Master321@gmail.com',
      password: 'PasswordKuat#2026',
      confirmPassword: 'PasswordKuat#2026',
    },
    { requireConfirm: true },
  );
  assert.equal(okSetup.ok, true);
  if (okSetup.ok) {
    assert.equal(okSetup.data.email, 'master321@gmail.com');
  }

  const shortPw = parseMasterCredentialInput({
    email: 'master321@gmail.com',
    password: 'short',
  });
  assert.equal(shortPw.ok, false);

  const mismatch = parseMasterCredentialInput(
    {
      email: 'master321@gmail.com',
      password: 'PasswordKuat#2026',
      confirmPassword: 'PasswordLain#2026',
    },
    { requireConfirm: true },
  );
  assert.equal(mismatch.ok, false);

  const badEmail = parseMasterCredentialInput({
    email: 'not-an-email',
    password: 'PasswordKuat#2026',
  });
  assert.equal(badEmail.ok, false);
});

test('createCaptchaChallenge and verifyCaptchaChallenge validate case-insensitivity, expiry, and tampering', () => {
  const { code, captchaToken } = createCaptchaChallenge();
  assert.equal(code.length, 6);
  assert.equal(code.includes('L'), false);
  assert.equal(code.includes('0'), false);
  assert.equal(code.includes('1'), false);

  const okLower = verifyCaptchaChallenge(captchaToken, code.toLowerCase());
  assert.equal(okLower.ok, true);

  const badCode = verifyCaptchaChallenge(captchaToken, 'ZZZZZZ');
  assert.equal(badCode.ok, false);

  const tampered = `${captchaToken}x`;
  assert.equal(verifyCaptchaChallenge(tampered, code).ok, false);

  const expired = createCaptchaChallenge(-1000);
  assert.equal(verifyCaptchaChallenge(expired.captchaToken, expired.code).ok, false);
});

test('isHoneypotTriggered detects filled bot trap fields and allows clean submissions', () => {
  assert.equal(isHoneypotTriggered({ email: 'a@b.com', hpTrap: '' }), false);
  assert.equal(isHoneypotTriggered({ email: 'a@b.com' }), false);
  assert.equal(isHoneypotTriggered({ email: 'a@b.com', hpTrap: 'http://spam.example' }), true);
});

test('createLoginThrottle locks after repeated failures, unblocks after cooldown, and resets on success', () => {
  const throttle = createLoginThrottle({
    windowMs: 60_000,
    maxFailures: 3,
    cooldownMs: 30_000,
    burstWindowMs: 60_000,
    maxBurstRequests: 20,
  });

  const t0 = 1_000_000;
  assert.equal(throttle.checkAllowed('1.2.3.4', t0).allowed, true);
  throttle.recordFailure('1.2.3.4', t0 + 100);
  throttle.recordFailure('1.2.3.4', t0 + 200);
  assert.equal(throttle.checkAllowed('1.2.3.4', t0 + 300).allowed, true);

  throttle.recordFailure('1.2.3.4', t0 + 400);
  const blocked = throttle.checkAllowed('1.2.3.4', t0 + 500);
  assert.equal(blocked.allowed, false);
  if (!blocked.allowed) {
    assert.ok(blocked.retryAfterSeconds > 0 && blocked.retryAfterSeconds <= 30);
  }

  // After cooldown passes, user is allowed again
  assert.equal(throttle.checkAllowed('1.2.3.4', t0 + 31_000).allowed, true);

  // Success resets previous failures immediately
  throttle.recordFailure('9.9.9.9', t0);
  throttle.recordFailure('9.9.9.9', t0 + 100);
  throttle.reset('9.9.9.9');
  throttle.recordFailure('9.9.9.9', t0 + 200);
  assert.equal(throttle.checkAllowed('9.9.9.9', t0 + 300).allowed, true);
});
