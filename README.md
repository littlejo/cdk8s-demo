# cdk8s-demo

The manifests of the cluster `prod`, written in TypeScript with
[cdk8s](https://cdk8s.io) and [@vates/cdk8s-gitops](https://github.com/vatesfr/cdk8s-gitops): the code
is in `cdk8s/`, the manifests it synthesizes in `cdk8s-dist/<cluster>/` (committed: what the
Flux of the cluster deploys), one directory per app.

## Quickstart

From a workstation with nothing installed (mise, node, the age key): the Getting started of
[@vates/cdk8s-gitops](https://github.com/vatesfr/cdk8s-gitops/blob/main/docs/getting-started.md).

The tools are pinned in `mise.toml`:

```bash
mise trust && mise install
mise dependances   # npm install, and the git hooks
mise synth         # cdk8s-dist/
mise ci            # the checks of the CI
```

## Adding an app

```bash
mise new <name>   # src/charts/<name>.ts, its namespace, its entry in APPS (src/main.ts)
```

A Helm chart: declare it in `cdk8s/charts.yaml`, `mise regenerate`, then
`mise new <chart>`. Its `dependsOn` in `APPS`: what must be ready first.

An app goes on every cluster; on some only: its `clusters` in `APPS`, and the ones of its
namespace in `NAMESPACE_CLUSTERS` (`src/config.ts`). A test checks that each cluster has the
namespaces of its apps.

## Secrets

Written as cdk8s code in `cdk8s/src/secrets/` (gitignored, see `src/secrets.example/`),
encrypted with sops for the recipients of `.sops.yaml`: `mise sops` (the code in
`cdk8s/secrets/`, the Secrets in `cdk8s-secrets/<cluster>/`), `mise unsops` to get the code back.
Each cluster decrypts its own Secrets only (its rule in `.sops.yaml`).
Never commit a secret in clear: the pre-commit hook refuses it.

## Flux

A cluster deploys `cdk8s-dist/<cluster>/` with Flux: `cdk8s-dist/<cluster>/fluxcd-git/` holds the
GitRepository of this repository (`https://github.com/littlejo/cdk8s-demo`, branch `main`), the root Kustomization
applying that directory, and one Kustomization per app. Once, on each cluster:

1. Install Flux (`flux install`), or deploy its controllers as an app of this repository.
2. The credentials of this repository: the Secret `git-credentials` of `flux-system` (`username`,
   `password`: a token with the repository read scope).
3. The age private key of the cluster (`age-keygen -pq`: post-quantum): the Secret `sops-age` of `flux-system` (`age.agekey`),
   its public key added to the `cdk8s-secrets/<cluster>/` rule of `.sops.yaml`, then `mise unsops && mise sops`
   (the Secrets encrypted again for it).
4. `kubectl apply -f cdk8s-dist/<cluster>/fluxcd-git/`: Flux takes over from there.
