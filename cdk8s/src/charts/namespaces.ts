import { Construct } from "constructs";
import { Chart, podSecurityLabels } from "@vates/cdk8s-gitops";
import * as k8s from "../imports/k8s";
import {
  DEFAULT_POD_SECURITY,
  NAMESPACE_CLUSTERS,
  NAMESPACES,
  POD_SECURITY,
  PodSecurity
} from "../config";
import { Environment, EnvironmentName } from "../environments";

type NamespaceKey = keyof typeof NAMESPACES;

// The Namespaces of NAMESPACES on the cluster `env` (NAMESPACE_CLUSTERS), labeled with their Pod
// Security level
export class Namespaces extends Chart {
  constructor(
    scope: Construct,
    id: string,
    env: Environment,
    podSecurity: Partial<Record<NamespaceKey, PodSecurity>> = POD_SECURITY,
    clusters: Partial<Record<NamespaceKey, EnvironmentName[]>> = NAMESPACE_CLUSTERS
  ) {
    super(scope, id);

    for (const [key, namespace] of Object.entries(NAMESPACES)) {
      if (!(clusters[key as NamespaceKey] ?? [env.name]).includes(env.name)) {
        continue;
      }
      const [enforce, target] = podSecurity[key as NamespaceKey] ?? DEFAULT_POD_SECURITY;
      new k8s.KubeNamespace(this, `${id}-${namespace}`, {
        metadata: { name: namespace, labels: podSecurityLabels(enforce, target) }
      });
    }
  }
}
