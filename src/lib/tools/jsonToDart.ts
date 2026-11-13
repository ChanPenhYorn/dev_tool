// Generates null-safe Dart model classes from sample JSON. Pure and local.
//
// Types are inferred from the source text, not from JSON.parse, because
// JavaScript loses the int/double distinction (`1.0` parses to 1) while
// Dart's jsonDecode keeps it. Callers validate the input with parseJson first;
// the scanner here assumes well-formed JSON.

export type DartStyle = "plain" | "json_serializable" | "freezed";

export interface DartOptions {
  rootName: string;
  style: DartStyle;
  /** Make every field nullable, for APIs that may omit or null any value. */
  allNullable: boolean;
}

export type DartResult =
  { ok: true; code: string; classCount: number } | { ok: false; error: string };

// ---- Scanner -------------------------------------------------------------

type Node =
  | { k: "null" }
  | { k: "bool" }
  | { k: "int" }
  | { k: "double" }
  | { k: "string" }
  | { k: "array"; items: Node[] }
  | { k: "object"; entries: Map<string, Node> };

const INT64_MAX = BigInt("9223372036854775807");

export function scanJson(text: string): Node {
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
  const value = (): Node => {
    ws();
    const c = text[i];
    if (c === "{") {
      i++;
      const entries = new Map<string, Node>();
      ws();
      if (text[i] === "}") {
        i++;
        return { k: "object", entries };
      }
      for (;;) {
        ws();
        const key = str();
        ws();
        i++; // :
        entries.set(key, value());
        ws();
        if (text[i++] === "}") return { k: "object", entries };
      }
    }
    if (c === "[") {
      i++;
      const items: Node[] = [];
      ws();
      if (text[i] === "]") {
        i++;
        return { k: "array", items };
      }
      for (;;) {
        items.push(value());
        ws();
        if (text[i++] === "]") return { k: "array", items };
      }
    }
    if (c === '"') {
      str();
      return { k: "string" };
    }
    if (text.startsWith("true", i) || text.startsWith("false", i)) {
      i += c === "t" ? 4 : 5;
      return { k: "bool" };
    }
    if (text.startsWith("null", i)) {
      i += 4;
      return { k: "null" };
    }
    const m = /^-?\d+(\.\d+)?([eE][+-]?\d+)?/.exec(text.slice(i, i + 400));
    if (!m) throw new Error(`Unexpected character at offset ${i}.`);
    i += m[0].length;
    // Dart's jsonDecode returns a double for fractions, exponents and
    // integers that do not fit in 64 bits.
    const isInt =
      !m[1] &&
      !m[2] &&
      BigInt(m[0]) <= INT64_MAX &&
      BigInt(m[0]) >= -INT64_MAX - BigInt(1);
    return { k: isInt ? "int" : "double" };
  };
  return value();
}

// ---- Type inference ------------------------------------------------------

type T =
  | { k: "unknown" } // only null or nothing seen
  | { k: "bool" | "int" | "double" | "string" | "dynamic" }
  | { k: "list"; item: Shape }
  | { k: "object"; samples: number; fields: Map<string, Field> };

interface Shape {
  t: T;
  nullable: boolean;
}

interface Field {
  shape: Shape;
  /** Number of object samples that contained this key. */
  count: number;
}

const UNKNOWN: Shape = { t: { k: "unknown" }, nullable: false };

function infer(node: Node): Shape {
  switch (node.k) {
    case "null":
      return { t: { k: "unknown" }, nullable: true };
    case "array":
      return {
        t: { k: "list", item: node.items.map(infer).reduce(merge, UNKNOWN) },
        nullable: false,
      };
    case "object": {
      const fields = new Map<string, Field>();
      for (const [key, child] of node.entries)
        fields.set(key, { shape: infer(child), count: 1 });
      return { t: { k: "object", samples: 1, fields }, nullable: false };
    }
    default:
      return { t: { k: node.k }, nullable: false };
  }
}

function merge(a: Shape, b: Shape): Shape {
  return { t: mergeType(a.t, b.t), nullable: a.nullable || b.nullable };
}

