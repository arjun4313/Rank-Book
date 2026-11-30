import { z } from "zod";

const mentorshipDayValues = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

export const mentorshipDays = [
  { value: "monday", label: "Monday" },
  { value: "tuesday", label: "Tuesday" },
  { value: "wednesday", label: "Wednesday" },
  { value: "thursday", label: "Thursday" },
  { value: "friday", label: "Friday" },
  { value: "saturday", label: "Saturday" },
  { value: "sunday", label: "Sunday" },
] as const;

const timeSlotSchema = z.object({
  start: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
  end: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
}).refine((slot) => slot.start < slot.end, "Slot end must be after its start.");

export const weeklyAvailabilitySchema = z.array(z.object({
  day: z.enum(mentorshipDayValues),
  slots: z.array(timeSlotSchema).min(1).max(5),
})).max(7).superRefine((days, context) => {
  const seen = new Set<string>();
  days.forEach((day, index) => {
    if (seen.has(day.day)) context.addIssue({ code: "custom", path: [index, "day"], message: "Each weekday can only be listed once." });
    seen.add(day.day);
    const ordered = [...day.slots].sort((a, b) => a.start.localeCompare(b.start));
    for (let slot = 1; slot < ordered.length; slot += 1) {
      if (ordered[slot].start < ordered[slot - 1].end) {
        context.addIssue({ code: "custom", path: [index, "slots"], message: "Time slots on the same day cannot overlap." });
        break;
      }
    }
  });
});

export type WeeklyAvailability = z.infer<typeof weeklyAvailabilitySchema>;

export function parseWeeklyAvailability(value: unknown): WeeklyAvailability {
  let candidate = value;
  if (candidate == null) return [];
  if (typeof candidate === "string") candidate = JSON.parse(candidate);
  const parsed = weeklyAvailabilitySchema.safeParse(candidate);
  if (!parsed.success) throw new Error("Stored weekly mentor availability is invalid.");
  return parsed.data;
}

export const photoReferenceSchema = z.string().trim().max(2048).refine(
  (value) => value === ""
    || /^\/api\/v1\/mentor-images\/[0-9a-f-]{36}$/i.test(value)
    || /^https:\/\/.+/i.test(value),
  "Provide an HTTPS image URL or upload an image.",
).optional();

export const seoTitleSchema = z.string().trim().max(180).optional();
export const seoDescriptionSchema = z.string().trim().max(320).optional();

export function isMentorshipSchemaError(error: unknown) {
  if (!error || typeof error !== "object" || !("code" in error)) return false;
  return ["ER_NO_SUCH_TABLE", "ER_BAD_FIELD_ERROR"].includes(String(error.code));
}
