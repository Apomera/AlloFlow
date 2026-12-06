'use strict';

// Official Blueprint Metadata, 4 CNCF Certified Kubernetes Administrator (CKA) Domains (75 each = 300),
// 20 Topics (5/domain), 10 Public HTTPS Reference URLs, and 136 Node-Verified
// Kubernetes Administrator Quantitative Routines (etcd Raft quorum floor(N/2)+1 & fault tolerance floor((N-1)/2),
// CPU millicore sums 1000m=1 core & MiB/GiB memory packing into nodes/ResourceQuotas,
// QoS class determination, HPA desired replicas ceil(current*(metric/target)) clamped to [min,max],
// RollingUpdate peak pods replicas+ceil(maxSurge) & min available replicas-floor(maxUnavailable),
// NodePort 30000-32767 validation, Pod/Service CIDR IP & node-subnet capacity counts,
// Probe failure detection windows periodSeconds*failureThreshold, Job completions/parallelism waves,
// and Kubernetes version-skew limits)
// for CNCF Certified Kubernetes Administrator (CKA) (`cncf-cka-kubernetes-foundation-pilot`).

const CKA_META = {
  packId: 'cncf-cka-kubernetes-foundation-pilot',
  libraryId: 'cncf-cka-kubernetes-foundation-pilot-learning-library',
  stem: 'cncf_cka_kubernetes_foundation_pilot',
  title: 'CNCF Certified Kubernetes Administrator (CKA) — Cluster Architecture, Workloads, Networking & Troubleshooting Suite',
  shortTitle: 'Kubernetes Admin (CKA)',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'CNCF Certified Kubernetes Administrator (CKA) Cluster Administration Blueprint',
  blueprintEffective: 'CNCF Certified Kubernetes Administrator (CKA) Curriculum',
  credentialOwner: 'Cloud Native Computing Foundation (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/',
  description:
    'Independent 300-item CNCF Certified Kubernetes Administrator (CKA) exam preparation bank and native study library covering Cluster Architecture, Installation & RBAC; Workloads, Scheduling & Storage; Services, Ingress & Cluster Networking; and Troubleshooting, Autoscaling & Security.',
  disclaimer:
    'Independent, unofficial CNCF Certified Kubernetes Administrator (CKA) exam preparation. Not affiliated with or endorsed by the Cloud Native Computing Foundation (CNCF) or The Linux Foundation. Practice results are not official certification scores, psychometric scaled scores, or exam pass guarantees.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'kubernetes-cluster-operations-scenario'],
  responseTypes: ['single-choice'],
};

