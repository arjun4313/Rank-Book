import assert from "node:assert/strict";
import test from "node:test";
import {
  parseWeeklyAvailability,
  photoReferenceSchema,
  weeklyAvailabilitySchema,
} from "../src/lib/mentorship.ts";

test("validates a tutor weekly schedule with multiple non-overlapping slots", () => {
  const schedule = [
    { day: "monday", slots: [{ start: "09:00", end: "10:00" }, { start: "10:30", end: "11:30" }] },
    { day: "sunday", slots: [{ start: "13:00", end: "14:00" }] },
  ];
  assert.equal(weeklyAvailabilitySchema.safeParse(schedule).success, true);
  assert.deepEqual(parseWeeklyAvailability(JSON.stringify(schedule)), schedule);
});

test("rejects invalid, overlapping, and duplicate weekday slots", () => {
  assert.equal(weeklyAvailabilitySchema.safeParse([{ day: "monday", slots: [{ start: "11:00", end: "10:00" }] }]).success, false);
  assert.equal(weeklyAvailabilitySchema.safeParse([{ day: "monday", slots: [{ start: "09:00", end: "10:00" }, { start: "09:30", end: "11:00" }] }]).success, false);
  assert.equal(weeklyAvailabilitySchema.safeParse([
    { day: "monday", slots: [{ start: "09:00", end: "10:00" }] },
    { day: "monday", slots: [{ start: "11:00", end: "12:00" }] },
  ]).success, false);
  assert.throws(() => parseWeeklyAvailability("{"));
});

test("accepts only HTTPS or internally uploaded mentor photo references", () => {
  assert.equal(photoReferenceSchema.safeParse("https://images.example.com/mentor.jpg").success, true);
  assert.equal(photoReferenceSchema.safeParse("/api/v1/mentor-images/12345678-1234-1234-1234-123456789012").success, true);
  assert.equal(photoReferenceSchema.safeParse("http://images.example.com/mentor.jpg").success, false);
});
