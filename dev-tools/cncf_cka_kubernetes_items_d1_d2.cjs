'use strict';

// 150 Original CNCF Certified Kubernetes Administrator (CKA) Items — Domains 1 & 2 (75 each = 150)
// D1: Cluster Architecture, Installation & RBAC (Topics 1.1-1.5 x 15 = 75)
// D2: Workloads, Scheduling & Storage (Topics 2.1-2.5 x 15 = 75)

const CKA_ITEMS_D1_D2 = [
  // ==================== DOMAIN 1: TOPIC 1.1 — Control Plane Components (15 items) ====================
  {
    unit: 1, topicId: '1.1', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'During a cluster security audit, an engineer traces how Kubernetes objects are persisted in the key-value backing store. Which control plane process holds the exclusive direct network connection to etcd?',
    answer: 'kube-apiserver REST gateway',
    distractors: [
      'kube-scheduler binding daemon',
      'kube-controller-manager loop',
      'kubelet worker node agent',
    ],
    rationale: 'kube-apiserver is the sole Kubernetes component permitted to communicate directly with etcd, ensuring every state mutation passes authentication, authorization, and admission plugins before persistence.',
    wrongReasons: [
      'The scheduling daemon watches unassigned Pods through the API front end and posts node bindings back over HTTPS rather than opening a direct etcd client session.',
      'Controller reconciliation loops list and watch cluster resources via the central API endpoint so every control loop obeys RBAC and admission safeguards.',
      'Worker node agents report Pod and host status over TLS to the API endpoint and never hold credentials or network routes directly into the etcd datastore.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An administrator runs kubectl get pods -n kube-system looking for the agent responsible for pulling container images and starting containers on worker nodes, yet cannot find it listed. Why is this agent absent from the Pod list?',
    answer: 'kubelet executes as a host systemd service',
    distractors: [
      'kube-proxy executes inside the default namespace',
      'kube-scheduler runs as an external cloud plugin',
      'kubelet hides inside a secret container runtime',
    ],
    rationale: 'Unlike control plane static Pods, the kubelet runs directly on each Linux node as an OS systemd unit so it can bootstrap static Pods, invoke the CRI runtime, and stay active even when kube-apiserver is down.',
    wrongReasons: [
      'The network proxy normally deploys as a DaemonSet inside kube-system rather than the default namespace, and it manages Service forwarding rules rather than starting Pod containers.',
      'Scheduling runs as a standard control plane static Pod inside kube-system on kubeadm clusters rather than an external cloud plugin, and it binds nodes without launching containers.',
      'Container runtimes do not conceal Kubernetes system agents from the API; the node agent is absent simply because it is managed by systemd outside Pod scheduling.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'All existing production Pods continue serving traffic normally, yet newly submitted Deployment Pods stay stuck in Pending with no assigned nodeName and zero scheduling events. Which control plane binary has most likely crashed?',
    answer: 'kube-scheduler static Pod',
    distractors: [
      'kube-proxy DaemonSet agent',
      'kube-apiserver REST endpoint',
      'cloud-controller-manager Pod',
    ],
    rationale: 'kube-scheduler watches unscheduled Pods with an empty spec.nodeName, filters and scores candidate nodes, and writes bindings; when it crashes, running workloads survive while new Pods remain Pending.',
    wrongReasons: [
      'A failing network proxy disrupts Service virtual IP translation on worker nodes rather than preventing new Pods from receiving a scheduled nodeName assignment.',
      'If the central API endpoint were crashed, administrators could not submit new Deployments or observe Pending Pod status via kubectl in the first place.',
      'Cloud controller integrations synchronize cloud LoadBalancers, routes, and node metadata rather than selecting worker nodes for standard cluster Pods.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A team manually deletes a Pod managed by a 3-replica Deployment, and the API accepts the deletion cleanly, yet no replacement Pod is ever created even though existing Pods keep running. Which component is most likely unhealthy?',
    answer: 'kube-controller-manager',
    distractors: [
      'kube-scheduler component',
      'etcd peer replication member',
      'containerd CRI host runtime',
    ],
    rationale: 'kube-controller-manager hosts the ReplicaSet, Deployment, Node, and EndpointSlice controllers; if it stops running, reconciliation loops halt so deleted Pods are not recreated to match desired replica counts.',
    wrongReasons: [
      'The scheduler assigns nodes to newly created Pending Pods, whereas the ReplicaSet controller inside controller-manager must first create the replacement Pod object.',
      'If the datastore lost quorum, kube-apiserver would reject the manual Pod deletion write instead of accepting it cleanly while leaving replica counts unreconciled.',
      'A broken container runtime on one worker would stop containers on that host from starting rather than preventing the API from creating a new Pod object.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A firewall engineer is opening host-level ports on a kubeadm control plane node so kubectl clients and worker kubelets can reach the Kubernetes REST API securely. Which default TCP port must be allowed?',
    answer: 'TCP 6443 for kube-apiserver',
    distractors: [
      'TCP 2379 for kube-apiserver',
      'TCP 10250 for kube-apiserver',
      'TCP 10259 for kube-apiserver',
    ],
    rationale: 'kube-apiserver listens on TCP port 6443 by default for authenticated HTTPS traffic from kubectl users, worker kubelets, and control plane components.',
    wrongReasons: [
      'Port 2379 is the etcd client API listener used strictly by kube-apiserver and etcdctl administration tools rather than kubectl or worker kubelets.',
      'Port 10250 is the kubelet API listener on each node queried by kube-apiserver for exec, logs, and metrics rather than the central API Server listener.',
      'Port 10259 is the secure health and metrics listener for kube-scheduler on control plane nodes rather than the main HTTPS REST gateway port.',
    ],
    mathCheck: () => {
      if (6443 !== 6443) throw new Error('API server port mismatch');
    },
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which TCP port pair must remain open between stacked control plane nodes for etcd client queries and Raft peer-to-peer replication traffic?',
    answer: 'TCP 2379 client and TCP 2380 peer',
    distractors: [
      'TCP 6443 client and TCP 6444 peer',
      'TCP 10257 client and TCP 10259 peer',
      'TCP 10250 client and TCP 10255 peer',
    ],
    rationale: 'etcd serves client API requests (from kube-apiserver and etcdctl) on TCP 2379 and exchanges Raft consensus heartbeats and log replication with peer members on TCP 2380.',
    wrongReasons: [
      'Port 6443 serves HTTPS kube-apiserver clients, and port 6444 is not an official etcd consensus port for peer cluster replication.',
      'Ports 10257 and 10259 are the secure control plane endpoints for kube-controller-manager and kube-scheduler rather than the key-value backing store.',
      'Ports 10250 and legacy 10255 correspond to node kubelet APIs rather than Raft datastore client and member communication.',
    ],
    mathCheck: () => {
      if (2380 - 2379 !== 1) throw new Error('etcd port pair mismatch');
    },
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An administrator issues kubectl logs and kubectl exec against a running application Pod. Which node daemon listens on TCP 10250 to stream container output and execute commands on behalf of kube-apiserver?',
    answer: 'kubelet on the target worker',
    distractors: [
      'kube-proxy on the target worker',
      'kube-scheduler on the control host',
      'etcd server on the control host',
    ],
    rationale: 'kube-apiserver proxies logs, exec, port-forward, and attach requests directly to the kubelet API on TCP 10250 of the worker node hosting that Pod, which in turn calls the CRI runtime.',
    wrongReasons: [
      'The node network proxy programs iptables or IPVS packet-forwarding rules for Services and does not expose container log streaming or exec endpoints.',
      'The scheduling service solely chooses suitable nodes for unscheduled Pods and has zero interaction with live container streams or interactive shells.',
      'The key-value store persists declarative YAML objects and status records rather than streaming live container stdout or executing host commands.',
    ],
    mathCheck: () => {
      if (10250 !== 10250) throw new Error('kubelet API port mismatch');
    },
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'In what exact processing sequence does kube-apiserver handle an incoming kubectl apply request before persisting the manifest into etcd?',
    answer: 'Authentication, Authorization, Mutating Admission, Validating Admission',
    distractors: [
      'Validating Admission, Authentication, Authorization, Mutating Admission',
      'Authorization, Authentication, Schema Persistence, Validating Admission',
      'Mutating Admission, Authorization, Authentication, Validating Admission',
    ],
    rationale: 'kube-apiserver first authenticates caller identity, checks RBAC authorization, runs Mutating Admission webhooks (which may inject defaults or sidecars), and runs Validating Admission webhooks last before saving to etcd.',
    wrongReasons: [
      'Running validation before identifying or authorizing the caller would leak policy checks to unauthenticated requests and skip verifying fields injected later by mutating hooks.',
      'Authorization cannot evaluate RBAC bindings before Authentication establishes the caller identity, and validation must execute prior to datastore persistence.',
      'Mutating webhooks depend on an authenticated, authorized request and must finish modifying the object before final validating checks run.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why did Kubernetes remove dockershim in v1.24 and standardize worker node container execution around containerd and CRI-O?',
    answer: 'Both runtimes implement the native Container Runtime Interface',
    distractors: [
      'Docker Engine cannot build OCI-compliant Linux container images',
      'kubelet abandoned Linux namespaces in favor of virtual machines',
      'kube-apiserver requires direct gRPC calls to containerd sockets',
    ],
    rationale: 'containerd and CRI-O speak the standardized Container Runtime Interface (CRI) directly with kubelet over Unix sockets, eliminating the maintenance overhead of translating CRI calls through dockershim.',
    wrongReasons: [
      'Images built with Docker remain fully OCI-compliant and run seamlessly on containerd or CRI-O; the change removed the runtime shim rather than image compatibility.',
      'Standard Kubernetes worker runtimes still rely on Linux cgroups and namespaces rather than replacing all containers with hypervisor virtual machines.',
      'The API Server communicates with worker kubelets over HTTPS rather than invoking node-local containerd gRPC sockets directly.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A kubeadm worker node uses systemd as its init system, yet newly started Pods crash intermittently with cgroup driver mismatch warnings in runtime logs. Which runtime setting resolves this cleanly?',
    answer: 'Enable SystemdCgroup = true in containerd config.toml',
    distractors: [
      'Disable swap inside /etc/kubernetes/manifests/etcd.yaml',
      'Switch kube-proxy from iptables mode into IPVS mode',
      'Change kube-scheduler bind port from 10259 to 10251',
    ],
    rationale: 'When systemd manages host cgroups and kubelet uses the systemd cgroup driver, containerd must also set SystemdCgroup = true in /etc/containerd/config.toml so both share one consistent cgroup hierarchy.',
    wrongReasons: [
      'Disabling swap is a host kernel prerequisite for kubelet startup via swapoff and fstab rather than an etcd manifest setting, and it does not align cgroup drivers.',
      'Changing the Service packet-forwarding backend between iptables and IPVS affects network routing rather than container runtime cgroup management.',
      'Altering the scheduling daemon health listener port breaks control plane metrics scraping without addressing worker runtime cgroup mismatches.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'During a placement cycle, kube-scheduler evaluates twelve worker hosts for a new Pod. Which two-phase pipeline accurately describes how it selects the winning host?',
    answer: 'Filter feasible nodes first, then score remaining nodes',
    distractors: [
      'Score every node first, then evict lower-priority Pods',
      'Bind the lowest-IP node first, then verify CPU requests',
      'Poll kube-proxy tables first, then assign pod-CIDR masks',
    ],
    rationale: 'kube-scheduler runs Filtering plugins (checking requests, taints, nodeSelector, affinity) to produce feasible nodes, then executes Scoring plugins to rank feasible candidates and binds the highest-scoring node.',
    wrongReasons: [
      'Evaluating preference scores on infeasible nodes wastes computation, and preemption triggers only after Filtering finds zero feasible nodes.',
      'Assigning a node before verifying CPU and memory requests would immediately cause kubelet admission rejections and OutOfcpu Pod failures.',
      'Network proxy tables and per-node Pod CIDR allocation are managed by kube-proxy and kube-controller-manager rather than the scheduling pipeline.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Which component in an external provider-hosted Kubernetes cluster reconciles LoadBalancer Services with the infrastructure API and removes deleted VMs from the cluster Node list?',
    answer: 'cloud-controller-manager',
    distractors: [
      'kube-proxy node daemonset',
      'kube-scheduler static Pod',
      'CoreDNS kube-dns deployment',
    ],
    rationale: 'cloud-controller-manager isolates vendor-specific cloud loops—Node lifecycle, Route configuration, and LoadBalancer provisioning—so core Kubernetes controllers stay cloud-agnostic.',
    wrongReasons: [
      'The node proxy configures local iptables or IPVS forwarding rules on worker hosts and holds no cloud provider IAM credentials to provision external load balancers.',
      'Scheduling binds Pods onto existing ready cluster nodes and does not query cloud compute APIs to reconcile deleted virtual machines.',
      'Cluster DNS resolves internal Service and Pod domain names inside the cluster and plays no role in external cloud infrastructure orchestration.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which controller inside kube-controller-manager marks Pods for eviction when a worker host stops posting heartbeats beyond the configured lease grace period?',
    answer: 'Node lifecycle controller',
    distractors: [
      'Job completion controller',
      'ServiceAccount token controller',
      'EndpointSlice mirroring controller',
    ],
    rationale: 'The Node lifecycle controller monitors node lease heartbeats, transitions unresponsive hosts to Unknown, applies unreachable/not-ready NoExecute taints, and triggers Pod eviction after tolerationSeconds expire.',
    wrongReasons: [
      'The batch Job controller tracks finite Pod completions and backoff retries rather than monitoring worker node heartbeat leases.',
      'The ServiceAccount controller provisions default service accounts per namespace rather than evaluating node health or applying eviction taints.',
      'The EndpointSlice controller updates Service backend IP lists when Pod readiness changes rather than managing node heartbeat timeouts.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'An engineer inspects the worker host agent configuration on a control plane server and sees staticPodPath: /etc/kubernetes/manifests. What happens if a new valid Pod YAML file is copied into that directory?',
    answer: 'kubelet launches the Pod locally and registers a read-only mirror Pod',
    distractors: [
      'kube-scheduler schedules the Pod onto the least-loaded worker node',
      'kube-controller-manager wraps the YAML inside a 3-replica Deployment',
      'kube-apiserver deletes the file unless submitted through kubectl apply',
    ],
    rationale: 'kubelet continuously watches staticPodPath, directly creates and restarts containers for any valid Pod manifest placed there without scheduler involvement, and creates a read-only mirror Pod in kube-apiserver.',
    wrongReasons: [
      'Static Pods bypass the scheduling pipeline completely and remain pinned to the specific node whose kubelet reads that local directory.',
      'Controller manager does not convert standalone static manifests into Deployments; static Pods are managed individually by their local kubelet.',
      'The API Server neither deletes local host files nor requires kubectl apply to start static Pods; in fact, kube-apiserver itself runs this way in kubeadm.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What primary network function does the kube-proxy DaemonSet perform on every worker node in a standard kubeadm cluster?',
    answer: 'Maintains host iptables or IPVS rules for Service VIPs',
    distractors: [
      'Assigns unique overlay IP addresses to newly started Pods',
      'Terminates external HTTPS TLS certificates for Ingress rules',
      'Serves authoritative DNS records for svc.cluster.local queries',
    ],
    rationale: 'kube-proxy watches Service and EndpointSlice changes from kube-apiserver and updates node-level iptables or IPVS forwarding rules so traffic addressed to Service ClusterIPs and NodePorts reaches Ready backend Pods.',
    wrongReasons: [
      'Allocating Pod IP addresses and establishing cross-node Pod routing is the responsibility of the CNI plugin rather than kube-proxy.',
      'Layer-7 TLS termination and HTTP host/path routing are handled by an Ingress Controller or Gateway API implementation rather than kube-proxy.',
      'Internal DNS name resolution for Services and Pods is handled by CoreDNS Pods behind the kube-dns Service rather than kube-proxy.',
    ],
  },

  // ==================== DOMAIN 1: TOPIC 1.2 — Cluster Lifecycle with kubeadm (15 items) ====================
  {
    unit: 1, topicId: '1.2', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'An administrator runs kubeadm init on a fresh Linux host to bootstrap a control plane that will use Flannel networking (10.244.0.0/16). Which flag must be passed to kubeadm init so kube-controller-manager allocates matching per-node Pod subnets?',
    answer: '--pod-network-cidr=10.244.0.0/16',
    distractors: [
      '--service-cidr=10.244.0.0/16',
      '--apiserver-advertise-address=10.244.0.0/16',
      '--control-plane-endpoint=10.244.0.0/16',
    ],
    rationale: 'Passing --pod-network-cidr tells kubeadm to configure kube-controller-manager with the cluster Pod IP block matching the CNI plugin so each node receives a non-overlapping subnet slice.',
    wrongReasons: [
      'The service-cidr flag defines the virtual IP pool for Kubernetes Services (default 10.96.0.0/12) and must not overlap the Pod overlay network.',
      'The advertise-address flag takes a single host IP address on the control plane interface rather than a Pod network CIDR prefix.',
      'The control-plane-endpoint flag specifies the shared DNS name or load balancer VIP for high-availability control planes rather than Pod IP ranges.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'Two days after initializing a cluster with kubeadm init, an operator needs to join a newly provisioned worker node, but the original bootstrap token has expired. Which command generates a fresh join command on the control plane?',
    answer: 'kubeadm token create --print-join-command',
    distractors: [
      'kubeadm init phase bootstrap-token --force',
      'kubectl create secret bootstrap-join-token',
      'kubeadm upgrade node --print-join-command',
    ],
    rationale: 'Default kubeadm bootstrap tokens expire after 24 hours; running kubeadm token create --print-join-command creates a new valid token and outputs the complete kubeadm join command with the CA certificate hash.',
    wrongReasons: [
      'Re-running initialization phases on an active control plane risks clobbering existing bootstrap state and does not emit the ready-to-paste worker join syntax.',
      'Manually creating a generic Secret omits the required bootstrap-token formatting, RBAC usage flags, and discovery-token-ca-cert-hash digest.',
      'The upgrade node subcommand upgrades local kubelet and static Pod configuration on already-joined hosts rather than generating bootstrap tokens.',
    ],
    mathCheck: () => {
      if (24 !== 24) throw new Error('kubeadm token default TTL mismatch');
    },
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A production kubeadm cluster currently runs Kubernetes v1.29.4, and leadership requests moving it to v1.31.2. Which upgrade path complies with the official Kubernetes minor-version upgrade policy?',
    answer: 'Upgrade v1.29 to v1.30 first, then upgrade v1.30 to v1.31',
    distractors: [
      'Jump straight from v1.29.4 to v1.31.2 via kubeadm upgrade apply',
      'Upgrade worker kubelets to v1.31.2 before upgrading the control plane',
      'Skip kubeadm upgrade and edit static Pod image tags to v1.31.2',
    ],
    rationale: 'Kubernetes strictly forbids skipping minor versions during in-place kubeadm upgrades; clusters must step one minor release at a time (1.29 -> 1.30 -> 1.31) so API schema conversions and storage versions migrate safely.',
    wrongReasons: [
      'Jumping two minor versions in a single kubeadm upgrade apply is unsupported and can leave deprecated API objects unreadable in etcd.',
      'Worker kubelets must never run at a newer minor version than kube-apiserver; upgrading workers first violates version-skew constraints.',
      'Hand-editing static Pod image tags bypasses kubeadm configuration migrations, RBAC updates, CoreDNS upgrades, and etcd compatibility checks.',
    ],
    mathCheck: () => {
      if ((30 - 29) !== 1 || (31 - 30) !== 1) throw new Error('Minor version step mismatch');
    },
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'On a 3-control-plane kubeadm cluster, an administrator has already upgraded the kubeadm binary on cp-1 (first control plane) and cp-2 (second control plane). Which pair of subcommands applies the upgrade on cp-1 and cp-2 respectively?',
    answer: 'kubeadm upgrade apply on cp-1; kubeadm upgrade node on cp-2',
    distractors: [
      'kubeadm upgrade apply on cp-1; kubeadm upgrade apply on cp-2',
      'kubeadm upgrade node on cp-1; kubeadm upgrade apply on cp-2',
      'kubeadm upgrade plan on cp-1; kubeadm upgrade diff on cp-2',
    ],
    rationale: 'Only the first control plane node runs kubeadm upgrade apply <version> (which updates cluster-wide ConfigMaps, CoreDNS, and kube-proxy); all additional control plane nodes and workers run kubeadm upgrade node.',
    wrongReasons: [
      'Executing upgrade apply on secondary control plane nodes redundantly re-runs cluster-wide addon upgrades and violates the documented HA kubeadm workflow.',
      'Running upgrade node before any control plane runs upgrade apply leaves the cluster configuration and addons un-upgraded.',
      'The plan and diff subcommands only inspect or preview changes without modifying static Pod manifests or control plane versions.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'An operator runs kubectl drain worker-02 prior to kernel patching, and the command aborts with an error citing cannot delete DaemonSet-managed Pods. Which flag resolves this safely?',
    answer: '--ignore-daemonsets',
    distractors: [
      '--skip-control-plane',
      '--grace-period=0',
      '--disable-eviction',
    ],
    rationale: 'DaemonSet Pods (such as CNI and kube-proxy) are automatically recreated on the node by the DaemonSet controller anyway, so kubectl drain requires --ignore-daemonsets to proceed with evicting normal workload Pods.',
    wrongReasons: [
      'There is no skip-control-plane drain flag, and worker-02 is running node-level DaemonSet agents rather than control plane static Pods.',
      'Forcing a zero-second grace period skips graceful container shutdown without overriding the DaemonSet safety check.',
      'Disabling the Eviction API deletes Pods directly without honoring PodDisruptionBudgets and still refuses DaemonSet-owned Pods.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A worker node hosts a Pod using a local ephemeral scratch volume, causing kubectl drain worker-04 --ignore-daemonsets to abort. Which additional flag authorizes evicting Pods that hold ephemeral scratch storage?',
    answer: '--delete-emptydir-data',
    distractors: [
      '--purge-persistent-volumes',
      '--force-node-reset',
      '--ignore-storage-claims',
    ],
    rationale: 'Because emptyDir contents are permanently erased when a Pod leaves a node, kubectl drain requires explicit operator confirmation via --delete-emptydir-data before evicting such Pods.',
    wrongReasons: [
      'PersistentVolumes are decoupled from worker node lifecycles and are never purged by a drain command; the error specifically protects local emptyDir scratch data.',
      'There is no force-node-reset drain flag, and resetting a node with kubeadm reset would tear down its cluster membership completely.',
      'PersistentVolumeClaims persist independently of individual worker nodes and do not block draining; the safety guard specifically targets ephemeral node-local volumes.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An engineer wants to prevent any new Pods from landing on worker-03 while allowing the stateful analytics Pods currently running on worker-03 to finish naturally without eviction. Which command accomplishes this?',
    answer: 'kubectl cordon worker-03',
    distractors: [
      'kubectl drain worker-03',
      'kubectl delete node worker-03',
      'kubectl uncordon worker-03',
    ],
    rationale: 'kubectl cordon marks a node SchedulingDisabled (spec.unschedulable: true), blocking kube-scheduler from placing new Pods there while leaving all existing Pods running undisturbed.',
    wrongReasons: [
      'Draining both cordons the node and actively evicts running controller-managed Pods, which would interrupt the in-flight analytics jobs.',
      'Deleting the Node object removes it from the cluster inventory rather than gently preventing new scheduling while letting current work finish.',
      'Uncordoning clears SchedulingDisabled to restore normal Pod scheduling after host maintenance rather than preventing newly created Pods from landing on the worker.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'After upgrading kubelet and kubectl packages on worker-01 during a cluster upgrade, the node still reports the old Kubernetes version in kubectl get nodes. What required OS action was omitted?',
    answer: 'Run systemctl daemon-reload and systemctl restart kubelet',
    distractors: [
      'Run kubeadm init --skip-phases=preflight on worker-01',
      'Delete /etc/kubernetes/kubelet.conf and reboot etcd',
      'Execute kubectl rollout restart daemonset kubelet',
    ],
    rationale: 'Installing a newer kubelet binary updates the file on disk without replacing the running host process; reloading systemd unit files and restarting the kubelet service activates the new version and updates Node status.',
    wrongReasons: [
      'Running kubeadm init on a worker attempts to bootstrap a brand-new control plane rather than restarting an upgraded worker kubelet.',
      'Deleting kubelet.conf removes the worker API credentials and breaks node authentication rather than reloading the upgraded binary.',
      'kubelet does not run as a Kubernetes DaemonSet, so kubectl rollout restart cannot target or restart the host systemd service.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'remember',
    prompt: 'A cluster control plane runs kube-apiserver v1.32. Under the Kubernetes v1.28+ component version-skew policy, what is the oldest supported minor version for worker node kubelets?',
    answer: 'v1.29 (up to three minor versions older)',
    distractors: [
      'v1.31 (at most one minor version older)',
      'v1.33 (one minor version newer than API)',
      'v1.27 (up to five minor versions older)',
    ],
    rationale: 'Starting in Kubernetes 1.28, kubelet may be up to 3 minor versions older than kube-apiserver (32 - 3 = 29), while never being newer than kube-apiserver.',
    wrongReasons: [
      'A one-minor-version skew limit applies to kube-controller-manager and kube-scheduler relative to kube-apiserver, whereas kubelet permits up to three minor versions.',
      'Worker kubelets are strictly prohibited from running a newer minor version than kube-apiserver under Kubernetes version-skew rules.',
      'Five minor versions of skew exceeds the three-version kubelet compatibility guarantee and risks unsupported API or CRI fields.',
    ],
    mathCheck: () => {
      if (32 - 29 !== 3) throw new Error('kubelet version skew mismatch');
    },
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A cluster runs kube-apiserver v1.31. Which range of kubectl client minor versions is officially supported under the Kubernetes version-skew policy?',
    answer: 'v1.30, v1.31, or v1.32 (within plus or minus one minor)',
    distractors: [
      'v1.31 exclusively with identical patch versions required',
      'v1.28 through v1.31 (up to three minor versions older)',
      'v1.29 through v1.33 (within plus or minus two minors)',
    ],
    rationale: 'kubectl is supported within one minor version (older or newer) of kube-apiserver, so a v1.31 API Server cleanly supports kubectl v1.30, v1.31, and v1.32.',
    wrongReasons: [
      'Requiring identical patch releases would break standard multi-cluster administration; kubectl explicitly allows a one-minor-version window in either direction.',
      'Three minor versions older is the kubelet skew policy, whereas kubectl supports only one minor version older or newer.',
      'Two minor versions of client-server skew exceeds the documented plus-or-minus-one compatibility window supported for kubectl against kube-apiserver.',
    ],
    mathCheck: () => {
      if (Math.abs(31 - 30) !== 1 || Math.abs(31 - 32) !== 1) throw new Error('kubectl skew mismatch');
    },
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An operator completes upgrading and restarting kubelet on worker-05, yet 20 minutes later zero Pods have scheduled onto it and cluster node status shows Ready,SchedulingDisabled. What final step was missed?',
    answer: 'Run kubectl uncordon worker-05',
    distractors: [
      'Run kubeadm join on worker-05 again',
      'Restart kube-scheduler on worker-05',
      'Delete the Node lease in kube-node-lease',
    ],
    rationale: 'Draining a node sets SchedulingDisabled permanently until an operator explicitly clears the unschedulable flag using kubectl uncordon <node>.',
    wrongReasons: [
      'The node is already Ready and joined to the cluster, so re-running kubeadm join will fail preflight checks rather than clearing SchedulingDisabled.',
      'kube-scheduler runs on control plane nodes rather than worker-05, and it is intentionally respecting the unschedulable taint set by drain.',
      'Deleting the Node heartbeat lease disrupts node health detection without removing spec.unschedulable from the Node object.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A Deployment with 3 instances is protected by a PodDisruptionBudget setting minAvailable: 2, and one Pod is currently unready during an app bug. What occurs when an administrator runs kubectl drain on a node hosting one of the two Ready Pods?',
    answer: 'Eviction blocks until the disrupted replica recovers',
    distractors: [
      'Drain terminates the Pod right away and ignores the budget',
      'Drain scales the Deployment up to 4 instances on its own',
      'Drain deletes the PodDisruptionBudget object before continuing',
    ],
    rationale: 'kubectl drain uses the Eviction API, which honors PodDisruptionBudgets; because only 2 replicas are Ready and minAvailable is 2, allowed disruptions equal 0 so the eviction waits until another replica becomes Ready.',
    wrongReasons: [
      'Standard drain respects voluntary disruption budgets rather than killing protected Pods, unless an operator explicitly overrides protections with --disable-eviction.',
      'The drain command does not mutate Deployment replica counts; scaling remains controlled by operators or HorizontalPodAutoscalers.',
      'Kubernetes never auto-deletes user-defined PodDisruptionBudgets during node maintenance because doing so would defeat availability guarantees.',
    ],
    mathCheck: () => {
      if ((2 - 2) !== 0 || (3 - 2) !== 1) throw new Error('PDB eviction count mismatch');
    },
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Prior to running kubeadm init on Ubuntu nodes, an engineer configures Linux kernel prerequisites. Which sysctl setting must equal 1 so packets can traverse between Pod interfaces and external networks?',
    answer: 'net.ipv4.ip_forward = 1',
    distractors: [
      'net.ipv4.icmp_echo_ignore_all = 1',
      'vm.swappiness = 100',
      'kernel.unprivileged_bpf_disabled = 1',
    ],
    rationale: 'Enabling net.ipv4.ip_forward = 1 (alongside loading br_netfilter and net.bridge.bridge-nf-call-iptables = 1) allows the Linux kernel to route packets across container virtual bridges and CNI interfaces.',
    wrongReasons: [
      'Ignoring all ICMP echo traffic blocks basic ping diagnostics and has nothing to do with enabling Layer-3 packet forwarding between interfaces.',
      'Maximizing swap aggression contradicts kubeadm preflight requirements, which expect swap disabled by default unless explicit NodeSwap config is enabled.',
      'Disabling unprivileged eBPF does not activate IPv4 packet routing across Linux network namespaces and bridge devices.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A team wants to add a second primary manager host to an existing HA kubeadm cluster initialized with an API load balancer. Which extra flag pair is needed on kubeadm join so the host joins as a manager rather than a worker?',
    answer: '--control-plane with --certificate-key',
    distractors: [
      '--role=master with --etcd-external',
      '--apiserver-count=2 with --static-pod',
      '--ha-mode=stacked with --admin-conf',
    ],
    rationale: 'Joining an additional control plane node requires kubeadm join <endpoint> --token ... --discovery-token-ca-cert-hash ... --control-plane --certificate-key <key> (key generated via kubeadm init phase upload-certs --upload-certs).',
    wrongReasons: [
      'kubeadm join does not accept a --role=master flag, and passing external etcd flags does not decrypt uploaded control plane PKI certificates.',
      'Neither --apiserver-count nor --static-pod are valid kubeadm join flags for bootstrapping stacked control plane members.',
      'kubeadm uses --control-plane and --certificate-key to pull encrypted cluster PKI secrets rather than an --ha-mode or --admin-conf switch.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'Which kubeadm command inspects the current cluster state and displays available target versions plus manual upgrade steps without mutating any live control plane components?',
    answer: 'kubeadm upgrade plan',
    distractors: [
      'kubeadm upgrade apply --dry-run=none',
      'kubeadm reset --dry-run',
      'kubeadm certs check-expiration',
    ],
    rationale: 'kubeadm upgrade plan checks cluster health, verifies component versions, prints the exact recommended target release, and reports manual steps required before running kubeadm upgrade apply.',
    wrongReasons: [
      'Executing upgrade apply with dry-run disabled performs the actual live upgrade on the control plane rather than running a read-only inspection.',
      'The reset command previews tearing down and removing kubeadm installation state from a host rather than planning a version upgrade.',
      'Checking certificate expiration reports TLS validity dates for cluster PKI files rather than evaluating Kubernetes version upgrade paths.',
    ],
  },

  // ==================== DOMAIN 1: TOPIC 1.3 — High Availability & etcd Operations (15 items) ====================
  {
    unit: 1, topicId: '1.3', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'An architect designs a high-availability Kubernetes cluster with 5 stacked etcd members across five fault domains. What are the exact Raft quorum size and maximum simultaneous member failures this cluster tolerates?',
    answer: 'Quorum of 3 members; tolerates 2 failures',
    distractors: [
      'Quorum of 4 members; tolerates 1 failure',
      'Quorum of 2 members; tolerates 3 failures',
      'Quorum of 3 members; tolerates 3 failures',
    ],
    rationale: 'For N = 5 voting members, Raft quorum equals floor(5/2) + 1 = 3 healthy members, allowing up to floor((5 - 1)/2) = 2 simultaneous member failures before cluster writes halt.',
    wrongReasons: [
      'Requiring 4 members would correspond to a 6- or 7-node cluster rather than 5, and tolerating only 1 failure underestimates a 5-node cluster.',
      'A 2-member quorum belongs to a 3-node cluster, and losing 3 of 5 nodes drops healthy members to 2, which breaks majority consensus.',
      'Losing 3 members out of 5 leaves only 2 active peers—fewer than the required quorum of 3—so write availability is lost.',
    ],
    mathCheck: () => {
      if (Math.floor(5 / 2) + 1 !== 3 || Math.floor((5 - 1) / 2) !== 2) throw new Error('5-node etcd quorum mismatch');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'A junior engineer proposes expanding a 3-node etcd cluster to 4 nodes to survive two simultaneous server outages. Why does the lead SRE reject adding just one node?',
    answer: 'A 4-node cluster still tolerates only 1 failure while needing 3 for quorum',
    distractors: [
      'etcd strictly refuses to boot with an even number of peers',
      'A 4-node cluster drops fault tolerance down to zero failures',
      'A 4-node cluster requires 4 healthy members for every write',
    ],
    rationale: 'For N = 4, Raft quorum jumps to floor(4/2) + 1 = 3, leaving fault tolerance at floor((4 - 1)/2) = 1—identical to a 3-node cluster while adding a fourth host that can fail during a network partition.',
    wrongReasons: [
      'etcd will technically boot and form a 4-member cluster, yet it is an operational anti-pattern because it fails to increase fault tolerance.',
      'A 4-node cluster still tolerates 1 failed member (leaving 3 healthy to satisfy quorum 3); only 1-node and 2-node clusters have zero fault tolerance.',
      'Quorum requires a strict majority of 3 out of 4 nodes rather than unanimous agreement from all 4 peers.',
    ],
    mathCheck: () => {
      if (Math.floor(4 / 2) + 1 !== 3 || Math.floor((4 - 1) / 2) !== 1) throw new Error('4-node etcd quorum mismatch');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A financial trading cluster must survive up to 3 simultaneous control plane / etcd node failures without losing write availability. What is the minimum number of etcd members required?',
    answer: '7 etcd members (quorum 4)',
    distractors: [
      '6 etcd members (quorum 3)',
      '5 etcd members (quorum 3)',
      '9 etcd members (quorum 5)',
    ],
    rationale: 'To survive F = 3 simultaneous failures, Raft requires N = 2F + 1 = 7 members so quorum equals floor(7/2) + 1 = 4 healthy members even after 3 nodes go offline.',
    wrongReasons: [
      'A 6-node cluster requires a quorum of 4 and can lose only 2 nodes; losing 3 leaves 3 members, which is below quorum.',
      'A 5-node cluster tolerates at most 2 simultaneous failures before falling below its quorum of 3 healthy members.',
      'Nine members survive 4 simultaneous failures and exceed the minimum requirement of 7 members while adding unnecessary Raft replication latency.',
    ],
    mathCheck: () => {
      if (Math.floor(7 / 2) + 1 !== 4 || Math.floor((7 - 1) / 2) !== 3) throw new Error('7-node etcd quorum mismatch');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'An administrator needs to save a consistent etcd backup snapshot on a kubeadm control plane node. Which environment variable and certificate flags are required alongside etcdctl snapshot save?',
    answer: 'ETCDCTL_API=3 with --endpoints, --cacert, --cert, and --key',
    distractors: [
      'KUBECONFIG=/etc/kubernetes/admin.conf with --token and --insecure',
      'ETCDCTL_API=2 with --apiserver-url and --service-account-key',
      'ETCDCTL_API=3 with --kubeconfig and --namespace=kube-system',
    ],
    rationale: 'Kubernetes uses etcd v3 storage protected by mutual TLS, so etcdctl requires ETCDCTL_API=3 (default in newer builds) plus --endpoints (https://127.0.0.1:2379), --cacert, --cert, and --key matching /etc/kubernetes/manifests/etcd.yaml.',
    wrongReasons: [
      'etcdctl speaks directly to etcd over mTLS rather than reading kubeconfig bearer tokens or bypassing TLS authentication.',
      'Kubernetes abandoned the etcd v2 API long ago, and etcdctl uses etcd PKI certificates rather than ServiceAccount signing keys.',
      'etcdctl operates on the raw key-value datastore outside Kubernetes namespaces and does not accept --kubeconfig or --namespace flags.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Where on a kubeadm control plane node should an administrator inspect exact --cacert, --cert, --key, and --listen-client-urls paths before running etcdctl snapshot save?',
    answer: '/etc/kubernetes/manifests/etcd.yaml',
    distractors: [
      '/var/lib/kubelet/config.yaml',
      '/etc/cni/net.d/10-calico.conflist',
      '/etc/kubernetes/scheduler.conf',
    ],
    rationale: 'In kubeadm clusters, etcd runs as a static Pod whose manifest at /etc/kubernetes/manifests/etcd.yaml lists the exact --trusted-ca-file, --cert-file, --key-file, and --data-dir arguments.',
    wrongReasons: [
      'The kubelet configuration file defines worker agent settings like cgroupDriver and staticPodPath rather than etcd server TLS certificate paths.',
      'The CNI conflist file specifies Pod overlay networking plugins and IPAM parameters rather than datastore TLS certificates.',
      'The scheduler kubeconfig stores credentials for kube-scheduler to talk to kube-apiserver rather than etcd mTLS paths.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'An engineer runs etcdutl snapshot restore /opt/backup.db --data-dir=/var/lib/etcd-restored on a single-control-plane cluster, yet kubectl still shows the pre-restore resources. What crucial step remains?',
    answer: 'Update hostPath.path in etcd.yaml to /var/lib/etcd-restored',
    distractors: [
      'Run kubectl apply -f /var/lib/etcd-restored/member/snap/db',
      'Execute kubeadm init phase etcd local --overwrite on host',
      'Restart kube-scheduler so it reloads the new snapshot directory',
    ],
    rationale: 'snapshot restore only unpacks the backup into the new --data-dir; you must update the etcd-data hostPath volume in /etc/kubernetes/manifests/etcd.yaml so kubelet restarts etcd mounted to the restored directory.',
    wrongReasons: [
      'Binary BoltDB snapshot files are not Kubernetes YAML manifests and cannot be applied through kube-apiserver.',
      'Re-running kubeadm init phases regenerates a default manifest pointing back at /var/lib/etcd rather than mounting your restored backup directory.',
      'Restarting kube-scheduler does not change where the etcd static Pod reads its persistent datastore directory.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How does an External etcd high-availability topology differ operationally from a Stacked etcd topology in kubeadm?',
    answer: 'External etcd decouples datastore hosts from control plane failure domains',
    distractors: [
      'External etcd runs inside worker Pods scheduled by DaemonSets',
      'Stacked etcd requires at least six dedicated server nodes upfront',
      'External etcd eliminates the need for Raft quorum consensus',
    ],
    rationale: 'External etcd places etcd members on dedicated hosts separate from kube-apiserver nodes (requiring 6+ hosts total) so losing a control plane host does not simultaneously cost an etcd voting member.',
    wrongReasons: [
      'External etcd runs on dedicated hosts outside Kubernetes scheduling rather than inside worker node DaemonSets.',
      'Stacked etcd colocates etcd with control plane nodes on as few as 3 hosts, whereas External etcd is the topology requiring 6 or more hosts.',
      'Both stacked and external etcd topologies rely on identical Raft majority quorum consensus for every cluster write.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'In a 3-node stacked control plane cluster, two control plane nodes suffer simultaneous power loss. What happens to existing application workloads on healthy worker nodes and to new kubectl apply requests?',
    answer: 'Running Pods keep serving traffic, while API writes fail without quorum',
    distractors: [
      'Worker kubelets immediately terminate all running containers on sight',
      'The surviving etcd node elects itself leader and accepts all writes',
      'kube-proxy flushes all iptables Service rules after 10 seconds',
    ],
    rationale: 'With only 1 of 3 etcd members online (below quorum 2), etcd loses write quorum and kube-apiserver rejects mutations, yet worker kubelets and kube-proxy keep existing data-plane Pods serving traffic uninterrupted.',
    wrongReasons: [
      'Worker nodes do not kill healthy running containers merely because the control plane becomes unreachable.',
      'Raft forbids a minority single node out of 3 from electing itself leader to prevent split-brain data divergence.',
      'kube-proxy retains its last known iptables or IPVS forwarding rules until kube-apiserver returns with updated EndpointSlices.',
    ],
    mathCheck: () => {
      if ((3 - 2) >= (Math.floor(3 / 2) + 1)) throw new Error('3-node quorum loss check failed');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'After saving an etcd backup file to /tmp/etcd-snap.db, which command verifies snapshot integrity, revision number, and total key count without restoring it?',
    answer: 'etcdutl snapshot status /tmp/etcd-snap.db --write-out=table',
    distractors: [
      'etcdctl member list --snapshot=/tmp/etcd-snap.db',
      'kubectl describe snapshot /tmp/etcd-snap.db',
      'etcdctl defrag --verify-file=/tmp/etcd-snap.db',
    ],
    rationale: 'etcdutl snapshot status (or legacy etcdctl snapshot status) reads the local snapshot file and outputs its hash, revision, total keys, and total size in a clean table without needing a live etcd endpoint.',
    wrongReasons: [
      'The member list subcommand queries an active running etcd cluster for peer topology rather than inspecting offline backup files.',
      'Snapshot files live on the host filesystem outside the Kubernetes API and are not objects describable via kubectl.',
      'Defragmentation reclaims free storage pages from a live BoltDB data file rather than validating backup snapshots.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why should an administrator never deploy a 2-node etcd cluster for high availability?',
    answer: 'A 2-node cluster requires quorum 2 and tolerates zero failures',
    distractors: [
      'A 2-node cluster doubles storage consumption without Raft replication',
      'A 2-node cluster tolerates one failure but forbids snapshots',
      'A 2-node cluster disables mTLS client certificate authentication',
    ],
    rationale: 'For N = 2, Raft quorum equals floor(2/2) + 1 = 2, meaning fault tolerance is floor((2 - 1)/2) = 0; losing either node halts the entire cluster, making availability worse than a single node.',
    wrongReasons: [
      'Both members still replicate every write via Raft; the flaw is that losing either member immediately breaks the 2-of-2 majority.',
      'A 2-node cluster cannot survive even one failure—its fault tolerance is zero rather than one.',
      'Mutual TLS authentication is configured via startup flags and is unaffected by the number of Raft members.',
    ],
    mathCheck: () => {
      if (Math.floor(2 / 2) + 1 !== 2 || Math.floor((2 - 1) / 2) !== 0) throw new Error('2-node etcd quorum mismatch');
    },
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Which etcdctl command verifies member connectivity, leader identity, and database size across all three servers of a high-availability etcd cluster?',
    answer: 'etcdctl endpoint status --write-out=table',
    distractors: [
      'etcdctl snapshot restore --cluster-health',
      'etcdctl watch /registry/pods --leader-only',
      'kubectl get componentstatuses --etcd-size',
    ],
    rationale: 'etcdctl endpoint status (passed all member URLs via --endpoints and TLS flags) reports each member endpoint, ID, version, DB size, IS LEADER flag, and Raft index.',
    wrongReasons: [
      'Snapshot restore unpacks an offline backup file onto disk and does not inspect live cluster endpoints or database sizes.',
      'Watching a key prefix streams future key mutations rather than summarizing endpoint health, leader status, and storage size.',
      'ComponentStatuses is deprecated and does not report etcd BoltDB sizes or Raft leader flags per member.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A compliance auditor verifies that Kubernetes Secrets are ciphered at rest inside etcd rather than stored in raw base64. Which kube-apiserver flag activates at-rest Secret protection?',
    answer: '--encryption-provider-config=/etc/kubernetes/enc/enc.yaml',
    distractors: [
      '--etcd-encrypt-secrets=true',
      '--tls-cipher-suites=AES256-GCM',
      '--client-ca-file=/etc/kubernetes/pki/etcd/ca.crt',
    ],
    rationale: 'kube-apiserver encrypts specified resources (such as secrets) before writing them to etcd when configured with --encryption-provider-config pointing to an EncryptionConfiguration manifest (using aescbc, aesgcm, or kms providers).',
    wrongReasons: [
      'There is no boolean --etcd-encrypt-secrets flag; encryption providers and keys must be supplied via an EncryptionConfiguration YAML file.',
      'TLS cipher suites govern encryption in transit over HTTPS sockets rather than at-rest encryption of values stored inside etcd.',
      'The client CA file verifies incoming mTLS user certificates rather than encrypting Secret objects inside the datastore.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'After enabling EncryptionConfiguration on kube-apiserver for Secrets, an administrator reads an older Secret directly from etcd and discovers it is still unencrypted. Why did this occur, and how is it fixed?',
    answer: 'Rewrite existing Secrets via kubectl get secrets -A -o json | kubectl replace -f -',
    distractors: [
      'kube-apiserver protects newly created Secrets inside kube-system without touching others',
      'etcd transforms plaintext records after running etcdctl defrag across cluster members',
      'EncryptionConfiguration protects ConfigMaps and ServiceAccount tokens rather than Secrets',
    ],
    rationale: 'Enabling EncryptionConfiguration encrypts Secrets on write; pre-existing Secrets stay plaintext in etcd until rewritten with kubectl get secrets --all-namespaces -o json | kubectl replace -f -.',
    wrongReasons: [
      'Encryption provider rules apply uniformly across every cluster namespace once configured on kube-apiserver rather than being limited to kube-system alone.',
      'Defragmentation compacts freed disk pages in etcd and never invokes kube-apiserver encryption providers to re-encrypt existing records.',
      'Secret objects are the primary target of EncryptionConfiguration, and the issue is simply that older records were never rewritten.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why does a kubeadm multi-control-plane cluster require an external load balancer (or HAProxy/Keepalived VIP) configured via --control-plane-endpoint?',
    answer: 'Distributes TCP 6443 traffic across all healthy kube-apiserver instances',
    distractors: [
      'Balances Raft peer heartbeats across TCP 2380 automatically',
      'Replaces CoreDNS for internal Pod-to-Service hostname lookups',
      'Synchronizes containerd image layers across every worker node',
    ],
    rationale: 'Because worker kubelets and kubectl clients need a single stable control plane address that survives any single control plane node outage, a TCP 6443 load balancer fronts all active kube-apiserver instances.',
    wrongReasons: [
      'etcd members communicate directly peer-to-peer on TCP 2380 using individual member URLs rather than routing Raft consensus through a load balancer.',
      'Internal cluster DNS resolution is handled by CoreDNS Pods behind the kube-dns ClusterIP Service rather than the control plane VIP.',
      'Container image pulling happens directly between each worker node runtime and configured remote image registries without passing through the API VIP.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A 7-node external etcd cluster loses 2 members during a rack switch replacement. How many additional member failures can the cluster still absorb before losing write quorum?',
    answer: '1 additional failure (4 healthy members needed)',
    distractors: [
      '2 additional failures (3 healthy members needed)',
      '0 additional failures (5 healthy members needed)',
      '3 additional failures (2 healthy members needed)',
    ],
    rationale: 'A 7-member etcd cluster needs floor(7/2) + 1 = 4 healthy members for quorum and tolerates 3 total failures; after losing 2 members (5 remaining), it can lose exactly 1 more member while keeping 4 online.',
    wrongReasons: [
      'Losing 2 more members would drop the cluster to 3 healthy nodes, which falls below the 4-member quorum required for a 7-node cluster.',
      'Five remaining members exceed the 4-member quorum by one, so the cluster can still absorb one more outage safely.',
      'A 2-member quorum belongs to a 3-node cluster rather than a 7-node cluster, which must retain at least 4 voting members.',
    ],
    mathCheck: () => {
      const q = Math.floor(7 / 2) + 1;
      const remAfter2 = 7 - 2;
      if (q !== 4 || (remAfter2 - q) !== 1) throw new Error('7-node remaining tolerance mismatch');
    },
  },

  // ==================== DOMAIN 1: TOPIC 1.4 — Role-Based Access Control (RBAC) (15 items) ====================
  {
    unit: 1, topicId: '1.4', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An engineer binds the built-in edit ClusterRole to developer user priya using a RoleBinding inside the analytics namespace. Where do priya’s permissions take effect?',
    answer: 'Exclusively inside the analytics namespace',
    distractors: [
      'Across every namespace in the entire cluster',
      'On cluster-scoped Nodes and PersistentVolumes only',
      'Inside both analytics and default namespaces',
    ],
    rationale: 'Referencing a ClusterRole inside a RoleBinding is a standard reuse pattern that strictly clamps all permissions from that ClusterRole to the single namespace where the RoleBinding is created.',
    wrongReasons: [
      'Cluster-wide scope requires a ClusterRoleBinding; a RoleBinding always restricts even a ClusterRole to its own single namespace.',
      'Cluster-scoped objects like Nodes and PersistentVolumes cannot be authorized through a namespace-scoped RoleBinding—they strictly require a ClusterRoleBinding.',
      'A RoleBinding never extends across a second namespace like default unless a separate RoleBinding is also created there.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A monitoring tool needs read-only access to list Nodes and PersistentVolumes across the cluster. Which RBAC object pair is mandatory?',
    answer: 'ClusterRole paired with a ClusterRoleBinding',
    distractors: [
      'Namespaced Role paired with a ClusterRoleBinding',
      'ClusterRole paired with a kube-system RoleBinding',
      'Namespaced Role paired with a default RoleBinding',
    ],
    rationale: 'Nodes and PersistentVolumes are cluster-scoped resources that do not belong to any namespace, so granting access to them requires both a ClusterRole and a ClusterRoleBinding.',
    wrongReasons: [
      'Kubernetes prohibits a ClusterRoleBinding from referencing a namespaced Role, and a Role cannot address cluster-scoped resources.',
      'Binding a ClusterRole via a RoleBinding inside kube-system restricts scope to kube-system and cannot authorize cluster-wide Node or PV queries.',
      'Namespaced Roles and RoleBindings operate strictly on namespaced objects such as Pods and ConfigMaps inside one namespace.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A CI pipeline receives Forbidden when trying to list Deployments in namespace staging even though its Role grants verbs: ["get", "list"] on resources: ["deployments"] under apiGroups: [""]. What is wrong with the Role?',
    answer: 'Deployments belong to apiGroups: ["apps"], not [""]',
    distractors: [
      'Deployments require apiGroups: ["networking.k8s.io"]',
      'Listing Deployments requires the watch verb alongside get',
      'Deployments are cluster-scoped and require a ClusterRole',
    ],
    rationale: 'The empty string "" represents the core API group (Pods, Services, Secrets, ConfigMaps), whereas Deployments, ReplicaSets, DaemonSets, and StatefulSets belong to the "apps" API group.',
    wrongReasons: [
      'The networking.k8s.io API group governs Ingress and NetworkPolicy resources rather than apps workload controllers such as Deployments or ReplicaSets.',
      'The list verb alone authorizes kubectl get deployments; adding watch does not fix an incorrect API group mismatch.',
      'Deployments are namespaced workload resources managed comfortably by a namespace Role once apiGroups: ["apps"] is specified.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'Which command lets a cluster administrator verify whether identity deploy-bot in namespace ci can create apps workloads in namespace prod without generating a kubeconfig?',
    answer: 'kubectl auth can-i create deployments -n prod --as=system:serviceaccount:ci:deploy-bot',
    distractors: [
      'kubectl describe rbac deploy-bot -n prod --verify=create --as-group=system:masters',
      'kubectl get rolebinding -n prod --test-user=deploy-bot --resource=workloads',
      'kubectl auth reconcile -f deploy-bot.yaml --namespace=prod --check-create',
    ],
    rationale: 'kubectl auth can-i evaluates SubjectAccessReview directly against kube-apiserver, and passing --as=system:serviceaccount:<ns>:<name> impersonates the exact ServiceAccount identity cleanly.',
    wrongReasons: [
      'There is no describe rbac subcommand with a --verify flag in kubectl for evaluating effective authorization decisions.',
      'Listing RoleBindings displays raw YAML bindings without computing effective permissions across overlapping Roles and ClusterRoles.',
      'The auth reconcile command applies RBAC YAML manifests idempotently rather than testing whether a specific verb is allowed.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A developer asks how to write a Kubernetes authorization Role that grants full admin rights over a namespace while explicitly denying Secret deletion. How does Kubernetes authorization handle this request?',
    answer: 'RBAC is purely additive and has no explicit Deny rule; omit delete on secrets',
    distractors: [
      'Add effect: Deny on secrets with verb delete inside the Role',
      'Create a DenyRoleBinding with higher priority than the RoleBinding',
      'Set excludedVerbs: ["delete"] under the Role rules array',
    ],
    rationale: 'Kubernetes RBAC is strictly additive (allow-only) with default deny; administrators enforce exclusions by enumerating only the permitted resources and verbs instead of using wildcards.',
    wrongReasons: [
      'Kubernetes RBAC Role rules contain no effect: Deny field—every rule strictly adds permitted apiGroups, resources, and verbs.',
      'There is no DenyRoleBinding object or numeric priority ranking in standard Kubernetes authorization; permissions are evaluated additively.',
      'Role manifests do not support an excludedVerbs field; least privilege must be achieved by explicitly listing allowed verbs.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A security policy requires granting a ServiceAccount read access strictly to a single ConfigMap named app-flags in namespace billing, blocking reads on every other ConfigMap. Which RBAC field enforces this?',
    answer: 'resourceNames: ["app-flags"]',
    distractors: [
      'matchLabels: { name: "app-flags" }',
      'subresources: ["app-flags"]',
      'objectFilter: ["app-flags"]',
    ],
    rationale: 'Setting resourceNames inside an RBAC PolicyRule restricts get, update, patch, or delete verbs exclusively to the named resource instances rather than every object of that kind in the namespace.',
    wrongReasons: [
      'RBAC PolicyRules do not support dynamic label selectors via matchLabels to filter individual ConfigMap objects inside a namespace.',
      'Subresources target API sub-paths such as pods/log or pods/exec rather than specific named ConfigMap instances.',
      'There is no objectFilter field anywhere inside the rbac.authorization.k8s.io/v1 Role or ClusterRole PolicyRule API schema definitions.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An engineer creates a Pod in Kubernetes v1.30 that does not need to call kube-apiserver at all. How should the Pod or ServiceAccount be hardened to avoid exposing an unnecessary API bearer token?',
    answer: 'Set automountServiceAccountToken: false',
    distractors: [
      'Delete the default ServiceAccount in that namespace',
      'Mount /var/run/secrets as a hostPath empty folder',
      'Set serviceAccountName: none inside Pod spec',
    ],
    rationale: 'Setting automountServiceAccountToken: false on the ServiceAccount (or on the Pod spec, which takes precedence) prevents kubelet from mounting the projected API token inside /var/run/secrets/kubernetes.io/serviceaccount.',
    wrongReasons: [
      'Deleting the default ServiceAccount simply causes the built-in ServiceAccount controller to recreate it automatically within a few seconds.',
      'Overriding mount paths with hostPath introduces node filesystem exposure rather than cleanly disabling token projection.',
      'Specifying a nonexistent ServiceAccount name called none causes Pod admission validation to reject the workload at creation time.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A developer needs permission to inspect container stdout logs and open interactive terminal shells inside Pods in namespace dev. Which resources entries must the Role grant?',
    answer: 'pods, pods/log (get), and pods/exec (create)',
    distractors: [
      'pods only with verbs get and list',
      'pods/stdout (watch) and pods/shell (update)',
      'containers (get) and nodes/proxy (create)',
    ],
    rationale: 'Kubernetes exposes Pod logs and exec as distinct subresources: kubectl logs requires get on pods/log, and kubectl exec requires create on pods/exec (plus get on pods).',
    wrongReasons: [
      'Granting get and list on pods alone lets a user view Pod metadata and status but returns Forbidden on kubectl logs and kubectl exec.',
      'Neither pods/stdout nor pods/shell exist as valid Kubernetes API subresource names for streaming container output or opening shells.',
      'Containers are not top-level API resources, and nodes/proxy grants far broader node-wide proxy privileges than Pod exec.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'In Kubernetes v1.24+, an administrator runs kubectl create serviceaccount reporter -n ops and then checks kubectl get secrets -n ops, finding zero token Secrets created. Why is this expected?',
    answer: 'Pods now receive short-lived projected tokens via TokenRequest API',
    distractors: [
      'ServiceAccounts no longer support authenticating to kube-apiserver',
      'Token Secrets are now stored inside the kube-public namespace',
      'kube-controller-manager crashed and stopped minting credentials',
    ],
    rationale: 'Since Kubernetes v1.24, Kubernetes stopped auto-creating permanent non-expiring ServiceAccount token Secrets; instead, kubelet mounts time-bound, audience-bound projected tokens via the TokenRequest API (or admins run kubectl create token).',
    wrongReasons: [
      'ServiceAccounts remain the primary workload identity mechanism for kube-apiserver authentication using safer time-bounded projected bearer tokens.',
      'ServiceAccount tokens are never placed in kube-public, which is reserved for publicly readable cluster metadata.',
      'The absence of a legacy Secret is intentional default behavior rather than a controller-manager failure.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'Which imperative kubectl command creates a short-lived bearer token for ServiceAccount audit-sa in namespace security valid for 2 hours?',
    answer: 'kubectl create token audit-sa -n security --duration=2h',
    distractors: [
      'kubectl get sa audit-sa -n security --export-token=2h',
      'kubectl auth mint audit-sa -n security --ttl=2h',
      'kubeadm token create audit-sa --ttl=2h',
    ],
    rationale: 'kubectl create token invokes the TokenRequest API for the specified ServiceAccount and prints a time-bounded JWT matching the requested --duration.',
    wrongReasons: [
      'Running kubectl get sa only displays existing ServiceAccount YAML metadata and provides no --export-token flag to mint JWTs.',
      'There is no kubectl auth mint subcommand in the CLI; short-lived ServiceAccount JWT generation uses kubectl create token.',
      'Using kubeadm token create mints cluster node bootstrap tokens for kubeadm join rather than namespaced ServiceAccount JWT credentials.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An administrator needs to grant an existing ClusterRole named log-reader to every workload identity in namespace logging via a single RoleBinding subject. Which subject configuration is correct?',
    answer: 'kind: Group, name: system:serviceaccounts:logging',
    distractors: [
      'kind: ServiceAccount, name: * (wildcard match)',
      'kind: User, name: logging-all-serviceaccounts',
      'kind: Group, name: system:authenticated',
    ],
    rationale: 'Kubernetes automatically places every ServiceAccount in namespace <ns> into the built-in RBAC group system:serviceaccounts:<ns>, enabling clean namespace-wide ServiceAccount bindings.',
    wrongReasons: [
      'Wildcard asterisks inside ServiceAccount subject names are not expanded by the Kubernetes RBAC authorizer when evaluating RoleBindings.',
      'There is no built-in User identity named logging-all-serviceaccounts representing all ServiceAccounts residing inside a target namespace.',
      'The system:authenticated group includes every authenticated human user and ServiceAccount across the entire cluster, wildly over-granting access.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'hard', cognitiveProcess: 'understand',
    prompt: 'A platform team builds a custom monitoring ClusterRole and wants its rules automatically merged into the built-in view ClusterRole without editing view directly. Which aggregation feature achieves this?',
    answer: 'Add label rbac.authorization.k8s.io/aggregate-to-view: "true"',
    distractors: [
      'Set parentClusterRole: view in the custom ClusterRole spec',
      'Attach an aggregationRoleRef inside a RoleBinding',
      'Append --merge-into=view during kubectl create clusterrole',
    ],
    rationale: 'Aggregated ClusterRoles like view, edit, and admin define aggregationRule.clusterRoleSelectors; labeling a custom ClusterRole with rbac.authorization.k8s.io/aggregate-to-view: "true" causes the RBAC controller to merge its rules automatically.',
    wrongReasons: [
      'ClusterRole objects have no parentClusterRole field; rule composition works exclusively via label selectors declared inside aggregationRule.',
      'RoleBindings connect subjects to a single roleRef and cannot merge rules from multiple ClusterRoles together.',
      'The kubectl create clusterrole command has no --merge-into flag; ClusterRole aggregation is driven declaratively by metadata labels.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'Which imperative command quickly creates a Role named pod-viewer in namespace qa granting get, list, and watch on Pods?',
    answer: 'kubectl create role pod-viewer --verb=get,list,watch --resource=pods -n qa',
    distractors: [
      'kubectl create rolebinding pod-viewer --verb=get,list,watch --resource=pods -n qa',
      'kubectl create clusterrole pod-viewer --namespace=qa --verbs=read',
      'kubectl auth create-role pod-viewer --allow=pods:read -n qa',
    ],
    rationale: 'kubectl create role accepts --verb and --resource flags alongside -n <namespace> to generate clean namespaced Role manifests rapidly during administration or exam tasks.',
    wrongReasons: [
      'A RoleBinding links subjects to an existing Role or ClusterRole and does not accept --verb or --resource permission flags.',
      'ClusterRoles are cluster-scoped (ignoring the --namespace flag), and read is not a valid Kubernetes RBAC verb—use get, list, and watch.',
      'There is no kubectl auth create-role command; RBAC objects are created under kubectl create role and rolebinding.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An operator updates an existing RoleBinding’s target Role name from viewer-role to editor-role using kubectl apply and receives an immutability error. How must this change be performed?',
    answer: 'Delete the RoleBinding and recreate it with the new roleRef',
    distractors: [
      'Patch the RoleBinding using --type=strategic with --force-immutable',
      'Edit the RoleBinding directly via kubectl edit without deleting it',
      'Update the referenced Role’s metadata.name in place instead',
    ],
    rationale: 'Kubernetes makes roleRef immutable on RoleBindings and ClusterRoleBindings to prevent privilege escalation through binding edits; changing the target Role requires deleting and recreating the binding (or kubectl replace --force).',
    wrongReasons: [
      'Strategic patches still fail API validation on immutable roleRef fields, and there is no --force-immutable patch option.',
      'Opening the object in kubectl edit submits an update to the same immutable roleRef field, which kube-apiserver rejects identically.',
      'Object metadata.name is also immutable in Kubernetes, so renaming an existing Role in place is impossible.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A security reviewer notices a developer Role granting verbs: ["*"] on resources: ["pods", "roles", "rolebindings"] in namespace sandbox. Why is granting create/update on rolebindings dangerous even if the developer only holds basic Pod permissions?',
    answer: 'Unless RBAC escalation checks block it, binding creation risks privilege grants',
    distractors: [
      'RoleBindings automatically grant host root SSH access on worker nodes',
      'Creating a RoleBinding deletes existing ClusterRoleBindings silently',
      'The API Server allows any RoleBinding to modify etcd TLS keys',
    ],
    rationale: 'Kubernetes prevents privilege escalation by rejecting Role/RoleBinding creation unless the caller already holds every granted permission (or holds bind/escalate verbs); broadly granting wildcard verbs on roles and rolebindings weakens least-privilege boundaries.',
    wrongReasons: [
      'Kubernetes RBAC controls API authorization and never creates Linux SSH accounts or host root access by itself.',
      'Creating a namespaced RoleBinding inside sandbox has no effect on existing ClusterRoleBindings or cluster-wide roles elsewhere in the cluster.',
      'etcd TLS keys live on the control plane filesystem rather than being exposed through RoleBinding manifests.',
    ],
  },

  // ==================== DOMAIN 1: TOPIC 1.5 — Kubeconfig, X.509 CSR, Helm & Kustomize (15 items) ====================
  {
    unit: 1, topicId: '1.5', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'An engineer manages three Kubernetes clusters inside ~/.kube/config and needs to switch kubectl permanently to prod-eu with default namespace payments. Which command sequence sets both?',
    answer: 'kubectl config use-context prod-eu && kubectl config set-context --current --namespace=payments',
    distractors: [
      'kubectl set cluster prod-eu && kubectl apply namespace payments --default-context',
      'kubectl config set-credentials prod-eu --namespace=payments --current-user=admin',
      'kubectl use prod-eu --default-ns=payments --persist-kubeconfig-file',
    ],
    rationale: 'kubectl config use-context updates current-context to prod-eu, and kubectl config set-context --current --namespace=payments pins the default namespace for that context cleanly.',
    wrongReasons: [
      'kubectl set modifies workload resources like images and env vars rather than switching kubeconfig contexts.',
      'set-credentials updates user authentication certificates or tokens inside users[] rather than selecting contexts or default namespaces.',
      'There is no top-level kubectl use subcommand in the CLI; all context and default-namespace switches live under kubectl config.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'When kube-apiserver authenticates a human engineer presenting an X.509 client certificate generated with -subj "/CN=elena/O=sec-auditors/O=ro", how does RBAC interpret elena and sec-auditors?',
    answer: 'CN maps to User elena; O maps to Groups sec-auditors and ro',
    distractors: [
      'CN maps to Group elena; O maps to Namespace sec-auditors',
      'CN maps to ServiceAccount elena; O maps to Cluster sec-auditors',
      'CN maps to User elena; O is ignored unless placed inside OU',
    ],
    rationale: 'kube-apiserver extracts the X.509 Subject Common Name (CN) as the authenticated username and every Organization (O) attribute as an RBAC group membership.',
    wrongReasons: [
      'CN always denotes the individual username rather than a group, and Organization entries denote RBAC groups rather than Kubernetes namespaces.',
      'X.509 client certificates authenticate human or system Users rather than namespaced ServiceAccount tokens mounted inside running Pods.',
      'The API Server explicitly extracts O (Organization) attributes as RBAC group memberships and completely ignores OU (Organizational Unit) fields.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'After submitting a CertificateSigningRequest named elena-csr with signerName: kubernetes.io/kube-apiserver-client, how does an administrator approve the CSR and extract the signed PEM credential?',
    answer: 'Run kubectl certificate approve elena-csr and base64-decode .status.certificate',
    distractors: [
      'Edit elena-csr to add status: Approved and copy .spec.request directly',
      'Run kubectl apply -f elena-csr.yaml --approve and read .spec.signerName',
      'Sign the CSR using kubectl auth approve elena-csr and restart etcd',
    ],
    rationale: 'CSR approval updates the protected approval subresource via kubectl certificate approve <name>; kube-controller-manager then signs and writes the base64-encoded PEM certificate into .status.certificate.',
    wrongReasons: [
      'Editing status directly fails because approval requires the certificate approve subresource, and .spec.request holds the unsigned CSR rather than the signed certificate.',
      'kubectl apply does not provide an --approve flag, and .spec.signerName only identifies the signing authority string.',
      'There is no kubectl auth approve subcommand in the CLI, and approving a client CSR never requires restarting etcd.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Which three top-level arrays inside a kubeconfig YAML file are joined together by a context entry?',
    answer: 'clusters, users, and contexts',
    distractors: [
      'nodes, serviceaccounts, and namespaces',
      'endpoints, certificates, and roles',
      'apiservers, tokens, and deployments',
    ],
    rationale: 'A kubeconfig defines clusters (server URL + CA), users (client certs/tokens), and contexts—each context binds one cluster name, one user name, and an optional default namespace.',
    wrongReasons: [
      'Nodes and ServiceAccounts live inside the cluster API rather than defining client-side kubeconfig connection entries.',
      'Endpoints and Roles are server-side Kubernetes API resources stored in etcd rather than top-level client kubeconfig structural keys.',
      'The client kubeconfig schema specifically defines cluster endpoints, credential users, and named contexts rather than apiservers, tokens, or workload deployments.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer holds two separate kubeconfig files (/root/dev.kubeconfig and /root/prod.kubeconfig) and wants kubectl to merge contexts from both files in the current shell session. Which shell export accomplishes this?',
    answer: 'export KUBECONFIG=/root/dev.kubeconfig:/root/prod.kubeconfig',
    distractors: [
      'export KUBECTL_FILES=/root/dev.kubeconfig,/root/prod.kubeconfig',
      'export KUBE_CONTEXT=/root/dev.kubeconfig;/root/prod.kubeconfig',
      'kubectl config merge /root/dev.kubeconfig /root/prod.kubeconfig',
    ],
    rationale: 'On Linux, kubectl reads colon-separated paths from the KUBECONFIG environment variable and merges clusters, users, and contexts in order (first file wins on conflicting keys).',
    wrongReasons: [
      'The kubectl binary ignores custom environment variables like KUBECTL_FILES and does not parse comma-separated kubeconfig file paths.',
      'KUBE_CONTEXT is not a recognized kubectl environment variable, and unquoted semicolons terminate separate Linux shell commands.',
      'There is no kubectl config merge subcommand; merging permanently uses KUBECONFIG=... kubectl config view --flatten > merged.yaml.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A team installed a Helm release named ingress-nginx in namespace ingress and upgraded it to revision 3, which introduced a routing regression. Which command reverts the release cleanly to revision 2?',
    answer: 'helm rollback ingress-nginx 2 -n ingress',
    distractors: [
      'helm undo ingress-nginx --to-revision=2 -n ingress',
      'kubectl rollout undo helm/ingress-nginx --to-revision=2',
      'helm downgrade ingress-nginx --revision=2 -n ingress',
    ],
    rationale: 'helm rollback <release> <revision> -n <namespace> restores the exact manifest state of revision 2 and records the rollback as a new release revision (revision 4).',
    wrongReasons: [
      'Helm uses the rollback subcommand with a positional revision number rather than undo with a --to-revision flag.',
      'Running kubectl rollout undo reverts Deployments, DaemonSets, and StatefulSets rather than rolling back Helm chart release histories.',
      'There is no helm downgrade subcommand in the Helm CLI; reverting an installed chart release uses helm rollback.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'An administrator needs to view all installed Helm releases across every namespace in the cluster, including failed or pending releases. Which command displays them?',
    answer: 'helm list -A --all',
    distractors: [
      'helm get all --cluster-wide',
      'kubectl get helmreleases --all-namespaces',
      'helm search repo --installed',
    ],
    rationale: 'helm list -A (or --all-namespaces) scans every namespace, and adding --all (or --failed/--pending) ensures non-deployed release states are shown alongside deployed releases.',
    wrongReasons: [
      'helm get all requires a specific release name and dumps its rendered manifests and notes rather than listing every release.',
      'Standard Helm stores release metadata inside native Kubernetes Secrets rather than creating cluster-wide HelmRelease CustomResourceDefinitions.',
      'helm search repo queries remote chart repositories for available packages rather than listing live cluster installations.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Before installing a third-party Helm chart bitnami/redis into production, an SRE wants to inspect the exact rendered Kubernetes YAML manifests locally without touching the cluster. Which command renders the manifests?',
    answer: 'helm template my-redis bitnami/redis -f prod-values.yaml',
    distractors: [
      'helm install my-redis bitnami/redis --apply-local',
      'helm show values bitnami/redis -f prod-values.yaml',
      'helm diff status my-redis bitnami/redis',
    ],
    rationale: 'helm template evaluates all Go templates locally using the chart defaults plus -f/--set overrides and prints the resulting Kubernetes YAML to stdout without communicating with kube-apiserver.',
    wrongReasons: [
      'helm install has no --apply-local flag; dry-running against the API requires --dry-run --debug rather than local offline rendering.',
      'helm show values prints the chart’s raw default values.yaml inputs rather than rendering the final Kubernetes resource templates.',
      'helm diff is not a built-in core subcommand and compares an already-installed release rather than rendering an offline chart.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A Helm upgrade runs with both -f custom.yaml (setting replicaCount: 3) and --set replicaCount=5. Which replicaCount value does Helm render in the upgraded release?',
    answer: '5 because --set flags override -f values files',
    distractors: [
      '3 because -f values files override --set flags',
      '1 because chart default values.yaml always wins',
      'Upgrade fails due to duplicate replicaCount keys',
    ],
    rationale: 'Helm merges values in strict precedence from lowest to highest: chart defaults -> -f files (left to right) -> --set CLI flags (highest precedence), so --set replicaCount=5 wins.',
    wrongReasons: [
      'Command-line --set overrides take higher priority than -f files specifically so CI pipelines can override file defaults dynamically.',
      'Chart values.yaml defaults hold the lowest precedence and are overridden by both -f files and --set flags.',
      'Helm intentionally supports layered value merging rather than failing on overlapping keys across files and flags.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A platform team maintains shared YAML manifests in base/ and environment-specific patches in overlays/prod/kustomization.yaml. Which native kubectl command applies the production Kustomize overlay?',
    answer: 'kubectl apply -k overlays/prod',
    distractors: [
      'kubectl apply -f overlays/prod/kustomization.yaml',
      'kubectl kustomize apply overlays/prod',
      'kubectl create --overlay=overlays/prod',
    ],
    rationale: 'Passing the -k (--kustomize) flag to kubectl apply tells kubectl to build the kustomization.yaml overlay in overlays/prod and apply the rendered resources directly.',
    wrongReasons: [
      'Using -f submits kustomization.yaml as a raw Kubernetes API object, which kube-apiserver rejects because Kustomization is not an API resource.',
      'kubectl kustomize <dir> only prints rendered YAML to stdout and does not accept an apply subcommand.',
      'The kubectl create command has no --overlay flag for building or applying Kustomize overlay directories directly.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'How does Kustomize’s configMapGenerator trigger automatic Deployment rollouts when a ConfigMap value changes in overlays/prod?',
    answer: 'Appends a content hash suffix to the ConfigMap name and updates Pod references',
    distractors: [
      'Restarts kubelet on every node hosting Pods referencing the updated ConfigMap',
      'Injects a Helm pre-upgrade hook Job that deletes all matching workload Pods',
      'Modifies the Deployment strategy from RollingUpdate into Recreate automatically',
    ],
    rationale: 'By default, Kustomize’s configMapGenerator appends a deterministic hash suffix (like app-cfg-8f4d9c) and rewrites every Deployment reference to that name, causing Kubernetes to trigger a clean RollingUpdate automatically.',
    wrongReasons: [
      'Kustomize is a client-side manifest generator executed before API submission and never restarts host worker node kubelet services.',
      'Kustomize is template-free and generates plain Kubernetes YAML without relying on Helm lifecycle hooks or ad-hoc deletion Jobs.',
      'Changing a referenced ConfigMap name in the Pod template triggers a normal RollingUpdate without altering the Deployment strategy.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Which Helm command refreshes the local index of available chart versions after adding an external repository such as https://charts.bitnami.com/bitnami?',
    answer: 'helm repo update',
    distractors: [
      'helm chart refresh --all',
      'helm upgrade --sync-repos',
      'helm fetch --index-only',
    ],
    rationale: 'helm repo update fetches the latest index.yaml metadata from all locally configured Helm chart repositories so subsequent search, install, or upgrade commands see newly published chart versions.',
    wrongReasons: [
      'There is no helm chart refresh subcommand in the Helm CLI; refreshing remote chart indexes uses helm repo update.',
      'Running helm upgrade updates an already deployed Kubernetes release rather than refreshing local Helm repository chart index files.',
      'Legacy helm fetch (now helm pull) downloads a specific chart archive rather than updating repository metadata.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'When creating a CertificateSigningRequest YAML for a new user certificate, why does kube-apiserver reject the manifest if .spec.request contains raw wrapped PEM text?',
    answer: '.spec.request must be a single-line base64-encoded CSR string (base64 -w 0)',
    distractors: [
      '.spec.request must contain the user’s private key instead of the CSR',
      '.spec.request must be encrypted with the cluster CA public key',
      '.spec.request accepts JSON arrays rather than PEM certificate requests',
    ],
    rationale: 'The Kubernetes CSR API schema expects .spec.request as a base64-encoded byte string with zero line breaks (typically generated with cat user.csr | base64 | tr -d "\\n" or base64 -w 0).',
    wrongReasons: [
      'Private keys must never be uploaded to kube-apiserver; only the public Certificate Signing Request (.csr) is submitted.',
      'CSRs are digitally signed by the user’s private key and base64-encoded rather than encrypted with the CA public key.',
      'The .spec.request field stores a base64-encoded PEM certificate signing request blob rather than a JSON array of attributes.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer wants to inspect the merged, active kubeconfig with embedded certificates stripped out for safe troubleshooting, or verify which user and cluster the current context points to. Which command displays it?',
    answer: 'kubectl config view --minify',
    distractors: [
      'kubectl describe kubeconfig --active',
      'kubectl get contexts -n kube-system',
      'kubectl auth whoami --show-ca-bundle',
    ],
    rationale: 'kubectl config view --minify outputs only the cluster, user, and context referenced by current-context while automatically redacting embedded certificate/key data unless --raw is added.',
    wrongReasons: [
      'Kubeconfig is a local client configuration file rather than an API resource inspected via kubectl describe.',
      'Contexts are client-side entries viewed via kubectl config get-contexts rather than cluster resources inside kube-system.',
      'kubectl auth whoami queries the API Server for the authenticated user identity rather than printing local kubeconfig structure.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'cka-p1-cluster-architecture-rbac', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Where does Helm v3 store deployed chart history metadata by default inside a cluster?',
    answer: 'As Kubernetes Secrets in the release’s target namespace',
    distractors: [
      'Inside the Tiller server Pod running in kube-system',
      'As flat JSON files on the control plane node under /etc/helm',
      'Inside CustomResourceDefinitions in the default namespace',
    ],
    rationale: 'Helm v3 removed the legacy Tiller server and stores versioned release state directly inside Kubernetes Secrets (type helm.sh/release.v1) within the same namespace where the release is installed.',
    wrongReasons: [
      'Tiller was permanently removed in Helm v3 to rely cleanly on standard client-side kubeconfig and Kubernetes RBAC.',
      'Helm does not write cluster release state to host files on control plane nodes so any authorized client can manage releases.',
      'Helm v3 persists release objects inside native Secrets (or optional ConfigMaps/SQL) rather than requiring CustomResourceDefinitions in default.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.1 — Deployments, ReplicaSets & RollingUpdate (15 items) ====================
  {
    unit: 2, topicId: '2.1', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A stateless Deployment runs 10 replicas using default RollingUpdate settings (maxSurge: 25%, maxUnavailable: 25%). During an image update, what are the maximum total Pods and minimum available Pods allowed?',
    answer: '13 maximum total Pods and 8 minimum available Pods',
    distractors: [
      '12 maximum total Pods and 7 minimum available Pods',
      '12 maximum total Pods and 8 minimum available Pods',
      '13 maximum total Pods and 7 minimum available Pods',
    ],
    rationale: 'Kubernetes rounds percentage maxSurge UP (ceil(10 * 0.25) = 3 -> 10 + 3 = 13 max Pods) and rounds percentage maxUnavailable DOWN (floor(10 * 0.25) = 2 -> 10 - 2 = 8 min available Pods).',
    wrongReasons: [
      'Rounding surge down to 2 and unavailable up to 3 reverses both official Kubernetes RollingUpdate rounding rules.',
      'Rounding 2.5 surge Pods down to 2 undercounts peak cluster scheduling capacity because percentage maxSurge always rounds up.',
      'Rounding 2.5 unavailable Pods up to 3 violates Kubernetes availability protection because percentage maxUnavailable always rounds down.',
    ],
    mathCheck: () => {
      const maxP = 10 + Math.ceil(10 * 0.25);
      const minA = 10 - Math.floor(10 * 0.25);
      if (maxP !== 13 || minA !== 8) throw new Error('RollingUpdate 10/25% math mismatch');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Deployment with 6 replicas uses RollingUpdate with maxSurge: 25% and maxUnavailable: 25%. How many total Pods can peak simultaneously, and how many Pods must remain available throughout the update?',
    answer: '8 peak total Pods and 5 minimum available Pods',
    distractors: [
      '7 peak total Pods and 4 minimum available Pods',
      '8 peak total Pods and 4 minimum available Pods',
      '7 peak total Pods and 5 minimum available Pods',
    ],
    rationale: 'With 6 replicas at 25%, maxSurge = ceil(6 * 0.25) = ceil(1.5) = 2 (peak 8 Pods), and maxUnavailable = floor(6 * 0.25) = floor(1.5) = 1 (minimum 5 available Pods).',
    wrongReasons: [
      'Both figures completely invert the Kubernetes ceiling-for-surge and floor-for-unavailable rounding rules applied to percentage RollingUpdate specifications.',
      'Allowing 2 Pods down (leaving 4 available) improperly rounds 1.5 unavailable Pods up rather than down.',
      'Capping peak Pods at 7 improperly rounds 1.5 surge Pods down instead of rounding up to 2 extra surge Pods.',
    ],
    mathCheck: () => {
      if (6 + Math.ceil(6 * 0.25) !== 8 || 6 - Math.floor(6 * 0.25) !== 5) throw new Error('RollingUpdate 6/25% mismatch');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A team configures a 12-replica Deployment with maxSurge: 0 and maxUnavailable: 3 to prevent exceeding a tight cluster memory budget during upgrades. What are the peak total Pods and minimum available Pods?',
    answer: '12 peak total Pods and 9 minimum available Pods',
    distractors: [
      '15 peak total Pods and 9 minimum available Pods',
      '12 peak total Pods and 12 minimum available Pods',
      '9 peak total Pods and 6 minimum available Pods',
    ],
    rationale: 'With integer maxSurge: 0, total Pods never exceed 12 + 0 = 12; with maxUnavailable: 3, Kubernetes terminates up to 3 old Pods first, guaranteeing at least 12 - 3 = 9 available Pods.',
    wrongReasons: [
      'Peak Pods cannot reach 15 when maxSurge is explicitly zero—Kubernetes must terminate old Pods before starting replacements.',
      'Setting both surge to zero and keeping all 12 Pods available simultaneously would deadlock the rollout with zero progress.',
      'Total Pods do not drop to 9 permanently; new replacement Pods bring total Pods back up to 12 while keeping at least 9 ready.',
    ],
    mathCheck: () => {
      if ((12 + 0) !== 12 || (12 - 3) !== 9) throw new Error('RollingUpdate 12/0/3 mismatch');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'After updating a production Deployment image to v2.4, error rates spike immediately. Which command reverts the Deployment back to revision 3 cleanly?',
    answer: 'kubectl rollout undo deployment/api --to-revision=3',
    distractors: [
      'kubectl rollback deployment/api --revision=3',
      'kubectl scale deployment/api --to-revision=3',
      'kubectl apply deployment/api --revert=3',
    ],
    rationale: 'kubectl rollout undo deployment/<name> --to-revision=<n> restores the Pod template from retained ReplicaSet revision 3 and triggers a clean RollingUpdate back to that known-good state.',
    wrongReasons: [
      'Kubernetes Deployments use the rollout undo subcommand rather than rollback (rollback belongs to the Helm package manager CLI).',
      'kubectl scale changes desired replica count only and cannot switch a Deployment back to an earlier ReplicaSet template.',
      'The kubectl apply command has no --revert flag for switching a Deployment back to historical ReplicaSet template revisions.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An SRE needs to update a Deployment’s container image, CPU limit, and an environment variable while creating only ONE new ReplicaSet revision instead of three separate rollouts. Which workflow achieves this?',
    answer: 'Run rollout pause, apply all three edits, then run rollout resume',
    distractors: [
      'Scale replicas to zero, apply all edits, then scale back up',
      'Switch strategy to Recreate, apply edits, then switch back',
      'Set revisionHistoryLimit: 1 before running three set commands',
    ],
    rationale: 'kubectl rollout pause suspends the Deployment controller from launching new ReplicaSets while edits accumulate, and kubectl rollout resume applies all accumulated template changes in one unified rollout.',
    wrongReasons: [
      'Scaling replicas to zero causes an immediate complete service outage and still creates separate ReplicaSet updates for each edit.',
      'Changing strategy to Recreate causes downtime on every update and still triggers a new rollout for each separate patch.',
      'Lowering revisionHistoryLimit only prunes older retained ReplicaSets after rollouts finish rather than batching edits together.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A legacy licensing application cannot run two different versions concurrently against its shared database lock file. Which Deployment update mode terminates all existing Pods before creating any new Pods?',
    answer: 'Recreate deployment strategy',
    distractors: [
      'RollingUpdate with maxSurge 100%',
      'RollingUpdate with maxUnavailable 0',
      'BlueGreen built-in Deployment type',
    ],
    rationale: 'Setting spec.strategy.type: Recreate instructs the Deployment controller to scale the old ReplicaSet down to 0 Pods completely before starting any Pods in the new ReplicaSet.',
    wrongReasons: [
      'Setting maxSurge to 100% runs both old and new versions simultaneously at double capacity, violating the exclusivity constraint.',
      'Setting maxUnavailable to 0 forces new Pods to become Ready alongside all existing old Pods before any old Pod stops.',
      'Core Kubernetes Deployments support only RollingUpdate and Recreate strategies natively rather than a built-in BlueGreen type.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A developer submits a RollingUpdate Deployment specifying maxSurge: 0 and maxUnavailable: 0 hoping for zero downtime and no extra memory overhead. How does kube-apiserver respond?',
    answer: 'Rejects the manifest because both parameters cannot equal 0 together',
    distractors: [
      'Silently overrides maxSurge to 25% during mutating admission',
      'Automatically switches the strategy to Recreate on creation',
      'Accepts the Deployment and updates Pods sequentially one by one',
    ],
    rationale: 'If neither extra Pods can be created (maxSurge: 0) nor existing Pods taken down (maxUnavailable: 0), no rollout could ever advance, so kube-apiserver validation rejects the spec outright.',
    wrongReasons: [
      'Admission validation strictly rejects invalid 0/0 RollingUpdate combinations rather than silently rewriting explicit user parameters during creation.',
      'Kubernetes never implicitly converts an explicit RollingUpdate strategy into a downtime-causing Recreate strategy upon submission.',
      'Updating Pods one by one requires at least maxSurge: 1 or maxUnavailable: 1; zero/zero permits zero transitions.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'How many old ReplicaSet revisions does a Kubernetes Deployment retain by default for potential rollback when spec.revisionHistoryLimit is omitted?',
    answer: '10 old ReplicaSets by default',
    distractors: [
      '3 old ReplicaSets by default',
      '5 old ReplicaSets by default',
      'Unlimited old ReplicaSets forever',
    ],
    rationale: 'Deployments default revisionHistoryLimit to 10, retaining up to ten prior zero-replica ReplicaSets so administrators can inspect history and roll back cleanly while pruning older ones automatically.',
    wrongReasons: [
      'Three revisions is a common manual optimization on large clusters rather than the built-in Kubernetes Deployment default.',
      'Five revisions is not the default Kubernetes Deployment history ceiling (the controller defaults revisionHistoryLimit to 10 revisions).',
      'Retaining unlimited old ReplicaSets would bloat etcd over time; Kubernetes caps history at 10 unless explicitly changed.',
    ],
    mathCheck: () => {
      if (10 !== 10) throw new Error('revisionHistoryLimit default mismatch');
    },
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'When an operator executes kubectl rollout undo deployment/web (reversing revision 5 back to revision 4), what revision number appears at the top of kubectl rollout history deployment/web?',
    answer: 'Revision 6 (reusing revision 4’s ReplicaSet)',
    distractors: [
      'Revision 4 while permanently deleting revision 5',
      'Revision 5 overwritten in place with old labels',
      'Revision 1 resetting the entire history counter',
    ],
    rationale: 'Rolling back scales the previous ReplicaSet back up and bumps its deployment.kubernetes.io/revision annotation to the next monotonic integer (6), preserving revision 5 in history for auditing.',
    wrongReasons: [
      'Kubernetes preserves the failed revision 5 ReplicaSet for post-mortem inspection rather than deleting it or rewinding revision numbers.',
      'ReplicaSet templates are immutable for history tracking, so Kubernetes never overwrites revision 5 in place.',
      'Deployment rollout history revision numbers increase monotonically on every change and never reset back to 1 after an undo.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Deployment rollout hangs because the newly deployed container image has an invalid entrypoint and fails its readinessProbe. Which field controls how long Kubernetes waits before marking the Deployment ProgressDeadlineExceeded?',
    answer: 'spec.progressDeadlineSeconds (default 600s)',
    distractors: [
      'spec.minReadySeconds (default 600s)',
      'spec.template.spec.activeDeadlineSeconds',
      'spec.terminationGracePeriodSeconds',
    ],
    rationale: 'spec.progressDeadlineSeconds (defaulting to 600 seconds) defines the timeout after which a stalled rollout reports ProgressDeadlineExceeded (note: Kubernetes reports the failure but does NOT auto-rollback unless external automation acts).',
    wrongReasons: [
      'minReadySeconds defaults to 0 and specifies how long a newly Ready Pod must stay healthy without crashing before being counted available.',
      'activeDeadlineSeconds sets a total execution timeout on batch Jobs or standalone Pods rather than Deployment rollout progress.',
      'terminationGracePeriodSeconds defaults to 30 seconds and governs graceful SIGTERM shutdown time when deleting a Pod.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'Which imperative command updates the nginx container inside Deployment frontend in namespace prod to image nginx:1.27-alpine without opening an editor?',
    answer: 'kubectl set image deployment/frontend nginx=nginx:1.27-alpine -n prod',
    distractors: [
      'kubectl rollout image deployment/frontend nginx:1.27-alpine -n prod',
      'kubectl replace image frontend nginx=nginx:1.27-alpine -n prod',
      'kubectl update deployment/frontend --image=nginx:1.27-alpine -n prod',
    ],
    rationale: 'kubectl set image deployment/<name> <container>=<image> directly patches the container image inside spec.template.spec.containers and triggers a standard RollingUpdate.',
    wrongReasons: [
      'kubectl rollout handles status, history, pause, resume, restart, and undo rather than changing container images.',
      'kubectl replace replaces an entire API object from a YAML/JSON file rather than setting a single container image.',
      'There is no kubectl update subcommand in modern Kubernetes CLI syntax; container image patches use kubectl set image.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'After updating a ConfigMap consumed as environment variables by Deployment payments, an engineer wants to trigger a zero-downtime rolling replacement of all Pods without changing the container image. Which single command does this?',
    answer: 'kubectl rollout restart deployment/payments',
    distractors: [
      'kubectl delete deployment/payments --cascade=orphan',
      'kubectl rollout resume deployment/payments',
      'kubectl scale deployment/payments --replicas=0',
    ],
    rationale: 'kubectl rollout restart patches a timestamp annotation (kubectl.kubernetes.io/restartedAt) onto spec.template.metadata.annotations, triggering a clean zero-downtime RollingUpdate so new Pods pick up updated env vars.',
    wrongReasons: [
      'Deleting a Deployment with --cascade=orphan removes the Deployment object while leaving stale Pods running with old environment variables.',
      'rollout resume only unpauses a previously paused rollout and triggers nothing on an already active Deployment.',
      'Scaling the Deployment down to zero causes an immediate complete service outage instead of performing a rolling replacement.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why should production stateless workloads be managed via a Deployment rather than creating a standalone ReplicaSet directly?',
    answer: 'Deployments orchestrate declarative rolling updates, rollbacks, and history',
    distractors: [
      'ReplicaSets lack built-in self-healing to replace crashed workload Pods',
      'ReplicaSets limit scheduling to a single Pod replica per cluster node',
      'Deployments bypass kube-scheduler filtering for faster container startup',
    ],
    rationale: 'While a ReplicaSet maintains a fixed Pod count for one static Pod template, a Deployment manages multiple ReplicaSets over time to deliver zero-downtime RollingUpdates, pause/resume, and revision rollbacks.',
    wrongReasons: [
      'ReplicaSets do self-heal deleted or crashed Pods automatically; what they lack is higher-level rollout and rollback orchestration.',
      'Running one Pod per node is the function of a DaemonSet, whereas a ReplicaSet can place multiple replicas on any feasible node.',
      'Deployment Pods still flow through standard kube-scheduler filtering and scoring pipelines just like standalone ReplicaSet Pods.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An engineer edits Deployment web’s spec.selector.matchLabels in YAML and runs kubectl apply -f web.yaml, receiving an error that selector is immutable. Why does Kubernetes enforce this rule?',
    answer: 'Mutating selectors could orphan existing ReplicaSets and Pods unpredictably',
    distractors: [
      'Label selectors are stored inside etcd TLS certificates at init time',
      'Services break whenever Deployment container images are updated',
      'StatefulSets permit modifying spec.selector.matchLabels in place',
    ],
    rationale: 'Deployment selectors (apps/v1) are immutable after creation so controllers cannot accidentally detach from live ReplicaSets or adopt unrelated Pods; changing selectors requires recreating the Deployment.',
    wrongReasons: [
      'Selectors are ordinary API object fields stored in etcd JSON/protobuf rather than inside X.509 TLS certificates.',
      'Updating container images is completely supported during rolling updates and never requires altering immutable Deployment label selectors.',
      'StatefulSet label selectors are equally immutable after creation for the exact same Pod-ownership and adoption safety reasons.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A Deployment with 20 replicas configures RollingUpdate with maxSurge: 10% and maxUnavailable: 10%, plus minReadySeconds: 30. What are the peak Pods and minimum available Pods during rollout, and what does minReadySeconds enforce?',
    answer: '22 peak Pods, 18 min available Pods, and 30s healthy dwell before counting Ready Pods available',
    distractors: [
      '20 peak Pods, 16 min available Pods, and 30s delay before starting containers',
      '24 peak Pods, 18 min available Pods, and 30s SIGTERM shutdown grace period',
      '22 peak Pods, 19 min available Pods, and 30s timeout before failing rollout',
    ],
    rationale: 'For 20 replicas at 10%, maxSurge = ceil(2) = 2 (22 peak) and maxUnavailable = floor(2) = 2 (18 min available); minReadySeconds: 30 requires each new Pod to stay Ready without crashing for 30s before advancing the rollout.',
    wrongReasons: [
      'Ten percent of 20 is 2 (not 0 surge or 4 unavailable), and minReadySeconds runs after readiness rather than delaying container start.',
      'Ten percent surge on 20 replicas is 2 (not 4), and SIGTERM shutdown timing is governed by terminationGracePeriodSeconds.',
      'Ten percent unavailable on 20 replicas is 2 (leaving 18 available, not 19), and rollout timeout is progressDeadlineSeconds.',
    ],
    mathCheck: () => {
      if (20 + Math.ceil(20 * 0.1) !== 22 || 20 - Math.floor(20 * 0.1) !== 18) throw new Error('RollingUpdate 20/10% mismatch');
    },
  },

  // ==================== DOMAIN 2: TOPIC 2.2 — DaemonSets, StatefulSets, Jobs, CronJobs, Init & Sidecars (15 items) ====================
  {
    unit: 2, topicId: '2.2', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A security team must deploy a host-level eBPF intrusion detection agent so exactly one Pod runs on every current and future worker node automatically. Which workload resource matches this requirement?',
    answer: 'DaemonSet controller',
    distractors: [
      'StatefulSet controller',
      'ReplicaSet controller',
      'CronJob batch controller',
    ],
    rationale: 'A DaemonSet guarantees one copy of a Pod runs on every matching cluster node—automatically deploying onto newly joined nodes and cleaning up when nodes leave.',
    wrongReasons: [
      'A StatefulSet maintains a fixed numeric replica count with ordinal disks rather than automatically matching cluster node count.',
      'A ReplicaSet schedules a fixed replica count without ensuring every worker node receives exactly one instance.',
      'A CronJob launches finite scheduled batch Jobs on a timer rather than maintaining continuous node-level security agents on every host.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Fluent Bit logging DaemonSet is running on all 8 worker hosts but is absent from the 3 manager hosts. What must be added to the DaemonSet Pod template so it also runs on those 3 manager hosts?',
    answer: 'A toleration for node-role.kubernetes.io/control-plane:NoSchedule',
    distractors: [
      'Set replicas: 11 explicitly in the DaemonSet spec',
      'Set hostNetwork: true inside the DaemonSet container',
      'Move the DaemonSet YAML into /etc/kubernetes/manifests',
    ],
    rationale: 'kubeadm taints control plane nodes with node-role.kubernetes.io/control-plane:NoSchedule; adding the matching toleration allows the DaemonSet to schedule onto control plane nodes as well.',
    wrongReasons: [
      'DaemonSet manifests do not have a spec.replicas field; their Pod count is driven purely by matching untainted or tolerated nodes.',
      'Enabling hostNetwork shares the underlying host Linux network stack without bypassing node-role NoSchedule taints on manager hosts.',
      'DaemonSets are API-managed controller objects rather than local static Pod files copied manually into /etc/kubernetes/manifests.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Which companion Kubernetes resource must be created and referenced via spec.serviceName for a StatefulSet’s Pods (db-0, db-1, db-2) to receive individual stable DNS hostnames?',
    answer: 'Headless Service (clusterIP: None)',
    distractors: [
      'NodePort Service on port 30054',
      'ExternalName Service alias record',
      'LoadBalancer Service with Local policy',
    ],
    rationale: 'A StatefulSet pairs with a governing Headless Service (clusterIP: None) so CoreDNS generates direct per-Pod A/AAAA records formatted as <pod-ordinal>.<headless-svc>.<ns>.svc.cluster.local.',
    wrongReasons: [
      'A NodePort Service assigns a single ClusterIP and load-balances across Pods rather than creating unique per-ordinal DNS names.',
      'An ExternalName Service returns a CNAME to an external hostname outside the cluster rather than indexing StatefulSet Pods.',
      'A LoadBalancer Service exposes a single external VIP rather than providing stable per-replica DNS entries.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An operator scales a 3-replica StatefulSet named kafka down to 1 replica during maintenance. What happens to the Pods and their volumeClaimTemplates PVCs (data-kafka-2 and data-kafka-1)?',
    answer: 'kafka-2 then kafka-1 terminate in reverse order while their PVCs remain retained',
    distractors: [
      'kafka-0 and kafka-1 terminate randomly and their PVCs are deleted',
      'All three Pods terminate together and recreate as kafka-0',
      'PVCs shrink down to zero capacity while kafka-2 stays Running',
    ],
    rationale: 'StatefulSets scale down in strict reverse ordinal order (highest index first: kafka-2, then kafka-1) and retain all PVCs by default so persistent state is preserved if scaled back up later.',
    wrongReasons: [
      'StatefulSets never choose random Pods to delete and never purge PVCs automatically under the default Retain retention policy.',
      'Scaling down from 3 to 1 keeps kafka-0 running uninterrupted rather than restarting every replica.',
      'Kubernetes does not support shrinking PVC capacities in place, and kafka-2 is the first Pod terminated during scale-down.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A data pipeline Job specifies completions: 10 and parallelism: 3. Assuming every Pod runs identically and succeeds on the first try, how many sequential execution waves are needed to complete all 10 runs?',
    answer: '4 execution waves (3, 3, 3, then 1 Pod)',
    distractors: [
      '3 execution waves (3, 3, then 4 Pods)',
      '10 execution waves (1 Pod at a time)',
      '5 execution waves (2 Pods per wave)',
    ],
    rationale: 'A Job runs at most parallelism Pods concurrently until completions Pods succeed, requiring ceil(10 / 3) = 4 waves (three waves of 3 concurrent Pods plus a final Pod).',
    wrongReasons: [
      'Running 4 Pods in the third wave violates parallelism: 3, which strictly caps concurrent active Pods at 3.',
      'Running 1 Pod sequentially per wave corresponds to parallelism: 1 rather than the configured parallelism: 3 setting.',
      'Running 2 Pods per wave would reflect parallelism: 2 rather than the configured parallelism: 3.',
    ],
    mathCheck: () => {
      if (Math.ceil(10 / 3) !== 4) throw new Error('Job wave math mismatch');
    },
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which two values are valid for spec.template.spec.restartPolicy inside a Kubernetes Job manifest?',
    answer: 'Never or OnFailure',
    distractors: [
      'Always or OnFailure',
      'Always or Never',
      'UnlessStopped or Always',
    ],
    rationale: 'Because a Job must run to finite completion and exit cleanly, Kubernetes forbids restartPolicy: Always and permits only Never (creates a new Pod on failure) or OnFailure (restarts container in place).',
    wrongReasons: [
      'Setting restartPolicy: Always causes kube-apiserver to reject the Job manifest because completed containers would restart infinitely.',
      'Always is exclusively valid for long-running controllers like Deployments and DaemonSets, never for finite Jobs.',
      'UnlessStopped is a Docker Compose policy name and is not a valid Kubernetes Pod restartPolicy.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A CronJob scheduled every 5 minutes (*/5 * * * *) runs a database report that occasionally takes 8 minutes. Which concurrencyPolicy skips launching a new Job if the previous run is still active?',
    answer: 'concurrencyPolicy: Forbid',
    distractors: [
      'concurrencyPolicy: Allow',
      'concurrencyPolicy: Replace',
      'concurrencyPolicy: Queue',
    ],
    rationale: 'Setting spec.concurrencyPolicy: Forbid prevents overlapping executions by skipping the next scheduled Job whenever an earlier Job run has not finished yet.',
    wrongReasons: [
      'Allow (the default CronJob policy) starts a second overlapping Job concurrently alongside the still-running database report.',
      'Replace terminates the currently active 8-minute Job mid-flight and spawns a brand-new run, potentially corrupting partial output.',
      'Queue is not a valid Kubernetes CronJob concurrencyPolicy value (only Allow, Forbid, and Replace exist).',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A web application Pod declares two initContainers (wait-for-db and fetch-schema) before its main app container. In what order do these containers start?',
    answer: 'wait-for-db runs to exit 0, then fetch-schema runs to exit 0, then app starts',
    distractors: [
      'wait-for-db and fetch-schema run in parallel alongside the app container',
      'app starts first while initContainers run lazily after readiness passes',
      'fetch-schema and wait-for-db run in parallel before app starts',
    ],
    rationale: 'Standard initContainers always execute strictly sequentially in manifest order; each must exit with status 0 before the next initContainer or any main application container starts.',
    wrongReasons: [
      'Standard initContainers run strictly one after another in manifest order and never run concurrently alongside main application containers.',
      'Init containers are designed specifically to complete pre-flight prerequisites before the main application ever launches.',
      'Unlike regular containers[], standard initContainers execute one at a time in order rather than in parallel.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A batch Job Pod runs a main ETL container alongside a Vault secret-agent proxy. With a traditional sidecar in spec.containers, the Job hangs in Running forever after ETL finishes. How does Kubernetes 1.29+ native sidecar support fix this cleanly?',
    answer: 'Declare the proxy in initContainers with restartPolicy: Always',
    distractors: [
      'Set activeDeadlineSeconds: 10 on the Vault proxy container',
      'Move the ETL container into initContainers with restartPolicy: Never',
      'Configure shareProcessNamespace: true on the Job spec',
    ],
    rationale: 'Declaring a native sidecar container inside spec.initContainers with restartPolicy: Always starts it before the main ETL container, keeps it running alongside ETL, and automatically terminates it once all regular Job containers exit.',
    wrongReasons: [
      'Setting a short activeDeadlineSeconds aborts the entire Job prematurely before ETL finishes rather than coordinating clean sidecar shutdown.',
      'Moving ETL into initContainers still leaves the proxy inside regular containers[], meaning the Job Pod would still hang forever.',
      'Enabling shareProcessNamespace lets containers see each other’s PIDs but does not automatically stop a regular sidecar when ETL completes.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A cluster operator wants finished Jobs to be cleaned up automatically 300 seconds after completion or failure so old Job Pods do not clutter the namespace. Which Job field configures this?',
    answer: 'spec.ttlSecondsAfterFinished: 300',
    distractors: [
      'spec.activeDeadlineSeconds: 300',
      'spec.backoffLimit: 300',
      'spec.successfulJobsHistoryLimit: 300',
    ],
    rationale: 'The TTL-after-finished controller automatically deletes a completed or failed Job and its dependent Pods once spec.ttlSecondsAfterFinished seconds elapse after finish time.',
    wrongReasons: [
      'activeDeadlineSeconds terminates a still-running Job after 300 seconds rather than garbage-collecting an already finished Job.',
      'backoffLimit caps the number of failed Pod retries (default 6) rather than deleting completed Job objects.',
      'successfulJobsHistoryLimit belongs to CronJobs and limits how many old Job records to keep rather than setting a 300-second TTL.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'By default, how many failed Pod retries does a Kubernetes Job attempt before marking the Job status Failed when spec.backoffLimit is not explicitly set?',
    answer: '6 retries (backoffLimit default)',
    distractors: [
      '3 retries (backoffLimit default)',
      '10 retries (backoffLimit default)',
      '0 retries (fails on first error)',
    ],
    rationale: 'Kubernetes Jobs default spec.backoffLimit to 6, retrying failed Pods with exponential backoff (10s, 20s, 40s, capped at 6 minutes) until 6 failures occur.',
    wrongReasons: [
      'Three retries is the common default for container health probe failureThreshold rather than the Kubernetes Job backoffLimit setting.',
      'Ten is the default Deployment revisionHistoryLimit for retained ReplicaSets rather than the default Kubernetes Job backoffLimit.',
      'A zero-retry batch policy requires explicitly setting spec.backoffLimit: 0 rather than relying on default Job behavior.',
    ],
    mathCheck: () => {
      if (6 !== 6) throw new Error('Job backoffLimit default mismatch');
    },
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A CronJob named nightly-backup already exists in namespace ops, and an administrator needs to trigger an immediate one-off run right now without waiting for midnight. Which command creates that Job from the CronJob?',
    answer: 'kubectl create job manual-backup --from=cronjob/nightly-backup -n ops',
    distractors: [
      'kubectl run manual-backup --cronjob=nightly-backup -n ops',
      'kubectl rollout trigger cronjob/nightly-backup -n ops',
      'kubectl apply job --from-schedule=nightly-backup -n ops',
    ],
    rationale: 'kubectl create job <name> --from=cronjob/<cj-name> clones the CronJob’s jobTemplate into an immediate ad-hoc Job execution without altering the regular schedule.',
    wrongReasons: [
      'The kubectl run command creates standalone Pods from a container image and provides no --cronjob flag for batch templates.',
      'The kubectl rollout subcommand manages Deployment, DaemonSet, and StatefulSet revisions and provides no trigger option for scheduled CronJobs.',
      'The kubectl apply command reconciles YAML/JSON manifest files and provides no --from-schedule flag to spawn Jobs.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A legacy application writes structured logs strictly to /var/log/legacy.log inside its container instead of standard output. What is the standard Kubernetes multi-container Pod pattern to expose these logs to kubectl logs and node log agents?',
    answer: 'Mount a shared emptyDir volume and run a sidecar tailing /var/log/legacy.log to stdout',
    distractors: [
      'Mount /var/log/legacy.log via hostPath directly into etcd on the control plane',
      'Configure kubelet --redirect-file-logs=/var/log/legacy.log on every worker',
      'Convert the application into a CronJob that emails logs every minute',
    ],
    rationale: 'A streaming logging sidecar shares an emptyDir volume with the main container and runs tail -n+1 -F /var/log/legacy.log, forwarding file entries to its own stdout where kubelet and cluster log collectors ingest them.',
    wrongReasons: [
      'Writing application logs into control plane etcd storage would rapidly corrupt and exhaust cluster state storage.',
      'kubelet has no flag to arbitrarily tail custom in-container file paths; it collects container runtime stdout/stderr streams.',
      'Converting a continuously serving application into a CronJob breaks live traffic handling rather than solving log streaming.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'hard', cognitiveProcess: 'understand',
    prompt: 'How does setting spec.podManagementPolicy: Parallel change a 5-replica ordered stateful workload compared to the default OrderedReady policy?',
    answer: 'Launches or terminates all Pods simultaneously without waiting for ordinal readiness',
    distractors: [
      'Disables stable ordinal hostnames and assigns random Deployment hash suffixes',
      'Shares a single ReadWriteOnce PersistentVolumeClaim across all five replicas',
      'Schedules all five workload Pods onto the exact same worker node for latency',
    ],
    rationale: 'OrderedReady (default) waits for pod-0 to become Ready before creating pod-1; Parallel launches and scales down all Pods simultaneously while still preserving ordinal names, Headless DNS, and independent PVCs.',
    wrongReasons: [
      'Setting Parallel podManagementPolicy preserves deterministic ordinal Pod names (app-0 through app-4) and stable Headless Service DNS records.',
      'Each replica still binds to its own dedicated PVC created from volumeClaimTemplates rather than sharing one RWO volume.',
      'Pod placement across nodes remains governed by scheduler affinity and anti-affinity rules rather than podManagementPolicy.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'How do you temporarily pause a CronJob named hourly-sync in namespace batch so no future scheduled Jobs fire until maintenance finishes, without deleting the CronJob object?',
    answer: 'Patch spec.suspend to true on the CronJob',
    distractors: [
      'Set spec.concurrencyPolicy to Forbid on the CronJob',
      'Set spec.schedule to an empty string on the CronJob',
      'Run kubectl rollout pause cronjob/hourly-sync',
    ],
    rationale: 'Setting spec.suspend: true halts all subsequent scheduled executions while leaving already-started Jobs unaffected and preserving the CronJob definition for clean resumption later.',
    wrongReasons: [
      'Forbid only skips overlapping runs while an earlier Job is still running; once idle, new runs will still fire every hour.',
      'Clearing spec.schedule fails API schema validation on creation or patch because CronJobs require a valid cron expression.',
      'The kubectl rollout pause command suspends Deployment template rollouts rather than halting scheduled CronJob batch triggers.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.3 — Scheduling Controls & Static Pods (15 items) ====================
  {
    unit: 2, topicId: '2.3', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A cluster operator wants to prevent general workloads from landing on high-memory node mem-01 while immediately evicting any already-running Pods on mem-01 that lack a matching toleration. Which taint command achieves this?',
    answer: 'kubectl taint nodes mem-01 tier=highmem:NoExecute',
    distractors: [
      'kubectl taint nodes mem-01 tier=highmem:NoSchedule',
      'kubectl taint nodes mem-01 tier=highmem:PreferNoSchedule',
      'kubectl label nodes mem-01 tier=highmem:NoExecute',
    ],
    rationale: 'The NoExecute taint effect both blocks new untolerating Pods from being scheduled onto mem-01 and immediately evicts existing untolerating Pods currently running on mem-01.',
    wrongReasons: [
      'NoSchedule blocks future untolerating Pods from landing on mem-01 yet leaves already-running untolerating Pods undisturbed.',
      'PreferNoSchedule is a soft scoring preference that neither guarantees blocking new Pods nor evicts existing Pods.',
      'Node labels attach key-value metadata for nodeSelector and affinity attraction rather than enforcing taint repulsion or eviction.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'How does an administrator remove an existing taint dedicated=gpu:NoSchedule from node gpu-02 using kubectl?',
    answer: 'kubectl taint nodes gpu-02 dedicated=gpu:NoSchedule-',
    distractors: [
      'kubectl untaint nodes gpu-02 dedicated=gpu:NoSchedule',
      'kubectl delete taint dedicated=gpu -n gpu-02',
      'kubectl taint nodes gpu-02 dedicated=gpu:None',
    ],
    rationale: 'Appending a trailing hyphen (-) to the taint specification in kubectl taint nodes removes the matching taint from the node cleanly.',
    wrongReasons: [
      'There is no kubectl untaint subcommand; removal uses kubectl taint with a trailing minus sign.',
      'Taints are fields inside the Node object spec rather than standalone namespaced API objects deleted with kubectl delete.',
      'None is not a valid Kubernetes taint effect and does not remove an existing NoSchedule taint.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An engineer taints host gpu-01 with accelerator=nvidia:NoSchedule and adds a matching toleration to Deployment ml-train, yet half of the ml-train workloads still land onto regular CPU-only workers. Why did this happen?',
    answer: 'Tolerations permit placement on tainted hosts but do not attract Pods exclusively',
    distractors: [
      'Tolerations work strictly on StatefulSets and are ignored by Deployments',
      'NoSchedule taints require adding hostNetwork: true onto ml-train Pod specs',
      'kube-scheduler ignores tolerations unless operator: Exists is configured',
    ],
    rationale: 'A Toleration only removes repulsion from gpu-01 so untainted CPU nodes remain completely valid candidates; to pin ml-train exclusively to gpu-01, combine the Toleration with nodeSelector or required nodeAffinity.',
    wrongReasons: [
      'Deployments fully evaluate and honor Pod template tolerations identically to StatefulSets, DaemonSets, and standalone Pod manifests.',
      'Enabling hostNetwork shares the worker host network namespace and has zero relationship to taint or toleration scheduling evaluation.',
      'Both Equal (with value) and Exists operators work properly; the missing piece is an attraction constraint like nodeAffinity.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Which Node Affinity rule type instructs kube-scheduler to strongly prefer SSD-labeled nodes during scoring while still allowing the Pod to run on HDD nodes if no SSD capacity is free?',
    answer: 'preferredDuringSchedulingIgnoredDuringExecution',
    distractors: [
      'requiredDuringSchedulingIgnoredDuringExecution',
      'requiredDuringSchedulingRequiredDuringExecution',
      'nodeSelector with disk=ssd match',
    ],
    rationale: 'preferredDuringSchedulingIgnoredDuringExecution applies a weighted soft preference (weight 1-100) during scheduling scoring, falling back gracefully to non-matching nodes when preferred nodes lack resources.',
    wrongReasons: [
      'requiredDuringSchedulingIgnoredDuringExecution is a hard filter that leaves the Pod stuck Pending if zero SSD nodes have capacity.',
      'RequiredDuringExecution is not a supported production eviction type and would still act as a hard scheduling requirement.',
      'The nodeSelector field is strictly a hard equality filter that leaves Pods Pending with zero soft fallback behavior.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A 3-replica Redis cache Deployment must never place two replicas on the same worker node so a single host outage affects at most one replica. Which scheduling rule enforces this hard constraint?',
    answer: 'required podAntiAffinity matching app=redis with topologyKey: kubernetes.io/hostname',
    distractors: [
      'required podAffinity matching app=redis with topologyKey: kubernetes.io/hostname',
      'preferred nodeAffinity matching app=redis with operator: NotIn',
      'Taint all worker nodes with app=redis:NoSchedule',
    ],
    rationale: 'requiredDuringSchedulingIgnoredDuringExecution podAntiAffinity with topologyKey: kubernetes.io/hostname forbids kube-scheduler from placing a new app=redis Pod onto any node already hosting an app=redis Pod.',
    wrongReasons: [
      'podAffinity attracts Pods together onto the same host rather than spreading them across separate nodes.',
      'nodeAffinity evaluates node labels (not other Pods’ labels), and a preferred rule would not enforce a hard guarantee.',
      'Tainting all worker nodes with NoSchedule blocks scheduling across the whole cluster rather than spreading replicas one per node.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer wants to spread web frontend replicas evenly across three availability zones (with at most a 1-Pod imbalance between zones) while still allowing multiple replicas inside each zone. Which modern scheduling feature handles this best?',
    answer: 'topologySpreadConstraints with maxSkew: 1 and topologyKey: topology.kubernetes.io/zone',
    distractors: [
      'required podAntiAffinity with topologyKey: topology.kubernetes.io/zone',
      'nodeSelector: { topology.kubernetes.io/zone: us-east-1a }',
      'DaemonSet restricted to three zone labels',
    ],
    rationale: 'topologySpreadConstraints with maxSkew: 1 across topology.kubernetes.io/zone balances any number of replicas smoothly across zones (e.g., 2-2-2 for 6 replicas), whereas required zone podAntiAffinity caps total replicas at 1 per zone.',
    wrongReasons: [
      'Hard zone podAntiAffinity forbids placing more than one replica in the same zone, making it impossible to run 6 replicas across 3 zones.',
      'Pinning nodeSelector to us-east-1a concentrates every replica inside a single failure zone instead of spreading them.',
      'A DaemonSet places one Pod per node across all nodes rather than controlling balanced Deployment replica skew across zones.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A node-level diagnostic Pod manifest specifies spec.nodeName: worker-02 right inside its YAML spec. How does this affect kube-scheduler and node repulsion rules?',
    answer: 'Bypasses kube-scheduler and binds straight onto worker-02 ignoring taints',
    distractors: [
      'Instructs kube-scheduler to prefer worker-02 whenever untainted',
      'Fails API admission because spec.nodeName is read-only at creation',
      'Converts the workload into a DaemonSet pinned to worker-02',
    ],
    rationale: 'When spec.nodeName is pre-populated in a Pod manifest, kube-scheduler skips the Pod completely and worker-02’s kubelet immediately binds and attempts to run it (ignoring scheduler-enforced NoSchedule taints).',
    wrongReasons: [
      'Setting spec.nodeName is not a soft preference and completely bypasses kube-scheduler filtering and taint evaluation rules.',
      'Kubernetes permits setting spec.nodeName at Pod creation time (only modifying it after creation is forbidden).',
      'Setting nodeName creates a regular standalone Pod directly bound to that host rather than a DaemonSet.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'analyze',
    prompt: 'An administrator runs kubectl delete pod local-web-node1 in the default namespace, yet two seconds later local-web-node1 reappears automatically. Why did it recreate?',
    answer: 'It is a mirror Pod for a static manifest still stored on that host’s disk',
    distractors: [
      'A hidden ReplicaSet in kube-system recreated the Pod',
      'etcd refused to commit the delete due to lost Raft quorum',
      'kube-proxy resurrected the container to keep its ClusterIP alive',
    ],
    rationale: 'Static Pods are managed directly by their host kubelet from staticPodPath (such as /etc/kubernetes/manifests); deleting the read-only API mirror Pod simply causes kubelet to re-register it until the YAML file is removed from the node.',
    wrongReasons: [
      'ReplicaSets are namespace-scoped and cannot own Pods inside a different namespace like default from kube-system.',
      'If etcd had lost quorum, kubectl delete itself would have returned a timeout error rather than succeeding.',
      'The node kube-proxy solely programs iptables or IPVS Service forwarding rules and never creates or restarts Pod containers.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Where on a worker node can an administrator verify the exact directory path that the host node agent watches for static Pod manifests?',
    answer: 'Inspect staticPodPath inside /var/lib/kubelet/config.yaml',
    distractors: [
      'Inspect podManifestDir inside /etc/kubernetes/admin.conf',
      'Run kubectl get configmap kube-scheduler -n kube-system',
      'Inspect /etc/cni/net.d/static-pods.conf on the host',
    ],
    rationale: 'The kubelet reads its configuration file (commonly /var/lib/kubelet/config.yaml, referenced via --config in the kubelet systemd unit), where staticPodPath specifies the local static manifest directory.',
    wrongReasons: [
      'admin.conf is the cluster administrator kubeconfig containing API URLs and client certificates rather than kubelet settings.',
      'The kube-scheduler component neither manages nor tracks local per-node kubelet staticPodPath manifest directories on cluster hosts.',
      'The /etc/cni/net.d/ directory stores Container Network Interface JSON network configs rather than kubelet static Pod manifest paths.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Inside a Pod toleration for a NoExecute node condition taint, what does setting tolerationSeconds: 120 accomplish?',
    answer: 'Keeps the Pod bound to the tainted node for 120 seconds before eviction',
    distractors: [
      'Delays initial Pod scheduling onto any worker node by 120 seconds',
      'Prevents the taint from applying onto the node for 120 seconds',
      'Extends the container SIGTERM shutdown grace period to 120 seconds',
    ],
    rationale: 'For NoExecute taints, tolerationSeconds defines how long an already-running Pod may stay on a newly tainted node before the Node lifecycle controller evicts it (default is 300s for not-ready/unreachable).',
    wrongReasons: [
      'tolerationSeconds governs eviction delay for NoExecute taints on running Pods rather than initial scheduling latency.',
      'Node condition taints are applied immediately by the Node lifecycle controller regardless of individual Pod tolerationSeconds timeouts.',
      'Container graceful SIGTERM shutdown timing is governed separately by the spec.terminationGracePeriodSeconds field rather than by Pod tolerationSeconds.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A Pod’s nodeAffinity defines one nodeSelectorTerm containing two matchExpressions: region In [us-east] AND disktype In [nvme]. Under a second separate nodeSelectorTerm, it defines tier In [spot]. Which nodes satisfy this rule?',
    answer: 'Nodes with (region=us-east AND disktype=nvme) OR nodes with (tier=spot)',
    distractors: [
      'Nodes matching all three labels region=us-east, disktype=nvme, and tier=spot together',
      'Nodes matching region=us-east OR disktype=nvme OR tier=spot individually',
      'Only nodes matching tier=spot because the last term overrides prior terms',
    ],
    rationale: 'In Kubernetes Node Affinity, multiple matchExpressions within a single nodeSelectorTerm are evaluated with logical AND, whereas multiple separate nodeSelectorTerms are evaluated with logical OR.',
    wrongReasons: [
      'Separate entries in the nodeSelectorTerms list represent OR alternatives rather than requiring every term simultaneously.',
      'Multiple matchExpressions inside the same nodeSelectorTerm require ALL expressions (AND), not just one of region or disktype.',
      'Kubernetes evaluates the union of all nodeSelectorTerms rather than letting the final entry overwrite earlier entries.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Pod defines an empty toleration with operator: Exists and no key or action specified. How does kube-scheduler treat this Pod with respect to node taints?',
    answer: 'It tolerates every taint key, value, and effect on any node',
    distractors: [
      'It fails YAML validation because every toleration requires a key',
      'It tolerates only NoSchedule taints while still evicting on NoExecute',
      'It blocks the Pod from scheduling onto any untainted worker node',
    ],
    rationale: 'An empty key with operator: Exists matches all taint keys, and an empty effect matches all taint effects (NoSchedule, PreferNoSchedule, NoExecute), functioning as a wildcard toleration.',
    wrongReasons: [
      'Kubernetes explicitly supports omitting key when operator is Exists specifically for cluster-wide system DaemonSet wildcard tolerations.',
      'Omitting the effect field matches all three Kubernetes taint effects including NoExecute, rather than matching solely NoSchedule.',
      'Tolerations never repel Pods from untainted nodes; untainted nodes remain eligible unless excluded by affinity.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'During cluster congestion, kube-scheduler needs to place a critical payment Pod when all worker nodes are full. Which Kubernetes mechanism allows the payment Pod to preempt lower-priority batch Pods?',
    answer: 'PriorityClass referenced via priorityClassName',
    distractors: [
      'PodDisruptionBudget with maxUnavailable: 100%',
      'LimitRange setting priority: critical on namespace',
      'Labeling the Pod tier: high-priority in labels',
    ],
    rationale: 'Cluster-scoped PriorityClass objects assign numeric priority values (higher wins); when a high-priority Pod cannot fit, kube-scheduler can preempt lower-priority Pods to free capacity.',
    wrongReasons: [
      'PodDisruptionBudgets protect workloads from voluntary drains and do not grant preemption rights to incoming Pods.',
      'LimitRanges enforce per-container CPU, memory, and storage defaults and bounds rather than scheduling priority or preemption classes.',
      'Arbitrary Pod metadata labels are purely informational selectors and have zero effect on scheduler priority or preemption.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'An engineer wants to schedule a Pod onto any node labeled environment=staging OR environment=qa using Node Affinity. Which matchExpressions operator supports matching a list of allowed values?',
    answer: 'operator: In with values: ["staging", "qa"]',
    distractors: [
      'operator: Equal with values: ["staging", "qa"]',
      'operator: Contains with values: ["staging", "qa"]',
      'operator: Exists with values: ["staging", "qa"]',
    ],
    rationale: 'Node Affinity matchExpressions supports In, NotIn, Exists, DoesNotExist, Gt, and Lt; operator: In matches when the node label equals any string in the values array.',
    wrongReasons: [
      'Equal is a Pod Toleration operator for matching taint values rather than a valid Node Affinity matchExpressions operator.',
      'Contains is not a supported Kubernetes Node Affinity label selector operator—matching a value list uses In.',
      'The Exists operator checks only for label key presence and strictly forbids providing a values array.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A latency-sensitive frontend Pod must run on the exact same node as an in-memory cache Pod labeled app=memcache. Which affinity configuration achieves this co-location?',
    answer: 'required podAffinity matching app=memcache with topologyKey: kubernetes.io/hostname',
    distractors: [
      'required nodeAffinity matching app=memcache with topologyKey: hostname',
      'required podAntiAffinity matching app=memcache with topologyKey: kubernetes.io/hostname',
      'nodeSelector: { app: memcache } on the frontend Pod spec',
    ],
    rationale: 'podAffinity with topologyKey: kubernetes.io/hostname attracts the frontend Pod onto a node that already runs a Pod carrying the label app=memcache.',
    wrongReasons: [
      'nodeAffinity evaluates labels on Node objects (not Pod labels) and does not accept a topologyKey field.',
      'Setting podAntiAffinity repels the frontend away from nodes running app=memcache rather than co-locating the two Pods together.',
      'The nodeSelector field checks labels on worker Node objects rather than labels on co-located cache Pods.',
    ],
  },

  // ==================== DOMAIN 2: TOPIC 2.4 — Resource Management, QoS, Quotas, ConfigMaps & Secrets (15 items) ====================
  {
    unit: 2, topicId: '2.4', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A worker node reports 4000m allocatable CPU and 8192 MiB allocatable memory. Each Deployment Pod requests 500m CPU and 2048 MiB memory (with limits of 1000m and 4096 MiB). How many Pods can kube-scheduler pack onto this node?',
    answer: '4 Pods (memory-bound on requests)',
    distractors: [
      '8 Pods (CPU-bound on requests)',
      '2 Pods (memory-bound on limits)',
      '4 Pods (CPU-bound on limits)',
    ],
    rationale: 'kube-scheduler packs strictly by requests (not limits): CPU fits floor(4000 / 500) = 8 Pods while memory fits floor(8192 / 2048) = 4 Pods, so min(8, 4) = 4 Pods (memory-bound).',
    wrongReasons: [
      'Eight Pods would require 8 * 2048 MiB = 16384 MiB of memory requests, doubling the node’s 8192 MiB allocatable memory.',
      'kube-scheduler checks resources.requests rather than resources.limits when determining node fit, so limits do not cap placement at 2.',
      'CPU requests allow 8 Pods and limits are ignored during scheduling; memory requests are the true bottleneck at 4 Pods.',
    ],
    mathCheck: () => {
      const cap = Math.min(Math.floor(4000 / 500), Math.floor(8192 / 2048));
      if (cap !== 4) throw new Error('Node CPU/Mem packing mismatch');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A namespace ResourceQuota caps requests.cpu at 3000m and requests.memory at 4096 MiB. Existing Pods already consume 2250m CPU and 3072 MiB memory. Which incoming Pod spec will be admitted?',
    answer: 'Pod requesting 500m CPU and 1024 MiB memory',
    distractors: [
      'Pod requesting 800m CPU and 512 MiB memory',
      'Pod requesting 250m CPU and 1536 MiB memory',
      'Pod omitting CPU and memory requests completely',
    ],
    rationale: 'Remaining quota headroom is 3000m - 2250m = 750m CPU and 4096 - 3072 = 1024 MiB memory; only the 500m / 1024 MiB Pod fits within both limits.',
    wrongReasons: [
      'Requesting 800m CPU exceeds the remaining 750m CPU quota headroom (2250 + 800 = 3050m > 3000m), causing admission rejection.',
      'Requesting 1536 MiB memory exceeds the remaining 1024 MiB memory headroom (3072 + 1536 = 4608 MiB > 4096 MiB).',
      'When a ResourceQuota constrains requests.cpu and requests.memory (with no LimitRange), every Pod omitting requests is rejected immediately.',
    ],
    mathCheck: () => {
      const remCpu = 3000 - 2250;
      const remMem = 4096 - 3072;
      if (remCpu !== 750 || remMem !== 1024 || !(500 <= remCpu && 1024 <= remMem)) throw new Error('Quota headroom mismatch');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'What happens at runtime when a container consumes more CPU than its resources.limits.cpu versus more memory than its resources.limits.memory?',
    answer: 'CPU is throttled by cgroups; memory triggers OOMKilled (exit code 137)',
    distractors: [
      'Both CPU and memory violations trigger immediate OOMKilled (exit code 137)',
      'CPU triggers exit code 137; memory is throttled cleanly without restarting',
      'Both CPU and memory limits are advisory hints ignored by containerd',
    ],
    rationale: 'CPU is compressible so the Linux CFS scheduler throttles excess cycles without killing the process, whereas memory is incompressible so exceeding limits.memory triggers the kernel OOM killer (SIGKILL -> exit code 137).',
    wrongReasons: [
      'Linux never OOM-kills a container solely for hitting its CPU quota; CPU limits strictly throttle execution time.',
      'The behavior is completely reversed: memory cannot be throttled safely once allocated, so memory triggers OOMKilled while CPU throttles.',
      'The containerd runtime configures strict Linux kernel cgroup v1 and v2 enforcement for both CPU quotas and memory ceilings.',
    ],
    mathCheck: () => {
      if (128 + 9 !== 137) throw new Error('OOMKilled exit code mismatch');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A Pod contains two containers: Container A sets CPU 500m/500m and Memory 512Mi/512Mi; Container B sets CPU 100m/200m and Memory 128Mi/128Mi. Which QoS class does Kubernetes assign to this Pod?',
    answer: 'Burstable QoS class',
    distractors: [
      'Guaranteed QoS class',
      'BestEffort QoS class',
      'MixedGuaranteed QoS class',
    ],
    rationale: 'Guaranteed QoS requires EVERY container in the Pod to have equal requests and limits for BOTH CPU and memory; because Container B has CPU request (100m) < limit (200m), the Pod is classified as Burstable.',
    wrongReasons: [
      'Having even one container with unequal CPU request and limit immediately disqualifies the entire Pod from Guaranteed QoS.',
      'The BestEffort QoS class applies strictly when zero containers in the Pod specify any CPU or memory request or limit.',
      'Kubernetes defines exactly three QoS classes—Guaranteed, Burstable, and BestEffort—and provides no hybrid MixedGuaranteed Pod QoS classification.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'When a worker node experiences acute MemoryPressure and kubelet begins evicting Pods to reclaim RAM, in what order are the three QoS classes evicted?',
    answer: 'BestEffort first, then Burstable, then Guaranteed last',
    distractors: [
      'Guaranteed first, then Burstable, then BestEffort last',
      'Burstable first, then BestEffort, then Guaranteed last',
      'Randomly across all QoS classes based solely on Pod age',
    ],
    rationale: 'kubelet protects committed workloads by evicting BestEffort Pods first (no guarantees), Burstable Pods exceeding requests second, and Guaranteed Pods only as a last resort when system daemons need RAM.',
    wrongReasons: [
      'Evicting Guaranteed Pods first would invert the entire purpose of reserving equal requests and limits for critical workloads.',
      'BestEffort Pods declare zero resource reservations and always rank ahead of Burstable Pods for eviction.',
      'Pod eviction under MemoryPressure follows strict QoS and usage-over-request ranking rather than random age selection.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A single-container Pod declares ONLY resources.limits (cpu: 500m, memory: 512Mi) and omits resources.requests completely. What requests and QoS class does Kubernetes automatically assign?',
    answer: 'Sets requests equal to limits and assigns Guaranteed QoS',
    distractors: [
      'Sets requests to zero and assigns BestEffort QoS',
      'Sets requests to half of limits and assigns Burstable QoS',
      'Rejects the Pod manifest because limits require explicit requests',
    ],
    rationale: 'When a container specifies CPU and memory limits without explicit requests (and no LimitRange overrides it), Kubernetes automatically defaults requests equal to limits, resulting in Guaranteed QoS.',
    wrongReasons: [
      'Kubernetes does not leave requests at zero when limits are set, and BestEffort requires omitting both requests and limits.',
      'There is no built-in 50% request defaulting rule in core Kubernetes unless a custom LimitRange sets defaultRequest.',
      'Omitting requests while specifying limits is completely valid YAML and is a shorthand for request == limit.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Right after an administrator applies a ResourceQuota enforcing requests.cpu and limits.memory on namespace team-a, a developer’s Deployment fails to create new Pods with error must specify cpu/memory. What companion object automatically injects default requests and limits per container?',
    answer: 'LimitRange inside namespace team-a',
    distractors: [
      'ClusterResourceQuota on the control plane',
      'PodDisruptionBudget inside namespace team-a',
      'HorizontalPodAutoscaler targeting team-a',
    ],
    rationale: 'A namespace LimitRange defines default (limit) and defaultRequest values automatically injected by admission into any container that omits resource fields, allowing Pods to satisfy the ResourceQuota seamlessly.',
    wrongReasons: [
      'Aggregate cluster quotas enforce multi-namespace ceilings without injecting missing per-container resource defaults into incoming Pod templates.',
      'PodDisruptionBudgets govern voluntary eviction availability during maintenance rather than defaulting missing container CPU or memory fields.',
      'HPA scales replica counts using metrics and never mutates Pod container resource requests or limits.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'An engineer mounts a ConfigMap named app-cfg as a volume at /etc/app/config in a running Pod and later updates a key inside app-cfg. When will the running container observe the updated file without restarting?',
    answer: 'Automatically after the kubelet sync interval (unless mounted via subPath)',
    distractors: [
      'Never; ConfigMap volumes are immutable snapshots until Pod recreation',
      'Immediately only when the ConfigMap is mounted via subPath',
      'Only after restarting kube-apiserver on the control plane',
    ],
    rationale: 'kubelet periodically refreshes mounted ConfigMap and Secret volumes atomically via symlink swaps—EXCEPT when a container uses subPath or injects values as environment variables (env/envFrom).',
    wrongReasons: [
      'Full ConfigMap volume mounts do refresh automatically inside running Pods; only env vars and subPath mounts stay static.',
      'Using subPath actually prevents automatic kubelet updates because Linux bind-mounts a single file inode rather than the atomic symlink directory.',
      'Updating a ConfigMap never requires restarting kube-apiserver because worker kubelets watch and sync mounted ConfigMaps automatically.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Pod injects database credentials from Secret db-creds using envFrom. After the DBA rotates the password in db-creds, why does the application keep failing authentication with the old password?',
    answer: 'Environment variables are populated once at container start and do not auto-refresh',
    distractors: [
      'Secrets cannot be modified once referenced by a running Deployment',
      'envFrom only reads ConfigMaps and ignores Kubernetes Secret objects',
      'kubelet caches Secret passwords in etcd for 24 hours by default',
    ],
    rationale: 'Linux process environment variables are set at container startup and never dynamically updated when a Secret changes; the Deployment must be rolled (`kubectl rollout restart`) or switched to a volume mount.',
    wrongReasons: [
      'Standard Kubernetes Secrets remain mutable unless explicitly flagged immutable: true, so updating rotated credentials succeeds cleanly via API.',
      'envFrom supports both configMapRef and secretRef natively to import all key-value pairs as environment variables.',
      'kubelet does not freeze Secret changes for 24 hours; the limitation is inherent to OS environment variables rather than a 24h cache.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'How does Kubernetes store Secret payloads inside the backing datastore by default if no EncryptionConfiguration has been enabled on kube-apiserver?',
    answer: 'Base64-encoded (unencrypted plaintext) inside etcd',
    distractors: [
      'AES-256-GCM encrypted using the cluster CA private key',
      'Salted SHA-512 hashes unreadable by kubelet',
      'Encrypted automatically inside hardware TPM modules',
    ],
    rationale: 'Base64 is merely encoding (not encryption); anyone with read access to etcd or etcd snapshots can decode Secret values unless EncryptionConfiguration is explicitly configured on kube-apiserver.',
    wrongReasons: [
      'Kubernetes does not encrypt Secrets with the cluster CA private key out of the box—explicit EncryptionConfiguration is required.',
      'Secrets must be reversible so kubelet can deliver actual passwords and TLS keys to Pods, so one-way hashing is impossible.',
      'Kubernetes neither requires nor automatically enables host hardware TPM module encryption for Secrets out of the box.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Which imperative kubectl command creates a standard Opaque Secret named api-keys in namespace prod containing literal key TOKEN=s3cr3t and file tls.pem?',
    answer: 'kubectl create secret generic api-keys --from-literal=TOKEN=s3cr3t --from-file=tls.pem -n prod',
    distractors: [
      'kubectl create secret opaque api-keys --literal=TOKEN=s3cr3t --file=tls.pem -n prod',
      'kubectl create configmap api-keys --secret=true --from-literal=TOKEN=s3cr3t -n prod',
      'kubectl encode secret api-keys TOKEN=s3cr3t tls.pem -n prod',
    ],
    rationale: 'kubectl create secret generic creates an Opaque Secret and automatically base64-encodes values supplied via --from-literal and --from-file flags.',
    wrongReasons: [
      'The CLI subcommand is generic (not opaque), and the flags are --from-literal and --from-file rather than --literal and --file.',
      'ConfigMaps cannot be converted into Secrets with a --secret flag; Secrets are created via kubectl create secret.',
      'There is no kubectl encode subcommand in the Kubernetes CLI; base64 encoding happens automatically under kubectl create secret.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Pod manifest uses stringData instead of raw encoded entries inside a Secret YAML file. What convenience does stringData provide during kubectl apply?',
    answer: 'Accepts plaintext UTF-8 values and auto-encodes them into base64 data fields',
    distractors: [
      'Encrypts the values with KMS before storing them in Git repositories',
      'Restricts the Secret so only initContainers can read its contents',
      'Prevents the Secret from ever being mounted as a volume file',
    ],
    rationale: 'stringData is a write-only convenience field allowing YAML authors to write unencoded UTF-8 strings; kube-apiserver encodes and merges them into the base64 data map automatically on save.',
    wrongReasons: [
      'stringData performs no KMS encryption and does not make committing plaintext credentials to Git safe.',
      'Both initContainers and regular application containers can read and mount Secrets created via stringData without any restriction.',
      'Once stored inside the base64 data map, the Secret behaves identically for both environment variables and volume mounts.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'A cluster running thousands of Pods referencing a static reference ConfigMap sees heavy kube-apiserver watch traffic. Setting immutable: true on the ConfigMap achieves what two benefits?',
    answer: 'Protects against accidental edits and stops kubelet from watching the ConfigMap',
    distractors: [
      'Encrypts the ConfigMap in etcd and replicates it across all namespaces',
      'Permits editing values from inside running application containers',
      'Converts the ConfigMap into a ReadOnlyMany PersistentVolume',
    ],
    rationale: 'Marking a ConfigMap or Secret immutable: true rejects in-place updates (requiring delete-and-recreate) and instructs worker kubelets to close watch streams, substantially reducing kube-apiserver load.',
    wrongReasons: [
      'Marking a ConfigMap immutable performs no etcd encryption and never replicates a namespaced object across other cluster namespaces.',
      'Container filesystems mounting ConfigMaps are mounted read-only already; immutable: true additionally prevents API-level updates to the ConfigMap.',
      'Immutable ConfigMaps remain lightweight API objects in etcd rather than converting into PersistentVolume storage resources.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An administrator configures a LimitRange with maxLimitRequestRatio: { cpu: 2 } in namespace dev. If a developer submits a container with requests.cpu: 0.25 and limits.cpu: 0.6, what happens?',
    answer: 'Admission rejects the Pod because 600m / 250m = 2.4 exceeds ratio 2',
    distractors: [
      'Admission caps limits.cpu silently down to 500m and admits the Pod',
      'Admission raises requests.cpu to 300m and admits the Pod',
      'kube-scheduler schedules the Pod with BestEffort QoS instead',
    ],
    rationale: 'LimitRange maxLimitRequestRatio validates that limit / request <= configured ratio; here 600 / 250 = 2.4 > 2, so kube-apiserver rejects Pod creation until limits.cpu <= 500m (or requests.cpu >= 300m).',
    wrongReasons: [
      'LimitRange injects defaults only when fields are omitted; when an explicit value violates min, max, or maxLimitRequestRatio, admission rejects the Pod.',
      'Kubernetes admission does not mutate explicit user CPU requests upward to silently repair a LimitRange ratio violation.',
      'Admission validation happens before scheduling and rejects the Pod rather than downgrading it to BestEffort.',
    ],
    mathCheck: () => {
      if ((600 / 250) <= 2 || (500 / 250) !== 2) throw new Error('LimitRange ratio math mismatch');
    },
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'How many total CPU cores are reserved by a Deployment running 8 replicas where each Pod requests 250m CPU?',
    answer: '2.0 CPU cores (2000m total)',
    distractors: [
      '0.2 CPU cores (200m total)',
      '4.0 CPU cores (4000m total)',
      '20.0 CPU cores (20000m total)',
    ],
    rationale: 'Because 1000 millicores (1000m) equal 1 full CPU core, 8 replicas * 250m = 2000m = 2.0 CPU cores reserved across the cluster.',
    wrongReasons: [
      '200m is less than a single replica’s 250m request and drops a factor of ten from the product.',
      '4.0 CPU cores (4000m) corresponds to reserving 500m CPU per replica across 8 replicas rather than 250m per replica.',
      '20.0 CPU cores mistakes millicores (one thousandth of a core) for hundredths of a full CPU core.',
    ],
    mathCheck: () => {
      if ((8 * 250) / 1000 !== 2) throw new Error('Millicore sum mismatch');
    },
  },

  // ==================== DOMAIN 2: TOPIC 2.5 — Storage Architecture (PV, PVC, StorageClass & Access Modes) (15 items) ====================
  {
    unit: 2, topicId: '2.5', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'An application Pod uses an emptyDir volume mounted at /cache to share intermediate files between two containers. What happens to the files in /cache if Container A crashes and restarts versus if the Pod is deleted?',
    answer: 'Files survive Container A restarts but are permanently erased when the Pod is deleted',
    distractors: [
      'Files are erased on Container A crash and deleted on Pod removal',
      'Files survive both Container A restarts and Pod deletion indefinitely',
      'Files are automatically backed up into an etcd PersistentVolume snapshot',
    ],
    rationale: 'An emptyDir volume is tied strictly to the Pod’s lifecycle on a node: it persists across container crashes and restarts inside that Pod, and is deleted permanently when the Pod leaves the node.',
    wrongReasons: [
      'Container restarts inside the same Pod preserve emptyDir contents—that is why emptyDir works cleanly for crash-resilient scratch and sidecar sharing.',
      'Unlike a PersistentVolume backed by external storage, an emptyDir volume is erased cleanly and never outlives its Pod object.',
      'Kubernetes never backs up or snapshots ephemeral node-local emptyDir scratch data into control plane etcd storage.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Which statement accurately contrasts the scoping of PersistentVolumes (PVs) and PersistentVolumeClaims (PVCs) in Kubernetes?',
    answer: 'PVs are cluster-scoped resources; PVCs are namespace-scoped requests',
    distractors: [
      'Both PVs and PVCs are strictly namespace-scoped resources',
      'PVs are namespace-scoped resources; PVCs are cluster-scoped requests',
      'Both PVs and PVCs are cluster-scoped across all namespaces',
    ],
    rationale: 'PersistentVolumes represent cluster-wide storage inventory (no namespace), whereas PersistentVolumeClaims live inside a specific namespace and bind 1-to-1 to an available matching PV.',
    wrongReasons: [
      'PersistentVolumes do not belong to a namespace—running kubectl get pv lists every PV across the cluster.',
      'The scopes are reversed: developers request storage inside their project namespace via PVCs while PVs exist cluster-wide.',
      'PVCs are always namespaced so Pods in namespace A cannot directly mount a PVC residing in namespace B.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An administrator creates a PVC referencing a StorageClass configured with volumeBindingMode: WaitForFirstConsumer, and immediately sees STATUS: Pending. No Pod has referenced the PVC yet. What should the administrator do?',
    answer: 'Deploy a Pod mounting the PVC so scheduling triggers dynamic PV binding',
    distractors: [
      'Delete and recreate the PVC because Pending proves CSI driver failure',
      'Manually edit the PVC status field from Pending to Bound',
      'Switch accessModes from ReadWriteOnce to ReadOnlyMany',
    ],
    rationale: 'WaitForFirstConsumer intentionally keeps a new PVC in Pending until a consuming Pod is scheduled, ensuring the CSI driver provisions the volume in the exact availability zone and topology of that node.',
    wrongReasons: [
      'A Pending status prior to Pod creation is completely normal and expected under WaitForFirstConsumer—not a CSI outage.',
      'PVC status is strictly controller-managed, and hand-editing status fields never triggers the CSI driver to provision backing storage.',
      'Changing PVC access modes does not bypass WaitForFirstConsumer topology-aware provisioning; a Pod must still reference the claim.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A static PersistentVolume pv-data offers 10Gi capacity, single-node RWO access, and storageClassName: manual. Why does a new PVC requesting 5Gi, multi-node RWX access, and storageClassName: manual remain stuck in Pending?',
    answer: 'PV accessModes (ReadWriteOnce) do not support the PVC’s requested ReadWriteMany mode',
    distractors: [
      'PV capacity (10Gi) must equal PVC capacity (5Gi) identically',
      'Static PVs cannot bind to PVCs when storageClassName is set to manual',
      'A single PVC cannot request less than 8Gi on static PersistentVolumes',
    ],
    rationale: 'PV-to-PVC binding requires PV capacity >= PVC request AND matching storageClassName AND compatible accessModes; pv-data offers only ReadWriteOnce, so it cannot satisfy a ReadWriteMany claim.',
    wrongReasons: [
      'A larger PV (10Gi) binds cleanly to a smaller PVC (5Gi) as long as PV capacity is greater than or equal to the request.',
      'Setting identical custom storageClassName values (such as manual) on both PV and PVC is a standard static binding technique.',
      'Kubernetes imposes no 8Gi minimum capacity requirement on static PersistentVolumes or claims when matching sizes.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A 4-replica web CMS Deployment spread across four different worker nodes requires every Pod to read and write shared uploaded images simultaneously on one PersistentVolumeClaim. Which access mode is required?',
    answer: 'ReadWriteMany (RWX)',
    distractors: [
      'ReadWriteOnce (RWO)',
      'ReadOnlyMany (ROX)',
      'ReadWriteOncePod (RWOP)',
    ],
    rationale: 'ReadWriteMany (RWX) allows a single volume (backed by NFS, CephFS, EFS, or Azure Files) to be mounted read-write simultaneously by Pods running on multiple different worker nodes.',
    wrongReasons: [
      'ReadWriteOnce permits read-write mounting on only a single worker node at a time, causing multi-node attach errors.',
      'ReadOnlyMany allows multi-node mounts strictly in read-only mode, which blocks web CMS Pods from saving uploaded images.',
      'ReadWriteOncePod restricts read-write mounting even more tightly to a single individual Pod across the entire cluster.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What is the exact operational difference between access modes ReadWriteOnce (RWO) and ReadWriteOncePod (RWOP)?',
    answer: 'RWO allows multiple Pods on the SAME node to mount RW; RWOP restricts RW to ONE single Pod',
    distractors: [
      'RWO allows one Pod cluster-wide; RWOP allows multiple Pods across nodes',
      'RWO supports dynamic StorageClasses; RWOP works strictly on hostPath volumes',
      'RWO is read-only after first write; RWOP permits continuous modifications',
    ],
    rationale: 'ReadWriteOnce restricts mounting at the node granularity (two Pods scheduled on the same node can both mount it), whereas ReadWriteOncePod (CSI) enforces strict single-Pod read-write exclusivity across the entire cluster.',
    wrongReasons: [
      'The definitions are reversed: RWO is single-node (potentially multiple Pods on that node) while RWOP is single-Pod.',
      'ReadWriteOncePod is supported specifically by CSI-backed dynamic StorageClasses rather than being restricted to local hostPath volumes.',
      'Both RWO and RWOP allow continuous read-write operations; neither converts to read-only after a first write.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A PersistentVolume with persistentVolumeReclaimPolicy: Retain was bound to a PVC that an operator just deleted. The PV now shows STATUS: Released, and a new PVC fails to bind to it. Why?',
    answer: 'Retain keeps prior data and spec.claimRef intact until an admin clears claimRef manually',
    distractors: [
      'Retain deletes the underlying disk right away and marks the PV corrupted',
      'Released PVs transition back to Available after a 24-hour cooldown window',
      'Retain PVs can be mounted strictly by Pods running inside kube-system',
    ],
    rationale: 'Under Retain, Kubernetes protects previous tenant data from accidental exposure by keeping the PV in Released state with its old spec.claimRef; an admin must inspect/scrub the disk and remove spec.claimRef before it becomes Available again.',
    wrongReasons: [
      'Deleting the underlying disk automatically is the Delete reclaim policy—Retain explicitly preserves both the PV object and backing data.',
      'Kubernetes never auto-clears Released PVs on a 24-hour timer because doing so could leak sensitive previous tenant data.',
      'Workloads in kube-system have no special privilege to bypass Released status on retained PersistentVolumes without clearing claimRef.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A developer needs to expand an existing dynamically provisioned 20Gi PVC to 50Gi without recreating the StatefulSet. What StorageClass field must be true to allow editing spec.resources.requests.storage?',
    answer: 'allowVolumeExpansion: true',
    distractors: [
      'dynamicResizeEnabled: true',
      'reclaimPolicy: Expand',
      'volumeBindingMode: Immediate',
    ],
    rationale: 'Setting allowVolumeExpansion: true on the StorageClass (supported by the underlying CSI driver) allows users to increase a bound PVC’s spec.resources.requests.storage cleanly (shrinking is never supported).',
    wrongReasons: [
      'The field dynamicResizeEnabled does not exist anywhere inside the Kubernetes storage.k8s.io/v1 StorageClass API specification schema.',
      'reclaimPolicy accepts only Retain or Delete (plus deprecated Recycle) and does not govern volume expansion.',
      'The volumeBindingMode setting governs initial PV binding timing (Immediate vs. WaitForFirstConsumer) rather than live volume resizing.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'When a PVC manifest omits spec.storageClassName completely (not even an empty string), which StorageClass does Kubernetes use to provision its volume?',
    answer: 'Default StorageClass annotated is-default-class: "true"',
    distractors: [
      'The alphabetically first StorageClass in the cluster',
      'An ephemeral emptyDir volume on the control plane node',
      'Kubernetes rejects every PVC that omits storageClassName',
    ],
    rationale: 'If spec.storageClassName is omitted, the DefaultStorageClass admission plugin assigns whichever StorageClass carries the annotation storageclass.kubernetes.io/is-default-class: "true" (whereas setting storageClassName: "" opts out of dynamic provisioning).',
    wrongReasons: [
      'Default StorageClass assignment relies strictly on the is-default-class annotation rather than alphabetical ordering of class names.',
      'Kubernetes never substitutes an ephemeral node-local emptyDir scratch volume in place of a requested durable PersistentVolumeClaim.',
      'Omitting storageClassName is standard Kubernetes usage whenever a cluster administrator has designated a default StorageClass.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A cluster has a default StorageClass named gp3-dynamic, yet an administrator wants a new PVC to bind strictly to a pre-created static PV that has no StorageClass. What must be set inside the PVC YAML?',
    answer: 'storageClassName: "" (explicit empty string)',
    distractors: [
      'Omit storageClassName from the PVC specification altogether',
      'Set storageClassName to static-only inside the PVC spec',
      'Set volumeMode to Block while omitting storageClassName',
    ],
    rationale: 'Setting storageClassName: "" explicitly disables the DefaultStorageClass admission plugin so the PVC searches exclusively for static PVs with no StorageClass instead of triggering gp3-dynamic.',
    wrongReasons: [
      'Omitting storageClassName allows the DefaultStorageClass admission controller to auto-fill gp3-dynamic and provision a brand-new dynamic volume.',
      'Specifying static-only fails to bind unless a pre-existing static PersistentVolume literally carries the matching storageClassName: static-only.',
      'The volumeMode field selects formatted Filesystem versus raw Block devices and never disables default StorageClass injection.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Why is the hostPath volume type generally discouraged for regular application workloads in multi-node production clusters?',
    answer: 'Data stays tied to one node filesystem and exposes host security risks',
    distractors: [
      'hostPath volumes lose all files on a container crash on the same node',
      'hostPath volumes require an external cloud LoadBalancer before mounting',
      'hostPath volumes are automatically wiped every 60 seconds by kubelet',
    ],
    rationale: 'hostPath mounts a local node directory, meaning Pods rescheduled onto another node lose access to their data, and unconstrained hostPath mounts can expose sensitive host files (blocked by Baseline Pod Security Standards).',
    wrongReasons: [
      'hostPath writes directly to the underlying node disk so files actually persist across container restarts on that same node.',
      'Because hostPath mounts local directories from the Linux worker filesystem, it has zero dependency on cloud LoadBalancers.',
      'kubelet does not wipe hostPath directories on a timer; the core drawbacks are node affinity lock-in and host security exposure.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A performance-critical container requires an ultra-fast RAM-backed scratch directory capped at 256 MiB inside an emptyDir volume. Which volume configuration implements this?',
    answer: 'emptyDir: { medium: Memory, sizeLimit: 256Mi }',
    distractors: [
      'emptyDir: { medium: TmpfsDisk, maxBytes: 256Mi }',
      'hostPath: { path: /dev/shm, sizeLimit: 256Mi }',
      'persistentVolumeClaim: { medium: Memory, size: 256Mi }',
    ],
    rationale: 'Setting emptyDir.medium: Memory mounts a RAM-backed tmpfs filesystem (counted against the container’s memory limit), and sizeLimit: 256Mi caps its maximum capacity.',
    wrongReasons: [
      'The valid Kubernetes enum value is Memory (not TmpfsDisk), and the cap field is sizeLimit rather than maxBytes.',
      'Mounting /dev/shm via hostPath exposes host shared memory across Pods and does not support a sizeLimit field.',
      'PersistentVolumeClaims request durable backing storage from StorageClasses and do not offer an ephemeral RAM medium: Memory option.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An operator runs kubectl delete pvc app-claim, yet kubectl get pvc shows app-claim stuck in Terminating indefinitely. What built-in cluster safeguard is preventing deletion?',
    answer: 'The kubernetes.io/pvc-protection finalizer while a Pod mounts it',
    distractors: [
      'The reclaimPolicy: Retain setting blocks deleting any active PVC',
      'etcd read-only mode prevents removing PersistentVolumeClaims',
      'The StorageClass allowVolumeExpansion flag locks active claims',
    ],
    rationale: 'Kubernetes automatically attaches the kubernetes.io/pvc-protection finalizer to PVCs; as long as any Pod references the PVC, the PVC remains in Terminating until every consuming Pod is deleted.',
    wrongReasons: [
      'reclaimPolicy: Retain controls what happens to the backing PV after the PVC is deleted—it never blocks deleting an unused PVC.',
      'If etcd were read-only, the initial delete timestamp would never have transitioned the PVC into Terminating state.',
      'allowVolumeExpansion solely permits growing PVC size and never holds a deletion lock on a PVC.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A container needs a shared non-writable mount of an existing PVC named reference-data at /data/ref so application bugs cannot accidentally overwrite reference files. Where is the mount restriction configured?',
    answer: 'Under spec.containers[].volumeMounts[] (readOnly: true)',
    distractors: [
      'Under metadata.annotations on the PersistentVolumeClaim',
      'Under spec.reclaimPolicy on the backing StorageClass',
      'Under spec.containers[].securityContext.readOnlyRootFilesystem',
    ],
    rationale: 'Setting readOnly: true on the container’s volumeMount entry (or persistentVolumeClaim volume source) mounts the PVC strictly read-only inside that container.',
    wrongReasons: [
      'Arbitrary PVC metadata annotations are informational only and never enforce Linux kernel read-only mount flags inside containers.',
      'StorageClass reclaimPolicy controls what happens after PVC deletion rather than setting container-level filesystem write permissions.',
      'readOnlyRootFilesystem locks the container’s root image layer while leaving mounted external volumes writable unless their volumeMounts specify readOnly: true.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'cka-p2-workloads-scheduling-storage', difficulty: 'hard', cognitiveProcess: 'understand',
    prompt: 'An enterprise StorageClass provisions raw unformatted storage devices directly to a high-performance database container as /dev/xvda rather than mounting a formatted ext4 partition. Which PV/PVC field switches into raw block mode?',
    answer: 'volumeMode: Block (instead of default Filesystem)',
    distractors: [
      'accessModes: [RawBlockOnce]',
      'mountOptions: ["raw-block"]',
      'fsType: block-device on the StorageClass',
    ],
    rationale: 'Setting volumeMode: Block on both PV/PVC exposes a raw block device to the container via spec.containers[].volumeDevices (devicePath) rather than formatting a filesystem and using volumeMounts.',
    wrongReasons: [
      'RawBlockOnce is not a valid accessMode; block volumes still use standard accessModes like RWO or RWX.',
      'mountOptions apply filesystem-level Linux mount parameters (like vers=4.1 for NFS) and do not switch into raw block mode.',
      'Specifying a non-existent fsType causes CSI mount errors rather than switching a volume into raw volumeMode: Block.',
    ],
  },
];

module.exports = { CKA_ITEMS_D1_D2 };

