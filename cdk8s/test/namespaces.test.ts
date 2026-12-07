import { Testing } from "cdk8s";
import { Namespaces } from "../src/charts/namespaces";
import { NAMESPACES } from "../src/config";
import { ENVIRONMENTS } from "../src/environments";

const PREFIX = "pod-security.kubernetes.io/";
const [env] = Object.values(ENVIRONMENTS);

function labels(...args: ConstructorParameters<typeof Namespaces>) {
  const objects = Testing.synth(new Namespaces(...args));
  return new Map(objects.map((o) => [o.metadata.name, o.metadata.labels]));
}

describe("Namespaces", () => {
  test("one Namespace per entry of NAMESPACES, on every cluster by default", () => {
    expect([...labels(Testing.app(), "ns", env, {}, {}).keys()].sort()).toEqual(
      Object.values(NAMESPACES).sort()
    );
  });

  test("not on a cluster NAMESPACE_CLUSTERS leaves out", () => {
    const names = labels(Testing.app(), "ns", env, {}, { fluxcd: [] });
    expect(names.has(NAMESPACES.fluxcd)).toBe(false);
  });

  test("by default: restricted enforced", () => {
    expect(labels(Testing.app(), "ns", env, {}).get(NAMESPACES.fluxcd)).toEqual({
      [`${PREFIX}enforce`]: "restricted",
      [`${PREFIX}warn`]: "restricted",
      [`${PREFIX}audit`]: "restricted"
    });
  });
});