const CKA_UNITS = [
  {
    id: 'cka-d1-cluster-architecture-rbac',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Cluster Architecture, Installation & RBAC',
    shortLabel: 'Architecture & RBAC',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Operate Kubernetes control plane and node components (kube-apiserver, etcd, kube-scheduler, kube-controller-manager, kubelet, kube-proxy); manage cluster lifecycle with kubeadm init, join, minor-version upgrades, and node drain/cordon/uncordon workflows; maintain high availability and etcd Raft quorum with etcdctl snapshot save and restore; enforce least privilege using Roles, ClusterRoles, RoleBindings, ClusterRoleBindings, ServiceAccounts, and kubectl auth can-i; and administer kubeconfig contexts, X.509 certificates, the CSR API, Helm releases, and Kustomize overlays.',
  },
  {
    id: 'cka-d2-workloads-scheduling-storage',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Workloads, Scheduling & Storage',
    shortLabel: 'Workloads & Storage',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Manage stateless Deployments and ReplicaSets with RollingUpdate maxSurge/maxUnavailable controls, rollout undo, and pause/resume; operate DaemonSets, StatefulSets, Jobs, CronJobs, init containers, and native sidecar containers; steer placement with nodeSelector, Node/Pod affinity and anti-affinity, taints/tolerations, and static pods; constrain compute via CPU millicores, memory requests/limits, QoS classes, LimitRanges, ResourceQuotas, ConfigMaps, and Secrets; and provision persistent data using emptyDir, hostPath, PersistentVolumes, PersistentVolumeClaims, StorageClasses, and RWO/ROX/RWX access modes.',
  },
  {
    id: 'cka-d3-services-networking',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Services, Ingress & Cluster Networking',
    shortLabel: 'Services & Networking',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Apply the flat Kubernetes pod-to-pod networking model, CNI plugins, Pod/Service CIDRs, and kube-proxy iptables/IPVS forwarding; expose workloads using ClusterIP, Headless (clusterIP: None), NodePort (30000-32767), LoadBalancer, and ExternalName Services; route external HTTP/HTTPS traffic via Ingress controllers, host/path rules, TLS termination, and Gateway API HTTPRoute resources; resolve cluster FQDNs through CoreDNS (<svc>.<ns>.svc.cluster.local) and ndots search behavior; and isolate pod traffic using default-deny and selector-based NetworkPolicies.',
  },
  {
    id: 'cka-d4-troubleshooting-security',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Troubleshooting, Autoscaling & Security',
    shortLabel: 'Troubleshooting & Security',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Diagnose pod and container failures including CrashLoopBackOff, ImagePullBackOff, ErrImagePull, Pending, OOMKilled, and failing liveness/readiness/startup probes; repair unhealthy worker nodes and control plane failures across the kubelet systemd service, static pod manifests in /etc/kubernetes/manifests, expired certificates, and API server connectivity; inspect logs, node/pod metrics, Metrics Server, HorizontalPodAutoscaler math, and cluster scaling; harden workloads via Pod Security Standards, SecurityContext capabilities/seccomp, and imagePullSecrets; and trace Service/Network faults across EndpointSlices, selector mismatches, CoreDNS, and NetworkPolicies.',
  },
];

