const { test } = require("node:test");
const assert = require("node:assert/strict");
const { buildBrief, isDate, localDate } = require("./brief.js");
const valid = { product: "Photo frame", variant: "Walnut", quantity: "2", pin: "012345", date: "2027-01-07", notes: "" };
const run = patch => buildBrief({ ...valid, ...patch }, "2026-12-31");
test("builds a useful draft without claiming delivery", () => {
  const r = run({});
  assert.deepEqual(r.errors, []);
  assert.match(r.message, /Please confirm availability/);
  assert.match(r.message, /Need by: 2027-01-07/);
});
test("preserves leading zeros in PIN", () => assert.match(run({}).message, /PIN code: 012345/));
test("preserves Hindi, emoji and multiline notes", () => {
  const r = run({ notes: "जन्मदिन मुबारक 🎉\r\nदूसरी लाइन" });
  assert.match(r.message, /जन्मदिन मुबारक 🎉\nदूसरी लाइन/);
});
test("rejects missing product and invalid PIN", () => {
  const r = run({ product: " ", pin: "12345x" });
  assert.equal(r.errors.length, 2);
  assert.equal(r.message, "");
});
test("rejects negative, fractional and exponential quantities", () => {
  for (const quantity of ["0", "-1", "1.5", "1e3", "10000", ""]) assert.ok(run({ quantity }).errors.length);
});
test("rejects past and impossible dates", () => {
  for (const date of ["2026-12-30", "2027-02-30", "", "2027-13-01"]) assert.ok(run({ date }).errors.length);
  assert.equal(isDate("2028-02-29"), true);
});
test("allows today's date and omits optional empty lines", () => {
  const r = run({ date: "2026-12-31", variant: "", notes: "" });
  assert.deepEqual(r.errors, []);
  assert.doesNotMatch(r.message, /Variant:|Personalization:/);
});
test("normalizes single-line fields and validates length", () => {
  assert.match(run({ product: "  Photo\n frame " }).message, /Product: Photo frame/);
  assert.ok(run({ notes: "x".repeat(1001) }).errors.length);
});
test("formats local dates with leading zeroes", () => assert.equal(localDate(new Date(2027, 0, 2)), "2027-01-02"));
