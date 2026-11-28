import fs from "node:fs";
import path from "node:path";
import { parseDocument } from "yaml";

/**
 * @typedef {{ check: string, file: string, message: string }} ValidationError
 * @typedef {{ ok: boolean, errors: ValidationError[] }} ValidationResult
 * @typedef {{ bucket: string, skillName: string, skillDir: string, skillMdPath: string, relDir: string, frontmatter: Record<string, unknown> | null }} DiscoveredSkill
 */

/**
 * Discovers all skills under `skills/<bucket>/<skill-name>/SKILL.md`.
 *
 * @param {string} repoRoot
 * @returns {DiscoveredSkill[]}
 */
function discoverSkills(repoRoot) {
  const skillsRoot = path.join(repoRoot, "skills");
  if (!fs.existsSync(skillsRoot)) return [];

  /** @type {DiscoveredSkill[]} */
  const discovered = [];
  const buckets = fs
    .readdirSync(skillsRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const bucketEntry of buckets) {
    const bucketPath = path.join(skillsRoot, bucketEntry.name);
    const skillEntries = fs
      .readdirSync(bucketPath, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .sort((a, b) => a.name.localeCompare(b.name));

    for (const skillEntry of skillEntries) {
      const skillDir = path.join(bucketPath, skillEntry.name);
      const skillMdPath = path.join(skillDir, "SKILL.md");
      if (fs.existsSync(skillMdPath)) {
        discovered.push({
          bucket: bucketEntry.name,
          skillName: skillEntry.name,
          skillDir,
          skillMdPath,
          relDir: `./${toRepoRel(repoRoot, skillDir)}`,
          frontmatter: null,
        });
      }
    }
  }

  return discovered;
}

/**
 * Parses a YAML string in strict mode with unique keys and verifies it is a mapping object.
 *
 * @param {string} rawYaml
 * @param {string} check
 * @param {string} relFile
 * @param {string} contextLabel
 * @param {ValidationError[]} errors
 * @returns {Record<string, unknown> | null}
 */
function parseYamlObject(rawYaml, check, relFile, contextLabel, errors) {
  const doc = parseDocument(rawYaml, { strict: true, uniqueKeys: true });
  if (doc.errors.length > 0) {
    for (const err of doc.errors) {
      errors.push({
        check,
        file: relFile,
        message: `Invalid YAML in ${contextLabel}: ${err.message}`,
      });
    }
    return null;
  }

  const parsed = doc.toJS();
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    errors.push({
      check,
      file: relFile,
      message: `${contextLabel} must be a YAML mapping object`,
    });
    return null;
  }

  return /** @type {Record<string, unknown>} */ (parsed);
}

/**
 * Validates YAML frontmatter in each discovered SKILL.md.
 *
 * @param {string} repoRoot
 * @param {DiscoveredSkill[]} skills
 * @param {ValidationError[]} errors
 */
function checkFrontmatter(repoRoot, skills, errors) {
  for (const skill of skills) {
    const relFile = toRepoRel(repoRoot, skill.skillMdPath);
    const content = fs.readFileSync(skill.skillMdPath, "utf8");
    const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);

    if (!match) {
      errors.push({
        check: "frontmatter",
        file: relFile,
        message: "Missing YAML frontmatter block delimited by ---",
      });
      continue;
    }

    const record = parseYamlObject(match[1], "frontmatter", relFile, "frontmatter", errors);
    if (!record) continue;

    skill.frontmatter = record;

    if (typeof record.name !== "string" || record.name.trim() === "") {
      errors.push({
        check: "frontmatter",
        file: relFile,
        message: "Frontmatter must include a non-empty string 'name'",
      });
    } else if (record.name !== skill.skillName) {
      errors.push({
        check: "frontmatter",
        file: relFile,
        message: `Frontmatter name "${record.name}" does not match directory name "${skill.skillName}"`,
      });
    }

    if (typeof record.description !== "string" || record.description.trim() === "") {
      errors.push({
        check: "frontmatter",
        file: relFile,
        message: "Frontmatter must include a non-empty string 'description'",
      });
    }

    if (
      "disable-model-invocation" in record &&
      typeof record["disable-model-invocation"] !== "boolean"
    ) {
      errors.push({
        check: "frontmatter",
        file: relFile,
        message: "'disable-model-invocation' must be a boolean when present",
      });
    }
  }
}

