import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { createCipheriv, createDecipheriv, pbkdf2Sync, randomBytes } from 'node:crypto';
import { validateIndexDates } from './validate-calendar.mjs';

const sourcePath = new URL('./private/index-source.html', import.meta.url);
const templatePath = new URL('./private/index-gate.html', import.meta.url);
const pagePath = new URL('./index.html', import.meta.url);
const temporaryPath = new URL('./index.html.tmp', import.meta.url);
const encryptedFields = /const salt=decode\('([^']+)'\),iv=decode\('([^']+)'\),ciphertext=decode\('([^']+)'\)/;

function readHiddenPassword() {
  if (!process.stdin.isTTY) throw new Error('Run this command in an interactive terminal.');
  return new Promise((resolve, reject) => {
    let password = '';
    process.stdout.write('Overview password: ');
    process.stdin.setRawMode(true);
    process.stdin.resume();
    const finish = (error) => {
      process.stdin.off('data', onData);
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdout.write('\n');
      if (error) reject(error); else resolve(password);
    };
    const onData = (chunk) => {
      for (const character of chunk.toString('utf8')) {
        if (character === '\r' || character === '\n') return finish();
        if (character === '\u0003') return finish(new Error('Cancelled.'));
        if (character === '\u007f' || character === '\b') password = password.slice(0, -1);
        else if (character >= ' ' && character !== '\u007f') password += character;
      }
    };
    process.stdin.on('data', onData);
  });
}

try {
  const password = await readHiddenPassword();
  const source = readFileSync(sourcePath);
  if (!source.toString('utf8', 0, 40).toLowerCase().startsWith('<!doctype html>')) {
    throw new Error('The editable overview source does not look like an HTML page.');
  }
  validateIndexDates(source.toString('utf8'));
  const existing = readFileSync(pagePath, 'utf8');
  const existingMatch = existing.match(encryptedFields);
  const template = existingMatch ? existing : readFileSync(templatePath, 'utf8');
  const match = template.match(encryptedFields);
  if (!match) throw new Error('Could not find the encryption placeholders in private/index-gate.html.');

  let salt;
  if (!existingMatch || match[1] === '__SALT__') {
    salt = randomBytes(16);
  } else {
    salt = Buffer.from(match[1], 'base64');
    const oldBytes = Buffer.from(match[3], 'base64');
    const oldKey = pbkdf2Sync(password, salt, 600000, 32, 'sha256');
    const verifier = createDecipheriv('aes-256-gcm', oldKey, Buffer.from(match[2], 'base64'));
    verifier.setAuthTag(oldBytes.subarray(-16));
    try { verifier.update(oldBytes.subarray(0, -16)); verifier.final(); }
    catch { throw new Error('Incorrect password; index.html was not changed.'); }
  }

  const iv = randomBytes(12);
  const key = pbkdf2Sync(password, salt, 600000, 32, 'sha256');
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(source), cipher.final(), cipher.getAuthTag()]);
  const replacement = `const salt=decode('${salt.toString('base64')}'),iv=decode('${iv.toString('base64')}'),ciphertext=decode('${encrypted.toString('base64')}')`;
  writeFileSync(temporaryPath, template.replace(encryptedFields, replacement));
  renameSync(temporaryPath, pagePath);
  console.log('Updated index.html from private/index-source.html.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
