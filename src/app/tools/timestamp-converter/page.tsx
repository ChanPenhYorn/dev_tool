import Link from "next/link";
import { TimestampConverter } from "@/components/tools/TimestampConverter";
import { ToolPage } from "@/components/ToolPage";
import { toolMetadata } from "@/lib/metadata";
import { getTool } from "@/lib/site";

export const metadata = toolMetadata("timestamp-converter");

export default function Page() {
  return (
    <ToolPage
      tool={getTool("timestamp-converter")}
      intro={
        <p>
          Convert Unix or POSIX epoch timestamps to UTC and local dates, or ISO
          8601 dates to timestamps. Seconds, milliseconds, microseconds and
          nanoseconds are detected automatically.
        </p>
      }
      privacy={
        <p>
          Conversions use your browser&apos;s built-in date functions and
          time-zone database. Nothing is uploaded or stored. &quot;Local&quot;
          always means the time zone your device is set to.
        </p>
      }
      docs={
        <>
          <h2>How to use the timestamp converter</h2>
          <ol>
            <li>
              Paste a timestamp into the field above, or type a date into the
              other one. Both directions work at once: change either and the
              other follows.
            </li>
            <li>
              Check the unit. The converter guesses from the number of digits,
              which is right for dates between roughly 1973 and 5138. Outside
              that range, or when the guess is wrong, choose the unit yourself.
            </li>
            <li>
              Read the rows. UTC is the same instant everywhere; the local row
              is the same instant in this device&apos;s time zone. The
              difference between them is the offset, and it changes with
              daylight saving.
            </li>
            <li>
              To turn a date back into a number, type the date instead. The
              seconds value is what a JWT <code>exp</code> claim and most Unix
              APIs expect; the milliseconds value is what{" "}
              <code>Date.now()</code> returns.
            </li>
          </ol>
          <p>
            The <strong>Now</strong> button fills in the current timestamp, so
            you can see both rows before pasting your own.
          </p>

          <h2>Seconds or milliseconds?</h2>
          <p>
            A Unix timestamp counts time since 1970-01-01 00:00:00 UTC.
            Different systems use different units, and mixing them up is the
            most common timestamp bug: a seconds value read as milliseconds
            lands in January 1970, and a milliseconds value read as seconds
            lands tens of thousands of years in the future.
          </p>
          <table tabIndex={0}>
            <thead>
              <tr>
                <th>Unit</th>
                <th>Digits today</th>
                <th>Typical sources</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Seconds</td>
                <td>10</td>
                <td>
                  Unix <code>date +%s</code>, PHP <code>time()</code>, Python{" "}
                  <code>int(time.time())</code>, JWT claims
                </td>
              </tr>
              <tr>
                <td>Milliseconds</td>
                <td>13</td>
                <td>
                  JavaScript <code>Date.now()</code>, Java{" "}
                  <code>System.currentTimeMillis()</code>
                </td>
              </tr>
              <tr>
                <td>Microseconds</td>
                <td>16</td>
                <td>PostgreSQL internals, some tracing systems</td>
              </tr>
              <tr>
                <td>Nanoseconds</td>
                <td>19</td>
                <td>
                  Go <code>time.Now().UnixNano()</code>, OpenTelemetry, InfluxDB
                </td>
              </tr>
            </tbody>
          </table>
          <p>
            <strong>Auto-detect</strong> picks the unit from the number of
            digits, which is reliable for dates between roughly 1973 and 5138.
            For older dates, or if the guess is wrong, choose the unit
            explicitly. JavaScript dates have millisecond precision, so
            microsecond and nanosecond input is truncated to milliseconds (the
            integer part is handled exactly, without floating-point rounding).
          </p>

          <h2>POSIX timestamp vs Unix timestamp</h2>
          <p>
            A <strong>POSIX timestamp</strong> is the same number as a{" "}
            <strong>Unix timestamp</strong>: seconds since{" "}
            <code>1970-01-01 00:00:00 UTC</code>. POSIX time comes from the
            POSIX standard (IEEE Std 1003.1); Unix time is the everyday name,
            and epoch time refers to the starting point. The names are
            interchangeable, but the unit is not: POSIX time counts seconds,
            while JavaScript and many APIs use milliseconds. A millisecond value
            is a Unix timestamp in milliseconds, not a POSIX timestamp.
          </p>
          <p>
            POSIX time also ignores leap seconds, so every day is exactly 86,400
            seconds. That matches the converter above, which rejects a seconds
            field of <code>60</code>. For the full definition and examples, see{" "}
            <Link href="/guides/unix-timestamps-explained/">
              Unix timestamps explained
            </Link>
            .
          </p>

          <h2>UTC and local time</h2>
          <p>
            A timestamp identifies one instant; it has no time zone. Time zones
            only matter when you display it. This tool shows the instant in UTC
            and in your device&apos;s time zone, labelled with the zone name and
            offset.
          </p>
          <p>
            When converting a date to a timestamp, an explicit offset (
            <code>Z</code>, <code>+07:00</code>, <code>-0530</code>) always
            wins. If you leave it out, choose whether the date should be read as
            UTC or as local time. Only ISO 8601-style input is accepted, because
            other formats such as <code>03/04/2024</code> are ambiguous and
            parsed differently by different browsers.
          </p>

          <h2>Getting timestamps in code</h2>
          <pre tabIndex={0}>
            <code>{`// JavaScript
Math.floor(Date.now() / 1000)          // seconds
new Date(1700000000 * 1000).toISOString() // "2023-11-14T22:13:20.000Z"

# Python
import time, datetime
int(time.time())
datetime.datetime.fromtimestamp(1700000000, tz=datetime.timezone.utc)

# Shell (GNU date; on macOS use: date -u -r 1700000000)
date +%s
date -u -d @1700000000`}</code>
          </pre>

          <h2>Edge cases</h2>
          <ul>
            <li>
              Negative timestamps represent dates before 1970 and are supported.
            </li>
            <li>
              Unix time ignores leap seconds; every day is exactly 86,400
              seconds. A seconds field of <code>60</code> is therefore rejected.
            </li>
            <li>
              The &quot;Relative&quot; value (&quot;3 hours ago&quot;) is
              approximate: months are treated as 30 days and years as 365 days.
            </li>
            <li>
              Signed 32-bit seconds overflow on 2038-01-19 at 03:14:07 UTC (
              <code>2147483647</code>). Systems still storing time in 32-bit
              integers will fail after that point.
            </li>
          </ul>
          <p>
            More background:{" "}
            <Link href="/guides/unix-timestamps-explained/">
              Unix timestamps explained
            </Link>
            . For Flutter and Dart, see{" "}
            <Link href="/guides/flutter-datetime-json/">
              parse DateTime from JSON
            </Link>
            .
          </p>
        </>
      }
    >
      <TimestampConverter />
    </ToolPage>
  );
}