/**
 * Verifies binary invocation-flag parity between SKILL.md frontmatter
 * (`disable-model-invocation`) and Codex metadata (`agents/openai.yaml`
 * `policy.allow_implicit_invocation`).
 *
 * @param {string} repoRoot
 * @param {DiscoveredSkill[]} skills
 * @param {ValidationError[]} errors
 */
function checkInvocationParity(repoRoot, skills, errors) {
  for (const skill of skills) {
    const openaiPath = path.join(skill.skillDir, "agents", "openai.yaml");
    const relOpenai = toRepoRel(repoRoot, openaiPath);

    if (!fs.existsSync(openaiPath)) {
      errors.push({
        check: "invocation-parity",
        file: relOpenai,
        message: "Missing Codex metadata file agents/openai.yaml",
      });
      continue;
    }

    const record = parseYamlObject(
      fs.readFileSync(openaiPath, "utf8"),
      "invocation-parity",
      relOpenai,
      "agents/openai.yaml",
      errors,
    );
    if (!record) continue;
    const iface =
      record.interface && typeof record.interface === "object" && !Array.isArray(record.interface)
        ? /** @type {Record<string, unknown>} */ (record.interface)
        : null;

    if (!iface || typeof iface.display_name !== "string" || iface.display_name.trim() === "") {
      errors.push({
        check: "invocation-parity",
        file: relOpenai,
        message: "agents/openai.yaml must define a non-empty string interface.display_name",
      });
    }
    if (
      !iface ||
      typeof iface.short_description !== "string" ||
      iface.short_description.trim() === ""
    ) {
      errors.push({
        check: "invocation-parity",
        file: relOpenai,
        message: "agents/openai.yaml must define a non-empty string interface.short_description",
      });
    }

    const policy =
      record.policy && typeof record.policy === "object" && !Array.isArray(record.policy)
        ? /** @type {Record<string, unknown>} */ (record.policy)
        : null;
    const allowImplicit = policy ? policy.allow_implicit_invocation : undefined;

    if (allowImplicit !== undefined && typeof allowImplicit !== "boolean") {
      errors.push({
        check: "invocation-parity",
        file: relOpenai,
        message: "policy.allow_implicit_invocation must be a boolean when present",
      });
      continue;
    }

    if (!skill.frontmatter) continue;

    const disableModelInvocation = skill.frontmatter["disable-model-invocation"] === true;
    const codexDisablesImplicit = allowImplicit === false;

    if (disableModelInvocation && !codexDisablesImplicit) {
      errors.push({
        check: "invocation-parity",
        file: relOpenai,
        message:
          "SKILL.md sets disable-model-invocation: true, so agents/openai.yaml must set policy.allow_implicit_invocation: false",
      });
    } else if (!disableModelInvocation && codexDisablesImplicit) {
      errors.push({
        check: "invocation-parity",
        file: relOpenai,
        message:
          "agents/openai.yaml sets policy.allow_implicit_invocation: false, but SKILL.md does not set disable-model-invocation: true",
      });
    }
  }
}

const NON_PROMOTED_BUCKETS = new Set(["in-progress", "deprecated", "misc"]);

/**
 * Reads and parses a JSON file, recording a validation error on failure.
 *
 * @param {string} repoRoot
 * @param {string} absPath
 * @param {string} check
 * @param {ValidationError[]} errors
 * @returns {Record<string, unknown> | null}
 */
