#!/usr/bin/env node

const fs = require("node:fs/promises");
const path = require("node:path");

const sampleRoot = path.join(process.cwd(), ".api-samples");
const sourceRoot = path.join(process.cwd(), "src");

async function main() {
  const sampleFiles = await findJsonFiles(sampleRoot);

  if (sampleFiles.length === 0) {
    console.log("No API samples found. Run npm run sample:endpoints first.");
    return;
  }

  for (const sampleFile of sampleFiles) {
    await generateTypesForSample(sampleFile);
  }
}

async function findJsonFiles(directory) {
  try {
    const entries = await fs.readdir(directory, { withFileTypes: true });
    const files = await Promise.all(
      entries.map(async (entry) => {
        const entryPath = path.join(directory, entry.name);

        if (entry.isDirectory()) {
          return findJsonFiles(entryPath);
        }

        return entry.isFile() && entry.name.endsWith(".json") ? [entryPath] : [];
      }),
    );

    return files.flat().sort();
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }

    throw error;
  }
}

async function generateTypesForSample(sampleFile) {
  const relativeSamplePath = path.relative(sampleRoot, sampleFile);
  const parsedPath = path.parse(relativeSamplePath);
  const serviceName = parsedPath.dir.split(path.sep)[0];

  if (!serviceName) {
    throw new Error(`Sample must live under a service directory: ${relativeSamplePath}`);
  }

  const typeName = `${toPascalCase(parsedPath.name)}Response`;
  const payload = JSON.parse(await fs.readFile(sampleFile, "utf8"));
  const definitions = new Map();
  const rootType = inferType([payload], typeName, definitions);

  const outputPath = path.join(sourceRoot, serviceName, "generated", `${parsedPath.name}.ts`);
  const content = [
    `// Generated from ${toPosixPath(path.join(".api-samples", relativeSamplePath))}.`,
    "// Review before publishing; sample-derived optionality may be incomplete.",
    "",
    ...Array.from(definitions.values()),
    rootType === typeName ? "" : `export type ${typeName} = ${rootType};\n`,
  ].join("\n");

  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, ensureTrailingNewline(content));

  console.log(`Generated ${path.relative(process.cwd(), outputPath)}`);
}

function inferType(values, preferredName, definitions) {
  const types = new Set();
  const nonNullValues = values.filter((value) => value !== null);

  if (nonNullValues.length !== values.length) {
    types.add("null");
  }

  if (nonNullValues.length === 0) {
    types.add("unknown");
    return joinUnion(types);
  }

  const arrays = nonNullValues.filter(Array.isArray);
  const objects = nonNullValues.filter(isPlainObject);
  const strings = nonNullValues.filter((value) => typeof value === "string");
  const numbers = nonNullValues.filter((value) => typeof value === "number");
  const booleans = nonNullValues.filter((value) => typeof value === "boolean");

  if (arrays.length > 0) {
    const arrayValues = arrays.flat();
    const elementName = singularTypeName(preferredName);
    const elementType = arrayValues.length === 0 ? "unknown" : inferType(arrayValues, elementName, definitions);
    types.add(formatArrayType(elementType));
  }

  if (objects.length > 0) {
    types.add(defineInterface(objects, preferredName, definitions));
  }

  if (strings.length > 0) {
    types.add("string");
  }

  if (numbers.length > 0) {
    types.add("number");
  }

  if (booleans.length > 0) {
    types.add("boolean");
  }

  return joinUnion(types);
}

function defineInterface(objects, preferredName, definitions) {
  const interfaceName = uniqueInterfaceName(preferredName, definitions);
  const propertyNames = uniqueProperties(objects);
  const lines = [`export interface ${interfaceName} {`];

  for (const propertyName of propertyNames) {
    const values = objects
      .filter((object) => Object.prototype.hasOwnProperty.call(object, propertyName))
      .map((object) => object[propertyName]);
    const optional = values.length !== objects.length;
    const propertyType = inferType(
      values,
      `${interfaceName}${toPascalCase(singularize(propertyName))}`,
      definitions,
    );

    lines.push(`  ${formatPropertyName(propertyName)}${optional ? "?" : ""}: ${propertyType};`);
  }

  lines.push("}\n");
  definitions.set(interfaceName, lines.join("\n"));
  return interfaceName;
}

function uniqueProperties(objects) {
  const properties = [];
  const seen = new Set();

  for (const object of objects) {
    for (const propertyName of Object.keys(object)) {
      if (!seen.has(propertyName)) {
        properties.push(propertyName);
        seen.add(propertyName);
      }
    }
  }

  return properties;
}

function uniqueInterfaceName(preferredName, definitions) {
  let candidate = preferredName;
  let suffix = 2;

  while (definitions.has(candidate)) {
    candidate = `${preferredName}${suffix}`;
    suffix += 1;
  }

  return candidate;
}

function joinUnion(types) {
  return Array.from(types).join(" | ");
}

function formatArrayType(typeName) {
  return typeName.includes(" | ") ? `Array<${typeName}>` : `${typeName}[]`;
}

function formatPropertyName(propertyName) {
  return /^[$A-Z_a-z][$\w]*$/u.test(propertyName) ? propertyName : JSON.stringify(propertyName);
}

function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toPascalCase(value) {
  return value
    .split(/[^A-Z0-9a-z]+/u)
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join("");
}

function singularTypeName(typeName) {
  return typeName.endsWith("s") && !typeName.endsWith("ss") ? typeName.slice(0, -1) : typeName;
}

function singularize(value) {
  if (value.endsWith("ies")) {
    return `${value.slice(0, -3)}y`;
  }

  if (value.endsWith("s") && !value.endsWith("ss")) {
    return value.slice(0, -1);
  }

  return value;
}

function toPosixPath(value) {
  return value.split(path.sep).join("/");
}

function ensureTrailingNewline(value) {
  return value.endsWith("\n") ? value : `${value}\n`;
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
