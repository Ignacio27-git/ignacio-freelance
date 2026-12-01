// Pure parsers for the build-time contact and owner data. They take an env
// record and never touch the process environment, so tests can feed fixtures.
// Error messages name variables and decisions, never the supplied values.

export type EnvRecord = Readonly<Record<string, string | undefined>>;

export type ParsedPhone = {
  e164: `+${string}`;
  display: string;
  isPlaceholder: false;
};

export type ParsedOwner = {
  name: string;
  nif: string;
  address: {
    street: string;
    postalCode: string;
    city: string;
    province: string;
    country: string;
  };
  email: `${string}@${string}.${string}`;
  isPlaceholder: false;
};

const PHONE_VARS = ["SITE_PHONE_E164", "SITE_PHONE_DISPLAY"] as const;
const OWNER_VARS = [
  "SITE_OWNER_NAME",
  "SITE_OWNER_NIF",
  "SITE_OWNER_STREET",
  "SITE_OWNER_POSTAL_CODE",
  "SITE_OWNER_CITY",
  "SITE_OWNER_PROVINCE",
  "SITE_OWNER_COUNTRY",
  "SITE_OWNER_EMAIL",
] as const;

const PENDING_PREFIX = "[Pendiente:";
const NIF_LETTERS = "TRWAGMYFPDXBNJZSQVHLCKE";

function clean(env: EnvRecord, name: string): string {
  return (env[name] ?? "").trim();
}

function fail(decision: string, problem: string, names: readonly string[]) {
  return new Error(`${decision}: ${problem}: ${names.join(", ")}`);
}

// Returns the trimmed group, or null when every variable is blank. A partial
// group always throws; a fully blank group throws only in strict mode.
function readGroup<const N extends readonly string[]>(
  env: EnvRecord,
  names: N,
  decision: string,
): Record<N[number], string> | null {
  const values = Object.fromEntries(
    names.map((name) => [name, clean(env, name)]),
  ) as Record<N[number], string>;
  const missing = names.filter((name) => values[name as N[number]] === "");
  if (missing.length === names.length) {
    if (env.SITE_REQUIRE_REAL_DATA === "1") {
      throw fail(decision, "real data is required but not set", names);
    }
    return null;
  }
  if (missing.length > 0) {
    throw fail(decision, "incomplete variable group, missing", missing);
  }
  const pending = names.filter((name) =>
    values[name as N[number]].startsWith(PENDING_PREFIX),
  );
  if (pending.length > 0) {
    throw fail(decision, "placeholder text in", pending);
  }
  return values;
}

function nifIsValid(nif: string): boolean {
  const match = /^([XYZ]|\d)(\d{7})([A-Z])$/.exec(nif);
  if (!match) return false;
  const lead = match[1] as string;
  const prefix = "XYZ".includes(lead) ? String("XYZ".indexOf(lead)) : lead;
  const number = Number(`${prefix}${match[2]}`);
  return NIF_LETTERS[number % 23] === match[3];
}

export function readPhone(env: EnvRecord): ParsedPhone | null {
  const group = readGroup(env, PHONE_VARS, "D-22");
  if (!group) return null;
  const e164 = group.SITE_PHONE_E164;
  const display = group.SITE_PHONE_DISPLAY;
  if (!/^\+34[6-9]\d{8}$/.test(e164)) {
    throw fail("D-22", "invalid Spanish E.164 number in", ["SITE_PHONE_E164"]);
  }
  if (display.replace(/\D/g, "") !== e164.slice(3)) {
    throw fail("D-22", "digits do not match SITE_PHONE_E164 in", [
      "SITE_PHONE_DISPLAY",
    ]);
  }
  return { e164: e164 as `+${string}`, display, isPlaceholder: false };
}

export function readOwner(env: EnvRecord): ParsedOwner | null {
  const group = readGroup(env, OWNER_VARS, "D-23");
  if (!group) return null;
  if (!nifIsValid(group.SITE_OWNER_NIF)) {
    throw fail("D-23", "invalid NIF/NIE in", ["SITE_OWNER_NIF"]);
  }
  if (!/^\d{5}$/.test(group.SITE_OWNER_POSTAL_CODE)) {
    throw fail("D-23", "invalid postal code in", ["SITE_OWNER_POSTAL_CODE"]);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(group.SITE_OWNER_EMAIL)) {
    throw fail("D-23", "invalid email in", ["SITE_OWNER_EMAIL"]);
  }
  return {
    name: group.SITE_OWNER_NAME,
    nif: group.SITE_OWNER_NIF,
    address: {
      street: group.SITE_OWNER_STREET,
      postalCode: group.SITE_OWNER_POSTAL_CODE,
      city: group.SITE_OWNER_CITY,
      province: group.SITE_OWNER_PROVINCE,
      country: group.SITE_OWNER_COUNTRY,
    },
    email: group.SITE_OWNER_EMAIL as ParsedOwner["email"],
    isPlaceholder: false,
  };
}