function readJsonObject(repoRoot, absPath, check, errors) {
  const relFile = toRepoRel(repoRoot, absPath);
  if (!fs.existsSync(absPath)) {
    errors.push({ check, file: relFile, message: `Missing required file ${relFile}` });
    return null;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(absPath, "utf8"));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      errors.push({ check, file: relFile, message: `${relFile} must contain a JSON object` });
      return null;
    }
    return /** @type {Record<string, unknown>} */ (parsed);
  } catch (err) {
    errors.push({
      check,
      file: relFile,
      message: `Invalid JSON: ${err instanceof Error ? err.message : String(err)}`,
    });
    return null;
  }
}

/**
 * Validates package.json, .claude-plugin/plugin.json, and .claude-plugin/marketplace.json
 * version parity and skill registration.
 *
 * @param {string} repoRoot
 * @param {DiscoveredSkill[]} skills
 * @param {ValidationError[]} errors
 */
function checkManifests(repoRoot, skills, errors) {
  const pkgPath = path.join(repoRoot, "package.json");
  const pluginPath = path.join(repoRoot, ".claude-plugin", "plugin.json");
  const marketplacePath = path.join(repoRoot, ".claude-plugin", "marketplace.json");

  const pkg = readJsonObject(repoRoot, pkgPath, "manifests", errors);
  const plugin = readJsonObject(repoRoot, pluginPath, "manifests", errors);
  const marketplace = readJsonObject(repoRoot, marketplacePath, "manifests", errors);

  if (pkg) {
    if (typeof pkg.name !== "string" || pkg.name.trim() === "") {
      errors.push({
        check: "manifests",
        file: "package.json",
        message: "package.json must declare a non-empty string 'name'",
      });
    }
    if (typeof pkg.version !== "string" || pkg.version.trim() === "") {
      errors.push({
        check: "manifests",
        file: "package.json",
        message: "package.json must declare a non-empty string 'version'",
      });
    }
  }

  if (plugin) {
    if (typeof plugin.name !== "string" || plugin.name.trim() === "") {
      errors.push({
        check: "manifests",
        file: ".claude-plugin/plugin.json",
        message: "plugin.json must declare a non-empty string 'name'",
      });
    }
    if (typeof plugin.description !== "string" || plugin.description.trim() === "") {
      errors.push({
        check: "manifests",
        file: ".claude-plugin/plugin.json",
        message: "plugin.json must declare a non-empty string 'description'",
      });
    }
    if (typeof plugin.version !== "string" || plugin.version.trim() === "") {
      errors.push({
        check: "manifests",
        file: ".claude-plugin/plugin.json",
        message: "plugin.json must declare a non-empty string 'version'",
      });
    } else if (pkg && typeof pkg.version === "string" && plugin.version !== pkg.version) {
      errors.push({
        check: "manifests",
        file: ".claude-plugin/plugin.json",
        message: `Version mismatch: plugin.json has "${plugin.version}" but package.json has "${pkg.version}" (run npm run sync-version)`,
      });
    }

    if (!Array.isArray(plugin.skills)) {
      errors.push({
        check: "manifests",
        file: ".claude-plugin/plugin.json",
        message: "plugin.json must declare a 'skills' array",
      });
    } else {
      const seen = new Set();
      for (const entry of plugin.skills) {
        if (typeof entry !== "string" || !entry.startsWith("./skills/")) {
          errors.push({
            check: "manifests",
            file: ".claude-plugin/plugin.json",
            message: `Invalid skill entry "${String(entry)}": must be a string starting with "./skills/"`,
          });
          continue;
        }
        if (seen.has(entry)) {
          errors.push({
            check: "manifests",
            file: ".claude-plugin/plugin.json",
            message: `Duplicate skill entry "${entry}" in plugin.json`,
          });
          continue;
        }
        seen.add(entry);

        const segments = entry.replace(/^\.\//, "").split("/");
        const bucket = segments[1];
        if (bucket && NON_PROMOTED_BUCKETS.has(bucket)) {
          errors.push({
            check: "manifests",
            file: ".claude-plugin/plugin.json",
            message: `Non-promoted bucket "${bucket}" skill "${entry}" must not be registered in plugin.json`,
          });
        }

        const resolvedSkillMd = path.resolve(repoRoot, entry, "SKILL.md");
        if (!fs.existsSync(resolvedSkillMd)) {
          errors.push({
            check: "manifests",
            file: ".claude-plugin/plugin.json",
            message: `Registered skill "${entry}" does not exist or is missing SKILL.md`,
          });
        }
      }

      for (const skill of skills) {
        if (NON_PROMOTED_BUCKETS.has(skill.bucket)) continue;
        if (!seen.has(skill.relDir)) {
          errors.push({
            check: "manifests",
            file: ".claude-plugin/plugin.json",
            message: `Promoted skill "${skill.relDir}" is not registered in plugin.json`,
          });
        }
      }
    }
  }

  if (marketplace) {
    if (typeof marketplace.name !== "string" || marketplace.name.trim() === "") {
      errors.push({
        check: "manifests",
        file: ".claude-plugin/marketplace.json",
        message: "marketplace.json must declare a non-empty string 'name'",
      });
    }
    const owner =
      marketplace.owner &&
      typeof marketplace.owner === "object" &&
      !Array.isArray(marketplace.owner)
        ? /** @type {Record<string, unknown>} */ (marketplace.owner)
        : null;
    if (!owner || typeof owner.name !== "string" || owner.name.trim() === "") {
      errors.push({
        check: "manifests",
        file: ".claude-plugin/marketplace.json",
        message: "marketplace.json must declare a non-empty string 'owner.name'",
      });
    }

    if (!Array.isArray(marketplace.plugins) || marketplace.plugins.length === 0) {
      errors.push({
        check: "manifests",
        file: ".claude-plugin/marketplace.json",
        message: "marketplace.json must declare a non-empty 'plugins' array",
      });
    } else if (plugin && typeof plugin.name === "string") {
      const matching = marketplace.plugins.find(
        (p) =>
          p &&
          typeof p === "object" &&
          !Array.isArray(p) &&
          /** @type {Record<string, unknown>} */ (p).name === plugin.name,
      );
      if (!matching) {
        errors.push({
          check: "manifests",
          file: ".claude-plugin/marketplace.json",
          message: `marketplace.json plugins array must include an entry matching plugin.json name "${plugin.name}"`,
        });
      } else {
        const entry = /** @type {Record<string, unknown>} */ (matching);
        if (entry.source !== "./" && entry.source !== ".") {
          errors.push({
            check: "manifests",
            file: ".claude-plugin/marketplace.json",
            message: `marketplace.json plugin "${plugin.name}" source must be "./" or "."`,
          });
        }
        if (
          entry.version !== undefined &&
          pkg &&
          typeof pkg.version === "string" &&
          entry.version !== pkg.version
        ) {
          errors.push({
            check: "manifests",
            file: ".claude-plugin/marketplace.json",
            message: `marketplace.json plugin version "${String(entry.version)}" does not match package.json "${pkg.version}"`,
          });
        }
      }
    }
  }
}

const IGNORED_DIRS = new Set([".git", "node_modules", ".scratch"]);

/**
 * Recursively collects file paths under a directory, skipping ignored folders.
 *
 * @param {string} dir
 * @returns {string[]}
 */
function walkFiles(dir) {
  /** @type {string[]} */
  const files = [];
  const entries = fs
    .readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      files.push(...walkFiles(path.join(dir, entry.name)));
    } else if (entry.isFile()) {
      files.push(path.join(dir, entry.name));
    }
  }
  return files;
}

