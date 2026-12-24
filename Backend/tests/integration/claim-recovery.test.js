const assert = require("node:assert/strict");
const { after, before, beforeEach, mock, test } = require("node:test");
const { createImage } = require("../support/images");
const { ageClaim, createJob, hoursAgo, jobHistory } = require("../support/jobs");
const { createAccount, mockStorage } = require("../support/reports");
const { startTestDatabase } = require("../support/test-database");

// Calls the services directly: hundreds of operations would hit the HTTP rate limit.
let database;
let lifecycle;
let Job;
let User;
let Media;
let stored;
let photo;

before(async () => {
  database = await startTestDatabase();
  lifecycle = require("../../src/modules/jobs/job-lifecycle.service");
  ({ Job } = require("../../src/modules/jobs/job.model"));
  ({ User } = require("../../src/modules/users/user.model"));
  ({ Media } = require("../../src/modules/media/media.model"));
  ({ stored } = mockStorage());
  photo = await createImage("jpeg");
});

after(async () => {
  mock.restoreAll();
  await database?.stop();
});

beforeEach(async () => {
  await Promise.all([Job.deleteMany({}), User.deleteMany({}), Media.deleteMany({})]);
  stored.clear();
});

const claim = (job, account) => lifecycle.claimJob({ jobId: job.id, volunteerId: account.id });
const release = (job, account) => lifecycle.releaseJob({ jobId: job.id, volunteerId: account.id });
const complete = (job, account) => lifecycle.completeJob({ jobId: job.id, volunteerId: account.id, photos: [photo] });

const EXPECTED_CODES = new Set([
  "JOB_ALREADY_CLAIMED", "CLAIM_LIMIT_REACHED", "INVALID_TRANSITION",
]);
// Runs operations in parallel. Only the documented conflicts may occur.
const race = async (operations) => {
  const results = await Promise.allSettled(operations);
  for (const result of results.filter((item) => item.status === "rejected")) {
    assert.ok(EXPECTED_CODES.has(result.reason.code), String(result.reason.stack));
  }
  return results.map((result) => result.status === "fulfilled");
};

// Everything that must hold for any order of operations.
const assertConsistent = async () => {
  for (const user of await User.find().lean()) {
    const held = await Job.countDocuments({ volunteerId: user._id, status: "CLAIMED" });
    assert.equal(user.activeClaims, held, "counter matches claimed jobs");
    assert.ok(held <= 3);
  }
  for (const job of await Job.find().lean()) {
    const history = await jobHistory(job._id);
    assert.equal(job.version, history.length, "one history entry per change");
    let status = "OPEN";
    for (const { step } of history) {
      const [from, to] = step.split(">");
      assert.equal(from, status, "history is an unbroken chain");
      status = to;
    }
    assert.equal(status, job.status);
    assert.equal(Boolean(job.volunteerId), job.status !== "OPEN", "only taken jobs have an owner");
    assert.equal(job.afterMediaIds.length, job.status === "DONE" ? 1 : 0);
  }
  assert.equal(await Media.countDocuments({ attachedTo: null }), 0);
  assert.equal(stored.size, await Job.countDocuments({ status: "DONE" }));
};

test("an expired claim is recovered once when many volunteers take over", async () => {
  const [job, first] = [await createJob(), await createAccount()];
  await claim(job, first);
  await ageClaim(job.id, 25);
  const others = await Promise.all(Array.from({ length: 8 }, () => createAccount()));
  const wins = await race(others.map((account) => claim(job, account)));
  assert.equal(wins.filter(Boolean).length, 1);
  assert.equal((await jobHistory(job.id)).filter((entry) => entry.note === "Claim expired").length, 1);
  await assertConsistent();
});

test("parallel claims recover a volunteer's own expired claims once", async () => {
  const volunteer = await createAccount();
  const expired = await Promise.all([createJob(), createJob(), createJob()]);
  for (const job of expired) await claim(job, volunteer);
  for (const job of expired) await ageClaim(job.id, 25);

  const fresh = await Promise.all(Array.from({ length: 5 }, () => createJob()));
  const wins = await race(fresh.map((job) => claim(job, volunteer)));
  assert.equal(wins.filter(Boolean).length, 3);
  for (const job of expired) {
    assert.deepEqual((await jobHistory(job.id)).map((entry) => entry.step), ["OPEN>CLAIMED", "CLAIMED>OPEN"]);
  }
  await assertConsistent();
});

test("recovery leaves active claims alone", async () => {
  const volunteer = await createAccount();
  const [active, expired, next] = [await createJob(), await createJob(), await createJob()];
  await claim(active, volunteer);
  await claim(expired, volunteer);
  await ageClaim(active.id, 23.9);
  await ageClaim(expired.id, 24);
  await claim(next, volunteer);
  assert.equal((await Job.findById(active.id)).status, "CLAIMED");
  assert.equal((await Job.findById(expired.id)).status, "OPEN");
  await assertConsistent();
});

test("release and completion of one claim cannot both succeed", async () => {
  for (let round = 0; round < 5; round += 1) {
    const [job, volunteer] = [await createJob(), await createAccount()];
    await claim(job, volunteer);
    const wins = await race([complete(job, volunteer), release(job, volunteer)]);
    assert.equal(wins.filter(Boolean).length, 1);
  }
  await assertConsistent();
});

test("the old owner cannot finish or release while an expired claim changes hands", async () => {
  for (let round = 0; round < 5; round += 1) {
    const [job, first, second] = [await createJob(), await createAccount(), await createAccount()];
    await claim(job, first);
    await ageClaim(job.id, 25);
    const wins = await race([complete(job, first), release(job, first), claim(job, second)]);
    assert.deepEqual(wins, [false, false, true]);
    assert.equal(String((await Job.findById(job.id)).volunteerId), second.id);
  }
  await assertConsistent();
});

test("a random mix of claims, releases, completions and expiries stays consistent", async () => {
  // Fixed seed, so a failure can be repeated.
  let seed = 20261225;
  const random = (limit) => {
    seed = (seed * 48271) % 2147483647;
    return seed % limit;
  };
  const accounts = await Promise.all(Array.from({ length: 4 }, () => createAccount()));
  const jobs = await Promise.all(Array.from({ length: 8 }, () => createJob()));
  let successes = 0;

  for (let round = 0; round < 25; round += 1) {
    await ageClaim(jobs[random(jobs.length)].id, 25);
    const operations = Array.from({ length: 6 }, () => {
      const action = [claim, claim, claim, release, complete][random(5)];
      return action(jobs[random(jobs.length)], accounts[random(accounts.length)]);
    });
    successes += (await race(operations)).filter(Boolean).length;
    await assertConsistent();
  }
  assert.ok(successes > 15, `only ${successes} operations succeeded`);
});

test("the reporter sees an expired claim as open", async () => {
  const { getJobProgress, getJobStatuses } = require("../../src/modules/jobs/job.service");
  const [job, volunteer] = [await createJob(), await createAccount()];
  await claim(job, volunteer);
  assert.equal((await getJobProgress(job.id)).status, "CLAIMED");
  assert.ok((await getJobProgress(job.id)).claimedAt);

  await Job.updateOne({ _id: job.id }, { claimedAt: hoursAgo(25) });
  const progress = await getJobProgress(job.id);
  assert.deepEqual([progress.status, progress.claimedAt], ["OPEN", null]);
  assert.deepEqual((await getJobStatuses([job._id])).get(job.id), { status: "OPEN" });
});
