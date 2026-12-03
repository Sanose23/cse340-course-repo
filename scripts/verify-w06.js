import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const schema = `w06_${process.pid}_${randomBytes(6).toString('hex')}`;
const projectDirectory = fileURLToPath(new URL('../', import.meta.url));
const connectionString = process.env.DB_URL || process.env.DATABASE_URL;
assert.ok(connectionString, 'Set DB_URL to a disposable loopback PostgreSQL database');
const databaseUrl = new URL(connectionString);
assert.ok(['postgres:', 'postgresql:'].includes(databaseUrl.protocol), 'Use a PostgreSQL connection URL');
assert.ok(['127.0.0.1', 'localhost'].includes(databaseUrl.hostname), 'W06 verification refuses nonlocal databases');
assert.ok(databaseUrl.pathname.length > 1, 'Use a named test database');
if (databaseUrl.hostname === 'localhost') databaseUrl.hostname = '127.0.0.1';
databaseUrl.search = '';
databaseUrl.hash = '';
const client = new pg.Client({ connectionString: databaseUrl.href, ssl: false, connectionTimeoutMillis: 5000 });
let server;
let schemaCreated = false;
let baseUrl;

const startServer = async () => {
  const testUrl = new URL(databaseUrl);
  testUrl.searchParams.set('options', `-c search_path=${schema}`);
  server = spawn(process.execPath, ['server.js'], {
    cwd: projectDirectory,
    env: {
      ...process.env,
      DB_URL: testUrl.href,
      DATABASE_URL: testUrl.href,
      SESSION_SECRET: randomBytes(48).toString('hex'),
      NODE_ENV: 'test',
      W04_ADMIN_BYPASS: 'false',
      HOST: '127.0.0.1',
      PORT: '0',
      ENABLE_SQL_LOGGING: 'false',
    },
  });
  server.stderr.resume();
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Test server startup timed out')), 15000);
    server.once('error', reject);
    server.once('exit', (code) => {
      clearTimeout(timeout);
      reject(new Error(`Test server exited with code ${code}`));
    });
    let output = '';
    server.stdout.on('data', (chunk) => {
      output += chunk;
      const match = output.match(/Server is running at (http:\/\/127\.0\.0\.1:\d+)/);
      if (match) {
        clearTimeout(timeout);
        resolve(match[1]);
      }
    });
  });
};

const browser = () => {
  let cookie = '';
  return async (path, { body, status = 200, location } = {}) => {
    const response = await fetch(new URL(path, baseUrl), {
      method: body === undefined ? 'GET' : 'POST',
      headers: cookie ? { cookie } : undefined,
      body: body === undefined ? undefined : new URLSearchParams(body),
      redirect: 'manual',
      signal: AbortSignal.timeout(10000),
    });
    for (const header of response.headers.getSetCookie()) {
      if (header.startsWith('connect.sid=')) cookie = header.split(';', 1)[0];
    }
    assert.equal(response.status, status, `${body === undefined ? 'GET' : 'POST'} ${path}`);
    if (location) assert.equal(response.headers.get('location'), location);
    return { html: await response.text(), headers: response.headers };
  };
};

const tokenFrom = ({ html }) => {
  const value = html.match(/name="volunteerToken" value="([a-f0-9]{64})"/)?.[1];
  assert.ok(value, 'Expected a per-session token in the volunteer form');
  return value;
};

const createAccount = async (session, email, name) => {
  const password = randomBytes(18).toString('base64url');
  await session('/register', { body: { name, email, password }, status: 303, location: '/login' });
  await session('/login', { body: { email, password }, status: 303, location: '/dashboard' });
  const result = await client.query('SELECT user_id FROM users WHERE email = $1', [email]);
  assert.equal(result.rowCount, 1);
  return result.rows[0].user_id;
};

const signups = async () => (await client.query('SELECT user_id, project_id FROM project_volunteer ORDER BY user_id, project_id')).rows;
const directory = async () => (await client.query('SELECT project_id, title, date FROM project ORDER BY project_id')).rows;
const migrationUrl = new URL('../src/migrations/w06-volunteers.sql', import.meta.url);