/**
 * Extracts local link targets from Markdown content, ignoring fenced and inline code.
 *
 * @param {string} markdown
 * @returns {string[]}
 */
function extractMarkdownLinks(markdown) {
  // Remove fenced code blocks (``` or ~~~)
  const withoutFences = markdown.replace(/^(```|~~~)[^\n]*\r?\n[\s\S]*?^\1[ \t]*$/gm, "");
  // Remove inline code spans
  const withoutInlineCode = withoutFences.replace(/`[^`\n]+`/g, "");

  /** @type {string[]} */
  const targets = [];
  const linkRegex = /!?\[[^\]]*\]\(([^)\n]+)\)/g;
  let match;
  while ((match = linkRegex.exec(withoutInlineCode)) !== null) {
    let raw = match[1].trim();
    if (!raw) continue;
    // Strip angle-bracketed target or optional title
    if (raw.startsWith("<")) {
      const end = raw.indexOf(">");
      if (end !== -1) {
        raw = raw.slice(1, end).trim();
      }
    } else {
      const spaceIdx = raw.search(/\s/);
      if (spaceIdx !== -1) {
        raw = raw.slice(0, spaceIdx);
      }
    }
    if (raw) targets.push(raw);
  }
  return targets;
}

/**
 * Checks local Markdown link integrity and blocks cross-skill `../` links inside skills.
 *
 * @param {string} repoRoot
 * @param {string[]} allFiles
 * @param {DiscoveredSkill[]} skills
 * @param {ValidationError[]} errors
 */
