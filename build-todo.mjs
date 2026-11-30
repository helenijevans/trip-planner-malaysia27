import { existsSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { createCipheriv, createDecipheriv, pbkdf2Sync, randomBytes } from 'node:crypto';
import { runInNewContext } from 'node:vm';

const sourcePath = new URL('./private/todo-source.html', import.meta.url);
const tripSourcePath = new URL('./private/trip-source.html', import.meta.url);
const templatePath = new URL('./private/todo-gate.html', import.meta.url);
const pagePath = new URL('./todo.html', import.meta.url);
const temporaryPath = new URL('./todo.html.tmp', import.meta.url);
const encryptedFields = /const salt=decode\('([^']+)'\),iv=decode\('([^']+)'\),ciphertext=decode\('([^']+)'\)/;

function renderBorneoTasks() {
  const tripSource = readFileSync(tripSourcePath, 'utf8');
  const match = tripSource.match(/const taskGroups=(\[[\s\S]*?\]);\nconst tasks=/);
  if (!match) throw new Error('Could not find the Borneo checklist in private/trip-source.html.');
  const groups = runInNewContext(match[1]);
  if (!Array.isArray(groups) || !groups.every(group => Array.isArray(group.items))) {
    throw new Error('The Borneo checklist has an unexpected format.');
  }
  const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  return groups.map(group => `<section class="todo-group"><h3>${escape(group.title)}</h3>${group.items.map(([id, label]) => `<label><input type="checkbox" data-borneo-id="${escape(id)}">${escape(label)}</label>`).join('')}</section>`).join('\n');
}

function readHiddenPassword() {
  if (!process.stdin.isTTY) throw new Error('Run this command in an interactive terminal.');
  return new Promise((resolve, reject) => {
    let password = '';
    process.stdout.write('Private to-do password: ');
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
  const sourceTemplate = readFileSync(sourcePath, 'utf8');
  if (!sourceTemplate.toLowerCase().startsWith('<!doctype html>')) {
    throw new Error('The editable to-do source does not look like an HTML page.');
  }
  const marker = '<!--BORNEO_TASK_GROUPS-->';
  if (!sourceTemplate.includes(marker)) throw new Error('The Borneo checklist insertion point is missing.');
  const source = Buffer.from(sourceTemplate.replace(marker, renderBorneoTasks()));
  const existing = existsSync(pagePath) ? readFileSync(pagePath, 'utf8') : '';
  const existingMatch = existing.match(encryptedFields);
  const template = existingMatch ? existing : readFileSync(templatePath, 'utf8');
  const match = template.match(encryptedFields);
  if (!match) throw new Error('Could not find the encryption placeholders in private/todo-gate.html.');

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
    catch { throw new Error('Incorrect password; todo.html was not changed.'); }
  }

  const iv = randomBytes(12);
  const key = pbkdf2Sync(password, salt, 600000, 32, 'sha256');
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(source), cipher.final(), cipher.getAuthTag()]);
  const replacement = `const salt=decode('${salt.toString('base64')}'),iv=decode('${iv.toString('base64')}'),ciphertext=decode('${encrypted.toString('base64')}')`;
  writeFileSync(temporaryPath, template.replace(encryptedFields, replacement));
  renameSync(temporaryPath, pagePath);
  console.log('Updated todo.html from private/todo-source.html.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
