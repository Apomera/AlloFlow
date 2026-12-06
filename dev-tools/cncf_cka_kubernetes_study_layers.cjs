'use strict';

// Study Layers for CNCF Certified Kubernetes Administrator (CKA) (`cncf-cka-kubernetes-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored CKA workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { CKA_UNITS, CKA_TOPICS } = require('./cncf_cka_kubernetes_blueprint.cjs');

function buildCkaStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'cka-qr-01',
      unitId: CKA_UNITS[0].id,
      title: 'D1 Quick Reference: Control Plane Ports, kubeadm Upgrade Order, etcd Raft Math, RBAC & CSR/Helm',
      formulas: [
        'Control Plane Ports: kube-apiserver=6443 | etcd=2379/2380 | kubelet=10250 | kube-scheduler=10259 | kube-controller-manager=10257',
        'etcd Raft Quorum = floor(N/2) + 1 | Fault Tolerance = floor((N-1)/2) [N=3: Q=2, T=1 | N=5: Q=3, T=2 | N=7: Q=4, T=3]',
        'Version Skew: Upgrade max 1 minor version at a time | kubelet <= 3 minors behind API | kubectl +/- 1 minor',
        'Certificate Lifetimes: kubeadm leaf certs = 365 days | Cluster CA = 10 years | Bootstrap join token = 24 hours',
        'RBAC Scope: RoleBinding clamps Role OR ClusterRole to 1 namespace | ClusterRoleBinding grants ClusterRole cluster-wide',
      ],
      decisionRules: [
        'Upgrade sequence: 1st Control Plane (`kubeadm upgrade apply`) -> Other CP (`upgrade node`) -> Workers (`drain --ignore-daemonsets`, `upgrade node`, `kubelet`, `uncordon`).',
        'etcd restore: `etcdutl snapshot restore <file> --data-dir=<new-dir>` then update `hostPath.path` in `/etc/kubernetes/manifests/etcd.yaml`.',
        'Identity mapping: X.509 `CN` = Username, `O` = RBAC Group; verify permissions with `kubectl auth can-i <verb> <res> --as=...`.',
      ],
      cautions: [
        'Never scale etcd to an even count (4 or 6)—it adds zero extra fault tolerance while raising quorum requirements.',
        'Always verify `apiGroups` (`""` for Pods/Secrets, `"apps"` for Deployments/DaemonSets) when authoring RBAC rules.',
      ],
    },
    {
      id: 'cka-qr-02',
      unitId: CKA_UNITS[1].id,
      title: 'D2 Quick Reference: RollingUpdate Ceil/Floor, Controllers, Scheduling, QoS & PV/PVC Storage',
      formulas: [
        'RollingUpdate: Max Pods = replicas + ceil(replicas * maxSurgePct) | Min Avail = replicas - floor(replicas * maxUnavailablePct) [Default 25%/25%]',
        'Job Waves = ceil(completions / parallelism) | Default backoffLimit = 6 | Default Deployment revisionHistoryLimit = 10',
        'Resource Packing: Max Pods = min(floor(nodeCpuM / podCpuM), floor(nodeMemMi / podMemMi)) [1 CPU = 1000m | 1 GiB = 1024 MiB]',
        'QoS Eviction Order: BestEffort (first) -> Burstable (second) -> Guaranteed (last; ALL containers CPU & Mem req == lim)',
        'Storage Modes: RWO = 1 node RW | ROX = many nodes RO | RWX = many nodes RW | RWOP = 1 Pod RW',
      ],
      decisionRules: [
        'Workload picker: Stateless -> Deployment; 1/node -> DaemonSet; Ordinal + per-Pod PVC -> StatefulSet + Headless Svc; Finite -> Job.',
        'Dedicated nodes: Pair Node Taint (`NoSchedule`/`NoExecute`) + Pod Toleration (repels others) WITH `nodeAffinity` (attracts target Pods).',
        'AZ-aware dynamic storage: Configure StorageClass `volumeBindingMode: WaitForFirstConsumer` and `reclaimPolicy: Retain` for critical data.',
      ],
      cautions: [
        'A Toleration alone does NOT force a Pod onto a tainted node—add `nodeSelector` or `nodeAffinity` to guarantee placement.',
        'ConfigMap/Secret `subPath` mounts and `env` variables do NOT auto-refresh on update; full volume mounts do.',
      ],
    },
    {
      id: 'cka-qr-03',
      unitId: CKA_UNITS[2].id,
      title: 'D3 Quick Reference: CNI/CIDR Capacity, Service Types, Ingress/Gateway API, CoreDNS & NetPol Logic',
      formulas: [
        'Pod CIDR Node Capacity = 2^(nodePrefix - clusterPrefix) | Usable IPs per Subnet = 2^(32 - prefix) - 2 [/24=254, /25=126, /26=62]',
        'NodePort Valid Range: 30000 to 32767 (2,768 total ports; default kubelet maxPods = 110 fits /25)',
        'CoreDNS FQDNs: Service = <svc>.<ns>.svc.cluster.local | Pod = <a-b-c-d>.<ns>.pod.cluster.local | Default ndots = 5',
        'NetworkPolicy Peer Logic: 1 YAML hyphen (`- ns + pod`) = AND | 2 YAML hyphens (`- ns` / `- pod`) = OR',
        'Gateway API Chain: GatewayClass (infra) -> Gateway (listeners/TLS) -> HTTPRoute (parentRefs + weighted backendRefs)',
      ],
      decisionRules: [
        'CNI capability: Choose Calico or Cilium for NetworkPolicy enforcement; bare Flannel ignores NetworkPolicies.',
        'Source IP preservation: Set `externalTrafficPolicy: Local` on NodePort/LoadBalancer Services to preserve real client IPs.',
        'Host-network DNS: Pods with `hostNetwork: true` require `dnsPolicy: ClusterFirstWithHostNet` to reach CoreDNS.',
      ],
      cautions: [
        'Never forget to whitelist UDP and TCP port 53 in Egress NetworkPolicies—otherwise every Service DNS lookup fails.',
        '`dnsPolicy: Default` inherits the worker node’s `/etc/resolv.conf` rather than CoreDNS (`ClusterFirst` is the Kubernetes default).',
      ],
    },
    {
      id: 'cka-qr-04',
      unitId: CKA_UNITS[3].id,
      title: 'D4 Quick Reference: Pod/Node Failure Triage, Probe Timing, HPA Math, Pod Security & Network Debug',
      formulas: [
        'HPA Desired Replicas = clamp(ceil(currentReplicas * (currentMetric / targetMetric)), minReplicas, maxReplicas)',
        'HPA Safeguards: Requires Metrics Server + container `requests.cpu` | 10% tolerance band | 300s default scale-down window',
        'Probe Failure Window = initialDelaySeconds + (periodSeconds * failureThreshold) | Default terminationGracePeriodSeconds = 30s',
        'Container Exit Codes: OOMKilled = 137 (128 + SIGKILL 9) | SIGTERM = 143 (128 + 15) | Success = 0',
        'Pod Security Admission Labels: pod-security.kubernetes.io/{enforce,audit,warn}={privileged,baseline,restricted}',
      ],
      decisionRules: [
        'Control plane offline (port 6443 refused): SSH to control plane -> `crictl ps -a` / `crictl logs` -> fix `/etc/kubernetes/manifests/*.yaml`.',
        'Worker NotReady: SSH to worker -> `systemctl status kubelet` -> `journalctl -u kubelet -xe` -> inspect `/var/lib/kubelet/config.yaml`.',
        'Service broken: `kubectl get ep` (empty = selector/readiness) -> `targetPort`/0.0.0.0 -> `nslookup` (CoreDNS) -> Egress & Ingress NetPols.',
      ],
      cautions: [
        'In a `restricted` PSA namespace, every container needs `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `capabilities.drop: ["ALL"]`, and `seccompProfile: RuntimeDefault`.',
        'Running HPA and VPA (Auto) concurrently on the same CPU metric causes conflicting scaling oscillations.',
      ],
    },
  ];

  const glossary = [
    { term: 'kube-apiserver', definition: 'Central Kubernetes REST control plane server (TCP 6443) handling authentication, RBAC authorization, admission webhooks, and exclusive read/write access to etcd.', unitId: CKA_UNITS[0].id },
    { term: 'etcd Raft Quorum', definition: 'Strict majority of voting etcd members (`floor(N/2) + 1`) required to commit cluster state writes; an odd count (3, 5, 7) maximizes fault tolerance (`floor((N-1)/2)`).', unitId: CKA_UNITS[0].id },
    { term: 'kubelet', definition: 'Host-level systemd node agent (TCP 10250) that runs Pod containers via the Container Runtime Interface (CRI), executes probes, and manages static Pods in `/etc/kubernetes/manifests`.', unitId: CKA_UNITS[0].id },
    { term: 'kubectl drain', definition: 'Maintenance command that cordons a node (`SchedulingDisabled`) and gracefully evicts controller-managed Pods (using `--ignore-daemonsets` to skip node-level DaemonSets).', unitId: CKA_UNITS[0].id },
    { term: 'ClusterRole with RoleBinding', definition: 'RBAC pattern that reuses a cluster-wide permission template (`ClusterRole`) while clamping its effective permissions strictly to the single namespace of the `RoleBinding`.', unitId: CKA_UNITS[0].id },
    { term: 'CertificateSigningRequest (CSR)', definition: 'Kubernetes API object (`certificates.k8s.io/v1`) used to request and approve (`kubectl certificate approve`) cluster-CA-signed X.509 client certificates (`CN` = user, `O` = group).', unitId: CKA_UNITS[0].id },
    { term: 'Kustomize', definition: 'Built-in template-free Kubernetes configuration tool (`kubectl apply -k`) that layers environment-specific patches over shared base YAML manifests via `kustomization.yaml`.', unitId: CKA_UNITS[0].id },
    { term: 'RollingUpdate maxSurge & maxUnavailable', definition: 'Deployment rollout parameters controlling extra peak Pods (percentage rounded UP via `ceil`) and permissible unavailable Pods (percentage rounded DOWN via `floor`), defaulting to 25% each.', unitId: CKA_UNITS[1].id },
    { term: 'StatefulSet', definition: 'Workload controller providing deterministic ordinal Pod names (`app-0`, `app-1`), ordered rollout/scaling, stable DNS via a Headless Service, and per-replica PersistentVolumeClaims.', unitId: CKA_UNITS[1].id },
    { term: 'Native Sidecar Container', definition: 'Helper container declared under `initContainers` with `restartPolicy: Always` so it starts before app containers, stays running alongside them, and cleanly exits when a Job finishes.', unitId: CKA_UNITS[1].id },
    { term: 'Taint NoExecute', definition: 'Node repulsion rule that both blocks new untolerating Pods from scheduling and evicts already-running Pods lacking a matching toleration (optionally delayed by `tolerationSeconds`).', unitId: CKA_UNITS[1].id },
    { term: 'Pod Anti-Affinity', definition: 'Scheduling rule using a `topologyKey` (such as `kubernetes.io/hostname` or zone) to spread replicas across distinct nodes or availability zones for fault isolation.', unitId: CKA_UNITS[1].id },
    { term: 'Static Pod', definition: 'Pod launched directly by a node kubelet from a YAML file in `/etc/kubernetes/manifests` without kube-scheduler involvement, represented in the API by a read-only mirror Pod.', unitId: CKA_UNITS[1].id },
    { term: 'Guaranteed QoS Class', definition: 'Highest Kubernetes eviction-protection class assigned only when every container in a Pod declares equal CPU and memory requests and limits.', unitId: CKA_UNITS[1].id },
    { term: 'LimitRange vs. ResourceQuota', definition: 'Namespace controls where `LimitRange` injects per-container default and min/max requests/limits while `ResourceQuota` caps aggregate CPU, memory, and object counts across the namespace.', unitId: CKA_UNITS[1].id },
    { term: 'WaitForFirstConsumer', definition: 'StorageClass `volumeBindingMode` that defers dynamic PersistentVolume creation and binding until a Pod referencing the PVC is scheduled, ensuring node/zone topology alignment.', unitId: CKA_UNITS[1].id },
    { term: 'PersistentVolume Reclaim Policy', definition: 'Lifecycle action (`Retain` vs. `Delete`) executed when a bound PVC is deleted; `Retain` keeps the PV (`Released`) and underlying storage intact for manual recovery.', unitId: CKA_UNITS[1].id },
    { term: 'Container Network Interface (CNI)', definition: 'Standard plugin specification (`/etc/cni/net.d/`) providing flat non-NAT Pod IP routing across cluster nodes; plugins like Calico and Cilium also enforce NetworkPolicies.', unitId: CKA_UNITS[2].id },
    { term: 'Headless Service', definition: 'Kubernetes Service setting `clusterIP: None` to omit virtual IP allocation so CoreDNS returns direct A/AAAA DNS records for every ready backing Pod IP.', unitId: CKA_UNITS[2].id },
    { term: 'NodePort Service', definition: 'Service type that allocates a cluster-wide static port (`30000-32767`) on every node and forwards incoming node traffic to matching backend Pods via kube-proxy.', unitId: CKA_UNITS[2].id },
    { term: 'externalTrafficPolicy: Local', definition: 'Service routing setting that delivers external NodePort/LoadBalancer traffic strictly to Pods on the receiving node, preserving real client source IPs by avoiding cross-node SNAT.', unitId: CKA_UNITS[2].id },
    { term: 'Gateway API HTTPRoute', definition: 'Role-oriented Layer-7 routing resource attaching to a `Gateway` via `parentRefs` to express HTTP host/path/header matching and native weighted traffic splitting across Services.', unitId: CKA_UNITS[2].id },
    { term: 'CoreDNS ndots:5', definition: 'Default Pod `/etc/resolv.conf` threshold causing names with fewer than 5 dots to traverse cluster search domains before absolute resolution unless terminated with a trailing dot.', unitId: CKA_UNITS[2].id },
    { term: 'NetworkPolicy Default Deny', definition: 'Namespace isolation guardrail matching `podSelector: {}` with `policyTypes: [Ingress, Egress]` and empty allow lists so only explicitly permitted traffic (including DNS port 53) flows.', unitId: CKA_UNITS[2].id },
    { term: 'OOMKilled (Exit Code 137)', definition: 'Container termination triggered by the Linux kernel OOM killer (`128 + SIGKILL 9`) when a container exceeds its `resources.limits.memory` cgroup ceiling.', unitId: CKA_UNITS[3].id },
    { term: 'Startup Probe', definition: 'Container health probe that suspends `livenessProbe` and `readinessProbe` checks until a slow-booting application passes initialization once.', unitId: CKA_UNITS[3].id },
    { term: 'crictl', definition: 'Host-level Container Runtime Interface (CRI) diagnostic CLI (`crictl ps -a`, `crictl logs`) used on control plane and worker nodes when `kube-apiserver` is offline.', unitId: CKA_UNITS[3].id },
    { term: 'HorizontalPodAutoscaler (HPA)', definition: 'Autoscaling controller adjusting workload replica counts via `ceil(current * (metric / target))` clamped to `[minReplicas, maxReplicas]` using Metrics Server and container `requests.cpu`.', unitId: CKA_UNITS[3].id },
    { term: 'Pod Security Admission (PSA)', definition: 'Built-in Kubernetes admission controller enforcing `privileged`, `baseline`, or `restricted` security profiles via namespace labels (`enforce`, `audit`, `warn`).', unitId: CKA_UNITS[3].id },
    { term: 'EndpointSlice', definition: 'Scalable network object tracking the Ready IP addresses and ports of Pods matched by a Service selector; an empty EndpointSlice immediately flags a selector or readiness failure.', unitId: CKA_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'cka-pb-01',
      unitId: CKA_UNITS[0].id,
      title: 'Fixing etcd Quorum Even-Node Traps, Snapshot Restore hostPath & RBAC Scope Clamping',
      misconception: 'Deploying 4 etcd nodes expecting 2-failure tolerance, restoring etcd without editing `etcd.yaml`, or thinking a `ClusterRole` inside a `RoleBinding` grants cluster-wide access.',
      remediationSteps: [
        'Always compute etcd quorum as `floor(N/2) + 1` and tolerance as `floor((N-1)/2)`: 3 nodes survive 1, 5 survive 2, 7 survive 3—never use even counts.',
        'After `etcdutl snapshot restore backup.db --data-dir=/var/lib/etcd-new`, immediately update the `hostPath.path` inside `/etc/kubernetes/manifests/etcd.yaml` so kubelet restarts etcd against the restored data.',
        'Audit RBAC by separating definition (`Role`/`ClusterRole`) from binding (`RoleBinding` = 1 namespace always; `ClusterRoleBinding` = all namespaces), and test with `kubectl auth can-i ... --as=...`.',
      ],
      practiceItemIds: [...byTopic('1.3').slice(0, 2), ...byTopic('1.4').slice(0, 2), ...byTopic('1.5').slice(0, 2)],
    },
    {
      id: 'cka-pb-02',
      unitId: CKA_UNITS[0].id,
      title: 'Executing Zero-Error kubeadm Upgrades, Node Drains & X.509 CSR Approvals',
      misconception: 'Skipping minor versions during kubeadm upgrades, running `upgrade apply` on worker nodes, or setting `OU` instead of `O` for X.509 RBAC groups.',
      remediationSteps: [
        'Upgrade strictly one minor version at a time: first control plane runs `kubeadm upgrade apply`, whereas secondary control planes and workers run `kubeadm upgrade node`.',
        'Before upgrading any node, run `kubectl drain <node> --ignore-daemonsets --delete-emptydir-data`, restart `kubelet` after package upgrade, and remember `kubectl uncordon <node>`.',
        'For X.509 client authentication, set `CN=<username>` and `O=<group>`, approve via `kubectl certificate approve <csr>`, and verify the context with `kubectl config use-context`.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 2), ...byTopic('1.2').slice(0, 2), ...byTopic('1.5').slice(2, 4)],
    },
    {
      id: 'cka-pb-03',
      unitId: CKA_UNITS[1].id,
      title: 'Mastering RollingUpdate Rounding, Taint+Affinity Pairing & QoS/Storage Pitfalls',
      misconception: 'Rounding `maxUnavailable` up instead of down, using Tolerations without Node Affinity to dedicate nodes, or thinking a `WaitForFirstConsumer` PVC stuck Pending is broken.',
      remediationSteps: [
        'Compute RollingUpdate bounds cleanly: `maxSurge` rounds UP (`ceil`) and `maxUnavailable` rounds DOWN (`floor`); never set both to 0.',
        'Pair a Node Taint + Pod Toleration (repels other Pods) with `nodeAffinity` or `nodeSelector` (pulls target Pods) to isolate dedicated hardware.',
        'Check QoS (`Guaranteed` needs ALL containers `req == lim` for CPU & mem), pair `ResourceQuota` with a `LimitRange`, and mount a Pod before expecting a `WaitForFirstConsumer` PVC to bind.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.3').slice(0, 2), ...byTopic('2.4').slice(0, 1), ...byTopic('2.5').slice(0, 1)],
    },
    {
      id: 'cka-pb-04',
      unitId: CKA_UNITS[2].id,
      title: 'Eliminating NetworkPolicy AND/OR Dash Bugs, Blocked DNS Port 53 & CoreDNS HostNet Traps',
      misconception: 'Adding an extra YAML dash in `ingress.from`, forgetting UDP/TCP 53 in Egress NetworkPolicies, or assuming `dnsPolicy: Default` uses CoreDNS.',
      remediationSteps: [
        'Count YAML hyphens inside `NetworkPolicy` `from:`/`to:` arrays: ONE leading hyphen with `namespaceSelector` + `podSelector` means `AND`; TWO hyphens mean `OR`.',
        'Whenever you apply a default-deny Egress NetworkPolicy, explicitly add an egress allow rule for UDP and TCP port `53` so CoreDNS resolution stays functional.',
        'Set `dnsPolicy: ClusterFirstWithHostNet` on `hostNetwork: true` Pods, and remember `dnsPolicy: Default` uses node DNS rather than CoreDNS.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 1), ...byTopic('3.4').slice(0, 2), ...byTopic('3.5').slice(0, 3)],
    },
    {
      id: 'cka-pb-05',
      unitId: CKA_UNITS[2].id,
      title: 'Separating Service Ports, Headless DNS, Ingress Prefix Rules & Gateway API Resources',
      misconception: 'Confusing `port` with `targetPort`, thinking Ingress `Prefix: /api` matches `/apiv2`, or putting an Ingress TLS Secret in another namespace.',
      remediationSteps: [
        'Map ports accurately: external node hits `nodePort` (`30000-32767`), internal ClusterIP hits `port`, and container listens on `targetPort`; set `clusterIP: None` for Headless Pod A records.',
        'Verify Ingress `ingressClassName`, same-namespace `kubernetes.io/tls` Secret, and segment-based `Prefix` matching (`/api` matches `/api/v1`, never `/apiv2`).',
        'In Gateway API, let operators manage `Gateway` listeners while developers deploy `HTTPRoute` manifests referencing `parentRefs` and weighted `backendRefs`.',
      ],
      practiceItemIds: [...byTopic('3.2').slice(0, 3), ...byTopic('3.3').slice(0, 3)],
    },
    {
      id: 'cka-pb-06',
      unitId: CKA_UNITS[3].id,
      title: 'Accelerating Control Plane Recovery, HPA `<unknown>` Fixes & Restricted Pod Security',
      misconception: 'Running `kubectl` when port 6443 is down, expecting HPA to work without `requests.cpu`, or placing `capabilities` in Pod-level `securityContext`.',
      remediationSteps: [
        'When port 6443 is refused, SSH to the control plane node and run `crictl ps -a` / `crictl logs` plus inspect `/etc/kubernetes/manifests/*.yaml`; for worker `NotReady`, inspect `systemctl/journalctl -u kubelet`.',
        'Fix HPA `<unknown>` by confirming Metrics Server runs AND every container defines `resources.requests.cpu`; compute targets with `clamp(ceil(cur * metric / target), min, max)`.',
        'Pass `restricted` Pod Security Admission by setting `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `capabilities: { drop: ["ALL"] }`, and `seccompProfile: { type: RuntimeDefault }` at the proper container/Pod level.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 1), ...byTopic('4.2').slice(0, 2), ...byTopic('4.3').slice(0, 1), ...byTopic('4.4').slice(0, 1), ...byTopic('4.5').slice(0, 1)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'cka-ws-01-ha-upgrade-etcd-rbac-plan',
      title: 'Workshop 1: HA etcd Quorum Sizing, Snapshot Restore, kubeadm Minor Upgrade & Least-Privilege RBAC',
      chapterId: 'cka-ch-01',
      unitId: CKA_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A production kubeadm cluster running Kubernetes v1.30 on 5 stacked control plane nodes and 12 worker nodes must be upgraded to v1.31 without data loss. Before upgrading, the operations lead asks you to: (1) verify etcd Raft quorum and maximum tolerable simultaneous control plane failures (and explain why 4 control plane nodes would be an anti-pattern); (2) capture a verified etcd snapshot and document the exact restore procedure to `/var/lib/etcd-restored`; (3) detail the ordered upgrade steps for the first control plane, remaining control planes, and worker nodes; and (4) grant a new SRE (`CN=devon, O=sre-ops`) read-only access to Pods and Deployments strictly inside the `checkout` namespace using a reusable ClusterRole and verify access via CLI.',
      stimulus: '5 CP + 12 workers | v1.30 -> v1.31 kubeadm upgrade | etcd quorum + backup/restore | Reusable ClusterRole clamped to `checkout` + `auth can-i`.',
      taskParts: [
        'Compute exact etcd Raft quorum and fault tolerance for 5 members versus 4 members, and specify the TLS-authenticated `etcdctl snapshot save` and `etcdutl snapshot restore` + `etcd.yaml` recovery workflow.',
        'Lay out the exact kubeadm v1.30 -> v1.31 upgrade sequence across the primary control plane, secondary control planes, and worker nodes including drain, kubelet restart, and uncordon steps.',
        'Design the reusable `ClusterRole` (covering core `""` and `"apps"` API groups) paired with a namespace `RoleBinding` for `sre-ops`, and write the exact `kubectl auth can-i` verification commands.',
      ],
      planningFrame: [
        { step: '1. etcd Quorum & Restore', guidance: 'For N=5: `quorum = floor(5/2) + 1 = 3`, `tolerance = floor((5-1)/2) = 2` failures (N=4 needs quorum 3 and tolerates only 1 failure—worse availability than 3!). Back up with `ETCDCTL_API=3 etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key snapshot save /opt/pre-upgrade.db`. Restore via `etcdutl snapshot restore /opt/pre-upgrade.db --data-dir=/var/lib/etcd-restored` and update `hostPath.path` in `/etc/kubernetes/manifests/etcd.yaml`.' },
        { step: '2. kubeadm 1.30 -> 1.31 Order', guidance: 'Upgrade 1 minor version only. On **1st control plane**: upgrade `kubeadm` to `1.31.x`, run `kubeadm upgrade plan` and `kubeadm upgrade apply v1.31.x`, `kubectl drain cp-1 --ignore-daemonsets`, upgrade `kubelet` & `kubectl`, `systemctl daemon-reload && systemctl restart kubelet`, `kubectl uncordon cp-1`. On **other 4 control planes** and **12 workers**: drain -> upgrade `kubeadm` -> run `kubeadm upgrade node` -> upgrade `kubelet`/`kubectl` -> restart `kubelet` -> uncordon.' },
        { step: '3. Scoped RBAC & Audit', guidance: 'Create ClusterRole `workload-viewer` granting `["get", "list", "watch"]` on `apiGroups: [""]` (`pods`) and `apiGroups: ["apps"]` (`deployments`). Bind it to Group `sre-ops` (mapped from X.509 `O=sre-ops`) via a **RoleBinding** inside namespace `checkout` so access is clamped to `checkout`. Verify with `kubectl auth can-i list deployments -n checkout --as=devon --as-group=sre-ops` (`yes`) and `-n default` (`no`).' },
      ],
      sampleOutline: [
        'etcd Quorum & Snapshot Recovery: A 5-member etcd cluster requires `floor(5/2) + 1 = 3` healthy members for Raft quorum and tolerates `2` simultaneous failures, whereas a 4-member cluster also requires quorum `3` and tolerates only `1` failure (no gain over 3 nodes). Prior to upgrading, run `ETCDCTL_API=3 etcdctl snapshot save /opt/pre-upgrade.db` passing `--endpoints=https://127.0.0.1:2379` plus the etcd CA, server cert, and key from `/etc/kubernetes/manifests/etcd.yaml`. If rollback is required, restore to a fresh directory (`etcdutl snapshot restore /opt/pre-upgrade.db --data-dir=/var/lib/etcd-restored`) and update the `etcd-data` `hostPath.path` in `/etc/kubernetes/manifests/etcd.yaml` so `kubelet` restarts etcd cleanly.',
        'Ordered kubeadm Minor Upgrade: Upgrade the primary control plane first: install `kubeadm` `1.31.x`, validate with `kubeadm upgrade plan`, apply with `kubeadm upgrade apply v1.31.x`, drain with `--ignore-daemonsets`, upgrade `kubelet` and `kubectl`, reload and restart `kubelet`, and `kubectl uncordon`. Repeat sequentially on the remaining 4 control plane nodes and 12 worker nodes using `kubeadm upgrade node` instead of `apply`, draining and uncordoning each host cleanly.',
        'Least-Privilege Clamped RBAC: Define a reusable `ClusterRole` (`workload-viewer`) specifying `apiGroups: [""]` (`pods`) and `apiGroups: ["apps"]` (`deployments`) with verbs `get, list, watch`. Attach it to `Group: sre-ops` (from X.509 `O=sre-ops`) via a **`RoleBinding` in namespace `checkout`** so permissions never leak cluster-wide. Confirm with `kubectl auth can-i list deployments -n checkout --as=devon --as-group=sre-ops` (`yes`) and verify denial in `default` (`no`).',
      ],
      commonPitfalls: [
        'Running `kubeadm upgrade apply` on secondary control plane or worker nodes instead of `kubeadm upgrade node`, or forgetting to update `etcd.yaml` after `snapshot restore`.',
        'Omitting `apiGroups: ["apps"]` for Deployments or using a `ClusterRoleBinding` (granting cluster-wide access) instead of a namespace `RoleBinding`.',
      ],
      successCriteria: [
        '5-node quorum=3 / tolerance=2 (and 4-node anti-pattern) plus exact TLS backup and `--data-dir` + `etcd.yaml` restore steps are complete.',
        'Primary CP (`upgrade apply`) -> secondary CPs & workers (`upgrade node`, `drain --ignore-daemonsets`, `kubelet` restart, `uncordon`) sequence is exact.',
        'ClusterRole (`""` + `"apps"`) + RoleBinding in `checkout` + `kubectl auth can-i` verification are accurate.',
      ],
    },
    {
      id: 'cka-ws-02-workloads-scheduling-storage-design',
      title: 'Workshop 2: RollingUpdate Math, Dedicated GPU Placement, QoS Packing & AZ-Aware Stateful Storage',
      chapterId: 'cka-ch-02',
      unitId: CKA_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A platform team is deploying three workloads: (1) a 12-replica stateless API Deployment using `RollingUpdate` with `maxSurge: 30%` and `maxUnavailable: 30%` that must never schedule two Pods on the same node; (2) an ML training workload that must run EXCLUSIVELY on dedicated GPU worker nodes (`gpu=nvidia`) with Guaranteed QoS on nodes providing `4000m` CPU and `16384 MiB` RAM (each Pod needs `800m` CPU and `2048 MiB` RAM); and (3) a 3-replica PostgreSQL cluster requiring stable ordinal identities, independent 50 GiB disks provisioned in the same availability zone as each scheduled Pod, and protection against accidental disk deletion if a PVC is removed. Draft the full workload and storage plan.',
      stimulus: '12-replica API (30%/30% + host anti-affinity) | Dedicated GPU nodes (4000m/16Gi, 800m/2Gi Guaranteed) | 3-replica StatefulSet + AZ-aligned Retained PVs.',
      taskParts: [
        'Calculate exact peak total Pods and minimum available Pods during the 12-replica RollingUpdate, and specify the Pod anti-affinity configuration to keep replicas on distinct nodes.',
        'Design the Taint + Toleration + Node Affinity combination for exclusive GPU node isolation, confirm Guaranteed QoS fields, and compute how many ML Pods fit per GPU node.',
        'Specify the StatefulSet, Headless Service, StorageClass `volumeBindingMode`, access mode, and `reclaimPolicy` required for the 3-replica PostgreSQL cluster.',
      ],
      planningFrame: [
        { step: '1. RollingUpdate & Spread', guidance: 'For 12 replicas at `30%`: `maxSurge = ceil(12 * 0.30) = ceil(3.6) = 4` -> peak **`16` Pods**; `maxUnavailable = floor(12 * 0.30) = floor(3.6) = 3` -> minimum **`9` available Pods**. Add `podAntiAffinity` (`requiredDuringSchedulingIgnoredDuringExecution`) matching the API label with `topologyKey: kubernetes.io/hostname`.' },
        { step: '2. GPU Isolation & Packing', guidance: 'Taint GPU nodes `gpu=nvidia:NoSchedule` (repels non-ML Pods) AND add both the matching `toleration` AND `nodeAffinity` (`gpu=nvidia`) to ML Pods (attracts ML Pods strictly to GPU nodes). Set `requests == limits` (`cpu: 800m, memory: 2048Mi`) on EVERY container for **Guaranteed QoS**. Node capacity = `min(floor(4000/800), floor(16384/2048)) = min(5, 8) = 5` Pods per node (CPU-bound).' },
        { step: '3. StatefulSet & StorageClass', guidance: 'Deploy a 3-replica **StatefulSet** (`pg-0`, `pg-1`, `pg-2`) paired with a **Headless Service** (`clusterIP: None`) and `volumeClaimTemplates` requesting `50Gi` with `ReadWriteOnce` (RWO). Point to a **StorageClass** using `volumeBindingMode: WaitForFirstConsumer` (aligns dynamic PV with Pod AZ) and `reclaimPolicy: Retain` (protects disks if PVCs are deleted).' },
      ],
      sampleOutline: [
        'RollingUpdate Bounds & Host Spreading: Because Kubernetes rounds percentage `maxSurge` UP (`ceil`) and `maxUnavailable` DOWN (`floor`), a 12-replica Deployment with `30%`/`30%` creates at most `12 + ceil(3.6) = 16` total Pods while keeping at least `12 - floor(3.6) = 9` Pods available. Configuring `podAntiAffinity` (`requiredDuringSchedulingIgnoredDuringExecution`) with `topologyKey: kubernetes.io/hostname` guarantees that no two API replicas share a worker node.',
        'Exclusive GPU Scheduling, QoS & Capacity Math: Taint GPU nodes with `gpu=nvidia:NoSchedule` to repel unrelated Pods, and configure ML Pods with BOTH the matching `toleration` and `nodeAffinity` (`gpu In [nvidia]`) so they schedule exclusively on GPU hosts. Setting `requests` equal to `limits` (`cpu: 800m`, `memory: 2048Mi`) on every container secures **Guaranteed QoS** (last evicted). Each `4000m / 16384 MiB` node fits `min(floor(4000/800), floor(16384/2048)) = min(5, 8) = 5` ML Pods (CPU-bound).',
        'AZ-Aligned Stateful PostgreSQL Storage: Use a 3-replica **StatefulSet** backed by a **Headless Service** (`clusterIP: None`) and `volumeClaimTemplates` (`50Gi`, `ReadWriteOnce`) so `pg-0`, `pg-1`, and `pg-2` each receive stable DNS names and independent disks. Reference a **StorageClass** configured with `volumeBindingMode: WaitForFirstConsumer` (preventing cross-AZ attach errors) and `reclaimPolicy: Retain` (retaining underlying cloud volumes even if a PVC is accidentally deleted).',
      ],
      commonPitfalls: [
        'Rounding `maxUnavailable` up to 4 (yielding 8 instead of 9 available Pods) or adding only a Toleration without `nodeAffinity` on ML Pods.',
        'Using `volumeBindingMode: Immediate` (risking cross-AZ mount failures) or `reclaimPolicy: Delete` on production database disks.',
      ],
      successCriteria: [
        'Peak 16 Pods, min 9 available Pods, and `podAntiAffinity` with `topologyKey: kubernetes.io/hostname` are exact.',
        'Taint + Toleration + Node Affinity, Guaranteed QoS (`req == lim`), and 5 Pods/node (CPU-bound) math are verified.',
        'StatefulSet + Headless Service + `volumeClaimTemplates` (RWO) + StorageClass (`WaitForFirstConsumer` + `Retain`) are complete.',
      ],
    },
    {
      id: 'cka-ws-03-networking-gateway-netpol-design',
      title: 'Workshop 3: Pod CIDR Sizing, Gateway API Canary Routing, CoreDNS HostNet & Zero-Trust NetworkPolicies',
      chapterId: 'cka-ch-03',
      unitId: CKA_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A network administrator is securing a multi-tenant cluster running Calico CNI: (1) verify how many worker nodes a `10.244.0.0/18` Pod CIDR supports with `/24` per-node masks and confirm valid NodePort bounds for an internal admin Service; (2) migrate an external HTTPS storefront to Kubernetes Gateway API routing `90%` traffic to `web-v1` and `10%` to `web-v2` while ensuring a `hostNetwork: true` telemetry Pod still resolves `metrics.ops.svc.cluster.local`; and (3) lock down namespace `payments` with a default-deny Ingress and Egress policy, then permit Ingress on TCP 8080 ONLY from Pods labeled `role=gateway` residing in namespaces labeled `env=edge`, plus Egress on TCP 5432 to `db` and DNS resolution. Draft the networking architecture.',
      stimulus: '10.244.0.0/18 (/24/node) + Calico | Gateway API 90/10 HTTPRoute + hostNetwork DNS | Payments default-deny + AND Ingress + DB & DNS Egress.',
      taskParts: [
        'Calculate exact worker node capacity and usable Pod IPs per node for `10.244.0.0/18` (`/24` masks), state the valid NodePort range, and explain why Calico (rather than bare Flannel) is mandatory.',
        'Design the `GatewayClass -> Gateway -> HTTPRoute` 90/10 canary split and specify the exact `dnsPolicy` and FQDN/trailing-dot optimization for the `hostNetwork: true` Pod.',
        'Write the exact NetworkPolicy design for `payments` (default-deny Ingress & Egress, single-hyphen YAML `AND` rule for `env=edge` + `role=gateway`, TCP 5432 egress, and UDP/TCP 53 DNS egress).',
      ],
      planningFrame: [
        { step: '1. CIDR, NodePort & CNI', guidance: '`10.244.0.0/18` split into `/24` node masks supports `2^(24 - 18) = 64` worker nodes, each with `2^8 - 2 = 254` usable Pod IPs. Default NodePorts must lie in **`30000-32767`** (2,768 ports). **Calico** (or Cilium) is mandatory because bare Flannel does not enforce NetworkPolicy rules.' },
        { step: '2. Gateway API & CoreDNS', guidance: 'Pair a cluster-operator `Gateway` (HTTPS listener + TLS Secret) under a `GatewayClass` with a developer `HTTPRoute` referencing `parentRefs: [store-gw]` and `backendRefs` weighted `90` (`web-v1`) and `10` (`web-v2`). Set `dnsPolicy: ClusterFirstWithHostNet` on the `hostNetwork: true` Pod so it queries CoreDNS, and optionally append a trailing dot (`metrics.ops.svc.cluster.local.`) to bypass `ndots:5` search expansion.' },
        { step: '3. Zero-Trust NetworkPolicies', guidance: 'Apply a default-deny `NetworkPolicy` in `payments` (`podSelector: {}`, `policyTypes: [Ingress, Egress]`). Add an Ingress allow rule with **ONE leading hyphen** combining `namespaceSelector: { matchLabels: { env: edge } }` AND `podSelector: { matchLabels: { role: gateway } }` on TCP `8080`. Add Egress rules allowing TCP `5432` to the DB plus **UDP and TCP port `53`** to `kube-system` CoreDNS (`k8s-app: kube-dns`).' },
      ],
      sampleOutline: [
        'CIDR Capacity, NodePort Bounds & CNI Enforcement: Dividing `10.244.0.0/18` into `/24` per-node subnets accommodates exactly `2^(24 - 18) = 64` worker nodes with `254` usable Pod IPs per node. Any NodePort Service must select a port within `30000-32767`. Retaining **Calico** (rather than bare Flannel) is essential because Flannel ignores Kubernetes `NetworkPolicy` objects.',
        'Gateway API Canary & HostNetwork CoreDNS: Define a `Gateway` referencing the cluster’s `GatewayClass` for HTTPS TLS termination, and attach an `HTTPRoute` via `parentRefs` splitting traffic with `backendRefs` weights `90` (`web-v1`) and `10` (`web-v2`). On the `hostNetwork: true` telemetry Pod, set **`dnsPolicy: ClusterFirstWithHostNet`** (never `Default` or plain `ClusterFirst`) so queries hit CoreDNS, and use `metrics.ops.svc.cluster.local.` with a trailing dot to avoid unnecessary `ndots:5` search queries.',
        'Namespace Zero-Trust NetworkPolicies: Deploy a default-deny `NetworkPolicy` in `payments` (`podSelector: {}`, `policyTypes: [Ingress, Egress]`). Permit TCP `8080` ingress by placing `namespaceSelector: { matchLabels: { env: edge } }` and `podSelector: { matchLabels: { role: gateway } }` inside the **same single-hyphen list entry** (enforcing logical **AND**). On Egress, allow TCP `5432` to the database tier AND explicitly permit **UDP and TCP port `53`** to `kube-system` CoreDNS Pods so internal DNS lookups continue working.',
      ],
      commonPitfalls: [
        'Placing a second hyphen before `podSelector:` in the Ingress `from:` block (turning `AND` into `OR` and opening `payments` to every Pod in `env=edge` namespaces).',
        'Omitting UDP/TCP port 53 from the Egress policy (breaking CoreDNS lookups) or leaving `dnsPolicy: ClusterFirst` on a `hostNetwork: true` Pod.',
      ],
      successCriteria: [
        '64 nodes (`2^6`), 254 usable IPs/node, `30000-32767` NodePort range, and Calico NetworkPolicy requirement are exact.',
        'GatewayClass -> Gateway -> HTTPRoute 90/10 split and `ClusterFirstWithHostNet` + `ndots:5` trailing-dot explanation are accurate.',
        'Default-deny Ingress/Egress, single-hyphen `AND` selector logic, TCP 5432 egress, and UDP/TCP 53 CoreDNS egress are complete.',
      ],
    },
    {
      id: 'cka-ws-04-troubleshooting-hpa-security-runbook',
      title: 'Workshop 4: Control Plane Outage Recovery, HPA Scaling Math, Restricted PSA Hardening & Service Debug',
      chapterId: 'cka-ch-04',
      unitId: CKA_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During an incident response drill, you must resolve four critical findings: (1) `kubectl get nodes` returns `The connection to the server 10.0.0.10:6443 was refused` right after a certificate/manifest maintenance window, and `worker-3` later appears `NotReady`; (2) a `checkout` Deployment (4 replicas, `requests.cpu: 250m`, HPA target `50%`, `minReplicas: 2`, `maxReplicas: 10`) spikes to `90%` CPU while an analytics Pod crashes with exit code `137` and a slow Java app enters `CrashLoopBackOff` at 30 seconds despite needing 180 seconds to boot; (3) the `prod` namespace enables `pod-security.kubernetes.io/enforce=restricted`, rejecting a legacy container; and (4) `curl http://orders-svc` fails from frontend Pods even though backend Pods exist. Draft the complete troubleshooting and remediation runbook.',
      stimulus: 'Port 6443 refused + worker-3 NotReady | HPA 4->? @90%/50%, exit 137, 180s boot | Restricted PSA enforcement | orders-svc connectivity failure.',
      taskParts: [
        'Detail the exact host-level commands to recover the offline `kube-apiserver` (6443 refused) and repair the `NotReady` worker node (`worker-3`).',
        'Compute the exact HPA target replica count for the `checkout` Deployment, diagnose exit code `137`, and specify a `startupProbe` configuration protecting the 180-second Java boot window.',
        'List all required `securityContext` changes to pass `restricted` Pod Security Admission, and walk through the deterministic Service troubleshooting ladder for `orders-svc`.',
      ],
      planningFrame: [
        { step: '1. Control Plane & Node Fix', guidance: 'Port 6443 refused: SSH to control plane -> `crictl ps -a` and `crictl logs <id>` (or `/var/log/pods/`) -> fix manifest typo or cert path in `/etc/kubernetes/manifests/kube-apiserver.yaml` (and check `kubeadm certs check-expiration` / `renew all` + restart CP Pods). On `worker-3`: `systemctl status kubelet`, `journalctl -u kubelet -xe`, fix config/cert, `systemctl enable --now kubelet`.' },
        { step: '2. HPA, OOM & StartupProbe', guidance: 'HPA desired = `ceil(4 * (90 / 50)) = ceil(7.2) = 8` replicas (within `[2, 10]`; confirm Metrics Server + `requests.cpu`). Exit code `137` (`128 + 9`) = **`OOMKilled`** -> raise `resources.limits.memory` or fix leak. Protect 180s boot with a **`startupProbe`** (e.g., `periodSeconds: 10, failureThreshold: 24` -> `240s > 180s`) so `livenessProbe` waits until startup passes.' },
        { step: '3. Restricted PSA & Svc Triage', guidance: 'Pass `restricted` PSA with `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `capabilities: { drop: ["ALL"] }`, and `seccompProfile: { type: RuntimeDefault }`. Debug `orders-svc`: (1) `kubectl get ep orders-svc` (empty -> selector mismatch or failed `readinessProbe`); (2) verify `targetPort` & `0.0.0.0` bind; (3) `nslookup` vs ClusterIP (CoreDNS); (4) audit source Egress + dest Ingress NetworkPolicies.' },
      ],
      sampleOutline: [
        'Control Plane & Worker Node Recovery: Because `kube-apiserver` is refusing port 6443, SSH to the control plane node and use `crictl ps -a` / `crictl logs` (or `/var/log/pods/`) to read the crash error, then correct the bad flag or certificate path in `/etc/kubernetes/manifests/kube-apiserver.yaml` (and run `kubeadm certs check-expiration` / `kubeadm certs renew all` + restart static Pods if expired). On `NotReady` `worker-3`, inspect `systemctl status kubelet` and `journalctl -u kubelet -xe`, remediate runtime or `/var/lib/kubelet/config.yaml` faults, and restart `kubelet`.',
        'HPA Scaling, OOMKilled 137 & StartupProbe Protection: Applying `ceil(4 * (90 / 50)) = ceil(7.2)`, HPA scales `checkout` to **`8` replicas** (within `[2, 10]`, assuming Metrics Server is running). Exit code `137` (`128 + SIGKILL 9`) proves **`OOMKilled`**—profile memory usage and raise `resources.limits.memory`. Add a **`startupProbe`** (such as `periodSeconds: 10`, `failureThreshold: 24`, granting `240s`) so the `livenessProbe` does not kill the Java container during its 180-second startup.',
        'Restricted PSA Hardening & Service Debug Ladder: Satisfy `pod-security.kubernetes.io/enforce=restricted` by configuring `runAsNonRoot: true`, `seccompProfile: { type: RuntimeDefault }`, container `allowPrivilegeEscalation: false`, and `capabilities: { drop: ["ALL"] }`. Trace `orders-svc` systematically: check `kubectl get endpointslices -l kubernetes.io/service-name=orders-svc` (empty -> fix Service selector mismatch or `readinessProbe`), verify `targetPort` matches the container’s `0.0.0.0` listening port, test `nslookup` vs. direct ClusterIP (CoreDNS/UDP 53), and audit both source Egress and destination Ingress `NetworkPolicy` objects.',
      ],
      commonPitfalls: [
        'Attempting `kubectl logs` while port 6443 is refused, or placing `capabilities` at Pod-level `spec.securityContext` instead of container-level.',
        'Increasing `livenessProbe` timeouts endlessly instead of adding a `startupProbe`, or skipping `kubectl get endpoints` when troubleshooting `orders-svc`.',
      ],
      successCriteria: [
        '`crictl` + `/etc/kubernetes/manifests/*.yaml` + `kubeadm certs` and `systemctl/journalctl -u kubelet` steps are exact.',
        '8 HPA replicas (`ceil(7.2)`), exit code 137 (`OOMKilled`), and `startupProbe` (>= 180s window) are verified.',
        'All 4 Restricted PSA `securityContext` requirements and the EndpointSlice -> port -> DNS -> NetworkPolicy triage ladder are complete.',
      ],
    },
  ];

  const flashcards = [
    { id: 'cka-fc-01', unitId: CKA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast kube-apiserver, etcd, kube-scheduler, kube-controller-manager, kubelet, and kube-proxy.', back: 'kube-apiserver (6443) is the sole etcd (2379) client handling auth and admission; kube-scheduler binds Pending Pods; kube-controller-manager runs reconciliation loops; kubelet (systemd, 10250) runs Pods via CRI; kube-proxy manages Service iptables/IPVS rules.' },
    { id: 'cka-fc-02', unitId: CKA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the exact kubeadm minor-version upgrade sequence and node drain vs. cordon distinction.', back: 'Upgrade max 1 minor version at a time: 1st control plane runs `kubeadm upgrade apply`, other CPs and workers run `kubeadm upgrade node`, plus `kubelet`/`kubectl` upgrade and restart. `cordon` blocks new Pods only; `drain --ignore-daemonsets` also evicts Pods.' },
    { id: 'cka-fc-03', unitId: CKA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Give the etcd Raft quorum and fault-tolerance formulas plus snapshot backup and restore steps.', back: 'Quorum = floor(N/2)+1 and tolerance = floor((N-1)/2) (3->1, 5->2, 7->3; always odd). Back up with `ETCDCTL_API=3 etcdctl snapshot save` + TLS flags; restore via `etcdutl snapshot restore --data-dir=<new>` and update `hostPath.path` in `/etc/kubernetes/manifests/etcd.yaml`.' },
    { id: 'cka-fc-04', unitId: CKA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate Role, ClusterRole, RoleBinding, ClusterRoleBinding, and kubectl auth can-i.', back: 'RBAC is additive allow-only. Role is namespaced; ClusterRole covers cluster resources or acts as a reusable template. RoleBinding clamps a Role OR ClusterRole strictly to 1 namespace; ClusterRoleBinding applies cluster-wide. Test via `kubectl auth can-i <v> <r> --as=...`.' },
    { id: 'cka-fc-05', unitId: CKA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain X.509 CN/O mapping, CSR approval, kubeconfig contexts, Helm, and Kustomize.', back: 'In kubeconfig, a context binds cluster + user + namespace. X.509 `CN` maps to username and `O` maps to RBAC groups (approve CSRs with `kubectl certificate approve`). Helm manages templated chart releases (`upgrade/rollback`); Kustomize patches YAML overlays (`kubectl apply -k`).' },
    { id: 'cka-fc-06', unitId: CKA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Deployment RollingUpdate maxSurge and maxUnavailable rounding rules plus rollout pause/undo.', back: 'Percentage `maxSurge` rounds UP (`ceil`) giving `replicas + ceil(surge)` max Pods; `maxUnavailable` rounds DOWN (`floor`) giving `replicas - floor(unavail)` min available (defaults 25%/25%). Use `rollout pause/resume` to batch edits and `rollout undo --to-revision=N` to revert.' },
    { id: 'cka-fc-07', unitId: CKA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare DaemonSet, StatefulSet, Job, CronJob, Init Containers, and Native Sidecars.', back: 'DaemonSet runs 1 Pod/node; StatefulSet provides ordinal names, Headless DNS, and per-Pod PVCs; Job runs finite tasks (`ceil(completions/parallelism)` waves, `Never`/`OnFailure`); CronJob schedules Jobs; Init runs first; native sidecar = `initContainer` with `restartPolicy: Always`.' },
    { id: 'cka-fc-08', unitId: CKA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Node/Pod Affinity, Taints/Tolerations (NoSchedule vs. NoExecute), and Static Pods.', back: 'Affinity attracts (`required` hard vs. `preferred` soft; `podAntiAffinity` + `topologyKey` spreads replicas). Taints repel (`NoExecute` also evicts existing untolerating Pods); Tolerations only permit, so pair with Affinity to dedicate nodes. Static Pods run from `/etc/kubernetes/manifests`.' },
    { id: 'cka-fc-09', unitId: CKA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize CPU vs. Memory limits, QoS eviction order, LimitRange vs. ResourceQuota, and Secrets.', back: 'Scheduler packs `requests`. Exceeding CPU limits throttles; exceeding memory limits triggers `OOMKilled` (exit 137). Eviction order: `BestEffort -> Burstable -> Guaranteed` (all containers req==lim). LimitRange sets defaults; ResourceQuota caps namespace totals. Secrets are base64 unless etcd encryption is enabled.' },
    { id: 'cka-fc-10', unitId: CKA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate emptyDir, PV/PVC, StorageClass WaitForFirstConsumer, RWO/ROX/RWX/RWOP, and Retain.', back: '`emptyDir` lives for the Pod lifecycle (shares files across containers). PV (cluster) binds 1-to-1 to PVC (namespace). `WaitForFirstConsumer` aligns dynamic PV zone with Pod scheduling. Modes: RWO (1 node), ROX (many RO), RWX (many RW), RWOP (1 Pod). `Retain` preserves data on PVC deletion.' },
    { id: 'cka-fc-11', unitId: CKA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize the Kubernetes networking model, CNI plugins, Pod CIDR node math, and kube-proxy.', back: 'Every Pod gets a unique IP with flat non-NAT Pod-to-Pod routing via CNI (`/etc/cni/net.d/`). Calico and Cilium enforce NetworkPolicies whereas bare Flannel does not. Node subnets = `2^(nodePrefix - clusterPrefix)`. kube-proxy programs `iptables` (O(N)) or `IPVS` (O(1)) Service rules.' },
    { id: 'cka-fc-12', unitId: CKA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare ClusterIP, Headless (clusterIP: None), NodePort, LoadBalancer, ExternalName, and Local policy.', back: 'ClusterIP exposes an internal VIP; Headless (`clusterIP: None`) returns direct Pod A records; NodePort opens `30000-32767` on all nodes; LoadBalancer provisions a cloud LB; ExternalName returns a CNAME. `externalTrafficPolicy: Local` preserves real client source IPs.' },
    { id: 'cka-fc-13', unitId: CKA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast classic Ingress (Prefix/Exact/TLS) with Kubernetes Gateway API (GatewayClass/Gateway/HTTPRoute).', back: 'Ingress requires an Ingress Controller + `ingressClassName`, matches `Prefix` by whole `/` path segments, and reads same-namespace TLS Secrets. Gateway API separates `GatewayClass` (infra), `Gateway` (operator listeners/TLS), and `HTTPRoute` (developer path/header rules and weighted canary splits).' },
    { id: 'cka-fc-14', unitId: CKA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State CoreDNS Service/Pod FQDNs, ndots:5 trailing-dot behavior, and hostNetwork dnsPolicy.', back: 'Services resolve at `<svc>.<ns>.svc.cluster.local` and Pods at `<a-b-c-d>.<ns>.pod.cluster.local`. With `ndots:5`, names under 5 dots expand search domains unless ending in a trailing dot (`.`). `hostNetwork: true` Pods need `dnsPolicy: ClusterFirstWithHostNet` (`Default` uses node DNS).' },
    { id: 'cka-fc-15', unitId: CKA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain NetworkPolicy default-deny, single-dash AND vs. double-dash OR, and Egress DNS port 53.', back: 'Pods allow all traffic until selected by a NetworkPolicy (`podSelector: {}` + `policyTypes: [Ingress, Egress]` = default deny). Inside `from:`/`to:`, one hyphen (`namespaceSelector` + `podSelector` in one item) = AND; two hyphens = OR. Egress policies must allow UDP/TCP 53 for CoreDNS.' },
    { id: 'cka-fc-16', unitId: CKA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Map Pending, ImagePullBackOff, CrashLoopBackOff, OOMKilled (137), and the three Probes to root causes.', back: 'Pending -> `describe` (CPU/mem/taint/PVC); ImagePullBackOff -> tag/auth/`imagePullSecrets`; CrashLoopBackOff -> `logs --previous`; Exit 137 -> memory OOMKilled. Readiness removes Service traffic (`0/1 Running`), Liveness restarts deadlocked containers, Startup shields slow boots (`period * failureThreshold`).' },
    { id: 'cka-fc-17', unitId: CKA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Outline the recovery steps for a NotReady worker node, refused port 6443 API Server, and expired certs.', back: 'Worker NotReady -> SSH, `systemctl status kubelet`, `journalctl -u kubelet -xe`, check `/var/lib/kubelet/config.yaml`. API Server 6443 refused -> `crictl ps -a`/`crictl logs`, fix `/etc/kubernetes/manifests/*.yaml`. Expired 365d certs -> `kubeadm certs renew all`, restart CP Pods, refresh `~/.kube/config`.' },
    { id: 'cka-fc-18', unitId: CKA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the HPA replica formula, prerequisites for `<unknown>` fixes, and HPA vs. VPA vs. Cluster Autoscaler.', back: 'HPA computes `clamp(ceil(current * (metric / target)), min, max)` with a 10% tolerance and 300s scale-down window; it requires Metrics Server and container `requests.cpu`. HPA scales Pod count, VPA resizes Pod requests/limits (never pair on same CPU metric), and Cluster Autoscaler adds nodes for Pending Pods.' },
    { id: 'cka-fc-19', unitId: CKA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize Pod Security Admission modes/profiles, Restricted SecurityContext fields, and imagePullSecrets.', back: 'Namespace PSA labels set `enforce`/`audit`/`warn` to `privileged`, `baseline`, or `restricted`. Restricted requires `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, container `capabilities.drop: ["ALL"]`, and `seccompProfile: RuntimeDefault`. Private registries use `docker-registry` Secrets in `imagePullSecrets`.' },
    { id: 'cka-fc-20', unitId: CKA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Walk through the 5-step Kubernetes Service and network connectivity troubleshooting ladder.', back: '1) Check `kubectl get ep`/EndpointSlices (empty = selector mismatch or failed readinessProbe); 2) Verify `targetPort` & container `0.0.0.0` bind (`Connection refused`); 3) Compare `nslookup` vs. direct ClusterIP (CoreDNS/UDP 53); 4) Audit BOTH source Egress and dest Ingress NetworkPolicies (TCP timeout); 5) Check CNI & kube-proxy.' },
  ];

  const memoryAids = [
    {
      id: 'cka-aid-01',
      unitId: CKA_UNITS[0].id,
      title: 'D1 Memory Anchor: "API=Sole etcd Client · 1 Minor (apply->node) · Odd Quorum floor(N/2)+1 · RoleBinding Clamps · CN=User/O=Group"',
      content: 'Ports: 6443 API, 2379 etcd, 10250 kubelet (systemd). Upgrade: drain --ignore-daemonsets -> 1st CP apply -> others node -> kubelet restart -> uncordon. etcd: 3->1, 5->2, 7->3; restore --data-dir + edit etcd.yaml. RBAC: RoleBinding clamps ClusterRole to 1 NS; test with `auth can-i --as`.',
    },
    {
      id: 'cka-aid-02',
      unitId: CKA_UNITS[1].id,
      title: 'D2 Memory Anchor: "Surge=CEIL / Unavail=FLOOR · Taint+Affinity Dedicates · BestEffort->Burstable->Guaranteed · WaitForFirstConsumer"',
      content: 'RollingUpdate: 25% default (Surge UP, Unavail DOWN). StatefulSet = Ordinal + Headless + per-Pod PVC. Native sidecar = initContainer + restartPolicy: Always. Scheduler packs requests; CPU throttles, Mem OOMKills (137). Storage: RWO=1 node, RWX=many, RWOP=1 Pod, Retain saves data.',
    },
    {
      id: 'cka-aid-03',
      unitId: CKA_UNITS[2].id,
      title: 'D3 Memory Anchor: "2^(node-pod) · NodePort 30k-32767 · Headless=None · 1 Dash=AND / 2 Dashes=OR · Allow UDP/TCP 53"',
      content: 'Calico/Cilium enforce NetPol (Flannel ignores). Local traffic policy keeps client IP. Ingress Prefix = whole path segments + same-NS TLS; Gateway API = GatewayClass -> Gateway -> HTTPRoute (weights). CoreDNS: `<svc>.<ns>.svc.cluster.local`, ndots:5 (trailing dot), hostNetwork -> ClusterFirstWithHostNet.',
    },
    {
      id: 'cka-aid-04',
      unitId: CKA_UNITS[3].id,
      title: 'D4 Memory Anchor: "6443 Down=crictl+manifests · 137=OOM · HPA=ceil(cur*m/t) · Restricted=nonRoot+noEsc+dropALL+seccomp · EP->Port->DNS->NetPol"',
      content: 'Pending=describe, Crash=`logs --previous`, 0/1 Running=readinessProbe, slow boot=startupProbe. NotReady worker=`systemctl/journalctl -u kubelet`. Certs=365d (`renew all` + restart CP). HPA needs Metrics Server + `requests.cpu`. Refused=port/localhost; Timeout=NetworkPolicy (check BOTH Egress & Ingress).',
    },
  ];

  const topicDiagnosticRoutes = CKA_TOPICS.map((t) => {
    const unit = CKA_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `cka-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = CKA_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `cka-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted CNCF CKA items.`,
    };
  });

  const spacedReviewPlans = CKA_UNITS.map((u, idx) => ({
    id: `cka-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = CKA_UNITS.map((u, idx) => ({
    id: `cka-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `cka-diag-0${idx + 1}-${['cluster-architecture-rbac', 'workloads-scheduling-storage', 'services-networking', 'troubleshooting-security'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'cka-ladder-foundation',
      title: 'Ladder 1: Control Plane Core, Workload Primitives, Service Basics & Pod Status Triage (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'cka-ladder-applied',
      title: 'Ladder 2: kubeadm Upgrades, etcd Restore, Scheduling/QoS, Gateway API & HPA Math (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'cka-ladder-mastery',
      title: 'Ladder 3: Multi-Layer Cluster Outages, Zero-Trust NetPols, Restricted PSA & Edge Cases (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    const perDomain = [15, 15, 15, 15]; // 60 items per timed CKA form (120 min)
    CKA_UNITS.forEach((u, uIdx) => {
      const uItems = items.filter((it) => it.domainId === u.id);
      const take = perDomain[uIdx];
      const start = fIdx * 20;
      formItems.push(...uItems.slice(start, start + take));
    });
    return {
      id: `cka-form-${fIdx + 1}`,
      title: `CNCF Certified Kubernetes Administrator (CKA) Timed Practice Form ${fIdx + 1} (60 Items · 120 Min)`,
      timeLimitMinutes: 120,
      itemCount: formItems.length,
      itemIds: formItems.map((it) => it.id),
    };
  });

  return {
    quickReference,
    glossary,
    misconceptionRemediationPlaybooks,
    constructedResponseWorkshops,
    flashcards,
    memoryAids,
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = { buildCkaStudyLayers };