function checkLocalLinks(repoRoot, allFiles, skills, errors) {
  const mdFiles = allFiles.filter((f) => f.toLowerCase().endsWith(".md"));

  for (const mdFile of mdFiles) {
    const relFile = toRepoRel(repoRoot, mdFile);
    const content = fs.readFileSync(mdFile, "utf8");
    const targets = extractMarkdownLinks(content);

    const owningSkill = skills.find((s) => {
      const relToSkill = path.relative(s.skillDir, mdFile);
      return relToSkill !== "" && !relToSkill.startsWith("..") && !path.isAbsolute(relToSkill);
    });

    for (const target of targets) {
      if (
        target.startsWith("#") ||
        /^(https?:|mailto:|tel:|data:)/i.test(target)
      ) {
        continue;
      }

      const cleanTarget = target.split("#")[0].split("?")[0];
      if (!cleanTarget) continue;

      const normalizedTarget = cleanTarget.replace(/\\/g, "/");

      const resolved = normalizedTarget.startsWith("/")
        ? path.resolve(repoRoot, normalizedTarget.slice(1))
        : path.resolve(path.dirname(mdFile), cleanTarget);

      if (owningSkill) {
        const relFromSkill = path.relative(owningSkill.skillDir, resolved);
        if (relFromSkill.startsWith("..") || path.isAbsolute(relFromSkill)) {
          errors.push({
            check: "links",
            file: relFile,
            message: `Forbidden cross-skill relative link "${target}" escapes skill directory "${owningSkill.relDir}" (use explicit Skill-tool invocation instead of ../)`,
          });
          continue;
        }
      }

      if (!fs.existsSync(resolved)) {
        errors.push({
          check: "links",
          file: relFile,
          message: `Broken local link "${target}" (resolved path does not exist)`,
        });
      }
    }
  }
}

const TEXT_FILE_EXTENSIONS = new Set([
  ".md",
  ".json",
  ".yaml",
  ".yml",
  ".mjs",
  ".js",
  ".ts",
  ".txt",
]);

const PRIVACY_SKIP_FILES = new Set(["package-lock.json"]);

