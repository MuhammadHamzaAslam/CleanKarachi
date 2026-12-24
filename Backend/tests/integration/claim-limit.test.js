const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { startTestApi } = require("../support/test-api");
const { ageClaim, createJob, jobHistory } = require("../support/jobs");
const { createAccount } = require("../support/reports");

let api;
let Job;
let User;

before(async () => {
  api = await startTestApi();
  ({ Job } = require("../../src/modules/jobs/job.model"));
  ({ User } = require("../../src/modules/users/user.model"));
});

after(() => api?.stop());

const claim = (job, account) => api.request("POST", `/api/v1/jobs/${job.id}/claim`, { token: account.token });
const createJobs = (count) => Promise.all(Array.from({ length: count }, () => createJob()));
const counter = async (account) => (await User.findById(account.id).lean()).activeClaims;
const held = (account) => Job.countDocuments({ volunteerId: account.id, status: "CLAIMED" });

test("the fourth active claim is refused, and other volunteers are not affected", async () => {
  const [first, second] = [await createAccount(), await createAccount()];
  const jobs = await createJobs(4);
  for (const job of jobs.slice(0, 3)) assert.equal((await claim(job, first)).status, 200);

  const refused = await claim(jobs[3], first);
  assert.deepEqual([refused.status, refused.body.error.code], [409, "CLAIM_LIMIT_REACHED"]);
  assert.deepEqual([await counter(first), await held(first)], [3, 3]);
  assert.equal((await Job.findById(jobs[3].id)).status, "OPEN");
  assert.deepEqual(await jobHistory(jobs[3].id), []);

  assert.equal((await claim(jobs[3], second)).status, 200);
  assert.equal(await counter(second), 1);
});

test("eight parallel claims by one volunteer give exactly three", async () => {
  const volunteer = await createAccount();
  const results = await Promise.all((await createJobs(8)).map((job) => claim(job, volunteer)));
  assert.equal(results.filter((result) => result.status === 200).length, 3);
  for (const result of results.filter((item) => item.status !== 200)) {
    assert.deepEqual([result.status, result.body.error.code], [409, "CLAIM_LIMIT_REACHED"]);
  }
  assert.deepEqual([await counter(volunteer), await held(volunteer)], [3, 3]);
});

test("a refused claim does not use a slot", async () => {
  const [owner, loser] = [await createAccount(), await createAccount()];
  const job = await createJob();
  await claim(job, owner);
  assert.equal((await claim(job, loser)).status, 409);
  assert.equal(await counter(loser), 0);
});

test("a volunteer's expired claims stop counting", async () => {
  const volunteer = await createAccount();
  const jobs = await createJobs(4);
  for (const job of jobs.slice(0, 3)) await claim(job, volunteer);
  await ageClaim(jobs[0].id, 25);
  await ageClaim(jobs[1].id, 25);

  assert.equal((await claim(jobs[3], volunteer)).status, 200);
  assert.deepEqual([await counter(volunteer), await held(volunteer)], [2, 2]);
  assert.equal((await Job.findById(jobs[0].id)).status, "OPEN");
  assert.equal((await jobHistory(jobs[0].id)).at(-1).note, "Claim expired");
});

test("a volunteer may claim their own expired job again", async () => {
  const volunteer = await createAccount();
  const job = await createJob();
  await claim(job, volunteer);
  await ageClaim(job.id, 25);
  assert.equal((await claim(job, volunteer)).status, 200);
  assert.deepEqual([await counter(volunteer), await held(volunteer)], [1, 1]);
});

test("a takeover frees the previous volunteer's slot", async () => {
  const [first, second] = [await createAccount(), await createAccount()];
  const job = await createJob();
  await claim(job, first);
  await ageClaim(job.id, 25);
  await claim(job, second);
  assert.deepEqual([await counter(first), await counter(second)], [0, 1]);
});

test("accounts created before the counter existed can claim, up to three", async () => {
  const volunteer = await createAccount();
  await User.collection.updateOne({ email: volunteer.email }, { $unset: { activeClaims: 1 } });
  const statuses = [];
  for (const job of await createJobs(4)) statuses.push((await claim(job, volunteer)).status);
  assert.deepEqual(statuses, [200, 200, 200, 409]);
});

test("the counter is not exposed to clients", async () => {
  const volunteer = await createAccount();
  const { body } = await api.request("GET", "/api/v1/auth/me", { token: volunteer.token });
  assert.equal("activeClaims" in body.data, false);
});
