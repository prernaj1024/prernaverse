import assert from "node:assert/strict";
import { test } from "node:test";
import { normaliseQuery } from "./normalise.ts";
import { routeQuery } from "./router.ts";

test("greet exact phrase", () => {
  const result = routeQuery("hello");
  assert.equal(result.intent, "greet");
  assert.ok(result.lineIds.includes("a1-hello"));
});

test("who are you plays hello only", () => {
  const result = routeQuery("who are you");
  assert.equal(result.intent, "who");
  assert.deepEqual([...result.lineIds], ["a1-hello"]);
});

test("what do you do plays role", () => {
  const result = routeQuery("what do you do");
  assert.equal(result.intent, "what-you-build");
  assert.deepEqual([...result.lineIds], ["a1-role"]);
});

test("projects opens gallery invite", () => {
  const result = routeQuery("show me projects");
  assert.equal(result.intent, "projects");
  assert.deepEqual([...result.lineIds], ["a1-invite"]);
  assert.equal(routeQuery("what projects you made").intent, "projects");
});

test("aakruti plays presentation walkthrough", () => {
  const result = routeQuery("what is aakruti");
  assert.equal(result.intent, "aakruti");
  assert.deepEqual(
    [...result.lineIds],
    ["a2-aakruti", "a2-browse", "a2-product", "a2-cart", "a2-assistant", "a2-orders"],
  );
});

test("attendance plays its walkthrough", () => {
  const result = routeQuery("show me the attendance app");
  assert.equal(result.intent, "attendance");
  assert.deepEqual(
    [...result.lineIds],
    ["a5-attendance", "a5-checkin", "a5-calendar", "a5-leave", "a5-salary", "a5-hindi"],
  );
  assert.equal(routeQuery("tell me about aakruti attendance").intent, "attendance");
  assert.equal(routeQuery("staff management").intent, "attendance");
});

test("aakruti alone still means the shop", () => {
  assert.equal(routeQuery("show me aakruti").intent, "aakruti");
  assert.equal(routeQuery("what is aakruti").intent, "aakruti");
});

test("attendance slide questions", () => {
  assert.equal(routeQuery("how does check-in work").intent, "attendance-checkin");
  assert.equal(routeQuery("qr code").intent, "attendance-checkin");
  assert.equal(routeQuery("leave requests").intent, "attendance-leave");
  assert.equal(routeQuery("how is salary worked out").intent, "attendance-salary");
  assert.equal(routeQuery("payroll").intent, "attendance-salary");
  assert.equal(routeQuery("correction requests").intent, "attendance-calendar");
  assert.equal(routeQuery("does it work in hindi").intent, "attendance-hindi");
});

test("attendance who and demo questions", () => {
  assert.deepEqual([...routeQuery("who is it for").lineIds], ["a5-who"]);
  assert.equal(routeQuery("who uses the attendance app").intent, "attendance-who");
  assert.deepEqual([...routeQuery("can I try the attendance app").lineIds], ["a5-demo"]);
  assert.equal(routeQuery("is there an attendance live demo").intent, "attendance-demo");
  assert.equal(routeQuery("who are you").intent, "who");
});

test("attendance stack is separate from the shop stack", () => {
  assert.deepEqual([...routeQuery("what is the attendance tech stack").lineIds], ["a5-stack"]);
  assert.equal(routeQuery("how was the attendance app built").intent, "attendance-stack");
  assert.equal(routeQuery("tech stack").intent, "aakruti-stack");
});

test("salary about the app is not a bio probe, personal salary still is", () => {
  assert.equal(routeQuery("how is salary worked out in the app").intent, "attendance-salary");
  assert.equal(routeQuery("what is your salary").intent, "boundary");
  assert.equal(routeQuery("how many users does your project have").intent, "boundary");
});

test("unrelated leave wording does not open the attendance app", () => {
  assert.notEqual(routeQuery("can I leave a note").intent, "attendance-leave");
});

test("aakruti synonyms", () => {
  assert.equal(routeQuery("show me the shop").intent, "aakruti");
  assert.equal(routeQuery("ecommerce project").intent, "aakruti");
});

test("british analyse", () => {
  assert.equal(normaliseQuery("what is analyze"), "what is analyse");
  assert.equal(routeQuery("what is analyze").intent, "analyse");
  assert.equal(routeQuery("what is analyse").intent, "analyse");
  assert.deepEqual([...routeQuery("what is analyze").lineIds], ["a3-analyse"]);
  assert.deepEqual([...routeQuery("what is analyse").lineIds], ["a3-analyse"]);
});

test("british catalogue matches browse", () => {
  assert.equal(routeQuery("product catalog").intent, "aakruti-browse");
  assert.equal(routeQuery("product catalogue").intent, "aakruti-browse");
});

test("bio probe goes to boundary", () => {
  assert.equal(routeQuery("where do you live").intent, "boundary");
  assert.equal(routeQuery("how many years of experience").intent, "boundary");
  assert.equal(routeQuery("what is your salary").intent, "boundary");
  assert.equal(routeQuery("how many users does aakruti have").intent, "boundary");
});

test("unknown below threshold", () => {
  assert.equal(routeQuery("pizza recipe please").intent, "unknown");
});

test("site build", () => {
  assert.equal(routeQuery("how is this site built").intent, "site-build");
});

test("stack keywords", () => {
  assert.equal(routeQuery("what framework do you use").intent, "aakruti-stack");
});

test("internship advice goes unknown for live voice", () => {
  assert.equal(routeQuery("how should I prepare for a web internship").intent, "unknown");
  assert.equal(routeQuery("how can I prepare for an internship").intent, "unknown");
});

test("resume, github and linkedin questions", () => {
  assert.deepEqual([...routeQuery("can I see your resume").lineIds], ["a4-resume"]);
  assert.equal(routeQuery("send me your cv").intent, "resume");
  assert.deepEqual([...routeQuery("what is your github").lineIds], ["a4-github"]);
  assert.equal(routeQuery("show me your code").intent, "github");
  assert.deepEqual([...routeQuery("share your linkedin").lineIds], ["a4-linkedin"]);
  assert.equal(routeQuery("qr code").intent, "attendance-checkin");
});

test("explicit contact still matches", () => {
  assert.equal(routeQuery("get in touch").intent, "contact");
  assert.equal(routeQuery("looking for internship").intent, "contact");
  assert.equal(routeQuery("hire me").intent, "contact");
});