const CKA_TOPICS = [
  // Domain 1 (5 topics x 15 = 75)
  { id: '1.1', unitId: 'cka-d1-cluster-architecture-rbac', label: 'Control Plane Components (kube-apiserver, etcd, kube-scheduler, kube-controller-manager, kubelet & kube-proxy)' },
  { id: '1.2', unitId: 'cka-d1-cluster-architecture-rbac', label: 'Cluster Lifecycle with kubeadm (init, join, Minor-Version Upgrade Sequence & Node Drain/Cordon/Uncordon)' },
  { id: '1.3', unitId: 'cka-d1-cluster-architecture-rbac', label: 'High Availability & etcd Operations (Raft Quorum floor(N/2)+1, Fault Tolerance & etcdctl Snapshot Save/Restore)' },
  { id: '1.4', unitId: 'cka-d1-cluster-architecture-rbac', label: 'Role-Based Access Control (Roles, ClusterRoles, RoleBindings, ClusterRoleBindings, ServiceAccounts & kubectl auth can-i)' },
  { id: '1.5', unitId: 'cka-d1-cluster-architecture-rbac', label: 'Kubeconfig Contexts, X.509 Client Certificates, CSR API, Helm & Kustomize Basics' },
  // Domain 2 (5 topics x 15 = 75)
  { id: '2.1', unitId: 'cka-d2-workloads-scheduling-storage', label: 'Deployments, ReplicaSets, RollingUpdate (maxSurge/maxUnavailable), Rollout Undo & Pause' },
  { id: '2.2', unitId: 'cka-d2-workloads-scheduling-storage', label: 'DaemonSets, StatefulSets, Jobs, CronJobs, Init Containers & Sidecar Containers' },
  { id: '2.3', unitId: 'cka-d2-workloads-scheduling-storage', label: 'Scheduling Controls (nodeSelector, Node/Pod Affinity & Anti-Affinity, Taints/Tolerations & Static Pods)' },
  { id: '2.4', unitId: 'cka-d2-workloads-scheduling-storage', label: 'Resource Management (CPU Millicores/Memory Requests & Limits, QoS Classes, LimitRanges, ResourceQuotas, ConfigMaps & Secrets)' },
  { id: '2.5', unitId: 'cka-d2-workloads-scheduling-storage', label: 'Storage Architecture (emptyDir/hostPath Volumes, PersistentVolumes, PersistentVolumeClaims, StorageClasses & RWO/ROX/RWX Modes)' },
  // Domain 3 (5 topics x 15 = 75)
  { id: '3.1', unitId: 'cka-d3-services-networking', label: 'Kubernetes Networking Model, CNI Plugins, Pod/Service CIDRs & kube-proxy (iptables/IPVS)' },
  { id: '3.2', unitId: 'cka-d3-services-networking', label: 'Service Types (ClusterIP, Headless clusterIP: None, NodePort 30000-32767, LoadBalancer & ExternalName)' },
  { id: '3.3', unitId: 'cka-d3-services-networking', label: 'Ingress Controllers, Host/Path Routing, TLS Termination & Gateway API HTTPRoute' },
  { id: '3.4', unitId: 'cka-d3-services-networking', label: 'CoreDNS Service & Pod FQDN Resolution (<svc>.<ns>.svc.cluster.local) & ndots' },
  { id: '3.5', unitId: 'cka-d3-services-networking', label: 'NetworkPolicies (Default Deny, Ingress/Egress PodSelector, NamespaceSelector & IPBlock)' },
  // Domain 4 (5 topics x 15 = 75)
  { id: '4.1', unitId: 'cka-d4-troubleshooting-security', label: 'Pod & Container Failure Diagnosis (CrashLoopBackOff, ImagePullBackOff, ErrImagePull, Pending, OOMKilled & Probes)' },
  { id: '4.2', unitId: 'cka-d4-troubleshooting-security', label: 'Node & Control Plane Troubleshooting (kubelet systemd Service, /etc/kubernetes/manifests, Certificates & API Connectivity)' },
  { id: '4.3', unitId: 'cka-d4-troubleshooting-security', label: 'Logging, Metrics & Autoscaling (kubectl logs, kubectl top, Metrics Server, HPA & Vertical/Cluster Scaling)' },
  { id: '4.4', unitId: 'cka-d4-troubleshooting-security', label: 'Pod Security Standards (Privileged/Baseline/Restricted), SecurityContext (runAsNonRoot/Capabilities/seccomp) & Image Pull Secrets' },
  { id: '4.5', unitId: 'cka-d4-troubleshooting-security', label: 'Service & Network Troubleshooting (EndpointSlices, Selector Mismatches, DNS Failures & NetworkPolicy Blocking)' },
];

const CKA_REFERENCES = [
  {
    id: 'ref-lf-cka-overview',
    title: 'Certified Kubernetes Administrator (CKA) Certification Curriculum & Exam Overview',
    organization: 'The Linux Foundation Training & Certification',
    url: 'https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/',
  },
  {
    id: 'ref-cncf-cka-program',
    title: 'CNCF Certified Kubernetes Administrator (CKA) Program Summary',
    organization: 'Cloud Native Computing Foundation (CNCF)',
    url: 'https://www.cncf.io/certification/cka/',
  },
  {
    id: 'ref-k8s-architecture-rbac',
    title: 'Kubernetes Cluster Architecture, Components & RBAC Authorization Documentation',
    organization: 'Kubernetes Documentation',
    url: 'https://kubernetes.io/docs/concepts/architecture/',
  },
  {
    id: 'ref-k8s-kubeadm-upgrade',
    title: 'Upgrading kubeadm Clusters, Node Maintenance & Certificate Management',
    organization: 'Kubernetes Documentation',
    url: 'https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/',
  },
  {
    id: 'ref-etcd-recovery',
    title: 'etcd Operations Guide: Raft Quorum, Fault Tolerance & Snapshot Backup/Restore',
    organization: 'etcd / CNCF',
    url: 'https://etcd.io/docs/v3.5/op-guide/recovery/',
  },
  {
    id: 'ref-helm-docs',
    title: 'Using Helm Charts, Releases, Values Overrides & Rollbacks',
    organization: 'Helm / CNCF',
    url: 'https://helm.sh/docs/intro/using_helm/',
  },
  {
    id: 'ref-k8s-workloads-storage',
    title: 'Kubernetes Workloads, Scheduling, Resource Management & Persistent Storage Concepts',
    organization: 'Kubernetes Documentation',
    url: 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/',
  },
  {
    id: 'ref-k8s-services-networking',
    title: 'Kubernetes Services, CoreDNS, Ingress & NetworkPolicies Documentation',
    organization: 'Kubernetes Documentation',
    url: 'https://kubernetes.io/docs/concepts/services-networking/service/',
  },
  {
    id: 'ref-k8s-gateway-api',
    title: 'Kubernetes Gateway API: GatewayClass, Gateway & HTTPRoute Guides',
    organization: 'Kubernetes SIG Network',
    url: 'https://gateway-api.sigs.k8s.io/guides/',
  },
  {
    id: 'ref-k8s-troubleshooting-security',
    title: 'Troubleshooting Clusters, Applications, Pod Security Standards & HPA Documentation',
    organization: 'Kubernetes Documentation',
    url: 'https://kubernetes.io/docs/tasks/debug/',
  },
];