function mergeType(a: T, b: T): T {
  if (a.k === "unknown") return b;
  if (b.k === "unknown") return a;
  if (a.k === "list" && b.k === "list")
    return { k: "list", item: merge(a.item, b.item) };
  if (a.k === "object" && b.k === "object") {
    const fields = new Map<string, Field>();
    for (const [key, f] of a.fields) fields.set(key, f);
    for (const [key, f] of b.fields) {
      const prev = fields.get(key);
      fields.set(
        key,
        prev
          ? { shape: merge(prev.shape, f.shape), count: prev.count + f.count }
          : f,
      );
    }
    return { k: "object", samples: a.samples + b.samples, fields };
  }
  if (a.k === b.k) return a;
  if (
    (a.k === "int" && b.k === "double") ||
    (a.k === "double" && b.k === "int")
  )
    return { k: "double" };
  return { k: "dynamic" };
}

// ---- Naming --------------------------------------------------------------

const RESERVED = new Set(
  (
    "abstract as assert async await base break case catch class const continue " +
    "covariant default deferred do dynamic else enum export extends extension " +
    "external factory false final finally for Function get hide if implements " +
    "import in interface is late library mixin new null of on operator part " +
    "required rethrow return sealed set show static super switch sync this " +
    "throw true try type typedef var void when while with yield"
  ).split(" "),
);

/** Members every Dart class already has, plus the generated ones. */
const MEMBER_NAMES = new Set([
  "hashCode",
  "runtimeType",
  "toString",
  "noSuchMethod",
  // Lower-case core types; a field with one of these names hides the type.
  "bool",
  "double",
  "int",
  "num",
  "toJson",
  "fromJson",
  // Names the generated code (freezed in particular) calls unqualified; a
  // field with one of them hides it and the build fails.
  "copyWith",
  "freezed",
  "identical",
  "override",
  "pragma",
]);

/** Core types a generated class must not shadow. */
const CORE_TYPES = new Set([
  "bool",
  "double",
  "Duration",
  "DateTime",
  "dynamic",
  "Error",
  "Function",
  "int",
  "Iterable",
  "JsonKey",
  "JsonSerializable",
  "List",
  "Map",
  "Never",
  "Null",
  "num",
  "Object",
  "Record",
  "Set",
  "String",
  "Symbol",
  "Type",
  "Uri",
]);

function words(key: string): string[] {
  return key
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .split(/[^A-Za-z0-9]+/)
    .filter((w) => w !== "");
}

const cap = (w: string) => w[0].toUpperCase() + w.slice(1).toLowerCase();

export function toFieldName(key: string): string {
  const ws = words(key);
  let name =
    ws.length === 0
      ? "field"
      : ws[0].toLowerCase() + ws.slice(1).map(cap).join("");
  if (/^\d/.test(name)) name = `field${name}`;
  if (RESERVED.has(name) || MEMBER_NAMES.has(name)) name = `${name}Value`;
  return name;
}

export function toClassName(key: string): string {
  let name = words(key).map(cap).join("");
  if (name === "") name = "Item";
  if (/^\d/.test(name)) name = `Model${name}`;
  if (CORE_TYPES.has(name) || RESERVED.has(name)) name = `${name}Model`;
  return name;
}

/** Naive English singular for naming list item classes. */
export function singular(name: string): string {
  if (/(news|series|species)$/i.test(name)) return name;
  if (/ies$/i.test(name) && name.length > 3) return name.slice(0, -3) + "y";
  if (/(ss|us|is)$/i.test(name)) return name;
  if (/(ss|us|ch|sh|x|z)es$/i.test(name)) return name.slice(0, -2);
  if (/s$/i.test(name) && name.length > 1) return name.slice(0, -1);
  return name;
}