/** @type {Array<{ label: string, pattern: RegExp }>} */
const PRIVACY_RULES = [
  {
    label: "Proprietary SharePoint URL",
    pattern: /https?:\/\/[a-z0-9.-]+\.sharepoint\.com\b/i,
  },
  {
    label: "Proprietary Azure DevOps URL or internal git remote",
    pattern:
      /(?:https?:\/\/(?:dev\.azure\.com\/[a-z0-9._-]+|[a-z0-9-]+\.visualstudio\.com)|git@ssh\.dev\.azure\.com:v3\/|vstfs:\/\/)/i,
  },
  {
    label: "Corporate Teams deep link",
    pattern: /https?:\/\/teams\.microsoft\.com\/l\//i,
  },
  {
    label: "Corporate intranet URL",
    pattern: /https?:\/\/[a-z0-9.-]+\.(?:corp|internal|intranet)(?:\.[a-z0-9.-]+)?\b/i,
  },
  {
    label: "Proprietary Atlassian tenant URL",
    pattern: /https?:\/\/[a-z0-9-]+\.atlassian\.net\b/i,
  },
  {
    label: "Corporate email address",
    pattern: /\b[a-z0-9._%+-]+@(?:microsoft\.com|[a-z0-9.-]+\.corp\.[a-z]+)\b/i,
  },
  {
    label: "Confidentiality classification stamp",
    pattern: new RegExp(
      "\\b(?:MICROSOFT\\s+CONFIDENTIAL|PROPRIETARY\\s+AND\\s+CONFIDENTIAL|INTERNAL\\s+USE\\s+ONLY)\\b",
      "i",
    ),
  },
  {
    label: "GitHub access token",
    pattern: /\b(?:ghp_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{20,})\b/,
  },
  {
    label: "AWS access key",
    pattern: /\bAKIA[0-9A-Z]{16}\b/,
  },
  {
    label: "Private key material",
    pattern: /-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/,
  },
];

/**
 * Scans repository text files for proprietary URLs, corporate emails,
 * confidentiality stamps, and accidental secrets.
 *
 * @param {string} repoRoot
 * @param {string[]} allFiles
 * @param {ValidationError[]} errors
 */
function checkPublicSafety(repoRoot, allFiles, errors) {
  for (const absFile of allFiles) {
    const baseName = path.basename(absFile);
    if (PRIVACY_SKIP_FILES.has(baseName)) continue;

    const ext = path.extname(absFile).toLowerCase();
    if (!TEXT_FILE_EXTENSIONS.has(ext)) continue;

    const relFile = toRepoRel(repoRoot, absFile);
    const content = fs.readFileSync(absFile, "utf8");
    const lines = content.split(/\r?\n/);

    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      for (const rule of PRIVACY_RULES) {
        if (rule.pattern.test(line)) {
          errors.push({
            check: "privacy",
            file: relFile,
            message: `Line ${i + 1}: Public-safety violation (${rule.label})`,
          });
        }
      }
    }
  }
}

/**
 * Runs Tier 1 deterministic validation against a repository root.
 *
 * @param {string} repoRoot
 * @returns {ValidationResult}
 */
export function validateRepository(repoRoot) {
  /** @type {ValidationError[]} */
  const errors = [];

  if (!fs.existsSync(repoRoot)) {
    errors.push({
      check: "repo",
      file: repoRoot,
      message: "Repository root does not exist",
    });
    return { ok: false, errors };
  }

  const allFiles = walkFiles(repoRoot);
  const skills = discoverSkills(repoRoot);
  checkFrontmatter(repoRoot, skills, errors);
  checkInvocationParity(repoRoot, skills, errors);
  checkManifests(repoRoot, skills, errors);
  checkLocalLinks(repoRoot, allFiles, skills, errors);
  checkPublicSafety(repoRoot, allFiles, errors);

  return { ok: errors.length === 0, errors };
}

/**
 * Normalizes a filesystem path to POSIX forward slashes relative to repoRoot.
 *
 * @param {string} repoRoot
 * @param {string} targetPath
 * @returns {string}
 */
export function toRepoRel(repoRoot, targetPath) {
  return path.relative(repoRoot, targetPath).split(path.sep).join("/");
}
