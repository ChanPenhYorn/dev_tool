import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "flutter-datetime-json";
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
        JSON has no date type, so an API sends dates as strings such as{" "}
        <code>&quot;2026-10-28T07:00:00Z&quot;</code> or as numbers such as{" "}
        <code>1793170800</code>. Turning them into a Dart <code>DateTime</code>{" "}
        is one line, but the wrong line gives a <code>FormatException</code>, a
        date in 1970 or a time that is off by your UTC offset. This guide shows
        what each format needs. Every example and error message was run on Dart
        3.13.5 with the machine&apos;s zone set to <code>Asia/Phnom_Penh</code>{" "}
        (UTC+7); the package examples use intl 0.20.3 and json_serializable
        6.15.2.
      </p>

      <h2>Quick lookup</h2>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>The API sends</th>
            <th>Use</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>&quot;2026-10-28T07:00:00Z&quot;</code> or{" "}
              <code>&quot;…+07:00&quot;</code>
            </td>
            <td>
              <code>DateTime.parse(s)</code> (result is UTC)
            </td>
          </tr>
          <tr>
            <td>
              <code>&quot;2026-10-28T14:00:00&quot;</code> (no offset)
            </td>
            <td>
              <code>DateTime.parse(s)</code>, but it is read as local time;
              check what the API means
            </td>
          </tr>
          <tr>
            <td>
              <code>1793170800</code> (seconds)
            </td>
            <td>
              <code>
                DateTime.fromMillisecondsSinceEpoch(s * 1000, isUtc: true)
              </code>
            </td>
          </tr>
          <tr>
            <td>
              <code>1793170800000</code> (milliseconds)
            </td>
            <td>
              <code>DateTime.fromMillisecondsSinceEpoch(ms, isUtc: true)</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>&quot;28/10/2026&quot;</code>
            </td>
            <td>
              <code>DateFormat(&apos;dd/MM/yyyy&apos;).parseUtc(s)</code> from{" "}
              <code>package:intl</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>&quot;Wed, 28 Oct 2026 07:00:00 GMT&quot;</code>
            </td>
            <td>
              <code>HttpDate.parse(s)</code> from <code>dart:io</code>
            </td>
          </tr>
        </tbody>
      </table>

      <h2>ISO 8601 strings: DateTime.parse</h2>
      <p>
        <code>DateTime.parse</code> reads ISO 8601 strings. When the string has{" "}
        <code>Z</code> or an offset, the result is a UTC <code>DateTime</code>{" "}
        for that exact instant:
      </p>
      <pre tabIndex={0}>
        <code>{`DateTime.parse('2026-10-28T07:00:00Z');       // 2026-10-28 07:00:00.000Z
DateTime.parse('2026-10-28T14:00:00+07:00');  // 2026-10-28 07:00:00.000Z
DateTime.parse('2026-10-28 14:00:00');        // a space instead of T also works
DateTime.parse('2026-10-28');                 // midnight, local time`}</code>
      </pre>
      <p>
        Fractions of a second are kept down to microseconds; extra digits are
        dropped, so <code>07:00:00.123456789Z</code> becomes{" "}
        <code>07:00:00.123456Z</code>.
      </p>

      <h2>Strings without an offset are local time</h2>
      <p>
        A string with no <code>Z</code> and no offset is read in the
        device&apos;s time zone. On a phone set to UTC+7:
      </p>
      <pre tabIndex={0}>
        <code>{`final d = DateTime.parse('2026-10-28T14:00:00');
d.isUtc;    // false
d.toUtc();  // 2026-10-28 07:00:00.000Z`}</code>
      </pre>
      <p>
        On a phone in another zone, the same string is a different instant. If
        the backend meant UTC but left out the <code>Z</code>, every user sees a
        time that is off by their own offset. Ask the backend to send{" "}
        <code>Z</code> or an offset. If you cannot change it and you know the
        value is UTC, add the <code>Z</code> yourself before parsing:{" "}
        <code>{"DateTime.parse('${s}Z')"}</code>. The{" "}
        <Link href="/guides/convert-local-time-to-utc/">
          local time to UTC guide
        </Link>{" "}
        explains offsets and zones in more detail.
      </p>

      <h2>FormatException: Invalid date format</h2>
      <p>
        <code>DateTime.parse</code> accepts only ISO 8601-style strings.
        Anything else throws:
      </p>
      <pre tabIndex={0}>
        <code>{`DateTime.parse('28/10/2026');
// FormatException: Invalid date format
// 28/10/2026

DateTime.parse('Wed, 28 Oct 2026 07:00:00 GMT');
// FormatException: Invalid date format
// Wed, 28 Oct 2026 07:00:00 GMT

DateTime.parse('');
// FormatException: Invalid date format`}</code>
      </pre>
      <p>
        The second line of the message is the string that failed, which tells
        you the real format. For a fixed pattern, use <code>DateFormat</code>{" "}
        from <code>package:intl</code>. Its <code>parse</code> returns local
        time and <code>parseUtc</code> returns UTC:
      </p>
      <pre tabIndex={0}>
        <code>{`import 'package:intl/intl.dart';

DateFormat('dd/MM/yyyy').parse('28/10/2026');     // 2026-10-28 00:00:00.000
DateFormat('dd/MM/yyyy').parseUtc('28/10/2026');  // 2026-10-28 00:00:00.000Z

DateFormat('dd/MM/yyyy').parseStrict('2026-10-28');
// FormatException: Trying to read / from 2026-10-28 at 5`}</code>
      </pre>
      <p>
        For the HTTP date format used in headers such as <code>Date</code> and{" "}
        <code>Last-Modified</code>, <code>dart:io</code> has{" "}
        <code>HttpDate.parse</code>, which returns UTC. <code>dart:io</code> is
        not available on Flutter web.
      </p>
      <p>
        If a bad date should not crash the screen, use{" "}
        <code>DateTime.tryParse</code>, which returns <code>null</code> instead
        of throwing.
      </p>

      <h2>Unix timestamps: seconds vs milliseconds</h2>
      <p>
        <code>DateTime.fromMillisecondsSinceEpoch</code> expects milliseconds.
        Passing seconds does not throw; it gives a date in January 1970:
      </p>
      <pre tabIndex={0}>
        <code>{`DateTime.fromMillisecondsSinceEpoch(1793170800, isUtc: true);
// 1970-01-21 18:06:10.800Z  (seconds read as milliseconds)

DateTime.fromMillisecondsSinceEpoch(1793170800 * 1000, isUtc: true);
// 2026-10-28 07:00:00.000Z

// Back to Unix seconds:
date.millisecondsSinceEpoch ~/ 1000;  // 1793170800`}</code>
      </pre>
      <p>
        A current timestamp in seconds has 10 digits and one in milliseconds has
        13. Pass <code>isUtc: true</code> so the value prints the same on every
        device; call <code>toLocal()</code> only for display. To check a number
        by hand, paste it into the{" "}
        <Link href="/tools/timestamp-converter/">timestamp converter</Link>,
        which detects seconds, milliseconds, microseconds and nanoseconds. More
        background:{" "}
        <Link href="/guides/unix-timestamps-explained/">
          Unix timestamps explained
        </Link>
        .
      </p>

      <h2>Sending dates back: toIso8601String</h2>
      <p>
        <code>toIso8601String()</code> writes an offset only for UTC values. A
        local <code>DateTime</code> comes out with no offset at all, so the
        server cannot tell which instant you meant:
      </p>
      <pre tabIndex={0}>
        <code>{`DateTime(2026, 10, 28, 14).toIso8601String();
// 2026-10-28T14:00:00.000     (local, no offset)

DateTime(2026, 10, 28, 14).toUtc().toIso8601String();
// 2026-10-28T07:00:00.000Z`}</code>
      </pre>
      <p>
        Call <code>toUtc()</code> before sending, unless the API explicitly
        wants local wall-clock time.
      </p>

      <h2>DateTime fields in a model</h2>
      <p>
        A plain Dart model, with a required and an optional date, that sends UTC
        back to the server:
      </p>
      <pre tabIndex={0}>
        <code>{`class Order {
  final int id;
  final DateTime createdAt;
  final DateTime? paidAt;

  const Order({required this.id, required this.createdAt, this.paidAt});

  factory Order.fromJson(Map<String, dynamic> json) => Order(
        id: json['id'] as int,
        createdAt: DateTime.parse(json['created_at'] as String),
        paidAt: json['paid_at'] == null
            ? null
            : DateTime.parse(json['paid_at'] as String),
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'created_at': createdAt.toUtc().toIso8601String(),
        'paid_at': paidAt?.toUtc().toIso8601String(),
      };
}`}</code>
      </pre>
      <p>
        With{" "}
        <code>
          {
            '{"id": 1, "created_at": "2026-10-28T14:00:00+07:00", "paid_at": null}'
          }
        </code>
        , <code>createdAt</code> is <code>2026-10-28 07:00:00.000Z</code> and{" "}
        <code>toJson</code> sends{" "}
        <code>&quot;2026-10-28T07:00:00.000Z&quot;</code>.
      </p>
      <p>
        With <code>json_serializable</code>, a <code>DateTime</code> or{" "}
        <code>DateTime?</code> field needs no extra code. The generated{" "}
        <code>fromJson</code> calls <code>DateTime.parse</code> and{" "}
        <code>toJson</code> calls <code>toIso8601String()</code>, so the offset
        rule above still applies: keep the values in UTC. For Unix timestamps,
        use an <code>int</code> field or your own converter.
      </p>
      <p>
        The <Link href="/tools/json-to-dart/">JSON to Dart</Link> generator
        leaves date strings as <code>String</code>, because it cannot tell which
        strings are dates or what the API means by them. Change those fields to{" "}
        <code>DateTime</code> using the patterns on this page.
      </p>

      <h2>Errors that are not about dates</h2>
      <p>
        If the value is not a string at all, the cast fails before{" "}
        <code>DateTime.parse</code> runs:
      </p>
      <pre tabIndex={0}>
        <code>{`DateTime.parse(json['created_at'] as String);
// type 'int' is not a subtype of type 'String' in type cast   (a Unix timestamp)
// type 'Null' is not a subtype of type 'String' in type cast  (missing or null)`}</code>
      </pre>
      <p>
        The first means the API sends a number: use the timestamp code above.
        The second means the key is missing or <code>null</code>: make the field
        nullable. The{" "}
        <Link href="/guides/flutter-json-type-errors/">
          Flutter JSON type errors
        </Link>{" "}
        guide covers the other cast errors.
      </p>

      <h2>Comparing dates</h2>
      <p>
        <code>==</code> on <code>DateTime</code> is true only when both the
        instant and the UTC/local flag match. Use <code>isAtSameMomentAs</code>,{" "}
        <code>isBefore</code> and <code>isAfter</code> to compare instants:
      </p>
      <pre tabIndex={0}>
        <code>{`final a = DateTime.parse('2026-10-28T07:00:00Z');
final b = a.toLocal();

a == b;                  // false
a.isAtSameMomentAs(b);   // true`}</code>
      </pre>
      <p>
        <code>DateTime</code> knows only UTC and the device&apos;s local zone.
        To show a time in another named zone, such as the user&apos;s office,
        you need a time zone database package.
      </p>
    </GuideLayout>
  );
}
