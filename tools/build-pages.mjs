import assert from "node:assert/strict"
import { createHash, createPublicKey, verify } from "node:crypto"
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const officialKey = "IVjWvH3B9quyR6d09ZyHTbVBZir4I4EIw3PpkWvCSAA="
const publicKey = createPublicKey({
  format: "jwk",
  key: { kty: "OKP", crv: "Ed25519", x: Buffer.from(officialKey, "base64").toString("base64url") }
})
const labels = {
  activity: "App activity", files: "Local files", network: "HTTPS requests", accounts: "Saved sign-ins",
  services: "Command-line tools", system: "System status"
}

function openSigned(bytes) {
  const { payload, signature } = JSON.parse(bytes)
  const data = Buffer.from(payload, "base64")
  assert(verify(null, data, publicKey, Buffer.from(signature, "base64")), "Invalid publisher signature")
  return JSON.parse(data)
}

function escape(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
}

// Only the fragments built below may contain markup. Interpolate values once.
function render(template, values, fragments = {}) {
  return template.replace(/{{(\w+)}}/g, (_, name) => {
    if (Object.hasOwn(fragments, name)) return fragments[name]
    assert(Object.hasOwn(values, name), "Unknown template field: " + name)
    return escape(values[name])
  })
}

const template = name => readFileSync(new URL("../site/" + name + ".html", import.meta.url), "utf8")
const card = template("card")

export function page(index, config) {
  const { repository, packages } = index
  const [owner, project] = repository.split("/")
  const origin = "https://github.com/" + repository
  const list = "https://" + owner.toLowerCase() + ".github.io/" + project + "/repository.json"
  const entries = new Map(config.packages.map(entry => [entry.digest, entry]))
  assert.equal(entries.size, packages.length, "The configuration and signed plugin list must match")
  const cards = packages.map(({ manifest, digest, description }) => {
    const entry = entries.get(digest)
    assert(entry && entry.description === description, "Re-sign the changed release configuration")
    assert.match(entry.source, /^[A-Za-z0-9_-]+$/)
    const { id, name, version } = manifest
    const permissions = Object.entries(manifest.permissions).map(([kind, targets]) => {
      assert(Object.hasOwn(labels, kind), "Unknown permission: " + kind)
      const names = targets.map(target => manifest.inputs?.find(p => p.id === target)?.name ?? target)
      return "<li><b>" + labels[kind] + "</b><br>" + escape(names.join(", ")) + "</li>"
    }).join("") || "<li>No data access</li>"
    return render(card, { id, name, version, description, source: origin + "/tree/main/" + entry.source },
      { permissions })
  })
  const about = index.description ? "<p>" + escape(index.description) + "</p>" : ""
  return render(template("index"), {
    owner, origin, list, encodedList: encodeURIComponent(list), count: cards.length,
    title: index.name ?? owner + " plugins", heading: index.name ?? "Plugin library"
  }, { about, cards: cards.join("\n") || "<p>No plugins available.</p>" })
}

export function build(root) {
  const bytes = readFileSync(join(root, "repository.json"))
  assert.equal(JSON.parse(bytes).key, officialKey)
  const index = openSigned(bytes)
  assert.equal(index.repository, "NotchEngine/plugins")
  const config = JSON.parse(readFileSync(join(root, "repository-config.json")))
  for (const field of ["repository", "name", "description", "translations", "sequence", "expires", "revoked"]) {
    assert.deepEqual(config[field], index[field], "Unsigned change to " + field)
  }
  const html = page(index, config)
  const bundles = index.packages.map(({ manifest, downloadURL, key, digest }) => {
    assert.equal(key, officialKey)
    assert.equal(manifest.repository, index.repository)
    assert.match(manifest.id, /^[a-z0-9][a-z0-9.-]{0,63}$/)
    assert(Number.isSafeInteger(manifest.version) && manifest.version > 0)
    assert.equal(downloadURL, `packages/${manifest.id}-v${manifest.version}.notchplugin`)
    assert(!index.revoked.includes(digest))
    const data = readFileSync(join(root, downloadURL))
    assert.equal(createHash("sha256").update(data).digest("hex"), digest, "Digest mismatch: " + downloadURL)
    assert.deepEqual(openSigned(data).manifest, manifest)
    return { downloadURL, data }
  })

  const out = join(root, "_site")
  rmSync(out, { recursive: true, force: true })
  mkdirSync(join(out, "packages"), { recursive: true })
  writeFileSync(join(out, "index.html"), html)
  writeFileSync(join(out, "repository.json"), bytes)
  for (const { downloadURL, data } of bundles) writeFileSync(join(out, downloadURL), data)
}

if (import.meta.main) build(process.cwd())
