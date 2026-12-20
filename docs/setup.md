# Development

Use Node.js 24.2 or later. To start a separate plugin, run `npx github:NotchEngine/plugin-sdk my-plugin`. To work on this repository, run the following commands at its root.

```sh
npm ci
npm run check
npm test
npm run dev
```

Edit the modules and declarative inputs inside the plugin directory. The watcher checks TypeScript, bundles the entry and runs synthetic fixtures on changes. The local preview executes your own code in Node. Production pages run in the macOS sandbox service.

## Publish

Review the source, manifests and fixtures together. Verify that GitHub still reports owner ID `371162063` and repository ID `1504394235` before using the offline official signing key. The CLI flag only enables validation of restricted declarations. The app requires the pinned key and repository identity.

```sh
npx notch-plugin pack agents "$OFFICIAL_KEY" ../agents.notchplugin --official
# Update repository-config.json with the digest and sequence.
npx notch-repository .. "$OFFICIAL_KEY"
```

Commit `packages/`, `repository-config.json` and `repository.json` together. The SDK also writes a root `index.html` and `.nojekyll` during signing. Git ignores these files. GitHub Actions builds the site on each push to `main` and publishes it to GitHub Pages.

Each entry needs a local package filename, SHA-256 digest, source directory and short description. Increase the integer plugin version for every release. Increase the sequence on each change and renew the Unix expiration before it passes. To withdraw a release, remove or replace its entry and append its digest to `revoked`. Keep all earlier revocations.

Keep the private key outside the checkout. Sign only reviewed official builds. Community authors [publish their own repositories](https://github.com/NotchEngine/plugin-sdk/blob/main/docs/guide.md#publish-a-repository) with their own keys.

## Website

After `npm ci`, run `npm run test:pages` and `npm run build:pages`. Open `_site/index.html` to preview. Pull requests run the same checks without deploying. You can rebuild `main` from the **Publish plugin library** workflow in Actions.

Edit `site/index.html` for the layout or `site/card.html` for the shared card. The signed index supplies the plugin order, names, versions, descriptions and permissions. Each package digest links its card to the source directory in `repository-config.json`. New releases use the same template automatically. Template changes alone require no signing.

The build checks the official signatures, configuration and package digests. It publishes only the rendered HTML, the original `repository.json` and the packages listed in that index. Keep the Pages source set to **GitHub Actions**.
