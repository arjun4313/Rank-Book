import assert from "node:assert/strict";
import test from "node:test";
import { examCatalog } from "../scripts/exam-catalog.mjs";

test("exam catalog contains every requested category and count", () => {
  assert.deepEqual(
    examCatalog.map(({ name, exams }) => [name, exams.length]),
    [
      ["SSC", 7],
      ["Railway", 12],
      ["Banking", 21],
      ["Teaching", 73],
      ["Police", 74],
      ["State PSC", 24],
      ["State Government", 71],
      ["Defence", 13],
      ["Insurance", 10],
      ["Engineering & PSU", 9],
      ["Judiciary & Law", 20],
      ["UGC NET Exam", 1],
      ["Entrance Exams", 4],
      ["Other Government", 13],
    ],
  );
  assert.equal(examCatalog.reduce((total, category) => total + category.exams.length, 0), 352);
});

test("exam catalog has unique slugs and no repeated names", () => {
  const exams = examCatalog.flatMap(({ exams }) => exams);
  const slugs = exams.map((name) => name.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
  assert.equal(new Set(exams).size, exams.length);
  assert.equal(new Set(slugs).size, slugs.length);
});