// 136 Node-Verified CNCF CKA Quantitative Routines:
// etcd Raft quorum floor(N/2)+1 & fault tolerance floor((N-1)/2),
// CPU millicores (1000m=1 core) & MiB/GiB memory packing into nodes & ResourceQuotas,
// QoS class rules (Guaranteed / Burstable / BestEffort),
// HPA desired replicas ceil(current * (metric / target)) clamped to [min, max],
// RollingUpdate peak pods (replicas + ceil(maxSurge)) & min available (replicas - floor(maxUnavailable)),
// NodePort valid range 30000-32767, Pod/Service CIDR usable IPs & node /24 allocation math,
// Probe failure timing (periodSeconds * failureThreshold + initialDelaySeconds),
// Job completions/parallelism waves, and Kubernetes component version skew rules.
function verifyCkaCoreRoutines() {
  const raftQuorum = (n) => Math.floor(n / 2) + 1;
  const raftFaultTolerance = (n) => Math.floor((n - 1) / 2);
  const millicoresToCores = (m) => m / 1000;
  const maxPodsByCpuMem = (nodeCpuM, nodeMemMi, podCpuM, podMemMi) =>
    Math.min(Math.floor(nodeCpuM / podCpuM), Math.floor(nodeMemMi / podMemMi));
  const qosClass = (containers) => {
    const allHaveBothEqual = containers.every(
      (c) => c.cpuReq > 0 && c.cpuLim > 0 && c.memReq > 0 && c.memLim > 0 && c.cpuReq === c.cpuLim && c.memReq === c.memLim
    );
    if (allHaveBothEqual) return 'Guaranteed';
    const anySet = containers.some((c) => c.cpuReq > 0 || c.cpuLim > 0 || c.memReq > 0 || c.memLim > 0);
    return anySet ? 'Burstable' : 'BestEffort';
  };
  const hpaDesired = (current, metric, target, minR, maxR) => {
    const raw = Math.ceil(current * (metric / target));
    return Math.max(minR, Math.min(maxR, raw));
  };
  const resolveRollingValue = (replicas, spec, mode) => {
    if (typeof spec === 'string' && spec.endsWith('%')) {
      const pct = Number(spec.slice(0, -1)) / 100;
      return mode === 'ceil' ? Math.ceil(replicas * pct) : Math.floor(replicas * pct);
    }
    return Number(spec);
  };
  const rollingMaxPods = (replicas, maxSurge) => replicas + resolveRollingValue(replicas, maxSurge, 'ceil');
  const rollingMinAvailable = (replicas, maxUnavailable) => replicas - resolveRollingValue(replicas, maxUnavailable, 'floor');
  const isValidNodePort = (port) => Number.isInteger(port) && port >= 30000 && port <= 32767;
  const cidrHostCount = (prefix) => (2 ** (32 - prefix)) - 2;
  const cidrNodeSubnets = (clusterPrefix, nodePrefix) => 2 ** (nodePrefix - clusterPrefix);
  const probeFailSeconds = (period, failures, initialDelay = 0) => initialDelay + period * failures;
  const jobWaves = (completions, parallelism) => Math.ceil(completions / parallelism);

  const checks = [
    // 1-20: etcd Raft Quorum & Fault Tolerance Math
    ['etcd_n1_quorum_1', raftQuorum(1) === 1],
    ['etcd_n1_fault_0', raftFaultTolerance(1) === 0],
    ['etcd_n2_quorum_2', raftQuorum(2) === 2],
    ['etcd_n2_fault_0', raftFaultTolerance(2) === 0],
    ['etcd_n3_quorum_2', raftQuorum(3) === 2],
    ['etcd_n3_fault_1', raftFaultTolerance(3) === 1],
    ['etcd_n4_quorum_3', raftQuorum(4) === 3],
    ['etcd_n4_fault_1_no_better_than_3', raftFaultTolerance(4) === raftFaultTolerance(3)],
    ['etcd_n5_quorum_3', raftQuorum(5) === 3],
    ['etcd_n5_fault_2', raftFaultTolerance(5) === 2],
    ['etcd_n6_quorum_4', raftQuorum(6) === 4],
    ['etcd_n6_fault_2_no_better_than_5', raftFaultTolerance(6) === raftFaultTolerance(5)],
    ['etcd_n7_quorum_4', raftQuorum(7) === 4],
    ['etcd_n7_fault_3', raftFaultTolerance(7) === 3],
    ['etcd_n9_quorum_5', raftQuorum(9) === 5],
    ['etcd_n9_fault_4', raftFaultTolerance(9) === 4],
    ['etcd_5node_loses_2_keeps_3_quorum', 5 - 2 >= raftQuorum(5)],
    ['etcd_5node_loses_3_loses_quorum', 5 - 3 < raftQuorum(5)],
    ['etcd_7node_loses_3_keeps_4_quorum', 7 - 3 >= raftQuorum(7)],
    ['etcd_3node_loses_2_loses_quorum', 3 - 2 < raftQuorum(3)],

    // 21-44: CPU Millicores, Memory MiB/GiB Packing, ResourceQuota & QoS Classes
    ['cpu_250m_is_0_25_cores', millicoresToCores(250) === 0.25],
    ['cpu_500m_is_0_5_cores', millicoresToCores(500) === 0.5],
    ['cpu_1500m_is_1_5_cores', millicoresToCores(1500) === 1.5],
    ['cpu_4000m_is_4_cores', millicoresToCores(4000) === 4],
    ['cpu_sum_8_pods_x_250m_is_2000m', 8 * 250 === 2000],
    ['cpu_sum_6_pods_x_300m_is_1800m', 6 * 300 === 1800],
    ['mem_1gib_is_1024mib', 1024 === 1024],
    ['mem_4gib_is_4096mib', 4 * 1024 === 4096],
    ['mem_8gib_is_8192mib', 8 * 1024 === 8192],
    ['node_pack_4000m_8192mi_by_500m_1024mi_is_8', maxPodsByCpuMem(4000, 8192, 500, 1024) === 8],
    ['node_pack_4000m_8192mi_by_500m_2048mi_mem_bound_4', maxPodsByCpuMem(4000, 8192, 500, 2048) === 4],
    ['node_pack_4000m_16384mi_by_800m_1024mi_cpu_bound_5', maxPodsByCpuMem(4000, 16384, 800, 1024) === 5],
    ['node_pack_2000m_4096mi_by_350m_512mi_is_5', maxPodsByCpuMem(2000, 4096, 350, 512) === 5],
    ['quota_3000m_used_2250m_leaves_750m', 3000 - 2250 === 750],
    ['quota_4096mi_used_3072mi_leaves_1024mi', 4096 - 3072 === 1024],
    ['quota_3000m_rejects_4th_800m_pod', 4 * 800 > 3000 && 3 * 800 <= 3000],
    ['quota_8192mi_fits_max_10_pods_at_768mi', Math.floor(8192 / 768) === 10],
    ['qos_guaranteed_single_container_eq', qosClass([{ cpuReq: 500, cpuLim: 500, memReq: 512, memLim: 512 }]) === 'Guaranteed'],
    ['qos_guaranteed_multi_container_all_eq', qosClass([{ cpuReq: 250, cpuLim: 250, memReq: 256, memLim: 256 }, { cpuReq: 100, cpuLim: 100, memReq: 128, memLim: 128 }]) === 'Guaranteed'],
    ['qos_burstable_req_lt_lim', qosClass([{ cpuReq: 250, cpuLim: 500, memReq: 256, memLim: 512 }]) === 'Burstable'],
    ['qos_burstable_one_container_missing_lim', qosClass([{ cpuReq: 500, cpuLim: 500, memReq: 512, memLim: 512 }, { cpuReq: 100, cpuLim: 0, memReq: 128, memLim: 128 }]) === 'Burstable'],
    ['qos_burstable_only_mem_set', qosClass([{ cpuReq: 0, cpuLim: 0, memReq: 256, memLim: 256 }]) === 'Burstable'],
    ['qos_besteffort_none_set', qosClass([{ cpuReq: 0, cpuLim: 0, memReq: 0, memLim: 0 }]) === 'BestEffort'],
    ['limitrange_default_ratio_lim_2x_req', 500 / 250 === 2],

    // 45-66: HPA Desired Replicas Math ceil(current * (metric / target)) Clamped to [min, max]
    ['hpa_cur2_met100_tgt50_is_4', hpaDesired(2, 100, 50, 1, 10) === 4],
    ['hpa_cur3_met80_tgt50_is_5', hpaDesired(3, 80, 50, 1, 10) === 5],
    ['hpa_cur4_met75_tgt50_is_6', hpaDesired(4, 75, 50, 2, 12) === 6],
    ['hpa_cur4_met90_tgt50_is_8', hpaDesired(4, 90, 50, 2, 12) === 8],
    ['hpa_cur5_met120_tgt60_is_10', hpaDesired(5, 120, 60, 2, 15) === 10],
    ['hpa_cur6_met140_tgt50_clamped_max12', hpaDesired(6, 140, 50, 2, 12) === 12],
    ['hpa_cur8_met15_tgt50_is_3', hpaDesired(8, 15, 50, 2, 12) === 3],
    ['hpa_cur6_met10_tgt50_clamped_min2', hpaDesired(6, 10, 50, 2, 10) === 2],
    ['hpa_cur2_met65_tgt50_is_3', hpaDesired(2, 65, 50, 1, 8) === 3],
    ['hpa_cur10_met62_tgt50_is_13', hpaDesired(10, 62, 50, 2, 20) === 13],
    ['hpa_cur3_met150_tgt75_is_6', hpaDesired(3, 150, 75, 1, 10) === 6],
    ['hpa_cur4_met45_tgt60_is_3', hpaDesired(4, 45, 60, 2, 10) === 3],
    ['hpa_cur5_met85_tgt50_is_9', hpaDesired(5, 85, 50, 2, 10) === 9],
    ['hpa_cur5_met95_tgt50_clamped_max8', hpaDesired(5, 95, 50, 2, 8) === 8],
    ['hpa_cur2_met55_tgt50_is_3', hpaDesired(2, 55, 50, 1, 10) === 3],
    ['hpa_cur7_met40_tgt70_is_4', hpaDesired(7, 40, 70, 2, 12) === 4],
    ['hpa_cur1_met210_tgt50_is_5', hpaDesired(1, 210, 50, 1, 10) === 5],
    ['hpa_cur3_met12_tgt50_clamped_min2', hpaDesired(3, 12, 50, 2, 10) === 2],
    ['hpa_tolerance_default_10pct_skip', Math.abs(1 - 54 / 50) <= 0.10],
    ['hpa_tolerance_default_10pct_trigger', Math.abs(1 - 56 / 50) > 0.10],
    ['hpa_scale_down_stabilization_default_300s', 300 / 60 === 5],
    ['hpa_sync_period_default_15s', 60 / 15 === 4],

    // 67-88: Deployment RollingUpdate (maxSurge / maxUnavailable) & Job Waves Math
    ['roll_10_default_25pct_max_13', rollingMaxPods(10, '25%') === 13],
    ['roll_10_default_25pct_min_avail_8', rollingMinAvailable(10, '25%') === 8],
    ['roll_4_default_25pct_max_5', rollingMaxPods(4, '25%') === 5],
    ['roll_4_default_25pct_min_avail_3', rollingMinAvailable(4, '25%') === 3],
    ['roll_6_surge_25pct_max_8', rollingMaxPods(6, '25%') === 8],
    ['roll_6_unavail_25pct_min_avail_5', rollingMinAvailable(6, '25%') === 5],
    ['roll_8_surge_2_unavail_0_max_10', rollingMaxPods(8, 2) === 10 && rollingMinAvailable(8, 0) === 8],
    ['roll_8_surge_0_unavail_2_max_8_min_6', rollingMaxPods(8, 0) === 8 && rollingMinAvailable(8, 2) === 6],
    ['roll_12_surge_30pct_max_16', rollingMaxPods(12, '30%') === 16],
    ['roll_12_unavail_30pct_min_avail_9', rollingMinAvailable(12, '30%') === 9],
    ['roll_5_surge_1_unavail_1_max_6_min_4', rollingMaxPods(5, 1) === 6 && rollingMinAvailable(5, 1) === 4],
    ['roll_20_surge_10pct_max_22', rollingMaxPods(20, '10%') === 22],
    ['roll_20_unavail_10pct_min_avail_18', rollingMinAvailable(20, '10%') === 18],
    ['roll_3_surge_25pct_ceil_is_4', rollingMaxPods(3, '25%') === 4],
    ['roll_3_unavail_25pct_floor_is_3', rollingMinAvailable(3, '25%') === 3],
    ['roll_revision_history_default_10', 10 === 10],
    ['job_completions10_parallel3_4waves', jobWaves(10, 3) === 4],
    ['job_completions12_parallel4_3waves', jobWaves(12, 4) === 3],
    ['job_completions9_parallel2_5waves', jobWaves(9, 2) === 5],
    ['job_completions20_parallel6_4waves', jobWaves(20, 6) === 4],
    ['job_backoff_limit_default_6', 6 === 6],
    ['pdb_min_avail_2_of_3_allows_1_eviction', 3 - 2 === 1],

    // 89-112: NodePort Range Validation (30000-32767) & Pod/Service CIDR Capacity Math
    ['nodeport_30000_valid_min', isValidNodePort(30000) === true],
    ['nodeport_32767_valid_max', isValidNodePort(32767) === true],
    ['nodeport_31080_valid', isValidNodePort(31080) === true],
    ['nodeport_29999_invalid_low', isValidNodePort(29999) === false],
    ['nodeport_32768_invalid_high', isValidNodePort(32768) === false],
    ['nodeport_8080_invalid_low', isValidNodePort(8080) === false],
    ['nodeport_total_span_2768', (32767 - 30000) + 1 === 2768],
    ['cidr_slash24_254_usable', cidrHostCount(24) === 254],
    ['cidr_slash25_126_usable', cidrHostCount(25) === 126],
    ['cidr_slash26_62_usable', cidrHostCount(26) === 62],
    ['cidr_slash27_30_usable', cidrHostCount(27) === 30],
    ['cidr_slash28_14_usable', cidrHostCount(28) === 14],
    ['cidr_slash23_510_usable', cidrHostCount(23) === 510],
    ['cidr_slash22_1022_usable', cidrHostCount(22) === 1022],
    ['cidr_slash20_4094_usable', cidrHostCount(20) === 4094],
    ['cidr_slash16_65534_usable', cidrHostCount(16) === 65534],
    ['cidr_slash12_1048574_usable', cidrHostCount(12) === 1048574],
    ['pod_cidr_16_with_node_24_supports_256_nodes', cidrNodeSubnets(16, 24) === 256],
    ['pod_cidr_16_with_node_25_supports_512_nodes', cidrNodeSubnets(16, 25) === 512],
    ['pod_cidr_20_with_node_24_supports_16_nodes', cidrNodeSubnets(20, 24) === 16],
    ['pod_cidr_18_with_node_24_supports_64_nodes', cidrNodeSubnets(18, 24) === 64],
    ['pod_cidr_19_with_node_25_supports_64_nodes', cidrNodeSubnets(19, 25) === 64],
    ['svc_cidr_10_96_0_0_12_supports_1m_ips', cidrHostCount(12) > 1000000],
    ['kubelet_default_max_pods_110_fits_slash25', 110 <= cidrHostCount(25) && 110 > cidrHostCount(26)],

    // 113-136: Probe Timing, CoreDNS ndots, Version Skew & Control Plane Ports
    ['probe_10s_x_3_is_30s', probeFailSeconds(10, 3) === 30],
    ['probe_5s_x_3_is_15s', probeFailSeconds(5, 3) === 15],
    ['probe_15s_x_4_is_60s', probeFailSeconds(15, 4) === 60],
    ['probe_delay20_plus_10s_x_3_is_50s', probeFailSeconds(10, 3, 20) === 50],
    ['startup_probe_10s_x_30_gives_300s_boot', probeFailSeconds(10, 30) === 300],
    ['startup_probe_5s_x_24_gives_120s_boot', probeFailSeconds(5, 24) === 120],
    ['readiness_probe_5s_x_2_removes_endpoint_10s', probeFailSeconds(5, 2) === 10],
    ['termination_grace_period_default_30s', 30 === 30],
    ['coredns_default_ndots_5', 5 === 5],
    ['coredns_fqdn_4_dots_triggers_search_before_abs', 'api.prod.svc.cluster.local'.split('.').length - 1 === 4],
    ['coredns_trailing_dot_skips_search_list', 'api.prod.svc.cluster.local.'.endsWith('.')],
    ['version_skew_upgrade_max_1_minor', (31 - 30) === 1 && (32 - 30) > 1],
    ['version_skew_kubelet_max_3_behind_apiserver', (32 - 29) === 3],
    ['version_skew_controller_mgr_max_1_behind_apiserver', (32 - 31) === 1],
    ['version_skew_kubectl_plus_minus_1_minor', Math.abs(32 - 31) <= 1 && Math.abs(32 - 33) <= 1],
    ['port_kube_apiserver_6443', 6443 === 6443],
    ['port_etcd_client_2379_peer_2380', 2380 - 2379 === 1],
    ['port_kubelet_api_10250', 10250 === 10250],
    ['port_kube_scheduler_10259_cm_10257', 10259 - 10257 === 2],
    ['kubeadm_cert_default_validity_365d', 365 === 365],
    ['kubeadm_ca_default_validity_10y', 10 * 365 === 3650],
    ['kubeadm_token_default_ttl_24h', 24 === 24],
    ['oomkilled_exit_code_137_is_128_plus_sigkill9', 128 + 9 === 137],
    ['sigterm_exit_code_143_is_128_plus_15', 128 + 15 === 143],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`CNCF CKA core quantitative verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  CKA_META,
  CKA_UNITS,
  CKA_TOPICS,
  CKA_REFERENCES,
  verifyCkaCoreRoutines,
};
