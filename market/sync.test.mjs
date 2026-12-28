// Run with: node --test market/sync.test.mjs
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

import { firstSentence, main, nextVersion, parseJsonc, readDescription } from "./sync.mjs";

const git = (cwd, ...args) =>
    execFileSync("git", ["-c", "user.name=Ada", "-c", "user.email=ada@example.com", "-C", cwd, ...args], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
    }).trim();

function write(root, files) {
    for (const [name, text] of Object.entries(files)) {
        const file = path.join(root, name);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, text);
    }
}

function commit(root) {
    git(root, "add", "-A", "-f");
    git(root, "commit", "-q", "--allow-empty", "-m", "change");
}

const skill = (name, body = "Body.") => `---\nname: ${name}\ndescription: Does ${name}. More text.\n---\n${body}\n`;

/** A market repository and an upstream repository, both throwaway. */
function setUp(t, source = {}, upstreamFiles = {}) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "market-test-"));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const [market, upstream] = [path.join(dir, "market"), path.join(dir, "upstream")];
    for (const repo of [market, upstream]) {
        fs.mkdirSync(repo);
        git(repo, "init", "-q");
    }
    const config = {
        id: "demo",
        repository: "https://git.example.com/ada/demo",
        origin: "ada/demo",
        namespace: "demo",
        kind: "skill",
        paths: ["skills"],
        license: "MIT",
        extraFiles: [{ from: "LICENSE", to: "LICENSE" }],
        newItems: "mirror",
        items: {},
        ...source,
    };
    const configure = (changes) =>
        write(market, { "market/sources.jsonc": `// A comment\n${JSON.stringify({ sources: [{ ...config, ...changes }] })}` });
    configure({});
    write(upstream, { LICENSE: "The license", "skills/one/SKILL.md": skill("one"), ...upstreamFiles });
    commit(upstream);
    commit(market);
    const sync = async () => {
        const report = path.join(dir, "report.md");
        const argv = ["--upstream", `demo=${upstream}`, "--report", report];
        const code = await main(argv, { rootDir: market, log: () => {} });
        return { code, report: fs.readFileSync(report, "utf8") };
    };
    const read = (file) => fs.readFileSync(path.join(market, "recipes/demo", file), "utf8");
    const version = (recipe) => /^version: (.*)$/m.exec(read(`${recipe}/sous.recipe.yaml`))[1];
    return { market, upstream, sync, read, version, configure };
}

test("a new skill becomes a recipe with its license, notice and exact files", async (t) => {
    const repo = setUp(t, {}, { "skills/one/run.sh": "#!/bin/sh\r\necho hi\r\n", "skills/one/.gitignore": "*.pyc\n" });
    fs.chmodSync(path.join(repo.upstream, "skills/one/run.sh"), 0o755);
    commit(repo.upstream);
    assert.deepEqual(await repo.sync(), { code: 0, report: "" });
    assert.equal(repo.version("one"), "1.0.0");
    assert.equal(repo.read("one/skills/one/LICENSE"), "The license");
    assert.equal(repo.read("one/skills/one/run.sh"), "#!/bin/sh\r\necho hi\r\n");
    assert.equal(repo.read("one/skills/one/.gitignore"), "*.pyc\n");
    assert.ok(fs.statSync(path.join(repo.market, "recipes/demo/one/skills/one/run.sh")).mode & 0o100);
    assert.match(
        repo.read("one/sous.recipe.yaml"),
        /^submissions:\n  allowed: false\n  instead: ".*https:\/\/git\.example\.com\/ada\/demo, under skills\/one\."$/m,
    );
    assert.ok(repo.read("one/skills/one/MIRROR.md").includes(git(repo.upstream, "rev-parse", "HEAD")));
});

test("a new upstream commit that leaves a skill alone changes nothing", async (t) => {
    const repo = setUp(t);
    await repo.sync();
    const before = repo.read("one/sous.recipe.yaml");
    write(repo.upstream, { "unrelated.txt": "x" });
    commit(repo.upstream);
    await repo.sync();
    assert.equal(repo.read("one/sous.recipe.yaml"), before);
});

test("versions rise once per release: patch for text, minor for files added or removed", async (t) => {
    const repo = setUp(t);
    await repo.sync();
    write(repo.upstream, { "skills/one/SKILL.md": skill("one", "Before the first release.") });
    commit(repo.upstream);
    await repo.sync();
    assert.equal(repo.version("one"), "1.0.0");

    commit(repo.market);
    git(repo.market, "tag", "demo/one@1.0.0");
    write(repo.upstream, { "skills/one/SKILL.md": skill("one", "After it.") });
    commit(repo.upstream);
    await repo.sync();
    assert.equal(repo.version("one"), "1.0.1");
    assert.match(repo.read("one/skills/one/SKILL.md"), /After it/);

    git(repo.market, "tag", "demo/one@1.0.1");
    write(repo.upstream, { "skills/one/extra.md": "x" });
    commit(repo.upstream);
    await repo.sync();
    assert.equal(repo.version("one"), "1.1.0");

    git(repo.market, "tag", "demo/one@1.1.0");
    fs.rmSync(path.join(repo.upstream, "skills/one/extra.md"));
    commit(repo.upstream);
    await repo.sync();
    assert.equal(repo.version("one"), "1.2.0");
    assert.throws(() => repo.read("one/skills/one/extra.md"));
});

