import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "convert-local-time-to-utc";
const guide = getGuide(SLUG);

export const metadata = pageMetadata({
  title: guide.title,
  description: guide.description,
  path: `/guides/${SLUG}/`,
});

export default function Page() {
  return (
    <GuideLayout slug={SLUG}>
      <p>
        Converting a Unix timestamp to UTC is easy, because a timestamp is
        already a single instant (see{" "}
        <Link href="/guides/unix-timestamps-explained/">
          Unix timestamps explained
        </Link>
        ). The hard direction is the other one: turning &quot;9:00 in New
        York&quot; or a date string from a form into the right UTC instant. This
        guide shows how in JavaScript, Python and SQL, and what happens around
        daylight saving time (DST) changes. Every example was run on Node.js
        24.21, Python 3.9 (<code>zoneinfo</code>) and SQLite 3.51.
      </p>

      <h2>Offsets and time zones are different things</h2>
      <ul>
        <li>
          An <strong>offset</strong> such as <code>+07:00</code> is a fixed
          difference from UTC. <code>2026-10-28T14:00:00+07:00</code> names
          exactly one instant.
        </li>
        <li>
          A <strong>time zone</strong> such as <code>America/New_York</code> is
          a set of rules. Its offset is <code>-05:00</code> in winter and{" "}
          <code>-04:00</code> in summer, and governments change the rules from
          time to time. <code>Asia/Phnom_Penh</code> is <code>+07:00</code> all
          year, because Cambodia does not use DST.
        </li>
      </ul>
      <p>
        So a wall-clock time plus an offset converts directly. A wall-clock time
        plus a zone name needs the zone&apos;s rules for that date, and a
        wall-clock time with neither is ambiguous.
      </p>

      <h2>Strings with an offset: the easy case</h2>
      <pre tabIndex={0}>
        <code>{`// A string with an offset (or Z) is unambiguous.
new Date("2026-10-28T14:00:00+07:00").toISOString();
// "2026-10-28T07:00:00.000Z"

// UTC instant -> wall-clock time in a named zone, for display.
new Date("2026-10-28T07:00:00Z").toLocaleString("en-GB", {
  timeZone: "Asia/Phnom_Penh",
});
// "28/10/2026, 14:00:00"`}</code>
      </pre>
      <pre tabIndex={0}>
        <code>{`-- SQLite converts an ISO string with an offset to UTC
SELECT datetime('2026-10-28T14:00:00+07:00');   -- 2026-10-28 07:00:00
SELECT unixepoch('2026-10-28T14:00:00+07:00');  -- 1793170800
SELECT datetime(1793170800, 'unixepoch');       -- 2026-10-28 07:00:00`}</code>
      </pre>
      <p>
        SQLite has no time zone database. It understands offsets in the input,
        and its <code>localtime</code> and <code>utc</code> modifiers use the
        server&apos;s own zone, but it cannot convert to or from a named zone.
        Do that conversion in application code.
      </p>

      <h2>Strings without an offset depend on the machine</h2>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Input</th>
            <th>On a machine set to UTC</th>
            <th>On a machine set to Asia/Phnom_Penh</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>new Date(&quot;2026-10-28T14:00:00&quot;)</code>
            </td>
            <td>
              <code>2026-10-28T14:00:00.000Z</code>
            </td>
            <td>
              <code>2026-10-28T07:00:00.000Z</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>new Date(&quot;2026-10-28&quot;)</code>
            </td>
            <td>
              <code>2026-10-28T00:00:00.000Z</code>
            </td>
            <td>
              <code>2026-10-28T00:00:00.000Z</code>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        JavaScript treats a date-time without an offset as local time, but a
        date-only string as UTC. In Python, a &quot;naive&quot; datetime (no{" "}
        <code>tzinfo</code>) is also treated as local time by{" "}
        <code>.astimezone()</code>. The same code therefore gives different
        results on a laptop and on a server set to UTC. If a string has no
        offset, decide which zone it is in and convert it as shown next.
      </p>

      <h2>A wall-clock time in a named zone</h2>
      <h3>Python</h3>
      <p>
        <code>zoneinfo</code> is in the standard library from Python 3.9:
      </p>
      <pre tabIndex={0}>
        <code>{`from datetime import datetime, timezone
from zoneinfo import ZoneInfo

# String with an offset -> UTC
datetime.fromisoformat("2026-10-28T14:00:00+07:00").astimezone(timezone.utc)
# 2026-10-28 07:00:00+00:00

# Wall-clock time in a named zone -> UTC
ny = ZoneInfo("America/New_York")
datetime(2026, 7, 1, 9, 0, tzinfo=ny).astimezone(timezone.utc)
# 2026-07-01 13:00:00+00:00
datetime(2026, 12, 1, 9, 0, tzinfo=ny).astimezone(timezone.utc)
# 2026-12-01 14:00:00+00:00

# UTC -> a named zone, for display
datetime(2026, 10, 28, 7, 0, tzinfo=timezone.utc).astimezone(ZoneInfo("Asia/Phnom_Penh"))
# 2026-10-28 14:00:00+07:00`}</code>
      </pre>
      <h3>JavaScript</h3>
      <p>
        JavaScript can format an instant in any zone, but it has no built-in way
        to go from a zone&apos;s wall-clock time to UTC. The proposed{" "}
        <code>Temporal</code> API covers it, but it was not available in Node.js
        24 (<code>typeof Temporal</code> is <code>&quot;undefined&quot;</code>).
        This function uses only <code>Intl</code>, and gave the same results as
        Python for every case in the DST table below:
      </p>
      <pre tabIndex={0}>
        <code>{`// Offset (minutes east of UTC) of a time zone at a given instant.
function offsetMinutes(timeZone, ms) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(ms);
  const p = Object.fromEntries(parts.map((x) => [x.type, Number(x.value)]));
  const wall = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return (wall - Math.floor(ms / 1000) * 1000) / 60000;
}

// Wall-clock time in a time zone -> UTC Date. In a DST overlap it picks the
// earlier instant; in a DST gap it moves forward, like Python and Temporal.
function zonedTimeToUtc(year, month, day, hour, minute, timeZone) {
  const wall = Date.UTC(year, month - 1, day, hour, minute);
  const before = offsetMinutes(timeZone, wall - 86_400_000);
  const after = offsetMinutes(timeZone, wall + 86_400_000);
  const valid = [before, after]
    .map((o) => wall - o * 60_000)
    .filter((t) => t + offsetMinutes(timeZone, t) * 60_000 === wall);
  return new Date(valid.length ? Math.min(...valid) : wall - before * 60_000);
}

zonedTimeToUtc(2026, 7, 1, 9, 0, "America/New_York").toISOString();
// "2026-07-01T13:00:00.000Z"  (EDT, UTC-4)
zonedTimeToUtc(2026, 12, 1, 9, 0, "America/New_York").toISOString();
// "2026-12-01T14:00:00.000Z"  (EST, UTC-5)`}</code>
      </pre>
      <p>
        Libraries such as Luxon or date-fns-tz do the same with more options.
        Whatever you use, test it with the DST dates below.
      </p>

      <h2>DST gaps and overlaps</h2>
      <p>
        When clocks go forward, some wall-clock times never happen. When they go
        back, some happen twice. Results from Python&apos;s{" "}
        <code>zoneinfo</code> and the JavaScript function above:
      </p>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Wall-clock time</th>
            <th>What happens</th>
            <th>Result (UTC)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>2026-03-08 02:30, America/New_York</td>
            <td>Does not exist (02:00 jumps to 03:00)</td>
            <td>
              <code>07:30Z</code>, which is 03:30 local
            </td>
          </tr>
          <tr>
            <td>2026-11-01 01:30, America/New_York</td>
            <td>Happens twice</td>
            <td>
              <code>05:30Z</code> (first, EDT); Python gives <code>06:30Z</code>{" "}
              with <code>fold=1</code>
            </td>
          </tr>
          <tr>
            <td>2026-03-29 01:30, Europe/London</td>
            <td>Does not exist</td>
            <td>
              <code>01:30Z</code>, which is 02:30 local
            </td>
          </tr>
          <tr>
            <td>2026-10-25 01:30, Europe/London</td>
            <td>Happens twice</td>
            <td>
              <code>00:30Z</code> (first, BST)
            </td>
          </tr>
          <tr>
            <td>2026-10-04 02:30, Australia/Sydney</td>
            <td>Does not exist</td>
            <td>
              <code>2026-10-03 16:30Z</code>, which is 03:30 local
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        If a user picks a time that does not exist or is ambiguous, it is
        usually better to tell them than to guess silently, for example in a
        scheduling form.
      </p>

      <h2>How to store times</h2>
      <ul>
        <li>
          <strong>Things that happened</strong> (logs, orders, sign-ups): store
          the instant in UTC, as a Unix timestamp, a <code>timestamptz</code>{" "}
          column or an ISO string ending in <code>Z</code>.
        </li>
        <li>
          <strong>Things planned in local time</strong> (a meeting at 09:00 in
          New York next year): store the wall-clock time and the zone name, and
          convert when needed. If the zone&apos;s rules change before the date,
          a UTC value saved today would be wrong.
        </li>
        <li>
          <strong>Display</strong>: convert from UTC to the viewer&apos;s zone
          at the last moment, and show the zone or offset when it matters.
        </li>
      </ul>
      <p>
        To check a timestamp quickly in UTC and your local zone, use the{" "}
        <Link href="/tools/timestamp-converter/">timestamp converter</Link>.
      </p>
    </GuideLayout>
  );
}
