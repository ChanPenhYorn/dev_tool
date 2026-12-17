import Link from "next/link";
import { GuideFaq } from "@/components/GuideFaq";
import { GuideLayout } from "@/components/GuideLayout";
import { guideMetadata } from "@/lib/metadata";

const SLUG = "unix-timestamps-explained";

export const metadata = guideMetadata(SLUG);

export default function Page() {
  return (
    <GuideLayout slug={SLUG}>
      <h2>What is a Unix timestamp?</h2>
      <p>
        A Unix timestamp (also called epoch time or POSIX time) is the number of
        seconds that have elapsed since <strong>1970-01-01 00:00:00 UTC</strong>
        , not counting leap seconds. It is a single number that identifies an
        instant, with no time zone attached, which makes it ideal for storing
        and comparing times across systems.
      </p>

      <h2>Unix time, POSIX time and epoch time</h2>
      <p>
        These are three names for the same number. <strong>POSIX time</strong>{" "}
        comes from the POSIX standard (IEEE Std 1003.1), which defines
        &quot;seconds since the Epoch&quot; with every day counted as exactly
        86,400 seconds. <strong>Unix time</strong> is the everyday name, because
        Unix systems introduced it, and <strong>epoch time</strong> refers to
        the starting point, the Unix epoch of 1970-01-01 00:00:00 UTC. A
        &quot;POSIX timestamp&quot;, a &quot;Unix timestamp&quot; and an
        &quot;epoch timestamp&quot; are interchangeable; what differs between
        systems is the unit, covered below.
      </p>
      <p>
        <strong>Unix time vs UTC:</strong> UTC is the time standard that clocks
        and dates are based on; Unix time is a count of seconds measured from a
        moment defined in UTC. Converting a Unix timestamp gives a UTC date and
        time directly, with no offset to apply. The one difference is that Unix
        time skips leap seconds, so it is not an exact count of the seconds that
        physically elapsed since 1970 (see the last section).
      </p>
      <h3>Unix timestamp examples</h3>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Timestamp (seconds)</th>
            <th>UTC date and time</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>0</code>
            </td>
            <td>
              <code>1970-01-01T00:00:00Z</code>
            </td>
            <td>The Unix epoch</td>
          </tr>
          <tr>
            <td>
              <code>-1</code>
            </td>
            <td>
              <code>1969-12-31T23:59:59Z</code>
            </td>
            <td>Negative values are dates before 1970</td>
          </tr>
          <tr>
            <td>
              <code>1000000000</code>
            </td>
            <td>
              <code>2001-09-09T01:46:40Z</code>
            </td>
            <td>The first 10-digit timestamp</td>
          </tr>
          <tr>
            <td>
              <code>1700000000</code>
            </td>
            <td>
              <code>2023-11-14T22:13:20Z</code>
            </td>
            <td>Used in the examples below</td>
          </tr>
          <tr>
            <td>
              <code>2147483647</code>
            </td>
            <td>
              <code>2038-01-19T03:14:07Z</code>
            </td>
            <td>Largest signed 32-bit value</td>
          </tr>
        </tbody>
      </table>
      <p>
        The same instant in milliseconds is <code>1700000000000</code>, and{" "}
        <code>1700000000123</code> is <code>2023-11-14T22:13:20.123Z</code>.
        These values were produced with JavaScript (Node.js 24) and Python 3.9
        and agree in both.
      </p>

      <h2>A timestamp has no time zone</h2>
      <p>
        <code>1700000000</code> is the same instant everywhere on Earth. Time
        zones only appear when you convert it into a human-readable date:
      </p>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Zone</th>
            <th>1700000000 displayed as</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>UTC</td>
            <td>
              <code>2023-11-14 22:13:20</code>
            </td>
          </tr>
          <tr>
            <td>Asia/Phnom_Penh (UTC+7)</td>
            <td>
              <code>2023-11-15 05:13:20</code>
            </td>
          </tr>
          <tr>
            <td>America/New_York (UTC−5 in November)</td>
            <td>
              <code>2023-11-14 17:13:20</code>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        So the question &quot;which time zone is this timestamp in?&quot; has no
        answer. The real questions are which <em>unit</em> it uses, and which
        zone you want to <em>display</em> it in.
      </p>

      <h2>Seconds, milliseconds, microseconds, nanoseconds</h2>
      <p>
        The original Unix definition uses seconds, but many platforms use finer
        units. You can usually tell them apart by the number of digits for
        present-day dates:
      </p>
      <ul>
        <li>
          <strong>10 digits</strong> — seconds (<code>1700000000</code>)
        </li>
        <li>
          <strong>13 digits</strong> — milliseconds (<code>1700000000000</code>
          ), used by JavaScript and Java
        </li>
        <li>
          <strong>16 digits</strong> — microseconds
        </li>
        <li>
          <strong>19 digits</strong> — nanoseconds, used by Go and many
          observability tools
        </li>
      </ul>
      <p>
        Getting the unit wrong produces dates that are obviously off, which is a
        useful diagnostic:
      </p>
      <ul>
        <li>
          A date in <strong>January 1970</strong> usually means a seconds value
          was treated as milliseconds.
        </li>
        <li>
          A date tens of thousands of years in the future (or an &quot;Invalid
          Date&quot;) usually means a milliseconds value was treated as seconds.
        </li>
      </ul>
      <p>
        The <Link href="/tools/timestamp-converter/">timestamp converter</Link>{" "}
        detects the unit from the digit count and lets you override it.
      </p>

      <h2>Converting correctly in common languages</h2>
      <h3>JavaScript</h3>
      <pre tabIndex={0}>
        <code>{`// Current time
Date.now();                          // milliseconds
Math.floor(Date.now() / 1000);       // seconds

// Timestamp (seconds) to date
const d = new Date(1700000000 * 1000);
d.toISOString();                     // "2023-11-14T22:13:20.000Z"  (always UTC)
d.toLocaleString("en-US", { timeZone: "Asia/Phnom_Penh" }); // a specific zone

// Date string to timestamp: include an offset!
Date.parse("2023-11-14T22:13:20Z") / 1000;   // 1700000000`}</code>
      </pre>
      <p>
        Be careful with ISO strings that lack an offset:{" "}
        <code>new Date(&quot;2023-11-14&quot;)</code> is treated as UTC, but{" "}
        <code>new Date(&quot;2023-11-14T10:00&quot;)</code> is treated as local
        time. Always include <code>Z</code> or an explicit offset when the zone
        matters.
      </p>

      <h3>Python</h3>
      <pre tabIndex={0}>
        <code>{`import time
from datetime import datetime, timezone

int(time.time())                                         # seconds

datetime.fromtimestamp(1700000000, tz=timezone.utc)
# datetime.datetime(2023, 11, 14, 22, 13, 20, tzinfo=datetime.timezone.utc)

datetime(2023, 11, 14, 22, 13, 20, tzinfo=timezone.utc).timestamp()
# 1700000000.0`}</code>
      </pre>
      <p>
        Avoid <code>datetime.utcfromtimestamp()</code> and{" "}
        <code>datetime.utcnow()</code>: they return &quot;naive&quot; datetimes
        without a time zone, which are easy to misinterpret later, and both are
        deprecated since Python 3.12.
      </p>

      <h3>SQL</h3>
      <pre tabIndex={0}>
        <code>{`-- PostgreSQL
SELECT to_timestamp(1700000000);                -- timestamptz
SELECT extract(epoch FROM now())::bigint;       -- seconds

-- MySQL
SELECT FROM_UNIXTIME(1700000000);               -- in the session time zone
SELECT UNIX_TIMESTAMP();`}</code>
      </pre>

      <h3>Shell</h3>
      <pre tabIndex={0}>
        <code>{`date +%s                     # current time in seconds
date -u -d @1700000000       # GNU/Linux
date -u -r 1700000000        # macOS / BSD`}</code>
      </pre>

      <h2>Timestamps in JWTs and APIs</h2>
      <p>
        JWT claims such as <code>exp</code>, <code>iat</code> and{" "}
        <code>nbf</code> are defined in seconds. A classic bug is comparing{" "}
        <code>exp</code> with JavaScript&apos;s <code>Date.now()</code>, which
        is in milliseconds, so every token appears to have expired in 1970.
        Divide by 1000 first. The{" "}
        <Link href="/tools/jwt-decoder/">JWT decoder</Link> shows these claims
        as readable dates.
      </p>

      <h2>Leap seconds and the year 2038</h2>
      <p>
        Unix time assumes every day has exactly 86,400 seconds, so leap seconds
        are not counted; during a leap second systems either repeat a second or
        &quot;smear&quot; the extra time across a longer period. For most
        applications this is invisible.
      </p>
      <p>
        The year-2038 problem is more practical. A signed 32-bit integer can
        hold up to <code>2147483647</code>, which is 2038-01-19 03:14:07 UTC.
        Systems that still store seconds in 32-bit fields will overflow after
        that. Use 64-bit integers (or your database&apos;s native timestamp
        type) for anything that may need to represent dates beyond 2038 —
        including expiry dates set decades in advance.
      </p>

      <h2>Checklist</h2>
      <ul>
        <li>
          Store instants as UTC timestamps or timezone-aware types; convert to
          local time only for display. The{" "}
          <Link href="/guides/convert-local-time-to-utc/">
            local time to UTC guide
          </Link>{" "}
          covers the offsets and DST cases.
        </li>
        <li>
          Document the unit (seconds or milliseconds) in your API and field
          names, e.g. <code>created_at_ms</code>.
        </li>
        <li>
          Always include an offset when serialising dates as strings (ISO 8601
          with <code>Z</code> or <code>+07:00</code>).
        </li>
        <li>Use 64-bit integers for timestamps.</li>
      </ul>
      <GuideFaq slug={SLUG} />
    </GuideLayout>
  );
}
