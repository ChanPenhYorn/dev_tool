// Generates a JSON Schema from sample JSON. Pure and local.
//
// Like the JSON to Dart generator, number types are read from the source
// text rather than from JSON.parse: `1` is an integer and `1.0` or `1e3` is a
// number, because JavaScript parses all three to the same value. Every value
// in every array is merged, so the schema accepts each sample it was built
// from.

export type SchemaDraft = "2020-12" | "draft-07";
export type RequiredMode = "inferred" | "none";

export interface SchemaOptions {
  draft: SchemaDraft;
  /** Root "title"; left out when blank. */
  title: string;
  /** "inferred": keys present in every sample object. "none": no "required". */
  required: RequiredMode;
  /** Set "additionalProperties": false on objects that have keys. */
  noAdditional: boolean;
  /** Add "format" when every string at a location matches one strict pattern. */
  formats: boolean;
  /** Copy up to three distinct primitive values per location into "examples". */
  examples: boolean;
}

export const DEFAULT_SCHEMA_OPTIONS: SchemaOptions = {
  draft: "2020-12",
  title: "",
  required: "inferred",
  noAdditional: false,
  formats: false,
  examples: false,
};

export const SCHEMA_URI: Record<SchemaDraft, string> = {
  "2020-12": "https://json-schema.org/draft/2020-12/schema",
  "draft-07": "http://json-schema.org/draft-07/schema#",
};

export type SchemaResult =
  { ok: true; schema: string } | { ok: false; error: string };

// ---- Inferred shape ------------------------------------------------------

type Kind =
  "object" | "array" | "string" | "integer" | "number" | "boolean" | "null";

/** Output order of the "type" keyword. */
const KIND_ORDER: Kind[] = [
  "object",
  "array",
  "string",
  "number",
  "integer",
  "boolean",
  "null",
];

export type StringFormat = "date-time" | "date" | "uuid" | "email" | "uri";

interface Prop {
  shape: Shape;
  /** Number of sample objects that contained this key. */
  count: number;
}

interface Shape {
  kinds: Set<Kind>;
  /** Merged schema of all array items; null while no item has been seen. */
  items: Shape | null;
  props: Map<string, Prop>;
  /** Number of sample objects merged into this shape. */
  objects: number;
  /** Shared string format: undefined before any string, null if none fits. */
  format: StringFormat | null | undefined;
  /** Distinct primitive values, at most MAX_EXAMPLES. */
  examples: Map<string, string | number | boolean>;
}

const MAX_EXAMPLES = 3;

const empty = (): Shape => ({
  kinds: new Set(),
  items: null,
  props: new Map(),
  objects: 0,
  format: undefined,
  examples: new Map(),
});

function addExample(s: Shape, value: string | number | boolean) {
  const key = `${typeof value}:${String(value)}`;
  if (s.examples.size < MAX_EXAMPLES && !s.examples.has(key))
    s.examples.set(key, value);
}

function mergeFormat(
  a: StringFormat | null | undefined,
  b: StringFormat | null | undefined,
): StringFormat | null | undefined {
  if (a === undefined) return b;
  if (b === undefined) return a;
  return a === b ? a : null;
}

function merge(a: Shape, b: Shape): Shape {
  const out = empty();
  for (const k of a.kinds) out.kinds.add(k);
  for (const k of b.kinds) out.kinds.add(k);
  out.items =
    a.items && b.items ? merge(a.items, b.items) : (a.items ?? b.items);
  out.objects = a.objects + b.objects;
  for (const [key, p] of a.props) out.props.set(key, p);
  for (const [key, p] of b.props) {
    const prev = out.props.get(key);
    out.props.set(
      key,
      prev
        ? { shape: merge(prev.shape, p.shape), count: prev.count + p.count }
        : p,
    );
  }
  out.format = mergeFormat(a.format, b.format);
  for (const v of a.examples.values()) addExample(out, v);
  for (const v of b.examples.values()) addExample(out, v);
  return out;
}

// ---- String formats ------------------------------------------------------

