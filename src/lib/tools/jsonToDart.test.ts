import { describe, expect, it } from "vitest";
import {
  generateDart,
  singular,
  toClassName,
  toFieldName,
  type DartOptions,
} from "./jsonToDart";

const PLAIN: DartOptions = {
  rootName: "Root",
  style: "plain",
  allNullable: false,
};

function code(json: string, options: Partial<DartOptions> = {}): string {
  const r = generateDart(json, { ...PLAIN, ...options });
  if (!r.ok) throw new Error(r.error);
  return r.code;
}

describe("generateDart", () => {
  it("infers primitive field types", () => {
    const out = code('{"id":1,"name":"Ada","admin":false,"score":9.5}');
    expect(out).toContain("  final int id;");
    expect(out).toContain("  final String name;");
    expect(out).toContain("  final bool admin;");
    expect(out).toContain("  final double score;");
    expect(out).toContain("score: (json['score'] as num).toDouble(),");
  });

  it("keeps the int/double distinction from the source text", () => {
    const out = code('{"a":1.0,"b":1e3,"c":12345678901234567890,"d":-7}');
    expect(out).toContain("final double a;");
    expect(out).toContain("final double b;");
    expect(out).toContain("final double c;");
    expect(out).toContain("final int d;");
  });

  it("generates nested classes and converts them both ways", () => {
    const out = code('{"user":{"id":1}}');
    expect(out).toContain("class User {");
    expect(out).toContain(
      "user: User.fromJson(json['user'] as Map<String, dynamic>),",
    );
    expect(out).toContain("'user': user.toJson(),");
  });

  it("merges list items and marks keys missing from some items nullable", () => {
    const out = code(
      '{"orders":[{"id":1,"total":5},{"id":2,"total":5.5,"note":"x"}]}',
    );
    expect(out).toContain("final List<Order> orders;");
    expect(out).toContain("final double total;");
    expect(out).toContain("final String? note;");
    expect(out).toContain("this.note,");
    expect(out).toContain("required this.id,");
    expect(out).toContain("'orders': orders.map((e) => e.toJson()).toList(),");
  });

  it("makes null values nullable and null-only values dynamic", () => {
    const out = code('{"a":[{"x":1},{"x":null}],"b":null,"c":[1,null]}');
    expect(out).toContain("final int? x;");
    expect(out).toContain("final dynamic b;");
    expect(out).toContain("final List<int?> c;");
    expect(out).toContain(".map((e) => e as int?)");
  });

  it("falls back to dynamic for mixed types and empty containers", () => {
    const out = code('{"v":[1,"a"],"x":[],"q":{}}');
    expect(out).toContain("final List<dynamic> v;");
    expect(out).toContain("v: json['v'] as List<dynamic>,");
    expect(out).toContain("final List<dynamic> x;");
    expect(out).toContain("final Map<String, dynamic> q;");
  });

  it("handles nested lists", () => {
    const out = code('{"m":[[1,2]],"g":[[{"x":1}]]}');
    expect(out).toContain("final List<List<int>> m;");
    expect(out).toContain(
      "m: (json['m'] as List<dynamic>).map((e) => (e as List<dynamic>).map((e1) => e1 as int).toList()).toList(),",
    );
    expect(out).toContain("final List<List<G>> g;");
    expect(out).toContain(
      "'g': g.map((e) => e.map((e1) => e1.toJson()).toList()).toList(),",
    );
  });

  it("uses the items of a root array", () => {
    const out = code('[{"a":1},{"a":2,"b":"x"}]', { rootName: "Todo" });
    expect(out).toMatch(/^class Todo \{/);
    expect(out).toContain("final String? b;");
  });

  it("keeps a valid root class name as typed", () => {
    expect(code('{"a":1}', { rootName: "HTTPResponse" })).toMatch(
      /^class HTTPResponse \{/,
    );
    expect(code('{"a":1}', { rootName: "api_result" })).toMatch(
      /^class ApiResult \{/,
    );
    expect(code('{"a":1}', { rootName: "List" })).toMatch(
      /^class ListModel \{/,
    );
  });

  it("rejects roots without an object", () => {
    expect(generateDart("[1,2]", PLAIN)).toMatchObject({ ok: false });
    expect(generateDart("{}", PLAIN)).toMatchObject({ ok: false });
    expect(generateDart('"x"', PLAIN)).toMatchObject({ ok: false });
  });

  it("makes every field nullable on request", () => {
    const out = code('{"id":1,"tags":["a"]}', { allNullable: true });
    expect(out).toContain("final int? id;");
    expect(out).toContain(
      "tags: (json['tags'] as List<dynamic>?)?.map((e) => e as String).toList(),",
    );
    expect(out).not.toContain("required");
  });

  it("gives a deeper duplicate name the numeric suffix", () => {
    const out = code('{"meta":{"page":{"n":1}},"page":{"size":1}}');
    expect(out).toContain("  final Page page;");
    expect(out).toContain("  final Page2 page;");
    expect(out).toMatch(/class Page \{\n {2}final int size;/);
  });

  it("renames fields that collide after conversion", () => {
    const out = code('{"first_name":"a","firstName":"b"}');
    expect(out).toContain("final String firstName;");
    expect(out).toContain("final String firstName2;");
    expect(out).toContain("firstName2: json['firstName'] as String,");
  });

  it("escapes keys in Dart string literals", () => {
    const out = code('{"a\'b$c\\\\d":1}');
    expect(out).toContain("json['a\\'b\\$c\\\\d']");
  });

  it("emits json_serializable annotations", () => {
    const out = code('{"first_name":"a","id":1}', {
      style: "json_serializable",
      rootName: "UserProfile",
    });
    expect(out).toContain("part 'user_profile.g.dart';");
    expect(out).toContain("@JsonSerializable(explicitToJson: true)");
    expect(out).toContain(
      "  @JsonKey(name: 'first_name')\n  final String firstName;",
    );
    expect(out).not.toContain("@JsonKey(name: 'id')");
    expect(out).toContain("_$UserProfileFromJson(json);");
    expect(out).toContain("=> _$UserProfileToJson(this);");
  });

  it("emits freezed 3 classes", () => {
    const out = code('{"first_name":"a","id":1,"tags":["x"],"note":null}', {
      style: "freezed",
      rootName: "UserProfile",
    });
    expect(out).toContain(
      "import 'package:freezed_annotation/freezed_annotation.dart';",
    );
    expect(out).toContain(
      "part 'user_profile.freezed.dart';\npart 'user_profile.g.dart';",
    );
    expect(out).toContain(
      "@freezed\nabstract class UserProfile with _$UserProfile {",
    );
    expect(out).toContain(
      "    @JsonKey(name: 'first_name') required String firstName,",
    );
    expect(out).toContain("    required int id,");
    expect(out).toContain("    required List<String> tags,");
    expect(out).toContain("    dynamic note,");
    expect(out).toContain("  }) = _UserProfile;");
    expect(out).toContain("_$UserProfileFromJson(json);");
    expect(out).not.toContain("toJson");
  });

  it("counts generated classes", () => {
    expect(generateDart('{"a":{"b":{"c":1}}}', PLAIN)).toMatchObject({
      ok: true,
      classCount: 3,
    });
  });
});

describe("naming", () => {
  it("converts keys to lowerCamelCase field names", () => {
    expect(toFieldName("first_name")).toBe("firstName");
    expect(toFieldName("x-api-key")).toBe("xApiKey");
    expect(toFieldName("userID")).toBe("userId");
    expect(toFieldName("URL")).toBe("url");
    expect(toFieldName("HTTPStatus")).toBe("httpStatus");
    expect(toFieldName("naïve")).toBe("naive");
    expect(toFieldName("2fa")).toBe("field2fa");
    expect(toFieldName("名前")).toBe("field");
  });

  it("renames reserved words, members and core type names", () => {
    expect(toFieldName("class")).toBe("classValue");
    expect(toFieldName("hashCode")).toBe("hashCodeValue");
    expect(toFieldName("int")).toBe("intValue");
    expect(toClassName("map")).toBe("MapModel");
    expect(toClassName("date_time")).toBe("DateTimeModel");
  });

  it("singularizes list keys", () => {
    expect(singular("orders")).toBe("order");
    expect(singular("categories")).toBe("category");
    expect(singular("addresses")).toBe("address");
    expect(singular("statuses")).toBe("status");
    expect(singular("boxes")).toBe("box");
    expect(singular("news")).toBe("news");
    expect(singular("analysis")).toBe("analysis");
  });
});

describe("names that break freezed output", () => {
  it("renames fields that hide names the generated code calls", () => {
    for (const [key, field] of [
      ["override", "overrideValue"],
      ["identical", "identicalValue"],
      ["copy_with", "copyWithValue"],
      ["pragma", "pragmaValue"],
      ["freezed", "freezedValue"],
    ]) {
      expect(toFieldName(key)).toBe(field);
      expect(code(`{"${key}":1,"name":"a"}`, { style: "freezed" })).toContain(
        `@JsonKey(name: '${key}')`,
      );
    }
  });

  it("does not create a class named after another class's CopyWith", () => {
    const out = code('{"_$root":{"a":1},"root_copy_with":{"b":2}}', {
      style: "freezed",
    });
    expect(out).not.toMatch(/class RootCopyWith\b/);
  });
});