function dartString(s: string): string {
  return (
    "'" +
    s.replace(/[\\'$\n\r\t]/g, (c) =>
      c === "\n" ? "\\n" : c === "\r" ? "\\r" : c === "\t" ? "\\t" : "\\" + c,
    ) +
    "'"
  );
}

function snakeCase(name: string): string {
  return words(name)
    .map((w) => w.toLowerCase())
    .join("_");
}

// ---- Code generation -----------------------------------------------------

interface DartField {
  key: string;
  name: string;
  shape: Shape;
}

interface DartClass {
  name: string;
  fields: DartField[];
}

/** An object with at least one key becomes a class; `{}` stays a Map. */
const isClass = (t: T): t is Extract<T, { k: "object" }> =>
  t.k === "object" && t.fields.size > 0;

export function generateDart(text: string, options: DartOptions): DartResult {
  let root: Shape;
  try {
    root = infer(scanJson(text));
  } catch (err) {
    return { ok: false, error: (err as Error).message };
  }
  let t = root.t;
  while (t.k === "list") t = t.item.t;
  if (!isClass(t))
    return {
      ok: false,
      error:
        "The root value must be an object, or an array of objects, with at least one key.",
    };

  const classes: DartClass[] = [];
  const used = new Set<string>();
  const classOf = new Map<T, string>();

  // freezed generates `_$<Name>CopyWith`, so `Root` and `RootCopyWith` would
  // collide; each claimed name also reserves its CopyWith form.
  const taken = (name: string) => used.has(name) || used.has(`${name}CopyWith`);
  const claim = (base: string) => {
    let name = base;
    for (let n = 2; taken(name); n++) name = `${base}${n}`;
    used.add(name);
    used.add(`${name}CopyWith`);
    return name;
  };

  // Breadth-first, so a shallower key gets the plain name ("Page") and a
  // deeper key with the same name gets the suffix ("Page2").
  const rootName = options.rootName.trim() || "Root";
  // A valid PascalCase root name is kept as typed, e.g. "HTTPResponse".
  const keepRoot =
    /^[A-Z][A-Za-z0-9]*$/.test(rootName) &&
    !CORE_TYPES.has(rootName) &&
    !RESERVED.has(rootName);
  const queue: [Shape, string][] = [[{ t, nullable: false }, rootName]];
  for (let next = queue.shift(); next; next = queue.shift()) {
    let [shape, hint] = next;
    while (shape.t.k === "list") {
      shape = shape.t.item;
      hint = singular(hint);
    }
    const s = shape.t;
    if (!isClass(s)) continue;
    const base =
      classes.length === 0 && keepRoot ? rootName : toClassName(hint);
    const cls: DartClass = { name: claim(base), fields: [] };
    classOf.set(s, cls.name);
    classes.push(cls);
    const names = new Set<string>();
    for (const [key, f] of s.fields) {
      let name = toFieldName(key);
      const base = name;
      for (let n = 2; names.has(name); n++) name = `${base}${n}`;
      names.add(name);
      const nullable =
        options.allNullable || f.shape.nullable || f.count < s.samples;
      cls.fields.push({ key, name, shape: { t: f.shape.t, nullable } });
      queue.push([f.shape, key]);
    }
  }

  const typeOf = (shape: Shape): string => {
    const s = shape.t;
    let base: string;
    switch (s.k) {
      case "unknown":
      case "dynamic":
        return "dynamic";
      case "bool":
        base = "bool";
        break;
      case "int":
        base = "int";
        break;
      case "double":
        base = "double";
        break;
      case "string":
        base = "String";
        break;
      case "list":
        base = `List<${typeOf(s.item)}>`;
        break;
      case "object":
        base = classOf.get(s) ?? "Map<String, dynamic>";
        break;
    }
    return shape.nullable ? `${base}?` : base;
  };

  const out = classes.map((c) =>
    options.style === "plain"
      ? plainClass(c, typeOf, classOf)
      : options.style === "freezed"
        ? freezedClass(c, typeOf)
        : serializableClass(c, typeOf),
  );

  const file = snakeCase(classes[0].name);
  const header =
    options.style === "plain"
      ? []
      : options.style === "freezed"
        ? [
            "import 'package:freezed_annotation/freezed_annotation.dart';",
            "",
            `part '${file}.freezed.dart';`,
            `part '${file}.g.dart';`,
            "",
          ]
        : [
            "import 'package:json_annotation/json_annotation.dart';",
            "",
            `part '${file}.g.dart';`,
            "",
          ];
  return {
    ok: true,
    code: [...header, out.join("\n\n")].join("\n") + "\n",
    classCount: classes.length,
  };
}

function constructor(c: DartClass): string {
  const params = c.fields.map(
    (f) => `    ${f.shape.nullable ? "" : "required "}this.${f.name},`,
  );
  return [`  const ${c.name}({`, ...params, "  });"].join("\n");
}

function plainClass(
  c: DartClass,
  typeOf: (s: Shape) => string,
  classOf: Map<T, string>,
): string {
  /** Expression converting the decoded value `src` to the Dart type. */
  const fromExpr = (shape: Shape, src: string, depth: number): string => {
    const s = shape.t;
    const q = shape.nullable ? "?" : "";
    switch (s.k) {
      case "unknown":
      case "dynamic":
        return src;
      case "double":
        return `(${src} as num${q})${q}.toDouble()`;
      case "list": {
        const cast = `${src} as List<dynamic>${q}`;
        if (typeOf(s.item) === "dynamic") return cast;
        const v = depth === 0 ? "e" : `e${depth}`;
        return `(${cast})${q}.map((${v}) => ${fromExpr(s.item, v, depth + 1)}).toList()`;
      }
      case "object": {
        const name = classOf.get(s);
        if (!name) return `${src} as Map<String, dynamic>${q}`;
        const call = `${name}.fromJson(${src} as Map<String, dynamic>)`;
        return shape.nullable ? `${src} == null ? null : ${call}` : call;
      }
      default:
        return `${src} as ${typeOf(shape)}`;
    }
  };

  /** Expression converting the field value `src` back to JSON. */
  const toExpr = (shape: Shape, src: string, depth: number): string => {
    const s = shape.t;
    const q = shape.nullable ? "?" : "";
    if (s.k === "object" && classOf.has(s)) return `${src}${q}.toJson()`;
    if (s.k === "list" && containsClass(s.item, classOf)) {
      const v = depth === 0 ? "e" : `e${depth}`;
      return `${src}${q}.map((${v}) => ${toExpr(s.item, v, depth + 1)}).toList()`;
    }
    return src;
  };

  const json = (f: DartField) => `json[${dartString(f.key)}]`;
  const lines = [
    `class ${c.name} {`,
    ...c.fields.map((f) => `  final ${typeOf(f.shape)} ${f.name};`),
    "",
    constructor(c),
    "",
    `  factory ${c.name}.fromJson(Map<String, dynamic> json) => ${c.name}(`,
    ...c.fields.map(
      (f) => `        ${f.name}: ${fromExpr(f.shape, json(f), 0)},`,
    ),
    "      );",
    "",
    "  Map<String, dynamic> toJson() => {",
    ...c.fields.map(
      (f) => `        ${dartString(f.key)}: ${toExpr(f.shape, f.name, 0)},`,
    ),
    "      };",
    "}",
  ];
  return lines.join("\n");
}

function containsClass(shape: Shape, classOf: Map<T, string>): boolean {
  const s = shape.t;
  if (s.k === "object") return classOf.has(s);
  if (s.k === "list") return containsClass(s.item, classOf);
  return false;
}

function serializableClass(c: DartClass, typeOf: (s: Shape) => string): string {
  const lines = [
    "@JsonSerializable(explicitToJson: true)",
    `class ${c.name} {`,
  ];
  for (const f of c.fields) {
    if (f.name !== f.key) lines.push(`  @JsonKey(name: ${dartString(f.key)})`);
    lines.push(`  final ${typeOf(f.shape)} ${f.name};`);
  }
  lines.push(
    "",
    constructor(c),
    "",
    `  factory ${c.name}.fromJson(Map<String, dynamic> json) =>`,
    `      _$${c.name}FromJson(json);`,
    "",
    `  Map<String, dynamic> toJson() => _$${c.name}ToJson(this);`,
    "}",
  );
  return lines.join("\n");
}

/** freezed 3+ syntax: an abstract class mixing in the generated _$Name. */
function freezedClass(c: DartClass, typeOf: (s: Shape) => string): string {
  const params = c.fields.map((f) => {
    const key = f.name !== f.key ? `@JsonKey(name: ${dartString(f.key)}) ` : "";
    const req = f.shape.nullable ? "" : "required ";
    return `    ${key}${req}${typeOf(f.shape)} ${f.name},`;
  });
  return [
    "@freezed",
    `abstract class ${c.name} with _$${c.name} {`,
    // Nested models are written with their own toJson, as in json_serializable mode.
    "  @JsonSerializable(explicitToJson: true)",
    `  const factory ${c.name}({`,
    ...params,
    `  }) = _${c.name};`,
    "",
    `  factory ${c.name}.fromJson(Map<String, dynamic> json) =>`,
    `      _$${c.name}FromJson(json);`,
    "}",
  ].join("\n");
}