const daysIn = (y: number, m: number) =>
  m === 2
    ? (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
      ? 29
      : 28
    : [4, 6, 9, 11].includes(m)
      ? 30
      : 31;

function validDate(y: string, m: string, d: string): boolean {
  const month = Number(m);
  const day = Number(d);
  return month >= 1 && month <= 12 && day >= 1 && day <= daysIn(+y, month);
}

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
// RFC 3339 date-time with a "T" separator and a required offset. Leap
// seconds (:60) are not detected.
const DATE_TIME =
  /^(\d{4})-(\d{2})-(\d{2})[Tt]([01]\d|2[0-3]):([0-5]\d):([0-5]\d)(\.\d+)?([Zz]|[+-]([01]\d|2[0-3]):[0-5]\d)$/;
const UUID =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
// Dot-atom local part and a domain of at least two DNS labels.
const LABEL = "[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?";
const ATOM = "[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+";
const EMAIL = new RegExp(`^${ATOM}(?:\\.${ATOM})*@${LABEL}(?:\\.${LABEL})+$`);
// Only absolute http(s) URLs with a DNS host name, written with RFC 3986
// characters (path, query and fragment).
const PCHAR = "(?:[A-Za-z0-9\\-._~!$&'()*+,;=:@]|%[0-9A-Fa-f]{2})";
const URI = new RegExp(
  `^https?://${LABEL}(?:\\.${LABEL})*(?::\\d{1,5})?` +
    `(?:/${PCHAR}*)*(?:\\?(?:${PCHAR}|[/?])*)?(?:#(?:${PCHAR}|[/?])*)?$`,
);

/** The strict format a string matches, if any. */
export function detectFormat(s: string): StringFormat | null {
  let m = DATE_TIME.exec(s);
  if (m) return validDate(m[1], m[2], m[3]) ? "date-time" : null;
  m = DATE.exec(s);
  if (m) return validDate(m[1], m[2], m[3]) ? "date" : null;
  if (UUID.test(s)) return "uuid";
  if (s.length <= 254 && EMAIL.test(s)) return "email";
  if (URI.test(s)) return "uri";
  return null;
}

// ---- Scanner -------------------------------------------------------------

const NUMBER = /-?\d+(\.\d+)?([eE][+-]?\d+)?/y;

/** Builds the shape of well-formed JSON text in one pass. */
function scan(text: string): Shape {
  let i = 0;
  const ws = () => {
    while (i < text.length && " \t\n\r".includes(text[i])) i++;
  };
  const str = (): string => {
    const start = i++;
    while (text[i] !== '"') i += text[i] === "\\" ? 2 : 1;
    i++;
    return JSON.parse(text.slice(start, i)) as string;
  };
  const value = (): Shape => {
    ws();
    const s = empty();
    const c = text[i];
    if (c === "{") {
      i++;
      s.kinds.add("object");
      s.objects = 1;
      ws();
      if (text[i] === "}") {
        i++;
        return s;
      }
      for (;;) {
        ws();
        const key = str();
        ws();
        i++; // :
        // A repeated key keeps its last value, as JSON.parse does.
        s.props.set(key, { shape: value(), count: 1 });
        ws();
        if (text[i++] === "}") return s;
      }
    }
    if (c === "[") {
      i++;
      s.kinds.add("array");
      ws();
      if (text[i] === "]") {
        i++;
        return s;
      }
      for (;;) {
        const item = value();
        s.items = s.items ? merge(s.items, item) : item;
        ws();
        if (text[i++] === "]") return s;
      }
    }
    if (c === '"') {
      const v = str();
      s.kinds.add("string");
      s.format = detectFormat(v);
      addExample(s, v);
      return s;
    }
    if (text.startsWith("true", i) || text.startsWith("false", i)) {
      i += c === "t" ? 4 : 5;
      s.kinds.add("boolean");
      addExample(s, c === "t");
      return s;
    }
    if (text.startsWith("null", i)) {
      i += 4;
      s.kinds.add("null");
      return s;
    }
    NUMBER.lastIndex = i;
    const m = NUMBER.exec(text);
    if (!m) throw new Error(`Unexpected character at offset ${i}.`);
    i += m[0].length;
    s.kinds.add(m[1] || m[2] ? "number" : "integer");
    // 1e400 parses to Infinity, which JSON cannot represent as an example.
    const n = Number(m[0]);
    if (Number.isFinite(n)) addExample(s, n);
    return s;
  };
  return value();
}

// ---- Output --------------------------------------------------------------

type Json = { [key: string]: unknown };

/** An object without a prototype, so keys like "__proto__" stay plain keys. */
const dict = (): Json => Object.create(null) as Json;

function toSchema(s: Shape, o: SchemaOptions): Json {
  const out = dict();
  const kinds = KIND_ORDER.filter(
    (k) => s.kinds.has(k) && !(k === "integer" && s.kinds.has("number")),
  );
  if (kinds.length === 1) out.type = kinds[0];
  else if (kinds.length > 1) out.type = kinds;

  if (s.kinds.has("string") && o.formats && s.format) {
    // "uuid" is a format from draft 2019-09 onwards.
    if (!(s.format === "uuid" && o.draft === "draft-07")) out.format = s.format;
  }
  if (s.kinds.has("object") && s.props.size > 0) {
    const props = dict();
    for (const [key, p] of s.props) props[key] = toSchema(p.shape, o);
    out.properties = props;
    if (o.required === "inferred") {
      const req = [...s.props]
        .filter(([, p]) => p.count === s.objects)
        .map(([key]) => key);
      if (req.length > 0) out.required = req;
    }
    if (o.noAdditional) out.additionalProperties = false;
  }
  if (s.kinds.has("array")) out.items = s.items ? toSchema(s.items, o) : {};
  if (o.examples && s.examples.size > 0)
    out.examples = [...s.examples.values()];
  return out;
}

export function generateSchema(
  text: string,
  options: SchemaOptions = DEFAULT_SCHEMA_OPTIONS,
): SchemaResult {
  try {
    JSON.parse(text);
  } catch (err) {
    return { ok: false, error: `Invalid JSON: ${(err as Error).message}` };
  }
  let shape: Shape;
  try {
    shape = scan(text);
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof RangeError
          ? "The JSON is nested too deeply to analyse."
          : (err as Error).message,
    };
  }
  const head = dict();
  head.$schema = SCHEMA_URI[options.draft];
  const title = options.title.trim();
  if (title !== "") head.title = title;
  try {
    const schema = Object.assign(head, toSchema(shape, options));
    return { ok: true, schema: JSON.stringify(schema, null, 2) + "\n" };
  } catch (err) {
    if (!(err instanceof RangeError)) throw err;
    return { ok: false, error: "The JSON is nested too deeply to analyse." };
  }
}