try {
  await client.connect();
  await client.query(`CREATE SCHEMA ${schema}`);
  schemaCreated = true;
  await client.query(`SET search_path TO ${schema}`);
  await client.query(await readFile(new URL('../src/setup.sql', import.meta.url), 'utf8'));
  assert.deepEqual(await signups(), []);
  const originalDirectory = await directory();
  await client.query('DROP TABLE project_volunteer');
  const migration = await readFile(migrationUrl, 'utf8');
  await client.query(migration);
  assert.deepEqual(await directory(), originalDirectory);
  assert.deepEqual(await signups(), []);
  baseUrl = await startServer();

  const guest = browser();
  const first = browser();
  const second = browser();
  const projectOne = '/project/1';
  const projectTwo = '/project/2';
  const joinOne = `${projectOne}/volunteer`;
  const joinTwo = `${projectTwo}/volunteer`;
  const leaveOne = `${joinOne}/remove`;
  const dashboardLeaveOne = '/dashboard/volunteer/1/remove';

  const publicProject = await guest(projectOne);
  assert.ok(!publicProject.html.includes('id="volunteer-heading"'));
  assert.match(publicProject.headers.get('vary') || '', /\bCookie\b/i);
  for (const path of [joinOne, leaveOne, dashboardLeaveOne]) {
    await guest(path, { status: 404 });
    await guest(path, { body: {}, status: 303, location: '/login' });
  }
  await guest('/dashboard', { status: 303, location: '/login' });
  assert.deepEqual(await signups(), []);

  const firstId = await createAccount(first, 'volunteer-one@example.com', 'Volunteer One');
  const secondId = await createAccount(second, 'volunteer-two@example.com', 'Volunteer Two');
  assert.notEqual(firstId, secondId);
  const emptyDashboard = await first('/dashboard');
  assert.match(emptyDashboard.html, /You have not volunteered for any projects yet/);
  assert.equal(emptyDashboard.headers.get('cache-control'), 'no-store');
  const firstProject = await first(projectOne);
  const firstToken = tokenFrom(firstProject);
  const secondToken = tokenFrom(await second(projectOne));
  assert.notEqual(firstToken, secondToken);
  assert.equal(firstProject.headers.get('cache-control'), 'no-store');
  assert.match(firstProject.html, /Volunteer for this project/);

  for (const path of [joinOne, leaveOne, dashboardLeaveOne]) {
    for (const body of [{}, { volunteerToken: 'invalid' }, { volunteerToken: secondToken }]) {
      const rejected = await first(path, { body, status: 403 });
      assert.match(rejected.html, /We could not verify your volunteer request/);
    }
  }
  for (const path of ['/project/unknown/volunteer', '/project/0/volunteer', '/project/2147483648/volunteer', '/project/99999/volunteer', '/project/99999/volunteer/remove', '/dashboard/volunteer/99999/remove']) {
    await first(path, { body: { volunteerToken: firstToken }, status: 404 });
  }
  assert.deepEqual(await signups(), []);

  const firstBody = { volunteerToken: firstToken, user_id: secondId, userId: secondId };
  await Promise.all([1, 2].map(() => first(joinOne, { body: firstBody, status: 303, location: projectOne })));
  assert.deepEqual(await signups(), [{ user_id: firstId, project_id: 1 }]);
  const joined = await first(projectOne);
  assert.match(joined.html, /You are volunteering for this project/);
  assert.ok(joined.html.includes(`action="${leaveOne}"`));
  assert.ok(!joined.html.includes(`action="${joinOne}"`));
  assert.match((await second(projectOne)).html, /Volunteer for this project/);
  assert.match((await second('/dashboard')).html, /You have not volunteered/);

  await first(joinTwo, { body: firstBody, status: 303, location: projectTwo });
  await second(joinOne, { body: { volunteerToken: secondToken }, status: 303, location: projectOne });
  const expected = [{ user_id: firstId, project_id: 1 }, { user_id: firstId, project_id: 2 }, { user_id: secondId, project_id: 1 }];
  assert.deepEqual(await signups(), expected);
  await client.query(migration);
  assert.deepEqual(await signups(), expected);
  assert.deepEqual(await directory(), originalDirectory);

  const firstList = await first('/dashboard');
  const secondList = await second('/dashboard');
  assert.equal(tokenFrom(firstList), firstToken);
  assert.ok(firstList.html.includes(`href="${projectOne}"`) && firstList.html.includes(`href="${projectTwo}"`));
  assert.ok(firstList.html.includes(`action="${dashboardLeaveOne}"`));
  assert.ok(secondList.html.includes(`href="${projectOne}"`) && !secondList.html.includes(`href="${projectTwo}"`));

  await first(leaveOne, { body: firstBody, status: 303, location: projectOne });
  const left = await first(projectOne);
  assert.match(left.html, /Your volunteer signup was removed/);
  assert.match(left.html, /Volunteer for this project/);
  assert.ok(!(await first(projectOne)).html.includes('Your volunteer signup was removed'));
  assert.match((await second(projectOne)).html, /You are volunteering for this project/);
  await second('/dashboard/volunteer/2/remove', { body: { volunteerToken: secondToken, user_id: firstId }, status: 303, location: '/dashboard' });
  assert.deepEqual(await signups(), [{ user_id: firstId, project_id: 2 }, { user_id: secondId, project_id: 1 }]);

  await first('/dashboard/volunteer/2/remove', { body: firstBody, status: 303, location: '/dashboard' });
  assert.match((await first('/dashboard')).html, /You have not volunteered/);
  assert.match((await first(projectTwo)).html, /Volunteer for this project/);
  await first('/logout', { body: {}, status: 303, location: '/login' });
  await first(joinTwo, { body: firstBody, status: 303, location: '/login' });

  await client.query('ALTER TABLE project_volunteer RENAME TO unavailable_volunteering');
  try {
    for (const path of ['/dashboard', projectOne]) {
      const failure = await second(path, { status: 500 });
      assert.match(failure.html, /We could not complete this request/);
      assert.ok(!failure.html.includes('unavailable_volunteering'));
    }
    await second(joinTwo, { body: { volunteerToken: secondToken }, status: 500 });
  } finally {
    await client.query('ALTER TABLE unavailable_volunteering RENAME TO project_volunteer');
  }
  assert.match((await second(projectOne)).html, /You are volunteering for this project/);
  assert.deepEqual(await signups(), [{ user_id: secondId, project_id: 1 }]);
  await second(joinTwo, { body: { volunteerToken: secondToken }, status: 303, location: projectTwo });
  await client.query('DELETE FROM project WHERE project_id = $1', [2]);
  assert.deepEqual(await signups(), [{ user_id: secondId, project_id: 1 }]);
  await client.query('DELETE FROM users WHERE user_id = $1', [secondId]);
  assert.deepEqual(await signups(), []);
  console.log('W06 passed: guest restrictions, session tokens, ownership, concurrent signups, dashboard and project removal, migration, cascades, and recovery.');
} finally {
  if (server && server.exitCode === null && server.signalCode === null) {
    const exited = once(server, 'exit');
    server.kill('SIGTERM');
    await exited;
  }
  try {
    if (schemaCreated) {
      await client.query('ROLLBACK');
      await client.query(`DROP SCHEMA ${schema} CASCADE`);
    }
  } finally {
    await client.end();
  }
}