test("excluded and forbidden items are never written", async (t) => {
    const repo = setUp(
        t,
        { items: { two: { forbidden: "No license." }, three: { excluded: "Old." } } },
        { "skills/two/SKILL.md": skill("two"), "skills/three/SKILL.md": skill("three") },
    );
    assert.deepEqual(await repo.sync(), { code: 0, report: "" });
    assert.deepEqual(fs.readdirSync(path.join(repo.market, "recipes/demo")), ["one"]);
});

test("with newItems: report, an unlisted item is reported and not mirrored", async (t) => {
    const repo = setUp(t, { newItems: "report", items: { one: {} } }, { "skills/two/SKILL.md": skill("two") });
    const { code, report } = await repo.sync();
    assert.equal(code, 0);
    assert.match(report, /New in ada\/demo: `skills\/two`/);
    assert.deepEqual(fs.readdirSync(path.join(repo.market, "recipes/demo")), ["one"]);
});

test("a skill removed upstream keeps its recipe and is reported", async (t) => {
    const repo = setUp(t, {}, { "skills/two/SKILL.md": skill("two") });
    await repo.sync();
    fs.rmSync(path.join(repo.upstream, "skills/two"), { recursive: true });
    commit(repo.upstream);
    const { code, report } = await repo.sync();
    assert.equal(code, 0);
    assert.match(report, /No longer mirrored: `demo\/two`/);
    assert.equal(repo.version("two"), "1.0.0");
});

test("a source that fails leaves every one of its recipes as it was", async (t) => {
    const repo = setUp(t, {}, { "skills/two/SKILL.md": skill("two") });
    await repo.sync();
    write(repo.upstream, { "skills/one/SKILL.md": skill("one", "Changed.") });
    fs.symlinkSync("SKILL.md", path.join(repo.upstream, "skills/two/link.md"));
    commit(repo.upstream);
    const { code, report } = await repo.sync();
    assert.equal(code, 1);
    assert.match(report, /demo could not be synced.*symbolic link/);
    assert.doesNotMatch(repo.read("one/skills/one/SKILL.md"), /Changed/);
});

test("a plugin becomes a claude-code-plugin recipe, renamed when the settings say so", async (t) => {
    const repo = setUp(
        t,
        { kind: "plugin", paths: ["plugins"], items: { kit: { recipe: "kit-plugin" } }, disclaimer: "Not made by Ada." },
        { "plugins/kit/.claude-plugin/plugin.json": '{"name":"kit","description":"Helps."}' },
    );
    assert.equal((await repo.sync()).code, 0);
    const manifest = repo.read("kit-plugin/sous.recipe.yaml");
    assert.match(manifest, /^name: kit-plugin$/m);
    assert.match(manifest, /kind: claude-code-plugin/);
    assert.match(manifest, /Not made by Ada\. Helps\./);
    assert.match(repo.read("kit-plugin/plugins/kit-plugin/.claude-plugin/plugin.json"), /"name":"kit"/);
});

test("two sources cannot claim one recipe", async (t) => {
    const repo = setUp(t);
    await repo.sync();
    repo.configure({ repository: "https://git.example.com/ada/other" });
    const { code, report } = await repo.sync();
    assert.equal(code, 1);
    assert.match(report, /already comes from https:\/\/git\.example\.com\/ada\/demo/);
});

test("descriptions are read in every YAML form skills use", () => {
    const read = (value) => readDescription(`---\nname: x\ndescription: ${value}\nlicense: MIT\n---\n`);
    assert.equal(read("Plain: text."), "Plain: text.");
    assert.equal(read('"Quoted \\"text\\"."'), 'Quoted "text".');
    assert.equal(read("'It''s quoted.'"), "It's quoted.");
    assert.equal(read(">-\n  Folded\n  text."), "Folded text.");
    assert.equal(read("|-\n  One.\n  Two."), "One. Two.");
    assert.equal(firstSentence("Uses a .pdf file. More."), "Uses a .pdf file.");
    assert.ok(firstSentence("word ".repeat(100)).length <= 243);
});

test("nextVersion never raises the major version", () => {
    assert.equal(nextVersion(undefined, {}), "1.0.0");
    assert.equal(nextVersion("1.9.9", { released: true, filesAddedOrRemoved: true }), "1.10.0");
});

test("the real sources configuration is well formed", () => {
    const { sources } = parseJsonc(fs.readFileSync(new URL("./sources.jsonc", import.meta.url), "utf8"));
    assert.equal(new Set(sources.map((source) => source.id)).size, sources.length);
    for (const source of sources) {
        assert.ok(["skill", "plugin"].includes(source.kind));
        assert.ok(["mirror", "report"].includes(source.newItems));
        for (const key of ["repository", "origin", "namespace", "license"]) assert.ok(source[key], `${source.id}: ${key}`);
    }
});
