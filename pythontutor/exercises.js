// All exercises from every session, in one list.
// The page loads one session at a time from sessions/sN.js; this file only
// exists for the older command-line server in worker/, which imports it.
import { EXERCISES as S1 } from "./sessions/s1.js";
import { EXERCISES as S2 } from "./sessions/s2.js";
import { EXERCISES as S3 } from "./sessions/s3.js";
import { EXERCISES as S4 } from "./sessions/s4.js";

export const EXERCISES = [...S1, ...S2, ...S3, ...S4];
