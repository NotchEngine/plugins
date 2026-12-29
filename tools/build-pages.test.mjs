import assert from "node:assert/strict"
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"
import { build, page } from "./build-pages.mjs"

function checkout(t) {
  const root = mkdtempSync(join(tmpdir(), "plugin-pages-"))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  for (const path of ["repository.json", "repository-config.json", "packages"]) {
    cpSync(path, join(root, path), { recursive: true })
  }
  return root
}

test("the deployed list and packages are byte-for-byte copies of the signed release", t => {
  const root = checkout(t)
  const site = join(root, "_site")
  const index = JSON.parse(Buffer.from(JSON.parse(readFileSync("repository.json")).payload, "base64"))
  build(root)
  const html = readFileSync(join(site, "index.html"), "utf8")
  assert.match(html, /notchengine:\/\/add-repository\?url=https%3A%2F%2Fnotchengine.github.io%2Fplugins%2Frepository.json/)
  assert.equal(html.match(/<article /g)?.length ?? 0, index.packages.length)
  assert.deepEqual(readdirSync(site).sort(), ["index.html", "packages", "repository.json"])
  assert.deepEqual(readdirSync(join(site, "packages")).sort(), index.packages.map(p => p.downloadURL.slice(9)).sort())
  for (const file of ["repository.json", ...index.packages.map(p => p.downloadURL)]) {
    assert.deepEqual(readFileSync(join(site, file)), readFileSync(file))
  }
})

test("a shared card follows the signed order, matches sources by digest and escapes text once", () => {
  const index = { repository: "NotchEngine/plugins", packages: [
    { digest: "a", description: "A & B {{count}} $&", manifest: { id: "a", version: 7, name: 'A "<test>', permissions: {} } },
    { digest: "b", description: "B", manifest: { id: "b", version: 1, name: "Tools", permissions: { files: ["~/Documents/status.json"] } } }
  ] }
  const config = { packages: [
    { digest: "b", description: "B", source: "tools" },
    { digest: "a", description: index.packages[0].description, source: "sample" }
  ] }
  const html = page(index, config)
  assert(html.includes('class="count">2</span>'))
  assert(html.includes('<h2>A &quot;&lt;test&gt;</h2>'))
  assert(html.includes("A &amp; B {{count}} $&amp;"))
  assert(html.includes('class="version">v7</span>'))
  assert(html.includes("No data access"))
  assert(html.includes('href="https://github.com/NotchEngine/plugins/tree/main/sample"'))
  assert(html.indexOf('<article id="a">') < html.indexOf('<article id="b">'))
  assert(html.includes("<h2>Tools</h2>"))
  assert.equal(html.match(/<article /g).length, 2)
  assert.equal(html.match(/class="heading"/g).length, 2)
  assert(html.includes("<b>Local files</b><br>~/Documents/status.json"))
  assert(html.includes("<title>NotchEngine plugins</title>") && html.includes("<h1>Plugin library</h1><p>Add this repository"))
  const named = page({ ...index, name: 'Tools & "More"', description: "Pages <for> work" }, config)
  assert(named.includes("<title>Tools &amp; &quot;More&quot;</title>"))
  assert(named.includes("<h1>Tools &amp; &quot;More&quot;</h1><p>Pages &lt;for&gt; work</p><p>Add this repository"))
  assert(page({ ...index, packages: [] }, { packages: [] }).includes("No plugins available."))
  config.packages[0].source = "../other"
  assert.throws(() => page(index, config))
})

test("invalid signatures, unsigned changes and modified packages block publishing", t => {
  const root = checkout(t)
  const catalog = join(root, "repository.json")
  const config = join(root, "repository-config.json")
  const original = readFileSync(catalog)
  const metadata = readFileSync(config)
  writeFileSync(catalog, JSON.stringify({ ...JSON.parse(original), signature: "" }))
  assert.throws(() => build(root), /signature/)
  writeFileSync(catalog, original)
  writeFileSync(config, JSON.stringify({ ...JSON.parse(metadata), sequence: -1 }))
  assert.throws(() => build(root), /sequence/)
  writeFileSync(config, metadata)
  const [first] = JSON.parse(Buffer.from(JSON.parse(original).payload, "base64")).packages
  if (first) {
    writeFileSync(join(root, first.downloadURL), "bad")
    assert.throws(() => build(root), /Digest mismatch/)
  }
})
