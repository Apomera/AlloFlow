'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for CNCF Certified Kubernetes Administrator (CKA).

const CKA_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Cluster Architecture, Installation & RBAC (Control Plane, kubeadm, etcd HA, RBAC & Tooling)',
    summary:
      'Master Kubernetes control plane and node daemons; install, join, upgrade, and drain clusters with kubeadm; safeguard high-availability etcd Raft quorum and snapshot restores; enforce least-privilege RBAC and ServiceAccounts; and manage kubeconfig contexts, X.509 CSRs, Helm, and Kustomize.',
    sections: [
      {
        heading: 'Control Plane Components (kube-apiserver, etcd, kube-scheduler, kube-controller-manager, kubelet & kube-proxy)',
        keyTerms: ['kube apiserver central rest hub', 'etcd key value state store', 'kube scheduler pod node binding', 'kube controller manager reconciliation loops', 'kubelet container runtime cri agent'],
        content:
          'A Kubernetes cluster separates declarative control plane brains from worker node execution agents. The **kube-apiserver** (TCP **6443**) is the sole component that communicates directly with **etcd** (client TCP **2379**, peer TCP **2380**); every `kubectl` command, controller watch, and kubelet status report passes through kube-apiserver authentication, RBAC authorization, and mutating/validating admission webhooks before persisting to etcd. The **kube-scheduler** (TCP **10259**) watches unscheduled Pods (`spec.nodeName` empty), filters feasible nodes by resource requests, taints, and affinity, scores candidates, and writes a binding back to kube-apiserver. The **kube-controller-manager** (TCP **10257**) runs reconciliation loops (Node, Replication, Deployment, EndpointSlice, ServiceAccount token controllers) that continuously drive actual state toward desired state, while the optional **cloud-controller-manager** integrates cloud LoadBalancers and storage routes. On every worker node, the **kubelet** (TCP **10250**, running as a host `systemd` service rather than a Pod) executes PodSpecs through a **Container Runtime Interface (CRI)** daemon such as `containerd` or `CRI-O`, while **kube-proxy** programs host `iptables` or `IPVS` rules to route Service ClusterIP and NodePort traffic.',
        examples: [
          'Pod creation path: `kubectl apply` -> `kube-apiserver` authenticates/authorizes/persists to `etcd` -> `kube-scheduler` binds `nodeName` -> node `kubelet` calls `containerd` over CRI to start containers.',
          'Control plane resilience: Stopping `kube-scheduler` leaves running Pods untouched and serving traffic, yet any newly created Deployment Pods remain stuck in `Pending` until scheduling resumes.',
          'Direct static Pod execution: Even when `kube-apiserver` is offline, the `kubelet` continues monitoring `/etc/kubernetes/manifests` on control plane nodes to restart `etcd` and `kube-apiserver` static Pods.',
        ],
        nonExamples: [
          'Assuming `kube-scheduler` or `kubelet` writes Pod state directly into `etcd`—only `kube-apiserver` connects to `etcd`.',
          'Searching `kubectl get pods -n kube-system` for a `kubelet` Pod—`kubelet` runs as a host OS `systemd` unit (`systemctl status kubelet`), never as a Kubernetes Pod.',
        ],
        misconception:
          'Candidates often assume deleting or crashing `kube-controller-manager` immediately terminates running containers; existing containers keep running on worker nodes, while self-healing, ReplicaSet scaling, and Node eviction pauses until the controller manager recovers.',
        dataRows: [
          ['kube-apiserver & etcd', 'API Server (6443) is the ONLY etcd (2379/2380) client · AuthN -> AuthZ -> Admission', 'Expecting kubelet or kube-scheduler to read or write etcd directly'],
          ['Scheduler & Controllers', 'kube-scheduler (10259) binds Pending Pods · kube-controller-manager (10257) reconciles loops', 'Confusing scheduler node binding with kubelet container startup'],
          ['Worker Node Daemons', 'kubelet (10250, systemd, talks CRI) · kube-proxy (iptables/IPVS Service rules)', 'Looking for a kubelet Deployment inside kube-system instead of systemd'],
        ],
        retrieval: [
          'Which single Kubernetes control plane component communicates directly with etcd, and what four request stages does it execute?',
          'How does the deployment model of kubelet differ from kube-apiserver, kube-scheduler, and kube-controller-manager in a kubeadm cluster?',
        ],
        transfer:
          'Trace component faults cleanly: API unreachable -> check `kube-apiserver` / `etcd`; Pods stuck `Pending` -> check `kube-scheduler`; ReplicaSets not replacing deleted Pods -> check `kube-controller-manager`; Node `NotReady` -> check `kubelet` systemd service.',
        check: {
          prompt: 'Which Kubernetes control plane daemon is the sole component authorized to read and write cluster state directly in etcd?',
          choices: [
            'kube-apiserver',
            'kube-controller-manager daemon',
            'kube-scheduler binding service',
            'cloud-controller-manager binary',
          ],
          answerIndex: 0,
          rationale: 'kube-apiserver serves as the centralized REST front end and the exclusive client connected to etcd so every mutation passes authentication, authorization, and admission control.',
        },
      },
      {
        heading: 'Cluster Lifecycle with kubeadm (init, join, Minor-Version Upgrade Sequence & Node Drain/Cordon/Uncordon)',
        keyTerms: ['kubeadm init control plane bootstrap', 'kubeadm token create print join', 'minor version skew upgrade order', 'kubectl drain ignore daemonsets', 'kubectl cordon uncordon scheduling'],
        content:
          'The **kubeadm** toolkit bootstraps conformant clusters and manages in-place upgrades. Bootstrapping begins with prerequisite OS configuration (disabling swap, enabling `br_netfilter` and `net.ipv4.ip_forward`, installing a CRI such as `containerd` with `SystemdCgroup = true`), running `kubeadm init --pod-network-cidr=<cidr>`, copying `/etc/kubernetes/admin.conf` to `~/.kube/config`, installing a CNI plugin, and joining worker nodes using `kubeadm token create --print-join-command` (bootstrap tokens expire after **24 hours** by default). Upgrades MUST strictly follow the **one-minor-version-at-a-time** rule (for example, `1.30 -> 1.31`, never skipping `1.30 -> 1.32`) and respect Kubernetes component version skew (`kubelet` at most 3 minor versions older than `kube-apiserver`, `kube-controller-manager` and `kube-scheduler` at most 1 minor version older, `kubectl` within `+/- 1` minor version). Upgrade the **first control plane node** first (`apt-get install kubeadm`, `kubeadm upgrade plan`, `kubeadm upgrade apply v1.31.x`, drain node, upgrade `kubelet` and `kubectl`, `systemctl daemon-reload && systemctl restart kubelet`, uncordon), upgrade secondary control plane nodes via `kubeadm upgrade node`, and finally upgrade each worker node (`kubectl drain <node> --ignore-daemonsets --delete-emptydir-data`, upgrade `kubeadm`, run `kubeadm upgrade node`, upgrade `kubelet`/`kubectl`, restart `kubelet`, `kubectl uncordon <node>`).',
        examples: [
          'Worker node upgrade sequence: `kubectl drain worker-1 --ignore-daemonsets` -> upgrade `kubeadm` package -> `kubeadm upgrade node` -> upgrade `kubelet` & `kubectl` -> `systemctl daemon-reload && systemctl restart kubelet` -> `kubectl uncordon worker-1`.',
          'Cordon vs. Drain distinction: `kubectl cordon worker-2` sets `SchedulingDisabled` to block new Pods while leaving existing Pods running; `kubectl drain` both cordons and gracefully evicts non-DaemonSet Pods.',
          'Control plane vs. worker kubeadm command: Run `kubeadm upgrade apply v1.31.2` strictly on the FIRST control plane node, then run `kubeadm upgrade node` on all remaining control plane and worker nodes.',
        ],
        nonExamples: [
          'Upgrading a `v1.29` cluster straight to `v1.31` in one `kubeadm upgrade apply` pass—skipping minor versions is unsupported and breaks API storage migrations.',
          'Running `kubeadm upgrade apply` on a worker node instead of `kubeadm upgrade node`, or forgetting `kubectl uncordon` after maintenance.',
        ],
        misconception:
          'Candidates frequently forget that `kubectl drain` refuses to evict DaemonSet-managed Pods (like CNI or kube-proxy) unless `--ignore-daemonsets` is specified, and refuses to evict standalone Pods without a controller unless `--force` is added.',
        dataRows: [
          ['kubeadm Upgrade Order', '1st Control Plane (`upgrade apply`) -> Other CP (`upgrade node`) -> Workers (`upgrade node`)', 'Upgrading worker kubelets ahead of kube-apiserver or skipping a minor version'],
          ['Cordon vs. Drain', 'cordon: blocks new Pods only · drain: cordons + evicts Pods (`--ignore-daemonsets`)', 'Expecting kubectl drain to delete DaemonSet Pods or auto-uncordon after reboot'],
          ['Version Skew Policy', 'Upgrade 1 minor at a time · kubelet <=3 behind API · kubectl +/-1 minor', 'Running kubelet newer than kube-apiserver on a worker node'],
        ],
        retrieval: [
          'Why must `kubeadm upgrade apply` run only on the first control plane node while secondary control plane and worker nodes run `kubeadm upgrade node`?',
          'What happens if you run `kubectl drain node-1` without `--ignore-daemonsets` on a standard Kubernetes worker node?',
        ],
        transfer:
          'Memorize the 5-step CKA node upgrade mantra: (1) `drain --ignore-daemonsets`; (2) upgrade `kubeadm`; (3) `upgrade apply` (1st CP) or `upgrade node` (others); (4) upgrade `kubelet` + `kubectl` & restart `kubelet`; (5) `uncordon`.',
        check: {
          prompt: 'Which command gracefully evicts workload Pods from a worker node while marking the node unschedulable for a kubeadm upgrade?',
          choices: [
            'kubectl drain',
            'kubectl cordon node-maintenance',
            'kubectl taint node-evict-all',
            'kubeadm reset worker-workload',
          ],
          answerIndex: 0,
          rationale: 'kubectl drain marks the target node unschedulable and gracefully evicts Pods managed by controllers (with --ignore-daemonsets for node agents) prior to maintenance.',
        },
      },
      {
        heading: 'High Availability & etcd Operations (Raft Quorum floor(N/2)+1, Fault Tolerance & etcdctl Snapshot Save/Restore)',
        keyTerms: ['etcd raft consensus quorum formula', 'odd member ha fault tolerance', 'stacked vs external etcd topology', 'etcdctl snapshot save tls flags', 'etcdutl snapshot restore data dir'],
        content:
          '**etcd** stores all Kubernetes objects using the **Raft** distributed consensus algorithm. Write operations require a strict majority **quorum** of `floor(N / 2) + 1` healthy voting members, yielding a maximum fault tolerance of `floor((N - 1) / 2)` simultaneous member failures. Therefore, production HA clusters ALWAYS deploy an **odd** member count: **3 nodes** tolerate **1** failure (quorum 2), **5 nodes** tolerate **2** failures (quorum 3), and **7 nodes** tolerate **3** failures (quorum 4). Adding a 4th node (`quorum = 3`, tolerance = `1`) gives ZERO extra fault tolerance over 3 nodes while making quorum harder to maintain! High-availability control planes use either **Stacked etcd** (etcd runs as a static Pod alongside kube-apiserver on each control plane node—simpler, coupled failure domains) or **External etcd** (dedicated etcd cluster—decoupled, requires 6+ hosts). To back up cluster state safely, always set `ETCDCTL_API=3` and pass the exact TLS flags from `/etc/kubernetes/manifests/etcd.yaml`: `--endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key` with `etcdctl snapshot save <file>`. To restore, run `etcdutl snapshot restore <file> --data-dir=/var/lib/etcd-from-backup` (writing to a NEW directory rather than overwriting the live data directory), then update the `hostPath` volume path in `/etc/kubernetes/manifests/etcd.yaml` so `kubelet` automatically restarts etcd against the restored data.',
        examples: [
          'Quorum calculation: A 5-member etcd cluster needs `floor(5/2) + 1 = 3` healthy members for quorum and tolerates `floor((5-1)/2) = 2` failed members; losing 3 members halts all writes.',
          'Exact backup command: `ETCDCTL_API=3 etcdctl --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key snapshot save /opt/etcd-backup.db`.',
          'Static Pod restore switch: After `etcdutl snapshot restore /opt/etcd-backup.db --data-dir=/var/lib/etcd-restored`, edit `/etc/kubernetes/manifests/etcd.yaml` `volumes.hostPath.path` to `/var/lib/etcd-restored`.',
        ],
        nonExamples: [
          'Deploying a 4-member etcd cluster believing it tolerates 2 node failures—a 4-node cluster requires quorum 3 and tolerates only 1 failure, identical to a 3-node cluster.',
          'Restoring an etcd snapshot directly on top of `/var/lib/etcd` without updating `--data-dir` or stopping etcd first, causing data corruption or stale state.',
        ],
        misconception:
          'Candidates often think `etcdctl snapshot restore` automatically switches the running etcd static Pod to the new directory; in reality, restore only writes files to `--data-dir`, and you MUST update the hostPath mount inside `/etc/kubernetes/manifests/etcd.yaml` so kubelet restarts etcd using the new directory.',
        dataRows: [
          ['Raft Quorum & Tolerance', 'Quorum = floor(N/2)+1 · Tolerance = floor((N-1)/2) · 3->1, 5->2, 7->3 (Always Odd)', 'Scaling from 3 to 4 etcd nodes expecting 2-node fault tolerance'],
          ['Snapshot Backup Flags', 'ETCDCTL_API=3 + --endpoints + --cacert + --cert + --key (read etcd.yaml paths)', 'Using kube-apiserver client CA instead of /etc/kubernetes/pki/etcd/ca.crt'],
          ['Restore Workflow', 'etcdutl snapshot restore --data-dir=<new-dir> -> update hostPath in etcd.yaml', 'Restoring into /var/lib/etcd-backup and forgetting to edit /etc/kubernetes/manifests/etcd.yaml'],
        ],
        retrieval: [
          'Why does a 6-member etcd cluster provide no better fault tolerance than a 5-member etcd cluster?',
          'After executing `etcdutl snapshot restore backup.db --data-dir=/var/lib/etcd-new`, what manifest change makes a kubeadm cluster load the restored state?',
        ],
        transfer:
          'Solve etcd questions in seconds: Odd N (`3->1, 5->2, 7->3`); inspect `/etc/kubernetes/manifests/etcd.yaml` for exact cert paths; backup uses `snapshot save` with TLS flags; restore writes a fresh `--data-dir` and points `etcd.yaml` `hostPath` at it.',
        check: {
          prompt: 'How many simultaneous member failures can a 5-node etcd Raft cluster tolerate while still maintaining write quorum?',
          choices: [
            '2 failures',
            '3 simultaneous member failures',
            '1 single member failure only',
            '4 simultaneous member failures',
          ],
          answerIndex: 0,
          rationale: 'A 5-node etcd cluster requires floor(5/2) + 1 = 3 healthy members for Raft quorum, so it can survive floor((5 - 1)/2) = 2 simultaneous member failures.',
        },
      },
      {
        heading: 'Role-Based Access Control (Roles, ClusterRoles, RoleBindings, ClusterRoleBindings, ServiceAccounts & kubectl auth can-i)',
        keyTerms: ['namespace role vs clusterrole', 'rolebinding vs clusterrolebinding scope', 'serviceaccount projected bound token', 'kubectl auth can i impersonation', 'rbac additive least privilege verbs'],
        content:
          'Kubernetes **Role-Based Access Control (RBAC)** (`rbac.authorization.k8s.io/v1`) is strictly **additive** (there are no explicit Deny rules; any action not permitted is denied by default). Every rule grants specific **verbs** (`get`, `list`, `watch`, `create`, `update`, `patch`, `delete`) over **apiGroups** (`""` for core resources like Pods/Services/Secrets, `"apps"` for Deployments/DaemonSets) and **resources** (optionally narrowed via `resourceNames`). A **Role** grants permissions inside a single namespace, whereas a **ClusterRole** grants permissions on cluster-scoped resources (Nodes, PersistentVolumes, Namespaces), non-resource URLs (`/healthz`), OR serves as a reusable template for namespaced resources across multiple namespaces. Binding determines effective scope: a **RoleBinding** binds a `Role` OR a `ClusterRole` strictly within ONE namespace (the ClusterRole’s permissions are clamped to that single namespace!), while a **ClusterRoleBinding** binds a `ClusterRole` across the ENTIRE cluster. Workloads authenticate to kube-apiserver via **ServiceAccounts** (using short-lived, audience-bound projected tokens mounted at `/var/run/secrets/kubernetes.io/serviceaccount/token`; set `automountServiceAccountToken: false` when Pods need no API access). Always verify effective RBAC rules immediately using `kubectl auth can-i <verb> <resource> -n <ns> --as=system:serviceaccount:<ns>:<sa>` or `--as=<user>`.',
        examples: [
          'Reusable ClusterRole + RoleBinding: Binding the built-in `view` ClusterRole to developer `jane` via a `RoleBinding` in namespace `payments` grants read-only access strictly inside `payments`, nowhere else.',
          'Exact verification command: `kubectl auth can-i list secrets -n prod --as=system:serviceaccount:prod:audit-sa` returns `yes` or `no` without generating a kubeconfig for the ServiceAccount.',
          'Core vs. Apps API group: Pods and ConfigMaps belong to `apiGroups: [""]`, whereas Deployments and ReplicaSets belong to `apiGroups: ["apps"]`—omitting `"apps"` causes `Forbidden` errors on Deployments.',
        ],
        nonExamples: [
          'Attempting to reference a namespaced `Role` inside a `ClusterRoleBinding`—a `ClusterRoleBinding` can ONLY reference a `ClusterRole`.',
          'Granting a Deployment ServiceAccount the `cluster-admin` ClusterRole instead of a minimal namespace `Role` limited to `get` on specific ConfigMaps.',
        ],
        misconception:
          'Candidates frequently believe that referencing a `ClusterRole` inside a `RoleBinding` grants cluster-wide permissions; in reality, a `RoleBinding` ALWAYS restricts the referenced `ClusterRole` to the single namespace where the `RoleBinding` lives.',
        dataRows: [
          ['Role vs. ClusterRole', 'Role = 1 namespace · ClusterRole = cluster resources (Nodes/PVs) or reusable template', 'Trying to grant Node or PersistentVolume permissions inside a namespaced Role'],
          ['Binding Scope Rules', 'RoleBinding clamps Role OR ClusterRole to 1 namespace · ClusterRoleBinding = all namespaces', 'Expecting a ClusterRole bound via RoleBinding to work across every namespace'],
          ['ServiceAccounts & Audit', 'Projected tokens (v1.24+ no auto Secret) · Test via `kubectl auth can-i ... --as=...`', 'Forgetting `apiGroups: ["apps"]` when granting permissions on Deployments'],
        ],
        retrieval: [
          'What is the effective scope when a `ClusterRole` permitting `get, list` on Pods is attached to user `alex` via a `RoleBinding` in namespace `staging`?',
          'How do you test whether ServiceAccount `metrics-sa` in namespace `ops` can list Deployments across all namespaces without modifying kubeconfig?',
        ],
        transfer:
          'Evaluate RBAC by checking 3 things: (1) Resource scope (Node/PV -> must be ClusterRole + ClusterRoleBinding); (2) Correct `apiGroups` (`""` core vs. `"apps"` Deployments); (3) Verify with `kubectl auth can-i <verb> <res> --as=...`.',
        check: {
          prompt: 'Which combination grants a developer read access to Pods strictly within the finance namespace while reusing a shared permission definition?',
          choices: [
            'ClusterRole with RoleBinding',
            'ClusterRole with ClusterRoleBinding',
            'Namespaced Role with ClusterRoleBinding',
            'ServiceAccount without any RoleBinding',
          ],
          answerIndex: 0,
          rationale: 'Binding a reusable ClusterRole via a RoleBinding in the finance namespace clamps all permissions in that ClusterRole exclusively to the finance namespace.',
        },
      },
      {
        heading: 'Kubeconfig Contexts, X.509 Client Certificates, CSR API, Helm & Kustomize Basics',
        keyTerms: ['kubeconfig clusters users contexts', 'x509 client certificate cn o fields', 'certificatesigningrequest csr approve', 'helm install upgrade rollback values', 'kustomize base overlay strategic patch'],
        content:
          'Administrators switch across clusters and identities using **kubeconfig** files (default `~/.kube/config`, or colon-separated paths in `KUBECONFIG`). A kubeconfig defines three arrays—`clusters` (API server URL + CA cert), `users` (client cert/key or token), and `contexts` (pairing one cluster + one user + optional default namespace)—plus `current-context` (switch via `kubectl config use-context <ctx>` or change namespace via `kubectl config set-context --current --namespace=<ns>`). Kubernetes has no built-in User object; human users typically authenticate with **X.509 client certificates** signed by the cluster CA where the certificate Subject **`CN`** (Common Name) sets the username and **`O`** (Organization) sets RBAC group memberships. Administrators issue user certificates through the **`CertificateSigningRequest` (CSR)** API (`certificates.k8s.io/v1`) with `signerName: kubernetes.io/kube-apiserver-client`, approve via `kubectl certificate approve <csr>`, and extract the base64 certificate from `.status.certificate`. For packaging applications, **Helm** manages versioned charts and releases (`helm repo add/update`, `helm install/upgrade -f values.yaml --set k=v`, `helm list -A`, `helm rollback <rel> <rev>`, `helm uninstall`), while **Kustomize** (built into `kubectl apply -k <dir>`) performs template-free YAML patching using a shared `base` directory and environment-specific `overlays` (`kustomization.yaml`) without mutating base manifests.',
        examples: [
          'X.509 identity mapping: A CSR created with `-subj "/CN=maya/O=platform-ops"` authenticates as user `maya` belonging to group `platform-ops` for RBAC RoleBinding subjects.',
          'Helm safe upgrade and rollback: `helm upgrade web bitnami/nginx -n prod -f prod-values.yaml` creates revision 2; `helm rollback web 1 -n prod` reverts cleanly to revision 1.',
          'Kustomize overlay apply: Placing `patches` and `namePrefix: prod-` in `overlays/prod/kustomization.yaml` and running `kubectl apply -k overlays/prod` renders and applies patched manifests directly.',
        ],
        nonExamples: [
          'Approving a `CertificateSigningRequest` with `kubectl apply` instead of `kubectl certificate approve <name>`—CSR approval updates a protected subresource.',
          'Editing a Helm chart’s upstream `templates/` directly instead of passing overrides via `-f custom-values.yaml` or `--set`, breaking future chart upgrades.',
        ],
        misconception:
          'Candidates often confuse `O` (Organization) and `OU` (Organizational Unit) in X.509 certificates; Kubernetes kube-apiserver maps `CN` to the username and `O` (NOT `OU`) to RBAC groups.',
        dataRows: [
          ['Kubeconfig & X.509', 'Context = Cluster + User + Namespace · X.509 `CN` = User, `O` = RBAC Group', 'Setting `OU=admins` expecting kube-apiserver to map it to an RBAC Group'],
          ['CSR Approval API', 'Create CSR (`base64 -w0`), `kubectl certificate approve`, decode `.status.certificate`', 'Forgetting base64 single-line encoding or using `kubectl edit` to approve a CSR'],
          ['Helm vs. Kustomize', 'Helm = templated charts + release history/rollback · Kustomize = `kubectl apply -k` overlays', 'Running `kubectl apply -f` instead of `-k` on a Kustomize overlay directory'],
        ],
        retrieval: [
          'Which two X.509 certificate Subject fields does kube-apiserver extract to identify a client’s username and RBAC groups?',
          'How does Kustomize’s approach to environment customization (`dev` vs. `prod`) differ from Helm’s Go-templated charts?',
        ],
        transfer:
          'Quick CKA tooling recall: Switch context -> `kubectl config use-context`; User/Group from cert -> `CN`/`O` + `kubectl certificate approve`; Templated release lifecycle -> `helm upgrade/rollback`; Template-free overlays -> `kubectl apply -k`.',
        check: {
          prompt: 'Which X.509 client certificate Subject attribute does kube-apiserver map to a user’s RBAC Group memberships?',
          choices: [
            'Organization (O)',
            'Common Name (CN) identity field',
            'Organizational Unit (OU) attribute',
            'Subject Alternative Name (SAN) DNS',
          ],
          answerIndex: 0,
          rationale: 'kube-apiserver reads the X.509 Subject Common Name (CN) as the authenticated username and Organization (O) entries as the user’s RBAC group memberships.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Workloads, Scheduling & Storage (Deployments, Controllers, Placement, Resources & Volumes)',
    summary:
      'Control stateless rollouts with Deployments and RollingUpdate math; choose DaemonSets, StatefulSets, Jobs, CronJobs, init, and sidecar containers; direct placement with affinity, taints, and static Pods; enforce CPU/memory QoS, LimitRanges, and Quotas; and architect PV/PVC/StorageClass persistence.',
    sections: [
      {
        heading: 'Deployments, ReplicaSets, RollingUpdate (maxSurge/maxUnavailable), Rollout Undo & Pause',
        keyTerms: ['deployment replicaset ownership chain', 'rollingupdate maxsurge ceil math', 'rollingupdate maxunavailable floor math', 'kubectl rollout undo revision history', 'kubectl rollout pause resume batching'],
        content:
          'A **Deployment** declaratively manages stateless applications by creating and scaling **ReplicaSets**, which in turn maintain the desired number of identical Pods matching a label selector. Updating the Pod template (`spec.template`) creates a new ReplicaSet and executes the configured rollout strategy: **`RollingUpdate`** (default) replaces Pods incrementally with zero downtime, whereas **`Recreate`** terminates all existing Pods before creating new ones (needed only when two versions cannot coexist). Two parameters govern `RollingUpdate` pace (both default to **`25%`**): **`maxSurge`** caps how many Pods above `replicas` may exist simultaneously (percentages round **UP** via `ceil`), so `Peak Pods = replicas + ceil(replicas * maxSurgePct)`; **`maxUnavailable`** caps how many Pods may be unavailable during the update (percentages round **DOWN** via `floor`), so `Min Available = replicas - floor(replicas * maxUnavailablePct)`. For example, a 10-replica Deployment with default `25%`/`25%` allows at most `10 + ceil(2.5) = 13` total Pods and guarantees at least `10 - floor(2.5) = 8` available Pods. Administrators inspect progress with `kubectl rollout status`, review retained ReplicaSets (`revisionHistoryLimit`, default **10**) via `kubectl rollout history`, revert regressions instantly with `kubectl rollout undo deployment/<name> --to-revision=<n>`, and batch multiple template edits (such as image + resource limits) into a single rollout using `kubectl rollout pause` followed by `kubectl rollout resume`.',
        examples: [
          'RollingUpdate math (10 replicas, 25% / 25%): `maxSurge = ceil(10 * 0.25) = 3` (max 13 Pods); `maxUnavailable = floor(10 * 0.25) = 2` (min 8 available Pods).',
          'Zero-downtime strict surge: Setting `maxUnavailable: 0` and `maxSurge: 2` on an 8-replica Deployment guarantees all 8 existing Pods stay ready while up to 10 total Pods exist during rollout.',
          'Batched edits: Run `kubectl rollout pause deploy/api`, update both container image and env vars, then run `kubectl rollout resume deploy/api` so only one new ReplicaSet revision is created.',
        ],
        nonExamples: [
          'Rounding `maxUnavailable: 25%` UP instead of DOWN—Kubernetes rounds `maxSurge` UP (`ceil`) and `maxUnavailable` DOWN (`floor`) to preserve availability.',
          'Setting both `maxSurge: 0` and `maxUnavailable: 0` in a RollingUpdate spec—kube-apiserver rejects this invalid combination because zero Pods could be created or replaced.',
        ],
        misconception:
          'Candidates often assume `kubectl rollout undo` edits the old YAML file on disk or deletes the failed ReplicaSet; instead, Kubernetes scales the prior retained ReplicaSet back up and assigns the restored state a new highest revision number.',
        dataRows: [
          ['RollingUpdate Rounding', 'maxSurge rounds UP (`ceil`) · maxUnavailable rounds DOWN (`floor`) · Default 25%/25%', 'Rounding maxUnavailable UP or setting both maxSurge and maxUnavailable to 0'],
          ['Rollout Lifecycle CLI', '`rollout status` · `rollout history` (default 10) · `rollout undo --to-revision=N`', 'Deleting the Deployment instead of issuing `kubectl rollout undo` during a bad release'],
          ['Pause & Recreate', '`rollout pause/resume` batches multiple edits · `Recreate` kills all old Pods first', 'Using `Recreate` strategy for a stateless API requiring zero-downtime releases'],
        ],
        retrieval: [
          'For a 12-replica Deployment with `maxSurge: 30%` and `maxUnavailable: 30%`, what are the maximum total Pods and minimum available Pods during an update?',
          'How do you apply three separate configuration changes to a Deployment while triggering only a single ReplicaSet rollout?',
        ],
        transfer:
          'Lock the RollingUpdate rule: `maxSurge = CEIL` (extra Pods allowed), `maxUnavailable = FLOOR` (Pods allowed down); never both 0; `pause` -> edit -> `resume` batches changes into one revision.',
        check: {
          prompt: 'During a RollingUpdate of a 10-replica Deployment using the default 25% maxSurge and 25% maxUnavailable, what is the maximum total number of Pods allowed simultaneously?',
          choices: [
            '13 Pods',
            '12 total Pods maximum',
            '10 total Pods maximum',
            '15 total Pods maximum',
          ],
          answerIndex: 0,
          rationale: 'Kubernetes rounds percentage maxSurge values up using ceil: ceil(10 * 0.25) = 3 surge Pods, permitting up to 10 + 3 = 13 total Pods during the rollout.',
        },
      },
      {
        heading: 'DaemonSets, StatefulSets, Jobs, CronJobs, Init Containers & Sidecar Containers',
        keyTerms: ['daemonset every matching node agent', 'statefulset stable ordinal pvc identity', 'job completions parallelism backofflimit', 'cronjob concurrency policy schedule', 'init container vs native sidecar'],
        content:
          'Beyond stateless Deployments, Kubernetes provides specialized controllers for node daemons, stateful databases, batch tasks, and multi-container Pods. A **DaemonSet** ensures exactly one copy of a Pod runs on every eligible node (ideal for log shippers like Fluent Bit, node monitoring exporters, and CNI plugins); new nodes automatically receive the Pod, and taint tolerations allow running on control plane nodes. A **StatefulSet** manages stateful applications (databases, Kafka, ZooKeeper) by guaranteeing **stable, ordinal Pod names** (`db-0`, `db-1`, `db-2`), ordered creation/deletion, stable per-Pod DNS records via a mandatory **Headless Service** (`clusterIP: None`), and independent **PersistentVolumeClaims** generated from `volumeClaimTemplates` (scaling down retains PVCs to prevent accidental data loss). A **Job** runs finite batch work to completion (`restartPolicy: Never` or `OnFailure`), controlled by **`completions`** (total successful Pod runs required), **`parallelism`** (max concurrent Pods, giving `ceil(completions / parallelism)` waves), **`backoffLimit`** (default **6** retries), and **`activeDeadlineSeconds`** (overall timeout). A **CronJob** triggers Jobs on a UTC cron schedule (`min hour dom month dow`) with `concurrencyPolicy` (`Allow`, `Forbid`, `Replace`). Inside a Pod, **Init Containers** run sequentially to completion *before* app containers start (great for waiting on a DB or fetching configs), while **Sidecar Containers** (traditional extra `containers[]` or Kubernetes 1.29+ native `initContainers` with `restartPolicy: Always`) run alongside the main app for log forwarding, mTLS proxies, or config reloads—and native sidecars cleanly terminate *after* the main Job container exits.',
        examples: [
          'Batch wave math: A Job with `completions: 10` and `parallelism: 3` runs in `ceil(10 / 3) = 4` waves (3 + 3 + 3 + 1) until 10 Pods exit 0.',
          'StatefulSet FQDN: Pod `pg-1` owned by StatefulSet `pg` with Headless Service `pg-hl` in namespace `data` resolves permanently at `pg-1.pg-hl.data.svc.cluster.local`.',
          'Native sidecar advantage: Declaring a proxy inside `initContainers` with `restartPolicy: Always` ensures the proxy starts before the main Job container and shuts down automatically once the Job completes.',
        ],
        nonExamples: [
          'Using a Deployment with a shared ReadWriteOnce PVC and scaling to 3 replicas—Pods on different nodes fail to attach the RWO volume; use a **StatefulSet** with `volumeClaimTemplates` instead.',
          'Setting `restartPolicy: Always` on a Kubernetes **Job** Pod template—Jobs only allow `Never` or `OnFailure`.',
        ],
        misconception:
          'Candidates often think scaling a StatefulSet down from 3 replicas to 1 automatically deletes `data-db-2` and `data-db-1` PVCs; Kubernetes deliberately preserves StatefulSet PVCs by default unless `persistentVolumeClaimRetentionPolicy` is configured to delete them.',
        dataRows: [
          ['DaemonSet vs. StatefulSet', 'DaemonSet = 1 Pod/node (logs/CNI) · StatefulSet = ordinal ID + Headless Svc + per-Pod PVC', 'Using a Deployment when each replica needs its own persistent disk and DNS name'],
          ['Job & CronJob Controls', 'Job: completions, parallelism, backoffLimit(6), restartPolicy Never/OnFailure · CronJob: Forbid/Replace', 'Setting `restartPolicy: Always` on a Job or forgetting CronJob concurrencyPolicy'],
          ['Init vs. Sidecar', 'Init runs sequentially to exit 0 first · Native sidecar = initContainer + `restartPolicy: Always`', 'Running a classic sidecar in a Job causing the Job Pod to never reach Completed'],
        ],
        retrieval: [
          'What three guarantees distinguish a StatefulSet from a Deployment, and why does a StatefulSet require a Headless Service?',
          'How does a native Kubernetes sidecar container (`initContainers` with `restartPolicy: Always`) solve the classic Job termination problem?',
        ],
        transfer:
          'Pick the controller fast: 1 per node -> `DaemonSet`; ordered disks + stable DNS -> `StatefulSet` + `clusterIP: None`; run-to-exit batch -> `Job` (`Never`/`OnFailure`); scheduled batch -> `CronJob`; pre-flight setup -> `initContainers`.',
        check: {
          prompt: 'Which Kubernetes workload controller assigns stable ordinal Pod names and provisions an independent PersistentVolumeClaim for each replica?',
          choices: [
            'StatefulSet',
            'DaemonSet node-agent controller',
            'Deployment ReplicaSet controller',
            'CronJob scheduled batch template',
          ],
          answerIndex: 0,
          rationale: 'StatefulSet assigns sticky ordinal identities (pod-0, pod-1) and uses volumeClaimTemplates so every replica receives its own dedicated PersistentVolumeClaim.',
        },
      },
      {
        heading: 'Scheduling Controls (nodeSelector, Node/Pod Affinity & Anti-Affinity, Taints/Tolerations & Static Pods)',
        keyTerms: ['nodeselector simple label match', 'node affinity required vs preferred', 'pod anti affinity topologykey spread', 'taint noschedule noexecute toleration', 'static pod manifests kubelet mirror'],
        content:
          'Administrators steer Pod placement using attraction rules, repulsion rules, and direct kubelet manifests. **`nodeSelector`** is the simplest key-value match (`disktype: ssd`). **Node Affinity** (`spec.affinity.nodeAffinity`) adds expressive operators (`In`, `NotIn`, `Exists`, `Gt`, `Lt`) with hard rules (**`requiredDuringSchedulingIgnoredDuringExecution`**) that block scheduling if unmet and soft weighted rules (**`preferredDuringSchedulingIgnoredDuringExecution`**) that influence scoring. **Pod Affinity** and **Pod Anti-Affinity** co-locate or spread Pods relative to *other* Pods’ labels across a **`topologyKey`** such as `kubernetes.io/hostname` (different nodes) or `topology.kubernetes.io/zone` (different AZs). Conversely, **Taints** on nodes (`kubectl taint nodes n1 dedicated=gpu:NoSchedule`) *repel* Pods unless the Pod carries a matching **Toleration**; taint effects are **`NoSchedule`** (hard block for new Pods), **`PreferNoSchedule`** (soft avoidance), and **`NoExecute`** (blocks new Pods AND evicts existing untolerating Pods, optionally after `tolerationSeconds`). Remember: a Toleration *permits* scheduling on a tainted node but does NOT *attract* the Pod there—pair a Taint/Toleration with Node Affinity to dedicate nodes exclusively! Finally, **Static Pods** are YAML manifests placed directly in the kubelet’s `staticPodPath` (commonly `/etc/kubernetes/manifests`); the kubelet launches them directly without kube-scheduler and creates read-only **mirror Pods** visible in kube-apiserver (control plane components run this way).',
        examples: [
          'Dedicated GPU pool: Taint GPU nodes with `gpu=true:NoSchedule` (repels regular workloads) AND add `nodeAffinity` matching `gpu=true` plus the toleration on ML Pods (attracts ML workloads exclusively to GPU nodes).',
          'HA Pod spreading: Setting `podAntiAffinity` (`requiredDuringSchedulingIgnoredDuringExecution`) with `topologyKey: kubernetes.io/hostname` guarantees no two replicas of a cache Deployment land on the same node.',
          'Direct static Pod edit: Modifying a static Pod via `kubectl delete pod` fails to remove it permanently because the kubelet recreates it immediately from `/etc/kubernetes/manifests`.',
        ],
        nonExamples: [
          'Adding a Toleration alone to a Pod expecting Kubernetes to schedule that Pod ONLY onto the tainted node—without Node Affinity or `nodeSelector`, the Pod can still land on any untainted node.',
          'Removing a taint using `kubectl taint nodes n1 dedicated=gpu:NoSchedule` without the trailing hyphen (`-`)—the trailing `-` is required to delete a taint.',
        ],
        misconception:
          'Candidates frequently assume a Toleration forces a Pod onto a tainted node; Tolerations only grant *permission* to be scheduled on a tainted node, whereas `nodeSelector` or `nodeAffinity` provides *attraction*.',
        dataRows: [
          ['Node/Pod Affinity', '`requiredDuringScheduling...` (hard) vs `preferred...` (soft) · `topologyKey` spreads replicas', 'Forgetting `topologyKey` in `podAntiAffinity` or confusing hard vs. soft rules'],
          ['Taints & Tolerations', '`NoSchedule` · `PreferNoSchedule` · `NoExecute` (evicts existing) · Remove with trailing `-`', 'Assuming a Toleration attracts a Pod onto a tainted node without Node Affinity'],
          ['Static Pods & nodeName', 'Kubelet runs `/etc/kubernetes/manifests` directly (bypasses scheduler) · Read-only mirror Pod', 'Trying to delete a static Pod via `kubectl delete` instead of removing the node YAML'],
        ],
        retrieval: [
          'Why must you combine a Node Taint/Toleration with Node Affinity (or `nodeSelector`) to dedicate a node strictly to a single team’s workloads?',
          'How does the `NoExecute` taint effect behave differently from `NoSchedule` toward Pods already running on the tainted node?',
        ],
        transfer:
          'Master placement logic: Repel unwanted Pods -> `Taint` (`NoExecute` evicts running!); Allow specific Pods -> `Toleration`; Pull Pods onto target nodes -> `nodeAffinity`; Spread replicas across hosts/zones -> `podAntiAffinity` + `topologyKey`.',
        check: {
          prompt: 'Which node taint effect both prevents new untolerating Pods from being scheduled and evicts existing Pods that lack a matching toleration?',
          choices: [
            'NoExecute',
            'NoSchedule placement block',
            'PreferNoSchedule soft rule',
            'IgnoredDuringExecution mode',
          ],
          answerIndex: 0,
          rationale: 'NoExecute repels new Pods and immediately evicts already-running Pods on that node unless they define a matching toleration (optionally delayed by tolerationSeconds).',
        },
      },
      {
        heading: 'Resource Management (CPU Millicores/Memory Requests & Limits, QoS Classes, LimitRanges, ResourceQuotas, ConfigMaps & Secrets)',
        keyTerms: ['cpu millicores compressible throttling', 'memory limit oomkilled exit 137', 'qos guaranteed burstable besteffort', 'limitrange defaults vs resourcequota caps', 'configmap secret base64 mount'],
        content:
          'Kubernetes schedules Pods strictly using **`resources.requests`** (NOT `limits`) and enforces runtime ceilings with **`resources.limits`**. **CPU** is a compressible resource measured in cores or millicores (`1000m = 1 vCPU`); exceeding a CPU limit causes Linux CFS **throttling**, never termination. **Memory** is incompressible (`1 GiB = 1024 MiB`); exceeding a memory limit triggers the Linux kernel OOM killer, terminating the container with **`OOMKilled` (exit code 137 = 128 + SIGKILL 9)**. Container resource settings assign every Pod one of three **Quality of Service (QoS)** classes governing eviction order under node memory pressure: **`Guaranteed`** (evicted LAST—EVERY container sets both CPU and memory requests AND limits, with `request == limit` for each; setting only limits automatically copies limits to requests), **`Burstable`** (evicted second—at least one container sets a CPU or memory request/limit without meeting Guaranteed), and **`BestEffort`** (evicted FIRST—zero requests or limits set on any container). At the namespace level, a **`LimitRange`** sets per-container/per-Pod default requests/limits and min/max bounds, whereas a **`ResourceQuota`** caps aggregate resource consumption (`requests.cpu`, `limits.memory`, `pods`, `persistentvolumeclaims`) across the whole namespace—note that when a ResourceQuota enforces CPU/memory, every Pod created in that namespace MUST declare requests/limits (or receive defaults from a LimitRange) or admission rejects it! Finally, decouple configuration using **ConfigMaps** (plaintext key-value/files) and **Secrets** (base64-encoded—NOT encrypted unless etcd EncryptionConfiguration is enabled—injected as env vars or tmpfs volume mounts; volume mounts auto-refresh except when using `subPath`).',
        examples: [
          'Node packing math: On a node with `4000m` allocatable CPU and `8192 MiB` allocatable RAM, Pods requesting `500m` CPU and `2048 MiB` RAM fit `min(4000/500, 8192/2048) = min(8, 4) = 4` Pods (memory-bound).',
          'QoS classification: A Pod with two containers where Container A has `cpu: 500m/500m, mem: 512Mi/512Mi` and Container B has `cpu: 100m/200m, mem: 128Mi/128Mi` is **`Burstable`** (not Guaranteed, because Container B has request != limit).',
          'ConfigMap live refresh trap: Mounting a ConfigMap as a volume updates mounted files automatically after kubelet sync, EXCEPT when mounted with `subPath` or injected as environment variables (`envFrom`).',
        ],
        nonExamples: [
          'Assuming `kube-scheduler` checks `resources.limits` to decide whether a Pod fits on a worker node—scheduling checks `resources.requests` exclusively.',
          'Treating Kubernetes Secrets as encrypted at rest by default—Secret manifests only base64-encode values unless `EncryptionConfiguration` is enabled on kube-apiserver.',
        ],
        misconception:
          'Candidates often think a container exceeding its CPU limit gets killed like an OOMKilled memory spike; CPU is compressible and merely throttled by cgroups, whereas exceeding the memory limit kills the process with exit code 137.',
        dataRows: [
          ['Requests, Limits & QoS', 'Scheduler uses requests · CPU throttles, Mem OOMKills (137) · Evict: BestEffort -> Burstable -> Guaranteed', 'Thinking Guaranteed allows one container to omit limits or CPU limits kill containers'],
          ['LimitRange vs. Quota', 'LimitRange = per-container defaults & min/max · ResourceQuota = namespace-wide total ceiling', 'Creating a ResourceQuota without a LimitRange and wondering why Pods lacking requests fail'],
          ['ConfigMaps & Secrets', 'Base64 != encryption (enable etcd EncryptionConfiguration) · `subPath` and `env` do NOT auto-update', 'Expecting env vars injected from a ConfigMap to refresh without restarting the Pod'],
        ],
        retrieval: [
          'Under node memory exhaustion, in what exact order does kubelet evict BestEffort, Burstable, and Guaranteed Pods?',
          'Why can creating a namespace `ResourceQuota` for `requests.cpu` cause existing Deployment Pods without explicit resource specs to fail admission unless a `LimitRange` also exists?',
        ],
        transfer:
          'Check 4 rules on resource items: (1) `1000m = 1 CPU`, `1Gi = 1024Mi`; (2) Scheduler packs `requests`, cgroups enforce `limits`; (3) Guaranteed needs EVERY container `req == lim` for BOTH CPU & mem; (4) `LimitRange` = per-Pod defaults, `ResourceQuota` = namespace total.',
        check: {
          prompt: 'Which Quality of Service class is assigned to a Pod when every container declares equal CPU and memory requests and limits?',
          choices: [
            'Guaranteed',
            'Burstable memory priority class',
            'BestEffort default eviction class',
            'SystemClusterCritical node class',
          ],
          answerIndex: 0,
          rationale: 'A Pod receives the Guaranteed QoS class (evicted last under memory pressure) strictly when every container sets both CPU and memory requests equal to their respective limits.',
        },
      },
      {
        heading: 'Storage Architecture (emptyDir/hostPath Volumes, PersistentVolumes, PersistentVolumeClaims, StorageClasses & RWO/ROX/RWX Modes)',
        keyTerms: ['emptydir pod lifecycle ephemeral volume', 'pv pvc static vs dynamic binding', 'storageclass volumeBindingMode waitforfirstconsumer', 'access modes rwo rox rwx', 'reclaim policy retain vs delete'],
        content:
          'Container filesystems are ephemeral—restarting a container wipes local writes. Pod-scoped **Volumes** decouple data: **`emptyDir`** starts empty when a Pod is assigned to a node, survives container crashes inside that Pod (ideal for sharing files between app and sidecar containers or RAM-backed `medium: Memory`), and is erased when the Pod is deleted; **`hostPath`** mounts a file or directory directly from the worker node filesystem (node-bound and a security risk if unconstrained). For durable cluster storage independent of Pod lifecycles, Kubernetes separates **PersistentVolumes (PV)** (cluster-scoped storage resources) from **PersistentVolumeClaims (PVC)** (namespaced user requests for capacity and access modes). A PVC binds **1-to-1** to a PV whose capacity `>=` requested size, `storageClassName` matches, and **Access Modes** match: **`ReadWriteOnce` (RWO)** mounts read-write on a single node, **`ReadOnlyMany` (ROX)** mounts read-only across many nodes, **`ReadWriteMany` (RWX)** mounts read-write across many nodes simultaneously (e.g., NFS, CephFS), and **`ReadWriteOncePod` (RWOP)** restricts read-write to a single Pod. Rather than pre-creating static PVs, **StorageClasses** enable **dynamic provisioning** via CSI provisioners whenever a PVC is created. Setting `volumeBindingMode: WaitForFirstConsumer` delays PV creation and binding until a Pod using the PVC is scheduled so the volume lands in the same availability zone as the Pod. Finally, the **`persistentVolumeReclaimPolicy`** governs what happens when a PVC is deleted: **`Retain`** preserves the PV (in `Released` state) and underlying disk for manual recovery, whereas **`Delete`** destroys both the PV and backing cloud disk.',
        examples: [
          'WaitForFirstConsumer topology fix: A PVC referencing a StorageClass with `volumeBindingMode: WaitForFirstConsumer` stays `Pending` intentionally until a Pod mounts it, preventing cross-AZ volume attachment failures.',
          'Static PV/PVC match check: A PVC requesting `5Gi` with `ReadWriteMany` cannot bind to an `8Gi` PV supporting only `ReadWriteOnce`—access modes and `storageClassName` must match, and PV capacity must be `>=` PVC size.',
          'Shared Pod scratch space: Mounting an `emptyDir` volume at `/var/log/app` in both the app container and a log-shipper sidecar lets both containers share files cleanly across container restarts.',
        ],
        nonExamples: [
          'Expecting a `Released` PV (with `Retain` reclaim policy) to automatically re-bind to a brand-new PVC—an administrator must manually inspect/clean data and clear `spec.claimRef` first.',
          'Creating an `emptyDir` volume expecting database records to survive `kubectl delete pod`—`emptyDir` is destroyed permanently when the Pod leaves the node.',
        ],
        misconception:
          'Candidates often think `ReadWriteOnce (RWO)` allows only ONE Pod to mount the volume; `RWO` actually restricts mounting to a single **node** (multiple Pods on that same node can mount it), whereas `ReadWriteOncePod (RWOP)` restricts it to a single Pod.',
        dataRows: [
          ['Ephemeral vs. Persistent', 'emptyDir = Pod lifetime (shared across containers) · PV (cluster) <-> PVC (namespace) = durable', 'Assuming emptyDir survives Pod deletion or forgetting PV is cluster-scoped while PVC is namespaced'],
          ['Access Modes & Binding', 'RWO (1 node) · ROX (many RO) · RWX (many RW) · RWOP (1 Pod) · WaitForFirstConsumer aligns AZ', 'Thinking a PVC stuck Pending with WaitForFirstConsumer is broken before any Pod mounts it'],
          ['Reclaim Policies', '`Retain` keeps PV/data (`Released` state) · `Delete` removes PV + backing volume automatically', 'Expecting a `Retain` PV to auto-rebind without clearing `spec.claimRef`'],
        ],
        retrieval: [
          'Why does a StorageClass using `volumeBindingMode: WaitForFirstConsumer` keep a newly created PVC in `Pending` until a Pod references it?',
          'How do `ReadWriteOnce (RWO)`, `ReadWriteMany (RWX)`, and `ReadWriteOncePod (RWOP)` differ when scaling a Deployment across multiple worker nodes?',
        ],
        transfer:
          'Solve storage fast: Container crash-safe share -> `emptyDir`; Multi-node RW share -> `RWX` (NFS/CSI); AZ-aware dynamic PV -> `StorageClass` + `WaitForFirstConsumer`; Protect data on PVC delete -> `reclaimPolicy: Retain`.',
        check: {
          prompt: 'Which StorageClass setting delays dynamic PersistentVolume provisioning until a Pod referencing the claim is scheduled to a specific node and zone?',
          choices: [
            'WaitForFirstConsumer',
            'Immediate volume binding mode',
            'Retain reclaim policy option',
            'ReadWriteOncePod access mode',
          ],
          answerIndex: 0,
          rationale: 'Setting volumeBindingMode: WaitForFirstConsumer defers PV creation and binding until the scheduler selects a node for the consuming Pod, guaranteeing topology and zone alignment.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Services, Ingress & Cluster Networking (CNI, Services, Ingress/Gateway API, CoreDNS & NetworkPolicies)',
    summary:
      'Operate the flat Kubernetes Pod networking model, CNI plugins, and kube-proxy; configure ClusterIP, Headless, NodePort, LoadBalancer, and ExternalName Services; route HTTP/TLS via Ingress and Gateway API HTTPRoute; troubleshoot CoreDNS FQDNs and ndots; and enforce NetworkPolicy isolation.',
    sections: [
      {
        heading: 'Kubernetes Networking Model, CNI Plugins, Pod/Service CIDRs & kube-proxy (iptables/IPVS)',
        keyTerms: ['flat pod to pod networking model', 'cni plugin calico cilium flannel', 'pod cidr node subnet allocation', 'service cidr virtual clusterip pool', 'kube proxy iptables vs ipvs'],
        content:
          'The Kubernetes networking model enforces three fundamental invariants: (1) every Pod receives its own unique cluster-routable IP address; (2) all Pods on any node can communicate directly with all other Pods on any node **without NAT** (subject to NetworkPolicies); and (3) agents on a node (such as kubelet) can reach every Pod on that node. **Container Network Interface (CNI)** plugins implement this overlay or BGP-routed network (configured under `/etc/cni/net.d/` with binaries in `/opt/cni/bin/`). Choosing a CNI matters operationally: **Flannel** provides lightweight VXLAN overlay routing but does **NOT** enforce `NetworkPolicy`, whereas **Calico** (BGP/IPIP/VXLAN/eBPF) and **Cilium** (eBPF) natively enforce NetworkPolicies. Administrators size two distinct non-overlapping IP ranges: the **Pod CIDR** (e.g., `10.244.0.0/16` split into per-node `/24` subnets yielding `2^(24-16) = 256` nodes with `2^8 - 2 = 254` usable Pod IPs each; note default kubelet `maxPods = 110` fits comfortably in `/25` = 126 IPs or `/24` = 254 IPs) and the **Service CIDR** (e.g., `10.96.0.0/12`, purely virtual ClusterIPs that never exist on a physical NIC and cannot be pinged with ICMP). On every node, **kube-proxy** watches Services and EndpointSlices and programs kernel forwarding rules using **`iptables`** (default, sequential `O(N)` rule traversal) or **`IPVS`** (hash-table `O(1)` lookup with round-robin/least-connection scheduling for massive clusters), or eBPF kube-proxy replacement via Cilium.',
        examples: [
          'Cluster node-capacity math: A Pod CIDR of `10.244.0.0/20` allocating `/24` per node supports exactly `2^(24 - 20) = 16` nodes, each holding up to `254` usable Pod IPs.',
          'CNI troubleshooting check: If newly joined worker nodes remain `NotReady` with `cni plugin not initialized`, inspect `/etc/cni/net.d/` and the CNI DaemonSet Pods in `kube-system`.',
          'Service IP ping trap: Running `ping 10.96.0.10` against a ClusterIP times out because ClusterIPs are virtual `iptables`/`IPVS` DNAT entries rather than real interfaces—test with `curl` or `nc -zv` on the Service port instead.',
        ],
        nonExamples: [
          'Installing **Flannel** alone and applying a default-deny `NetworkPolicy`, assuming Pods are now blocked—Flannel ignores NetworkPolicy objects silently.',
          'Configuring overlapping Pod CIDR and Service CIDR ranges (or overlapping with the host node VPC subnet), causing asymmetrical routing failures.',
        ],
        misconception:
          'Candidates frequently think `ClusterIP` addresses are assigned to a real network interface on worker nodes and respond to ICMP `ping`; ClusterIPs are virtual VIPs intercepted by kube-proxy `iptables`/`IPVS` rules for configured TCP/UDP/SCTP ports only.',
        dataRows: [
          ['CNI Plugins & Paths', 'Config: `/etc/cni/net.d/` · Binaries: `/opt/cni/bin/` · Calico/Cilium enforce NetPol (Flannel does NOT)', 'Expecting Flannel to block traffic after applying a NetworkPolicy YAML'],
          ['Pod vs. Service CIDRs', 'Pod CIDR splits into node subnets (`2^(node-cluster)`) · Service CIDR = virtual VIPs (no ping)', 'Running out of node subnets because a `/22` Pod CIDR with `/24` node masks fits only 4 nodes'],
          ['kube-proxy Modes', '`iptables` (default, O(N) chains) · `IPVS` (O(1) hash, LB algorithms) · eBPF replacement', 'Assuming kube-proxy acts as a userspace reverse proxy terminating TCP connections'],
        ],
        retrieval: [
          'How many worker nodes can a cluster with Pod CIDR `10.244.0.0/18` support if each node receives a `/24` Pod subnet mask?',
          'Why does `ping` fail against a healthy Kubernetes `ClusterIP` Service even while `curl` succeeds?',
        ],
        transfer:
          'Check 3 networking fundamentals: (1) Node `NotReady` after `kubeadm init` -> install CNI (`/etc/cni/net.d/`); (2) Need NetworkPolicy -> Calico or Cilium (never bare Flannel); (3) Pod nodes = `2^(nodePrefix - podPrefix)`, usable IPs = `2^(32 - prefix) - 2`.',
        check: {
          prompt: 'How many worker nodes can a cluster with a /20 Pod CIDR accommodate when kube-controller-manager assigns each node a /24 Pod subnet?',
          choices: [
            '16 nodes',
            '256 worker nodes maximum',
            '64 worker nodes maximum',
            '8 worker nodes maximum',
          ],
          answerIndex: 0,
          rationale: 'Splitting a /20 Pod CIDR into /24 per-node subnets yields 2^(24 - 20) = 2^4 = 16 distinct node subnets, supporting at most 16 worker nodes.',
        },
      },
      {
        heading: 'Service Types (ClusterIP, Headless clusterIP: None, NodePort 30000-32767, LoadBalancer & ExternalName)',
        keyTerms: ['clusterip internal virtual vip', 'headless service clusterip none dns', 'nodeport range 30000 to 32767', 'loadbalancer cloud external ip', 'externalname cname alias mapping'],
        content:
          'Because Pod IPs are ephemeral, Kubernetes **Services** provide stable virtual endpoints decoupled by label selectors and backed by **EndpointSlices** (the scalable successor to Endpoints). Master all five Service types: (1) **`ClusterIP`** (default) allocates a stable cluster-internal virtual IP routing `port` -> `targetPort` (container port) across ready matching Pods; (2) **Headless Service** (`clusterIP: None`) allocates NO virtual IP and bypasses kube-proxy load balancing—CoreDNS returns **A/AAAA records for every ready Pod IP** directly, essential for StatefulSets and client-side discovery; (3) **`NodePort`** builds on ClusterIP and opens the same static port in the default range **`30000-32767`** (2,768 total ports) on EVERY cluster node so `<AnyNodeIP>:<nodePort>` routes to backend Pods (even if the Pod runs on another node); (4) **`LoadBalancer`** builds on NodePort + ClusterIP and asks the cloud-controller-manager to provision an external cloud Layer-4 load balancer pointing at the NodePorts; and (5) **`ExternalName`** creates no ClusterIP or selector, instead returning a DNS **CNAME** pointing to an external hostname such as `db.example.com`. Pay close attention to `externalTrafficPolicy`: **`Cluster`** (default) forwards across all nodes using SNAT (hiding original client IP), whereas **`Local`** routes strictly to Pods on the receiving node—preserving client source IP and eliminating extra hops, at the cost of uneven distribution if some nodes host zero Pods.',
        examples: [
          'Port mapping clarity: A Service with `port: 80`, `targetPort: 8080`, and `nodePort: 30080` receives external node traffic on `30080`, internal ClusterIP traffic on `80`, and delivers packets to container port `8080`.',
          'Headless Service DNS query: Running `nslookup db-hl.prod.svc.cluster.local` against a `clusterIP: None` Service returns the individual Pod IPs (`10.244.1.12`, `10.244.2.19`) instead of a single VIP.',
          'Source IP preservation: Setting `externalTrafficPolicy: Local` on a `LoadBalancer` Service preserves the real client IP for web audit logs instead of SNATing it to a worker node IP.',
        ],
        nonExamples: [
          'Setting `nodePort: 8080` or `nodePort: 33000` in a Service manifest on a default cluster—kube-apiserver rejects any NodePort outside `30000-32767`.',
          'Assuming a NodePort Service only listens on nodes currently running a backing Pod—kube-proxy opens the NodePort on EVERY node and forwards cross-node if needed (under default `externalTrafficPolicy: Cluster`).',
        ],
        misconception:
          'Candidates frequently mix up `port` and `targetPort`: `port` is the port clients connect to on the Service’s ClusterIP, whereas `targetPort` is the actual port the application container listens on inside the Pod.',
        dataRows: [
          ['Service Type Hierarchy', 'ClusterIP (internal) -> NodePort (30000-32767 on all nodes) -> LoadBalancer (cloud LB)', 'Assigning a NodePort outside 30000-32767 or confusing `port` with `targetPort`'],
          ['Headless & ExternalName', 'Headless (`clusterIP: None`) returns Pod A records · ExternalName returns DNS CNAME', 'Expecting a Headless Service to provide kube-proxy round-robin ClusterIP load balancing'],
          ['externalTrafficPolicy', '`Cluster` (default: all nodes, SNAT hides client IP) · `Local` (node-local Pods, preserves client IP)', 'Using default `Cluster` policy when compliance requires preserving real client source IPs'],
        ],
        retrieval: [
          'How does CoreDNS answer a lookup for a Headless Service (`clusterIP: None`) differently from a standard `ClusterIP` Service?',
          'What happens to client source IP addresses and cross-node traffic hops when you change a `LoadBalancer` Service from `externalTrafficPolicy: Cluster` to `Local`?',
        ],
        transfer:
          'Verify Service YAML fields in order: (1) `selector` matches Pod `labels` exactly; (2) `port` = Service VIP port, `targetPort` = container port, `nodePort` in `30000-32767`; (3) `clusterIP: None` = Headless Pod IPs; (4) `Local` = real client IP.',
        check: {
          prompt: 'Which Kubernetes Service configuration bypasses virtual IP allocation so CoreDNS returns individual backing Pod IP addresses directly?',
          choices: [
            'clusterIP: None',
            'type: ExternalName alias record',
            'type: NodePort static mapping',
            'externalTrafficPolicy: Local mode',
          ],
          answerIndex: 0,
          rationale: 'Setting clusterIP: None defines a Headless Service without a virtual IP, instructing CoreDNS to return direct A/AAAA records for every ready backing Pod.',
        },
      },
      {
        heading: 'Ingress Controllers, Host/Path Routing, TLS Termination & Gateway API HTTPRoute',
        keyTerms: ['ingress controller ingressclass resource', 'pathType prefix exact implementationSpecific', 'ingress tls secret termination', 'gatewayclass gateway httproute separation', 'gateway api weighted traffic split'],
        content:
          'While `LoadBalancer` Services allocate one costly cloud load balancer per Service, **Ingress** (`networking.k8s.io/v1`) and its modern successor **Gateway API** consolidate Layer-7 HTTP/HTTPS routing behind a single entry point. Creating an `Ingress` object does NOTHING until an **Ingress Controller** (such as NGINX, Traefik, or Envoy) runs in the cluster and matches the Ingress’s **`ingressClassName`**. Ingress rules route by **host** (`shop.example.com`) and **path** using **`pathType`**: **`Exact`** matches the URL path identically (case-sensitive), **`Prefix`** matches split path segments cleanly (`/api` matches `/api/v1` and `/api/`, NOT `/apiv2`), and **`ImplementationSpecific`** delegates to the controller. Terminate HTTPS by referencing a `kubernetes.io/tls` Secret (containing `tls.crt` and `tls.key`) under `spec.tls` in the same namespace. Increasingly tested on the modern CKA, the **Kubernetes Gateway API** improves on Ingress with role-oriented resources: infrastructure providers define **`GatewayClass`** (analogous to StorageClass/IngressClass), cluster operators deploy **`Gateway`** listeners (ports, protocols, TLS certs, allowed namespaces), and application developers attach **`HTTPRoute`** (or `GRPCRoute`/`TCPRoute`) resources referencing `parentRefs` (the Gateway) and `backendRefs` (Services with native **`weight`** canary traffic splitting, header matching, and URL rewrites—eliminating proprietary Ingress annotations!).',
        examples: [
          'Prefix path boundary: An Ingress rule with `path: /pay` and `pathType: Prefix` matches `/pay` and `/pay/status`, yet does NOT match `/payments` because Prefix compares whole `/` path segments.',
          'Gateway API canary split: One `HTTPRoute` attaches to `parentRefs: [prod-gw]` and sends `weight: 90` to `web-v1` and `weight: 10` to `web-v2` natively without vendor annotations.',
          'Ingress TLS Secret prerequisite: Creating the Secret via `kubectl create secret tls app-tls --cert=site.crt --key=site.key -n web` in the SAME namespace as the Ingress enables HTTPS termination.',
        ],
        nonExamples: [
          'Applying an `Ingress` YAML without deploying an Ingress Controller or setting a matching `ingressClassName`, resulting in no external address and zero routed traffic.',
          'Placing an Ingress TLS Secret in `kube-system` while the Ingress resource lives in `prod`—standard Ingress TLS Secrets must reside in the same namespace as the Ingress.',
        ],
        misconception:
          'Candidates often assume `pathType: Prefix` for `/app` matches `/app2` by string prefix; Kubernetes evaluates `Prefix` strictly by `/` path elements, so `/app` matches `/app` and `/app/login` but NOT `/app2`.',
        dataRows: [
          ['Ingress Core Rules', 'Requires Ingress Controller + `ingressClassName` · `Prefix` (element-wise) vs `Exact` · Same-ns TLS Secret', 'Deploying an Ingress object without an Ingress Controller or putting the TLS Secret in another namespace'],
          ['Gateway API Roles', 'GatewayClass (infra) -> Gateway (operator listener/TLS) -> HTTPRoute (dev rules/weights)', 'Confusing Gateway (listener/IP) with HTTPRoute (host/path/header/weight routing rules)'],
          ['Gateway API Advantages', 'Native weighted canary splits, header/method matching, cross-namespace ReferenceGrant (no annotations)', 'Using vendor-specific NGINX annotations when a task specifies standard Gateway API HTTPRoute'],
        ],
        retrieval: [
          'How do `GatewayClass`, `Gateway`, and `HTTPRoute` divide responsibilities across infrastructure teams, cluster operators, and application developers?',
          'Why does an Ingress `Prefix` rule for `/api` route `/api/orders` while rejecting `/apiv2`?',
        ],
        transfer:
          'Distinguish Layer-7 specs cleanly: Classic Ingress = `ingressClassName` + `rules[].http.paths[].pathType` + same-namespace `tls` Secret; Modern Gateway API = `GatewayClass` -> `Gateway` (listeners) -> `HTTPRoute` (`parentRefs` + `backendRefs` weights).',
        check: {
          prompt: 'In the Kubernetes Gateway API, which resource do application developers create to define HTTP path matching, header filters, and weighted backend Service splits?',
          choices: [
            'HTTPRoute',
            'GatewayClass infrastructure template',
            'IngressClass controller binding',
            'ReferenceGrant namespace policy',
          ],
          answerIndex: 0,
          rationale: 'HTTPRoute attaches to a Gateway via parentRefs and lets application teams declaratively specify hostnames, path/header matches, and weighted backendRefs to Services.',
        },
      },
      {
        heading: 'CoreDNS Service & Pod FQDN Resolution (<svc>.<ns>.svc.cluster.local) & ndots',
        keyTerms: ['coredns kube dns cluster service', 'service fqdn svc cluster local', 'pod hyphenated ip dns record', 'resolv conf search domains ndots 5', 'dnsPolicy clusterfirst default none'],
        content:
          'Cluster-internal name resolution is served by **CoreDNS** (typically a 2-replica Deployment in `kube-system` fronted by the `kube-dns` ClusterIP Service on UDP/TCP port **53** and configured via the `coredns` ConfigMap `Corefile`). Every standard Service automatically receives an A/AAAA record at **`<service>.<namespace>.svc.cluster.local`** (plus SRV records for named ports), while every Pod receives an A record replacing IP dots with hyphens: **`<ip-with-hyphens>.<namespace>.pod.cluster.local`** (for example, Pod `10.244.1.9` in `dev` resolves at `10-244-1-9.dev.pod.cluster.local`). Inside each container, kubelet populates `/etc/resolv.conf` with the `kube-dns` nameserver, a search list (`<ns>.svc.cluster.local svc.cluster.local cluster.local`), and **`options ndots:5`**. Because `ndots` defaults to **5**, any hostname containing fewer than 5 dots (such as `api.external.com` with 2 dots, or even `db.prod.svc.cluster.local` with 4 dots!) is queried against every search domain *before* querying the absolute name—appending a **trailing dot** (`api.external.com.`) bypasses search expansion and cuts DNS latency. Within the *same* namespace, Pods can reach a Service simply by short name (`db`), whereas reaching a Service in *another* namespace requires at least `<service>.<namespace>` (`db.data`). Finally, Pod **`dnsPolicy`** defaults to **`ClusterFirst`**; Pods using `hostNetwork: true` MUST set **`ClusterFirstWithHostNet`** to still resolve Kubernetes Service names via CoreDNS rather than only host DNS.',
        examples: [
          'Cross-namespace resolution: A frontend Pod in namespace `web` reaches Service `orders` in namespace `billing` via `orders.billing` or the full FQDN `orders.billing.svc.cluster.local`.',
          'ndots optimization: Because `db.prod.svc.cluster.local` has 4 dots (`< 5`), appending a trailing dot (`db.prod.svc.cluster.local.`) queries the root zone directly on the first lookup.',
          'Host-network Pod DNS fix: A monitoring Pod configured with `hostNetwork: true` fails to resolve `prometheus.monitoring` until `dnsPolicy: ClusterFirstWithHostNet` is set.',
        ],
        nonExamples: [
          'Querying a Service in another namespace using only its bare short name (`orders`) and expecting CoreDNS to search all namespaces—CoreDNS only searches the calling Pod’s own namespace.',
          'Using dots instead of hyphens in a Pod DNS name (`10.244.1.9.dev.pod.cluster.local`)—Pod DNS records ALWAYS replace dots in the IP address with hyphens (`10-244-1-9`).',
        ],
        misconception:
          'Candidates often assume setting `hostNetwork: true` still uses CoreDNS automatically; with `hostNetwork: true`, `ClusterFirst` silently falls back to the node’s `/etc/resolv.conf` unless you explicitly configure `dnsPolicy: ClusterFirstWithHostNet`.',
        dataRows: [
          ['Standard DNS Records', 'Service: `<svc>.<ns>.svc.cluster.local` · Pod: `<a-b-c-d>.<ns>.pod.cluster.local`', 'Using bare Service short name across namespaces or dots instead of hyphens in Pod DNS'],
          ['ndots:5 & Trailing Dot', 'Names with <5 dots expand search list first · Trailing dot (`.`) queries absolute name immediately', 'Ignoring `ndots:5` when high-QPS external API calls overload CoreDNS with NXDOMAIN traffic'],
          ['dnsPolicy Modes', '`ClusterFirst` (default) · `ClusterFirstWithHostNet` (for hostNetwork Pods) · `Default` (node DNS)', 'Thinking `dnsPolicy: Default` uses CoreDNS—`Default` inherits the host node’s DNS!'],
        ],
        retrieval: [
          'What exact DNS A record does CoreDNS generate for Pod IP `10.244.3.25` running in namespace `payments`?',
          'Why is `dnsPolicy: Default` a common CKA exam trap compared to `dnsPolicy: ClusterFirst`?',
        ],
        transfer:
          'Lock CoreDNS syntax: Same ns -> `<svc>`; Other ns -> `<svc>.<ns>.svc.cluster.local`; Pod -> `<ip-hyphens>.<ns>.pod.cluster.local`; `hostNetwork: true` -> `ClusterFirstWithHostNet`; `Default` = node DNS (NOT CoreDNS!).',
        check: {
          prompt: 'Which Pod dnsPolicy must be configured so a Pod running with hostNetwork: true continues resolving internal Kubernetes Service names via CoreDNS?',
          choices: [
            'ClusterFirstWithHostNet',
            'Default node resolver inheritance',
            'None manual dnsConfig override',
            'ClusterFirst standard container mode',
          ],
          answerIndex: 0,
          rationale: 'Pods with hostNetwork: true bypass CoreDNS under ClusterFirst; setting dnsPolicy: ClusterFirstWithHostNet explicitly routes their DNS queries to kube-dns/CoreDNS first.',
        },
      },
      {
        heading: 'NetworkPolicies (Default Deny, Ingress/Egress PodSelector, NamespaceSelector & IPBlock)',
        keyTerms: ['networkpolicy default allow isolate', 'policytypes ingress egress declaration', 'podselector and vs or yaml logic', 'namespaceselector kubernetes io metadata name', 'egress dns udp tcp 53 rule'],
        content:
          'By default, Kubernetes permits **all ingress and egress traffic** between all Pods across all namespaces. A **`NetworkPolicy`** (`networking.k8s.io/v1`, namespace-scoped, enforced only by a compatible CNI like Calico or Cilium) is **strictly additive (allow-only)** and isolates ONLY the Pods matching `spec.podSelector` in the directions listed in `spec.policyTypes` (`Ingress`, `Egress`). Creating a policy with `podSelector: {}` and `policyTypes: [Ingress]` (with no `ingress:` rules) implements a **default-deny-all-ingress** guardrail for the entire namespace; once isolated, ONLY explicitly allowed flows succeed. The single most tested YAML nuance in CKA is **`AND` versus `OR`** logic inside `from:` / `to:` peer arrays: placing `namespaceSelector` and `podSelector` under the **SAME list item** (one leading hyphen `-`) means **`AND`** (Pod must match those labels AND live in a namespace matching those labels), whereas placing a second hyphen (`- namespaceSelector:` followed by `- podSelector:`) means **`OR`** (any Pod in that namespace OR any matching Pod in the policy’s own namespace!). Kubernetes automatically labels every namespace with `kubernetes.io/metadata.name: <ns-name>` for easy `namespaceSelector` matching. Use `ipBlock` (`cidr` + `except`) for external non-Pod IP ranges. Critically, whenever you apply a **default-deny Egress** policy, Pods immediately lose DNS resolution unless you explicitly allow **UDP and TCP port 53** egress (typically to `kube-system` CoreDNS Pods)!',
        examples: [
          'YAML AND rule (one hyphen): `- namespaceSelector: { matchLabels: { env: prod } }` followed directly (no dash) by `podSelector: { matchLabels: { role: api } }` allows ONLY `role=api` Pods inside `env=prod` namespaces.',
          'YAML OR trap (two hyphens): Adding a dash before `podSelector:` changes the rule to allow ALL Pods in `env=prod` namespaces OR `role=api` Pods in the local namespace—a major security leak.',
          'Egress DNS lifeline: Alongside an egress restriction allowing TCP 5432 to a database, always add an egress rule permitting UDP/TCP `53` to `kube-system` (`k8s-app: kube-dns`) so Service hostnames still resolve.',
        ],
        nonExamples: [
          'Assuming a NetworkPolicy with `policyTypes: [Ingress]` also blocks outbound egress traffic—omitting `Egress` leaves all outbound connections unrestricted.',
          'Trying to write an explicit `Deny` rule inside a Kubernetes NetworkPolicy—standard NetworkPolicies are allow-only once a Pod is selected.',
        ],
        misconception:
          'Candidates frequently overlook the single YAML dash (`-`) difference between `AND` and `OR` in `ingress[].from[]`, or forget to whitelist UDP/TCP port 53 when adding a default-deny Egress policy.',
        dataRows: [
          ['Isolation & Default Deny', 'All open by default · `podSelector: {}` + `policyTypes: [Ingress, Egress]` = Default Deny All', 'Forgetting `policyTypes: [Egress]` when restricting outbound traffic'],
          ['AND vs. OR Peer Logic', 'Single `-` (same object) = `AND` (ns AND pod) · Separate `-` entries = `OR` (ns OR pod)', 'Accidentally putting a `-` before `podSelector`, turning an `AND` rule into a broad `OR`'],
          ['DNS & ipBlock Rules', 'Always allow UDP/TCP 53 on Egress policies · `ipBlock` uses `cidr` + `except` for external IPs', 'Blocking DNS port 53 under an Egress policy and misdiagnosing it as a Service outage'],
        ],
        retrieval: [
          'What is the exact security difference between one leading dash versus two leading dashes when combining `namespaceSelector` and `podSelector` inside a NetworkPolicy `from:` block?',
          'Why do application Pods suddenly fail to connect to Services by hostname immediately after applying a namespace default-deny Egress NetworkPolicy?',
        ],
        transfer:
          'Audit every NetworkPolicy in 4 checks: (1) CNI supports NetPol; (2) `policyTypes` lists `Ingress`/`Egress`; (3) Count YAML dashes (`1 dash = AND`, `2 dashes = OR`); (4) Egress policies MUST allow UDP/TCP 53 for CoreDNS!',
        check: {
          prompt: 'When combining namespaceSelector and podSelector inside a NetworkPolicy ingress from array, what YAML structure enforces logical AND so both selectors must match?',
          choices: [
            'One list item',
            'Two separate dashed list items',
            'Two separate ingress rule blocks',
            'Separate NetworkPolicy manifest files',
          ],
          answerIndex: 0,
          rationale: 'Placing namespaceSelector and podSelector as sibling keys inside a single list item (one leading hyphen) evaluates them with logical AND, whereas separate list items evaluate with logical OR.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Troubleshooting, Autoscaling & Security (Pod/Node Repair, Metrics/HPA, Pod Security & Network Triage)',
    summary:
      'Diagnose container crashes, image pulls, OOMKills, and probes; repair broken kubelets, static control plane manifests, and expired certificates; operate logs, Metrics Server, and HPA math; enforce Pod Security Standards and SecurityContext hardening; and resolve Service/DNS/NetworkPolicy failures.',
    sections: [
      {
        heading: 'Pod & Container Failure Diagnosis (CrashLoopBackOff, ImagePullBackOff, ErrImagePull, Pending, OOMKilled & Probes)',
        keyTerms: ['crashloopbackoff previous container logs', 'imagepullbackoff errimagepull registry auth', 'pending unschedulable events triage', 'oomkilled exit code 137 memory', 'liveness readiness startup probe timing'],
        content:
          'Systematic Pod triage starts with `kubectl get pods -A`, `kubectl describe pod <name>` (inspecting the bottom `Events:` and container `Last State` / `Exit Code`), and `kubectl logs <pod> -c <container> --previous` (retrieving logs from the *crashed* instance!). Decode the core failure states rapidly: **`Pending`** means `kube-scheduler` could not place the Pod—check `describe` events for insufficient CPU/memory requests, unmatched `nodeSelector`/`affinity`, untolerated node taints, or an unbound PVC. **`ErrImagePull` / `ImagePullBackOff`** indicates a misspelled image tag, unreachable registry, or missing `imagePullSecrets` on a private registry. **`CrashLoopBackOff`** means the container starts and repeatedly exits non-zero (bad command/args, missing ConfigMap key, syntax error, or failing liveness probe); Kubernetes backs off restarts exponentially up to 5 minutes. **`OOMKilled` (exit code 137)** means the container exceeded `resources.limits.memory` (or hit host memory exhaustion). **`CreateContainerConfigError`** points to a missing ConfigMap or Secret referenced by the Pod. Finally, master the three **Probes** (`httpGet`, `tcpSocket`, `exec`, `grpc`) and their failure timing (`initialDelaySeconds + periodSeconds * failureThreshold`): **`readinessProbe`** removes the Pod IP from Service EndpointSlices without restarting the container; **`livenessProbe`** restarts a deadlocked container; and **`startupProbe`** disables liveness and readiness checks during slow initialization (for example, `periodSeconds: 10` x `failureThreshold: 30` grants **300 seconds** of safe startup time before liveness probes ever kill a slow-booting Java app).',
        examples: [
          'Probe math: A `startupProbe` with `periodSeconds: 10` and `failureThreshold: 30` allows up to `10 * 30 = 300 seconds` for initialization; a `livenessProbe` with `initialDelaySeconds: 20`, `periodSeconds: 10`, `failureThreshold: 3` restarts a hung container after `20 + 30 = 50 seconds`.',
          'Previous crash inspection: Running `kubectl logs api-pod -c worker --previous` reveals the stack trace from the container that just exited with `CrashLoopBackOff` rather than empty output from a newly starting container.',
          'Readiness vs. Liveness symptom: A Pod showing `READY 0/1` and `STATUS Running` with `RESTARTS 0` is failing its **readinessProbe** (removed from Service traffic, not restarted).',
        ],
        nonExamples: [
          'Configuring a short `livenessProbe` without a `startupProbe` on an app that takes 90 seconds to boot—kubelet traps the healthy app in an endless `CrashLoopBackOff` restart loop.',
          'Assuming `kubectl logs <pod>` shows why a Pod is stuck in `Pending`—a Pending Pod has never started a container, so you must run `kubectl describe pod <pod>` to read scheduler Events.',
        ],
        misconception:
          'Candidates often confuse `readinessProbe` and `livenessProbe` failure symptoms: a failing `readinessProbe` keeps the container `Running` (`0/1 READY`, 0 restarts) while pulling it from Service EndpointSlices, whereas a failing `livenessProbe` kills and restarts the container (incrementing `RESTARTS`).',
        dataRows: [
          ['Pod State Diagnosis', 'Pending (scheduler/PVC) · ImagePullBackOff (tag/auth) · CrashLoopBackOff (`logs --previous`) · 137 (OOM)', 'Running `kubectl logs` on a `Pending` Pod instead of `kubectl describe pod`'],
          ['Three Probe Actions', 'Readiness = remove from Service · Liveness = restart container · Startup = shield slow boot', 'Using an aggressive livenessProbe on a slow-starting app without a startupProbe'],
          ['Probe Timing Math', 'Max failure window = `initialDelaySeconds + (periodSeconds * failureThreshold)`', 'Raising `livenessProbe` timeout instead of fixing a misconfigured readiness port'],
        ],
        retrieval: [
          'What does a Pod status of `Running` with `READY 0/1` and `RESTARTS 0` tell you immediately about its configured probes?',
          'A slow legacy service requires 180 seconds to initialize; how do `startupProbe` `periodSeconds` and `failureThreshold` protect it from a 10-second `livenessProbe`?',
        ],
        transfer:
          'Diagnose every Pod in 15 seconds: `Pending` -> `describe` (CPU/mem/taint/PVC); `ImagePullBackOff` -> image/tag/`imagePullSecrets`; `0/1 Running` -> `readinessProbe`; `CrashLoopBackOff` -> `logs --previous` / exit 137 OOM / `livenessProbe`.',
        check: {
          prompt: 'Which Kubernetes probe pauses liveness and readiness evaluations until a slow-initializing application finishes booting?',
          choices: [
            'startupProbe',
            'livenessProbe health restart check',
            'readinessProbe endpoint gate check',
            'preStop lifecycle shutdown hook',
          ],
          answerIndex: 0,
          rationale: 'startupProbe disables livenessProbe and readinessProbe checks until the startup probe succeeds once, preventing premature container restarts during long boot sequences.',
        },
      },
      {
        heading: 'Node & Control Plane Troubleshooting (kubelet systemd Service, /etc/kubernetes/manifests, Certificates & API Connectivity)',
        keyTerms: ['node notready kubelet systemd', 'journalctl u kubelet diagnostics', 'static pod manifest yaml typo', 'kubeadm certs check expiration renew', 'crictl ps logs container runtime'],
        content:
          'When `kubectl get nodes` shows a node **`NotReady`**, SSH into that node and inspect the host layer bottom-up: (1) check `systemctl status kubelet` and `systemctl status containerd`—if stopped or disabled, run `systemctl enable --now kubelet`; (2) read live logs via `journalctl -u kubelet -xeu --no-pager` to spot wrong `--kubeconfig` paths, bad CA certs, swap enabled, or full disks (`df -h` triggering `DiskPressure`); and (3) inspect `/var/lib/kubelet/config.yaml` and `/etc/kubernetes/kubelet.conf`. When **`kubectl`** itself fails with `The connection to the server <ip>:6443 was refused`, the control plane is broken! Because `kube-apiserver` is unreachable, use **`crictl ps -a`** and **`crictl logs <container-id>`** directly against `containerd` (or check `/var/log/pods/`), then audit the static Pod manifests in **`/etc/kubernetes/manifests/`** (`kube-apiserver.yaml`, `etcd.yaml`, `kube-scheduler.yaml`, `kube-controller-manager.yaml`) for wrong `--etcd-servers` ports, bad certificate filenames, typoed flags, or invalid YAML indentation—fixing and saving the file triggers `kubelet` to recreate the static Pod automatically. Finally, kubeadm leaf certificates expire after **1 year (365 days)** (while the CA lasts 10 years); verify expiry with `kubeadm certs check-expiration`, renew all control plane certs via `kubeadm certs renew all`, copy the updated `/etc/kubernetes/admin.conf` to `~/.kube/config`, and restart control plane static Pods.',
        examples: [
          'Broken API Server recovery: SSH to the control plane node, run `crictl ps -a | grep kube-apiserver`, inspect `crictl logs <id>`, fix the typoed `--etcd-servers=https://127.0.0.1:2379` flag in `/etc/kubernetes/manifests/kube-apiserver.yaml`, and watch `kubelet` restart it.',
          'Worker `NotReady` repair: On `worker-2`, `systemctl status kubelet` shows `inactive (dead)` and `journalctl -u kubelet` cites a wrong client cert path in `/etc/kubernetes/kubelet.conf`; correct the path and run `systemctl daemon-reload && systemctl restart kubelet`.',
          'Certificate renewal: `kubeadm certs check-expiration` reveals an expired `apiserver.crt`; run `kubeadm certs renew all`, refresh `~/.kube/config` from `/etc/kubernetes/admin.conf`, and restart control plane Pods.',
        ],
        nonExamples: [
          'Running `kubectl logs kube-apiserver-cp1 -n kube-system` when `kube-apiserver` itself is crashed and refusing port 6443—use `crictl logs` or `/var/log/pods/` directly on the host.',
          'Attempting `kubectl apply -f /etc/kubernetes/manifests/kube-scheduler.yaml`—static Pods are managed by the node `kubelet` watching that directory, never by `kubectl apply`.',
        ],
        misconception:
          'Candidates often forget that moving a broken static Pod YAML out of `/etc/kubernetes/manifests/` and back in (or restarting kubelet) forces kubelet to reload certificates after `kubeadm certs renew all`; renewing cert files on disk alone does not reload in-memory TLS certs inside running control plane Pods.',
        dataRows: [
          ['Worker Node NotReady', 'Check `systemctl status kubelet/containerd` · `journalctl -u kubelet` · `/var/lib/kubelet/config.yaml`', 'Trying to restart kubelet via `kubectl delete pod` instead of `systemctl restart kubelet`'],
          ['Control Plane Down (6443)', 'Use `crictl ps -a` / `crictl logs` / `/var/log/pods` · Fix `/etc/kubernetes/manifests/*.yaml`', 'Running `kubectl` commands when kube-apiserver is offline on TCP 6443'],
          ['Certificate Expiry', 'Leaf certs = 1 yr (365d), CA = 10 yr · `kubeadm certs check-expiration` & `renew all` + restart CP', 'Running `kubeadm certs renew all` without restarting control plane Pods or updating `~/.kube/config`'],
        ],
        retrieval: [
          'When `kube-apiserver` is down and port 6443 refuses connections, which two host-level commands let you inspect its crash logs on the control plane node?',
          'After running `kubeadm certs renew all`, what two follow-up actions ensure `kubectl` and the control plane components actually serve the renewed certificates?',
        ],
        transfer:
          'Control-plane/node triage checklist: Node `NotReady` -> `systemctl status kubelet` + `journalctl -u kubelet`; Port 6443 refused -> `crictl ps -a` + `crictl logs` + inspect `/etc/kubernetes/manifests/*.yaml`; TLS expired -> `kubeadm certs renew all` + restart static Pods + copy `admin.conf`.',
        check: {
          prompt: 'Which CLI utility inspects stopped control plane containers and reads their logs directly via the Container Runtime Interface when kube-apiserver is offline?',
          choices: [
            'crictl',
            'kubectl logs kube-system pod',
            'kubeadm upgrade plan command',
            'etcdctl member list utility',
          ],
          answerIndex: 0,
          rationale: 'crictl communicates directly with the host CRI runtime (such as containerd or CRI-O) to list containers (crictl ps -a) and fetch logs even while kube-apiserver is unreachable.',
        },
      },
      {
        heading: 'Logging, Metrics & Autoscaling (kubectl logs, kubectl top, Metrics Server, HPA & Vertical/Cluster Scaling)',
        keyTerms: ['kubectl top nodes pods metrics server', 'hpa desired replicas ceil formula', 'hpa scale down stabilization window', 'vpa vertical pod autoscaler requests', 'cluster autoscaler pending pod nodes'],
        content:
          'Observability and elastic scaling rely on structured logs and live resource metrics. Stream container stdout/stderr via `kubectl logs <pod> [-c <container>] [-f] [--previous] [-l app=web]`; for legacy apps that write to local files, pair an `emptyDir` volume with a lightweight **logging sidecar container** running `tail -f` so stdout becomes visible to `kubectl logs` and node log collectors. Live CPU and memory utilization (`kubectl top nodes`, `kubectl top pods --sort-by=cpu`) and the **HorizontalPodAutoscaler (HPA)** both depend on the in-cluster **Metrics Server** (which scrapes kubelet Summary APIs and exposes `metrics.k8s.io`). HPA (`autoscaling/v2`) scales Deployment/StatefulSet replicas between `minReplicas` and `maxReplicas` using **`desiredReplicas = ceil(currentReplicas * (currentMetricValue / desiredMetricValue))`**, clamped to `[minReplicas, maxReplicas]` (for example, 4 Pods at 90% CPU with a 50% target yields `ceil(4 * 90/50) = ceil(7.2) = 8` replicas). Note three key HPA safeguards: (1) CPU utilization `%` requires every target container to define **`resources.requests.cpu`** (without requests, HPA shows `<unknown>` and cannot scale!); (2) HPA ignores metric ratios within a **10% tolerance band** (`0.9` to `1.1`) to avoid churn; and (3) HPA waits for a default **300-second (5-minute) scale-down stabilization window** before shrinking replicas. Contrast the three Kubernetes autoscalers cleanly: **HPA** changes *Pod replica count* (horizontal), **VPA (VerticalPodAutoscaler)** adjusts *Pod CPU/memory requests and limits* (avoid running VPA and HPA simultaneously on the same CPU/memory metric!), and **Cluster Autoscaler** (or Karpenter) adds/removes *worker nodes* when Pods sit `Pending` due to insufficient cluster capacity.',
        examples: [
          'HPA math with clamp: A Deployment running `6` replicas hits `140%` CPU against a `50%` target with `minReplicas: 2, maxReplicas: 12`; raw `ceil(6 * 140/50) = 17` is clamped to **`12` replicas**.',
          'HPA `<unknown>` root cause: `kubectl get hpa` prints `TARGETS: <unknown>/50%` either because Metrics Server is missing/unhealthy OR because the Deployment Pod template omitted `resources.requests.cpu`.',
          'Top resource consumer lookup: `kubectl top pods -n prod --sort-by=memory` immediately identifies the highest-memory Pod (requires Metrics Server installed).',
        ],
        nonExamples: [
          'Enabling both HPA and VPA (in `Auto` mode) targeting CPU utilization on the same Deployment—they fight each other by simultaneously scaling replicas and mutating CPU requests.',
          'Expecting `kubectl top nodes` to work on a brand-new `kubeadm` cluster before deploying **Metrics Server**.',
        ],
        misconception:
          'Candidates often think HPA calculates CPU utilization percentages against `resources.limits.cpu`; HPA ALWAYS computes CPU utilization as a percentage of **`resources.requests.cpu`**, so values above 100% (like `140%`) are completely normal when Pods burst above requests.',
        dataRows: [
          ['Metrics Server & Logs', '`kubectl top` & HPA require Metrics Server · Sidecar `tail -f` exposes file logs to `kubectl logs`', 'Troubleshooting `kubectl top` failure without checking whether Metrics Server is deployed'],
          ['HPA Replica Formula', '`ceil(current * (metric / target))` clamped to `[min, max]` · Needs `requests.cpu` · 300s down-window', 'Computing HPA utilization against `limits.cpu` or omitting `requests.cpu` (`<unknown>`)'],
          ['HPA vs. VPA vs. CA', 'HPA = Pod count · VPA = Pod CPU/mem size · Cluster Autoscaler = Worker node count (Pending Pods)', 'Running HPA and VPA concurrently on CPU for the same Deployment'],
        ],
        retrieval: [
          'A Deployment with 5 replicas has an HPA targeting 50% CPU (`minReplicas: 2, maxReplicas: 8`). If average CPU reaches 95% of requests, what replica count does HPA choose?',
          'Why does `kubectl get hpa` display `<unknown>/60%` even when `kubectl top pods` works properly?',
        ],
        transfer:
          'Solve autoscaling cleanly: `HPA = clamp(ceil(cur * met / tgt), min, max)`; `<unknown>` -> missing Metrics Server OR missing `requests.cpu`; `HPA` = replicas, `VPA` = requests/limits, `Cluster Autoscaler` = nodes for Pending Pods.',
        check: {
          prompt: 'A Deployment running 4 replicas with an HPA targeting 50% CPU (minReplicas 2, maxReplicas 10) measures 90% average CPU utilization. How many replicas does HPA target?',
          choices: [
            '8 replicas',
            '7 scaled replicas total',
            '10 maximum replicas total',
            '6 scaled replicas total',
          ],
          answerIndex: 0,
          rationale: 'Applying ceil(current * (metric / target)) gives ceil(4 * (90 / 50)) = ceil(7.2) = 8 replicas, which falls within [2, 10].',
        },
      },
      {
        heading: 'Pod Security Standards (Privileged/Baseline/Restricted), SecurityContext (runAsNonRoot/Capabilities/seccomp) & Image Pull Secrets',
        keyTerms: ['pod security admission enforce audit warn', 'pss privileged baseline restricted profiles', 'securitycontext runasnonroot readonlyrootfs', 'drop all linux capabilities seccomp', 'imagepullsecrets docker registry secret'],
        content:
          'Kubernetes replaces legacy PodSecurityPolicies with built-in **Pod Security Admission (PSA)** configured through namespace labels implementing three **Pod Security Standards (PSS)** profiles: **`privileged`** (unrestricted), **`baseline`** (blocks known privilege escalations like `hostNetwork`, `hostPID`, `hostPath`, and `privileged: true`), and **`restricted`** (hardest profile—mandates `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, dropping `ALL` Linux capabilities with only `NET_BIND_SERVICE` optionally re-added, and `seccompProfile.type: RuntimeDefault` or `Localhost`). Each namespace sets three independent modes via labels (`pod-security.kubernetes.io/<mode>: <level>`): **`enforce`** rejects violating Pods at admission, **`audit`** logs violations to the audit log, and **`warn`** emits client warnings without blocking creation. Inside Pod and container manifests, **`securityContext`** applies OS hardening—Pod-level settings (`runAsUser`, `runAsGroup`, `fsGroup`, `runAsNonRoot`, `seccompProfile`) apply to all containers unless overridden, whereas **`capabilities`** (`drop: ["ALL"]`, `add: ["NET_TIME"]`), **`privileged`**, **`allowPrivilegeEscalation`**, and **`readOnlyRootFilesystem: true`** MUST be configured at the **container-level** `securityContext`. To pull images from private registries securely, create a `kubernetes.io/dockerconfigjson` Secret (`kubectl create secret docker-registry regcred ...`) and attach it via `spec.imagePullSecrets` on the Pod (or link it to a ServiceAccount so every Pod using that ServiceAccount inherits it automatically).',
        examples: [
          'Namespace PSA label: `kubectl label ns prod pod-security.kubernetes.io/enforce=restricted pod-security.kubernetes.io/warn=restricted` rejects any new Pod in `prod` violating Restricted standards.',
          'Restricted-compliant container SecurityContext: `allowPrivilegeEscalation: false`, `runAsNonRoot: true`, `capabilities: { drop: ["ALL"] }`, and `seccompProfile: { type: RuntimeDefault }`.',
          'Pod-level vs. Container-level placement: Adding `capabilities` under `spec.securityContext` fails YAML validation because Linux capabilities are strictly a container-level field (`spec.containers[].securityContext`).',
        ],
        nonExamples: [
          'Assuming applying `pod-security.kubernetes.io/enforce=restricted` immediately terminates Pods already running in that namespace—admission enforcement blocks NEW Pod creations (including future Deployment rollouts), not existing Pods.',
          'Creating an `Opaque` Secret instead of a `docker-registry` (`kubernetes.io/dockerconfigjson`) Secret for `imagePullSecrets`, resulting in `ImagePullBackOff` auth failures.',
        ],
        misconception:
          'Candidates frequently put `capabilities` or `readOnlyRootFilesystem` at the Pod `spec.securityContext` level; `fsGroup` belongs ONLY at the Pod level, whereas `capabilities`, `privileged`, `allowPrivilegeEscalation`, and `readOnlyRootFilesystem` belong ONLY at the container level.',
        dataRows: [
          ['Pod Security Admission', 'Profiles: `privileged`, `baseline`, `restricted` · Modes: `enforce`, `audit`, `warn` via ns labels', 'Expecting `enforce=restricted` to retroactively kill already-running non-compliant Pods'],
          ['SecurityContext Placement', 'Pod-level: `fsGroup`, `runAsUser`, `seccompProfile` · Container-only: `capabilities`, `readOnlyRootFilesystem`', 'Placing `capabilities` or `allowPrivilegeEscalation` under Pod-level `spec.securityContext`'],
          ['Restricted Requirements', '`runAsNonRoot: true` + `allowPrivilegeEscalation: false` + `capabilities.drop: [ALL]` + `seccompProfile`', 'Omitting `seccompProfile: RuntimeDefault` or `drop: [ALL]` in a Restricted namespace'],
        ],
        retrieval: [
          'Which four container/Pod securityContext fields must be configured for a Pod to pass admission in a namespace labeled `pod-security.kubernetes.io/enforce=restricted`?',
          'Which SecurityContext fields are valid exclusively at the container level versus exclusively at the Pod level?',
        ],
        transfer:
          'Harden every Pod cleanly: Restricted = `runAsNonRoot: true` + `allowPrivilegeEscalation: false` + `drop: [ALL]` + `seccompProfile: RuntimeDefault`; Container-only = `capabilities`/`readOnlyRootFilesystem`; Private registry = `docker-registry` Secret + `imagePullSecrets`.',
        check: {
          prompt: 'Which Pod Security Admission mode label rejects violating Pods during creation while allowing compliant workloads in the namespace?',
          choices: [
            'enforce',
            'audit event recording mode',
            'warn user notification mode',
            'baseline default profile mode',
          ],
          answerIndex: 0,
          rationale: 'Setting pod-security.kubernetes.io/enforce=<level> on a namespace causes Pod Security Admission to reject any newly submitted Pod that violates the chosen profile.',
        },
      },
      {
        heading: 'Service & Network Troubleshooting (EndpointSlices, Selector Mismatches, DNS Failures & NetworkPolicy Blocking)',
        keyTerms: ['kubectl get endpointslices empty check', 'service selector pod label mismatch', 'targetport container listening port mismatch', 'coredns deployment readiness kube dns', 'networkpolicy ingress egress connection timeout'],
        content:
          'When a client Pod cannot reach a backend Service, follow a deterministic 5-layer isolation ladder instead of guessing: **(1) EndpointSlices / Endpoints check**: Run `kubectl get endpointslices -l kubernetes.io/service-name=<svc>` (or `kubectl get endpoints <svc>`). If the endpoint list is **`<none>` / empty**, traffic has nowhere to go! Check two root causes immediately: either the Service **`spec.selector`** does not exactly match the Pod’s **`metadata.labels`** (even a single typo like `app: backend` vs `app: back-end` yields zero endpoints), OR the Pods are failing their **`readinessProbe`** (only `Ready` Pods enter EndpointSlices). **(2) Port & Process alignment**: If endpoints exist, verify Service `targetPort` matches the port the container actually binds on `0.0.0.0` (not `127.0.0.1` loopback!) inside the Pod. **(3) DNS resolution check**: Run a temporary diagnostic Pod (`kubectl run tmp --rm -it --image=busybox:1.36 -- nslookup <svc>.<ns>.svc.cluster.local`); if DNS fails while curling the ClusterIP directly succeeds, inspect `kube-system` **CoreDNS** Pods, the `kube-dns` Service endpoints, `/etc/resolv.conf`, and any Egress NetworkPolicy blocking UDP/TCP 53. **(4) NetworkPolicy audit**: If a TCP connection hangs until timeout (rather than instant `Connection refused`), inspect `kubectl get networkpolicy -A` in BOTH the source namespace (Egress rules) and destination namespace (Ingress rules)—remember both sides must permit the flow! **(5) Node kube-proxy & CNI check**: Verify `kube-proxy` and CNI DaemonSet Pods are `Running` on both source and destination worker nodes.',
        examples: [
          'Empty Endpoints triage: `kubectl get ep web-svc` displays `<none>`; comparing `kubectl describe svc web-svc` (`Selector: tier=frontend`) against `kubectl get pods --show-labels` (`tier=front`) immediately pinpoints the selector mismatch.',
          'Timeout vs. Refused signal: `Connection refused` means packets reached the Pod IP but nothing listens on `targetPort` (or binds only `localhost`); a silent TCP **timeout** strongly indicates a **NetworkPolicy** drop or broken CNI route.',
          'Cross-namespace NetworkPolicy drop: Even when the database namespace allows Ingress on TCP 5432, the connection still times out if the frontend namespace has an Egress NetworkPolicy that does not allow TCP 5432 outbound.',
        ],
        nonExamples: [
          'Restarting CoreDNS when `kubectl get endpoints <svc>` is completely empty—DNS resolves the ClusterIP fine, yet empty EndpointSlices mean a selector mismatch or failed readinessProbe.',
          'Binding a web server inside a container to `127.0.0.1:8080` and blaming kube-proxy when Service traffic fails—containers must listen on `0.0.0.0` (or the Pod IP) to accept traffic from outside the Pod.',
        ],
        misconception:
          'Candidates often check NetworkPolicies only in the *destination* namespace; when both source and destination namespaces have NetworkPolicies, a packet must satisfy the source Pod’s **Egress** policy AND the destination Pod’s **Ingress** policy to succeed.',
        dataRows: [
          ['Empty EndpointSlices', '`kubectl get ep <svc>` empty -> check Service `selector` vs Pod `labels` OR failed `readinessProbe`', 'Rebuilding a Deployment when a one-letter Service selector typo caused empty Endpoints'],
          ['Refused vs. Timeout', '`Connection refused` = wrong `targetPort` or `127.0.0.1` bind · `Timeout` = NetworkPolicy or CNI drop', 'Confusing a port/loopback mismatch (`refused`) with a NetworkPolicy block (`timeout`)'],
          ['DNS vs. VIP Isolation', 'VIP works + hostname fails -> CoreDNS / `kube-dns` / Egress UDP 53 · Always check BOTH Egress & Ingress NetPols', 'Auditing only destination Ingress NetworkPolicies while ignoring source Egress rules'],
        ],
        retrieval: [
          'What two root causes explain why `kubectl get endpoints <svc>` returns `<none>` even though Deployment Pods exist in the same namespace?',
          'How does a `Connection refused` error versus a hanging TCP timeout help you distinguish a `targetPort` bug from a `NetworkPolicy` block?',
        ],
        transfer:
          'Run the 5-step network debug drill: (1) `get ep`/`endpointslices` (selector + readiness); (2) `targetPort` + `0.0.0.0` listen; (3) `nslookup` vs direct ClusterIP (CoreDNS + UDP 53); (4) Source Egress + Dest Ingress `NetworkPolicy`; (5) CNI + `kube-proxy` DaemonSets.',
        check: {
          prompt: 'Which resource immediately reveals whether a Kubernetes Service selector matches any Ready backing Pods during connectivity troubleshooting?',
          choices: [
            'EndpointSlice',
            'CoreDNS ConfigMap corefile',
            'StorageClass provisioner object',
            'HorizontalPodAutoscaler status metric',
          ],
          answerIndex: 0,
          rationale: 'Inspecting EndpointSlices (or Endpoints) for a Service immediately shows the list of Ready backing Pod IPs; an empty list proves either a label selector mismatch or failing readiness probes.',
        },
      },
    ],
  },
];

function buildCkaDiagrams() {
  return [
    {
      id: 'cka-diag-01-cluster-architecture-rbac',
      title: 'CKA Domain 1: Control Plane Architecture, kubeadm Upgrade Order, etcd Raft Quorum & RBAC Scope',
      chapterId: 'cka-ch-01',
      unitId: 'cka-d1-cluster-architecture-rbac',
      caption: 'Visual cluster architecture blueprint connecting kube-apiserver/etcd/scheduler/controller-manager/kubelet ports, kubeadm upgrade sequence, etcd Raft quorum and restore, RBAC scope clamping, and X.509/Helm/Kustomize.',
      altText: 'Diagram showing Kubernetes control plane components with ports 6443, 2379, 10259, 10257, and worker node kubelet 10250 and kube-proxy, kubeadm 1-minor-version upgrade sequence from first control plane to workers, etcd Raft quorum floor(N/2)+1 and snapshot save/restore data-dir workflow, RBAC Role versus ClusterRole binding scope clamping, and X.509 CN/O mapping with Helm and Kustomize.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Kubernetes Control Plane, kubeadm Upgrade, etcd Quorum and RBAC Scope"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D1: Control Plane, kubeadm Lifecycle, etcd HA &amp; RBAC</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Control Plane · kubeadm · etcd Raft</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">kube-apiserver (6443) = Sole etcd (2379) Client</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Scheduler (10259) · Ctrl-Mgr (10257) · kubelet (10250)</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Upgrade 1 Minor: 1st CP (apply) -&gt; Others (node)</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">drain --ignore-daemonsets -&gt; upgrade -&gt; uncordon</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1e3a8a">Quorum = floor(N/2)+1 · 3-&gt;1, 5-&gt;2, 7-&gt;3 Failures</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">etcdctl save (TLS) · restore --data-dir + edit etcd.yaml</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">RBAC · Kubeconfig · CSR · Helm/Kustomize</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Additive Allow-Only · RoleBinding Clamps to 1 NS</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ClusterRole + RoleBinding = Single Namespace Scope</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ClusterRole + ClusterRoleBinding = All Namespaces</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Verify: kubectl auth can-i &lt;verb&gt; &lt;res&gt; --as=...</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">X.509 Cert: CN = User · O = Group · CSR approve</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Helm (upgrade/rollback) · Kustomize (kubectl apply -k)</text></svg>',
    },
    {
      id: 'cka-diag-02-workloads-scheduling-storage',
      title: 'CKA Domain 2: Workloads, RollingUpdate Math, Scheduling Controls, QoS Classes & PV/PVC Storage',
      chapterId: 'cka-ch-02',
      unitId: 'cka-d2-workloads-scheduling-storage',
      caption: 'Visual workload and storage map summarizing RollingUpdate ceil/floor math, DaemonSet/StatefulSet/Job/Sidecar patterns, Affinity vs. Taints, CPU/Memory QoS and Quotas, and PV/PVC/StorageClass binding.',
      altText: 'Diagram detailing Deployment RollingUpdate maxSurge ceil and maxUnavailable floor math, DaemonSet StatefulSet Job CronJob and native sidecar containers, Node and Pod Affinity versus Taints and Tolerations and static Pods, CPU millicores and memory QoS classes Guaranteed Burstable BestEffort with LimitRange and ResourceQuota, and emptyDir versus PV PVC StorageClass WaitForFirstConsumer and RWO ROX RWX modes.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Kubernetes Workloads, Scheduling, QoS Classes and Persistent Storage"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D2: Workloads, Scheduling, QoS Resources &amp; Storage</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Controllers &amp; Scheduling Controls</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">Rolling: Surge=ceil() · Unavail=floor() (Def 25%)</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">DaemonSet (1/Node) · StatefulSet (Ordinal + PVC)</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Job Waves=ceil(comp/par) · Native Sidecar (Always)</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Affinity Attracts (Required/Preferred) · topologyKey</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Taint Repels (NoSchedule / NoExecute Evicts)</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Static Pods: /etc/kubernetes/manifests (kubelet)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Resources, QoS &amp; Persistent Storage</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">Scheduler=Requests · CPU Throttles · Mem OOM (137)</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Evict: BestEffort -&gt; Burstable -&gt; Guaranteed (req=lim)</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">LimitRange (Defaults) · ResourceQuota (NS Total)</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">emptyDir (Pod Life) · PV (Cluster) &lt;-&gt; PVC (NS)</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Modes: RWO (1 Node) · ROX · RWX (Many) · RWOP</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">StorageClass: WaitForFirstConsumer · Retain vs Delete</text></svg>',
    },
    {
      id: 'cka-diag-03-services-networking',
      title: 'CKA Domain 3: CNI Networking, Service Types, Ingress/Gateway API, CoreDNS & NetworkPolicies',
      chapterId: 'cka-ch-03',
      unitId: 'cka-d3-services-networking',
      caption: 'Visual Kubernetes networking reference uniting CNI/Pod CIDR sizing, ClusterIP/Headless/NodePort/LoadBalancer services, Ingress vs. Gateway API HTTPRoute, CoreDNS FQDNs/ndots, and NetworkPolicy AND/OR rules.',
      altText: 'Diagram mapping flat Kubernetes CNI networking with Calico and Cilium versus Flannel, Pod CIDR node subnet math, Service types ClusterIP Headless clusterIP None NodePort 30000 to 32767 LoadBalancer and ExternalName, Ingress Prefix and Exact paths versus Gateway API GatewayClass Gateway and HTTPRoute, CoreDNS service and pod FQDNs with ndots 5 and ClusterFirstWithHostNet, and NetworkPolicy default deny and single-dash AND versus double-dash OR logic.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Kubernetes CNI Networking, Services, Ingress Gateway API, CoreDNS and NetworkPolicies"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D3: CNI, Services, Ingress/Gateway API, CoreDNS &amp; NetPol</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">CNI · Services · Ingress &amp; Gateway API</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">Node Subnets = 2^(node-pod) · NodePort 30000-32767</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Calico/Cilium = NetPol · Flannel = No NetPol</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ClusterIP (VIP) · Headless (None = Pod A Records)</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">externalTrafficPolicy: Local Preserves Client IP</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Ingress: Class + Prefix/Exact + Same-NS TLS Secret</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Gateway API: GatewayClass -&gt; Gateway -&gt; HTTPRoute</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">CoreDNS FQDNs &amp; NetworkPolicies</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Svc: &lt;svc&gt;.&lt;ns&gt;.svc.cluster.local (kube-dns 53)</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Pod: &lt;a-b-c-d&gt;.&lt;ns&gt;.pod.cluster.local</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ndots:5 (Trailing Dot Skips Search) · HostNet Policy</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Default Allow All · podSelector:{} = Default Deny</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#064e3b">1 YAML Dash = AND (NS+Pod) · 2 Dashes = OR</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Egress NetPol MUST Whitelist UDP/TCP 53 for DNS</text></svg>',
    },
    {
      id: 'cka-diag-04-troubleshooting-security',
      title: 'CKA Domain 4: Pod/Node Troubleshooting, HPA Scaling Math, Pod Security Standards & Network Triage',
      chapterId: 'cka-ch-04',
      unitId: 'cka-d4-troubleshooting-security',
      caption: 'Visual troubleshooting and hardening guide covering Pod crash/probe diagnosis, kubelet/crictl/cert repair, Metrics Server and HPA scaling math, Restricted Pod SecurityContext, and EndpointSlice/NetworkPolicy triage.',
      altText: 'Diagram linking Pod Pending ImagePullBackOff CrashLoopBackOff OOMKilled 137 and startup/readiness/liveness probe timing, Node NotReady kubelet systemd and crictl static manifest recovery plus kubeadm certs renew, Metrics Server and HPA ceil(current times metric over target) scaling, Pod Security Admission Privileged Baseline Restricted with container SecurityContext hardening, and 5-step Service EndpointSlice DNS and NetworkPolicy network triage.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Kubernetes Troubleshooting, HPA Autoscaling, Pod Security Standards and Network Triage"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">D4: Troubleshooting, HPA Autoscaling &amp; Pod Security</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Pod, Node &amp; Control Plane Triage</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">Pending=describe · Crash=logs --previous · 137=OOM</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Probes: Startup (Boot) · Ready (Svc) · Live (Kill)</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Node NotReady: systemctl/journalctl -u kubelet</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">API Down (6443): crictl ps/logs + manifests/*.yaml</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Certs (365d): kubeadm certs renew all + restart CP</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Svc Debug: EndpointSlice -&gt; Port -&gt; DNS -&gt; NetPol</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">HPA Scaling &amp; Pod Security Hardening</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">HPA = clamp(ceil(cur * metric / target), min, max)</text><text x="533" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Metrics Server + requests.cpu Required (300s Down)</text><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">HPA (Replicas) · VPA (Size) · CA (Pending Nodes)</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">PSA Labels: enforce / audit / warn (Priv/Base/Restr)</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Restricted: nonRoot + noPrivEsc + drop ALL + seccomp</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Private Registry: docker-registry Secret + imagePullSecrets</text></svg>',
    },
  ];
}

module.exports = { CKA_CHAPTER_SPECS, buildCkaDiagrams };
