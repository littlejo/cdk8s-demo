import { GitRef } from "@vates/cdk8s-gitops";

// The clusters deployed from this repository: each gets its manifests in cdk8s-dist/<name>/,
// its Secrets in cdk8s-secrets/<name>/, and its Flux follows `gitRef`
export type EnvironmentName = "prod";

export interface Environment {
  readonly name: EnvironmentName;
  readonly gitRef: GitRef;
}

export const ENVIRONMENTS: Record<EnvironmentName, Environment> = {
  prod: { name: "prod", gitRef: { branch: "main" } }
};

export const DIST_DIR = "../cdk8s-dist";

// Output directory of `app` in `env`, e.g. ../cdk8s-dist/prod/namespaces
export function distDir(env: Environment, app: string): string {
  return `${DIST_DIR}/${env.name}/${app}`;
}
