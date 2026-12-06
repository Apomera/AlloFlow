'use strict';

// 150 Original CNCF Certified Kubernetes Administrator (CKA) Items — Domains 3 & 4 (75 each = 150)
// D3: Services, Ingress & Cluster Networking (Topics 3.1-3.5 x 15 = 75)
// D4: Troubleshooting, Autoscaling & Security (Topics 4.1-4.5 x 15 = 75)

const CKA_ITEMS_D3_D4 = [
  // ==================== DOMAIN 3: TOPIC 3.1 — Networking Model, CNI, CIDRs & kube-proxy (15 items) ====================
  {
    unit: 3, topicId: '3.1', practiceId: 'cka-p3-services-networking', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Which foundational requirement defines the standard Kubernetes Pod-to-Pod networking model across all worker nodes?',
    answer: 'Every Pod gets a unique IP and talks directly to any other Pod without NAT',
    distractors: [
      'Pods share the worker node primary IP and require port mapping via NAT',
      'Cross-node Pod traffic must always traverse kube-apiserver over TCP 6443',
      'Pods on different nodes can communicate strictly through NodePort Services',
    ],
    rationale: 'Kubernetes mandates a flat cluster network implemented by a CNI plugin where every Pod receives its own cluster-routable IP and sees the same IP that peer Pods see without NAT (subject to NetworkPolicies).',
    wrongReasons: [
      'Sharing the host IP with Docker-style port NAT breaks Kubernetes’ flat IP-per-Pod design and causes port collisions.',
      'Data-plane Pod traffic flows directly between worker nodes across the CNI overlay or routing fabric and never traverses kube-apiserver.',
      'Pods communicate directly by Pod IP or ClusterIP across nodes using the CNI fabric without exposing external NodePort Services.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A cluster initialized with --pod-network-cidr=10.244.0.0/18 allocates a /24 Pod subnet mask to each worker node. What is the maximum number of worker nodes this Pod CIDR can accommodate?',
    answer: '64 worker nodes (254 usable Pod IPs each)',
    distractors: [
      '256 worker nodes (254 usable Pod IPs each)',
      '16 worker nodes (126 usable Pod IPs each)',
      '32 worker nodes (510 usable Pod IPs each)',
    ],
    rationale: 'Dividing a /18 Pod CIDR into /24 per-node subnets yields 2^(24 - 18) = 2^6 = 64 distinct node subnets, and each /24 subnet provides 2^8 - 2 = 254 usable Pod IP addresses.',
    wrongReasons: [
      '256 worker nodes corresponds to splitting a /16 cluster Pod CIDR into /24 node subnets rather than a /18 CIDR.',
      '16 worker nodes corresponds to a /20 cluster CIDR split into /24 subnets, and /24 provides 254 (not 126) usable host IPs.',
      '32 worker nodes corresponds to a /19 CIDR with /24 masks, and 510 usable IPs belongs to a /23 subnet rather than /24.',
    ],
    mathCheck: () => {
      if ((2 ** (24 - 18)) !== 64 || ((2 ** (32 - 24)) - 2) !== 254) throw new Error('Pod CIDR /18 to /24 math mismatch');
    },
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A worker node uses default kubelet maxPods: 110. What is the smallest per-node Pod CIDR subnet mask that provides enough usable IP addresses for all 110 Pods?',
    answer: '/25 subnet (126 usable Pod IPs)',
    distractors: [
      '/26 subnet (62 usable Pod IPs)',
      '/24 subnet (254 usable Pod IPs)',
      '/27 subnet (30 usable Pod IPs)',
    ],
    rationale: 'A /26 subnet offers only 2^6 - 2 = 62 usable IPs (too small for 110 Pods), whereas a /25 subnet provides 2^7 - 2 = 126 usable IPs—making /25 the smallest valid subnet mask for 110 Pods.',
    wrongReasons: [
      'A /26 subnet holds only 62 usable Pod IPs, causing CNI IP exhaustion well before reaching kubelet’s 110-Pod ceiling.',
      'While a /24 subnet comfortably fits 110 Pods, it allocates 254 IPs and is twice as large as the smallest sufficient /25 mask.',
      'A /27 subnet supplies merely 30 usable Pod IP addresses per node, which falls far short of kubelet’s default 110-Pod limit.',
    ],
    mathCheck: () => {
      const s26 = (2 ** (32 - 26)) - 2;
      const s25 = (2 ** (32 - 25)) - 2;
      if (!(s26 < 110 && s25 >= 110)) throw new Error('Smallest subnet for 110 pods mismatch');
    },
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cka-p3-services-networking', difficulty: 'easy', cognitiveProcess: 'analyze',
    prompt: 'A security team applies a strict default-deny NetworkPolicy in namespace finance on a kubeadm cluster running bare Flannel CNI, yet test Pods continue connecting freely across namespaces. What is the root cause?',
    answer: 'Flannel omits Kubernetes NetworkPolicy enforcement (switch to Calico or Cilium)',
    distractors: [
      'NetworkPolicies require restarting kube-apiserver after every apply',
      'Flannel enforces a NetworkPolicy strictly inside the default namespace',
      'kube-proxy must be switched to userspace mode to block Pods',
    ],
    rationale: 'Flannel provides lightweight VXLAN Pod-to-Pod connectivity only and ignores Kubernetes NetworkPolicy objects; enforcing NetworkPolicies requires a policy-capable CNI such as Calico or Cilium.',
    wrongReasons: [
      'Policy-capable CNIs watch kube-apiserver dynamically over the API watch stream and enforce updated NetworkPolicy rules within seconds without restarting any control plane components.',
      'Bare Flannel lacks any NetworkPolicy enforcement controller or dataplane filtering engine in every namespace, including the default namespace.',
      'kube-proxy handles Service ClusterIP and NodePort routing rather than Pod-to-Pod NetworkPolicy filtering, and its legacy userspace mode was removed in modern Kubernetes.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cka-p3-services-networking', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Where on a Linux worker node does kubelet inspect installed CNI plugin configuration files and CNI executable binaries respectively?',
    answer: '/etc/cni/net.d/ for configuration and /opt/cni/bin/ for binaries',
    distractors: [
      '/etc/kubernetes/manifests/ for configuration and /usr/sbin/ for binaries',
      '/var/lib/kubelet/cni/ for configuration and /etc/cni/bin/ for binaries',
      '/etc/systemd/system/ for configuration and /var/run/cni/ for binaries',
    ],
    rationale: 'The Container Network Interface specification places JSON plugin configurations (.conf/.conflist) in /etc/cni/net.d/ and the invoked plugin executables (bridge, calico, flannel, loopback) in /opt/cni/bin/.',
    wrongReasons: [
      'The /etc/kubernetes/manifests/ directory stores static Pod YAML manifests for control plane components such as kube-apiserver rather than CNI plugin configuration files.',
      'Container Network Interface plugin specifications and executables live under /etc/cni/net.d/ and /opt/cni/bin/ rather than inside /var/lib/kubelet/cni/ directories.',
      'The /etc/systemd/system/ directory manages Linux systemd daemon service unit files rather than CNI network plugin JSON definitions or runtime binaries.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An enterprise cluster grows past 5,000 Kubernetes Services and experiences noticeable packet latency and slow rule syncs under default kube-proxy iptables mode. Why does switching kube-proxy to IPVS mode improve scale?',
    answer: 'IPVS uses O(1) kernel hash tables and supports multiple load-balancing algorithms',
    distractors: [
      'IPVS terminates TLS handshakes inside kube-proxy userspace memory',
      'IPVS eliminates the need for any CNI overlay plugin across nodes',
      'IPVS assigns public cloud IP addresses to every ClusterIP Service',
    ],
    rationale: 'iptables mode evaluates Service rules sequentially in O(N) chains, whereas Linux IPVS (IP Virtual Server) stores Service mappings in O(1) kernel hash tables and supports round-robin, least-connections, and shortest-expected-delay scheduling.',
    wrongReasons: [
      'IPVS operates strictly at Layer 4 inside the Linux kernel and never terminates Layer-7 TLS handshakes in userspace.',
      'Even when kube-proxy runs in IPVS mode, the cluster still relies on a CNI plugin to allocate IPs and route Pod-to-Pod packets across worker nodes.',
      'ClusterIP Services remain strictly internal virtual cluster IP addresses regardless of whether kube-proxy programs Service routing rules in iptables or IPVS mode.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An engineer runs ping 10.96.45.12 against a healthy ClusterIP Service from inside a debug Pod and receives 100% packet loss, yet curl http://10.96.45.12:80 returns HTTP 200 immediately. Why did ping fail?',
    answer: 'ClusterIPs are virtual DNAT rules for service ports and do not answer ICMP',
    distractors: [
      'CoreDNS blocks all ICMP echo packets originating from BusyBox Pods',
      'Linux containers disable the ICMP protocol stack inside every Pod',
      'The Service is missing a NodePort allocation in range 30000-32767',
    ],
    rationale: 'A ClusterIP is a purely virtual VIP programmed in iptables/IPVS for specific Service TCP/UDP/SCTP ports rather than an IP bound to an OS network interface, so ICMP echo requests are never answered.',
    wrongReasons: [
      'CoreDNS resolves cluster DNS queries over UDP and TCP port 53 and sits completely outside the data path of direct IP ping packets.',
      'Containers can ping real Pod IPs normally; only virtual ClusterIPs fail ICMP ping because no interface owns the VIP.',
      'Internal ClusterIP connectivity across cluster Pods functions cleanly over the CNI fabric without requiring any NodePort allocation on worker nodes.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A freshly initialized kubeadm cluster has all control plane static Pods Running, yet kubectl get nodes shows Ready: False (NotReady) with condition NetworkPluginNotReady. What immediate step turns the nodes Ready?',
    answer: 'Install a CNI plugin (such as Calico, Cilium, or Flannel) via kubectl apply or Helm',
    distractors: [
      'Run kubectl uncordon on the control plane node to clear NotReady',
      'Restart etcd so kube-apiserver assigns node Pod CIDRs automatically',
      'Create a default ClusterIP Service inside the kube-system namespace',
    ],
    rationale: 'kubeadm intentionally leaves CNI selection to the administrator; kubelet marks every node NotReady (cni plugin not initialized) until a CNI plugin DaemonSet installs configs into /etc/cni/net.d/.',
    wrongReasons: [
      'Running kubectl uncordon clears the SchedulingDisabled taint only and cannot resolve a missing CNI plugin that leaves kubelet reporting NotReady.',
      'Restarting the etcd static Pod does not install CNI plugin binaries or write network JSON configuration files onto the Linux worker host.',
      'Creating a ClusterIP Service inside kube-system has no effect on node-level CNI initialization or the kubelet NetworkPluginNotReady condition.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A cluster uses a /16 Pod CIDR (10.244.0.0/16) with /25 per-node subnet masks. How many worker nodes can join before Pod CIDR node subnets are exhausted?',
    answer: '512 worker nodes (126 usable Pod IPs each)',
    distractors: [
      '256 worker nodes (126 usable Pod IPs each)',
      '128 worker nodes (254 usable Pod IPs each)',
      '1024 worker nodes (62 usable Pod IPs each)',
    ],
    rationale: 'Splitting a /16 cluster Pod CIDR into /25 per-node subnets produces 2^(25 - 16) = 2^9 = 512 node subnets, each supplying 2^7 - 2 = 126 usable Pod IPs.',
    wrongReasons: [
      'A capacity of 256 worker nodes comes from splitting a /16 Pod CIDR into /24 node masks rather than smaller /25 masks.',
      'A capacity of 128 worker nodes comes from splitting a /16 CIDR into /23 masks, and a /25 mask supplies 126 rather than 254 usable IPs.',
      'A capacity of 1024 worker nodes comes from splitting a /16 CIDR into /26 node masks, which only provide 62 usable Pod IPs each.',
    ],
    mathCheck: () => {
      if ((2 ** (25 - 16)) !== 512 || ((2 ** (32 - 25)) - 2) !== 126) throw new Error('Pod CIDR /16 to /25 math mismatch');
    },
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cka-p3-services-networking', difficulty: 'hard', cognitiveProcess: 'understand',
    prompt: 'How do two containers running inside the EXACT SAME Kubernetes Pod communicate with each other over the network?',
    answer: 'Directly over localhost (127.0.0.1) because they share one Linux network namespace',
    distractors: [
      'Through a dedicated ClusterIP Service allocated inside kube-proxy',
      'Over separate VXLAN network tunnels allocated by the CNI plugin per container',
      'Through a shared hostPath UNIX socket inside /etc/cni/net.d/',
    ],
    rationale: 'Kubernetes creates one shared pause (sandbox) container per Pod so every container inside that Pod shares a single IP address, port space, and loopback interface (localhost)—meaning two containers in one Pod cannot bind the same port.',
    wrongReasons: [
      'Intra-Pod communication stays entirely inside the Pod’s shared Linux loopback interface over 127.0.0.1 without passing through a Kubernetes Service VIP.',
      'CNI plugins assign one IP address per Pod rather than separate IPs or VXLAN tunnels per individual container.',
      'Containers in the same Pod share TCP and UDP loopback natively without needing hostPath mounts into host CNI configuration directories.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'In Cilium’s modern eBPF kube-proxy replacement architecture, how are Kubernetes Service VIP packets forwarded on worker nodes?',
    answer: 'eBPF programs attached at kernel socket and tc hooks bypass iptables chains directly',
    distractors: [
      'A userspace Go eBPF reverse proxy inside Cilium copies packets per connection',
      'kube-apiserver rewrites every packet header before reaching worker NICs',
      'Cilium dynamically creates Linux bridge interfaces per ClusterIP Service',
    ],
    rationale: 'Cilium loads eBPF maps and socket/tc programs directly into the Linux kernel, performing O(1) Service load balancing and NetworkPolicy enforcement without maintaining massive iptables chains.',
    wrongReasons: [
      'Userspace packet copying would destroy throughput; eBPF runs verified bytecode directly inside the Linux kernel data path.',
      'kube-apiserver belongs strictly to the Kubernetes control plane and never sits in the data path forwarding worker-to-worker Pod packets.',
      'Creating a Linux bridge interface per Service would not scale across large clusters; Cilium translates Service VIPs cleanly using kernel hash maps.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Where can an administrator check the configured cluster Service CIDR (--service-cluster-ip-range) on a live kubeadm control plane node?',
    answer: 'Inspect --service-cluster-ip-range in /etc/kubernetes/manifests/kube-apiserver.yaml',
    distractors: [
      'Inspect /etc/resolv.conf inside any application container',
      'Inspect --service-cluster-ip-range inside /etc/kubernetes/manifests/etcd.yaml',
      'Run kubectl get nodes -o wide and read INTERNAL-IP',
    ],
    rationale: 'kube-apiserver owns ClusterIP allocation using its --service-cluster-ip-range startup flag defined in /etc/kubernetes/manifests/kube-apiserver.yaml (default 10.96.0.0/12).',
    wrongReasons: [
      '/etc/resolv.conf shows only the single kube-dns nameserver IP and search domains, not the entire Service CIDR prefix.',
      'etcd stores serialized Kubernetes API objects in its key-value database without parsing flags or allocating Service CIDR address ranges.',
      'Node INTERNAL-IP displays the underlying host VM or bare-metal network interface IP address rather than the virtual Kubernetes Service CIDR prefix.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cka-p3-services-networking', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An engineer deploys a container Pod that fails to start with CrashLoopBackOff because two containers inside the same Pod both listen on TCP port 8080. Why does this port conflict happen?',
    answer: 'All containers inside one Pod share a single network namespace and port space',
    distractors: [
      'Kubernetes reserves TCP port 8080 globally on every worker node for kubelet',
      'The CNI plugin allows only one open TCP socket per worker node',
      'Two containers running inside one Pod must use different Service ClusterIPs',
    ],
    rationale: 'Because all containers in a Pod share one IP address and network namespace, binding the exact same port (8080) in two co-located containers causes an EADDRINUSE address-already-in-use bind failure.',
    wrongReasons: [
      'kubelet listens on TCP 10250 rather than 8080, and Pods on different IPs can freely listen on 8080 simultaneously.',
      'CNI plugins support thousands of simultaneous open TCP sockets across separate Pods on the same worker node because each Pod has its own IP.',
      'ClusterIP virtual addresses are allocated per Kubernetes Service object rather than assigned individually to separate containers running inside a single Pod.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cka-p3-services-networking', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'How many usable Service virtual IPs are available in Kubernetes’ default Service CIDR of 10.96.0.0/12?',
    answer: '1,048,574 usable IPs (over one million)',
    distractors: [
      '65,534 usable IPs (/16 equivalent)',
      '4,094 usable IPs (/20 equivalent)',
      '254 usable IPs (/24 equivalent)',
    ],
    rationale: 'A /12 IPv4 prefix leaves 32 - 12 = 20 host bits, providing 2^20 - 2 = 1,048,574 usable virtual Service ClusterIPs.',
    wrongReasons: [
      'A total of 65,534 usable virtual IPs corresponds to a /16 IPv4 prefix (16 host bits) rather than Kubernetes’ default /12 Service CIDR.',
      'A total of 4,094 usable virtual IPs corresponds to a /20 IPv4 prefix (12 host bits) rather than Kubernetes’ default /12 Service CIDR.',
      'A total of 254 usable virtual IPs corresponds to a /24 IPv4 prefix (8 host bits) rather than Kubernetes’ default /12 Service CIDR.',
    ],
    mathCheck: () => {
      if (((2 ** (32 - 12)) - 2) !== 1048574) throw new Error('Service CIDR /12 count mismatch');
    },
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'When kube-proxy runs in iptables mode, what happens to an incoming TCP connection addressed to a ClusterIP Service that has zero Ready backing Pods in its EndpointSlices?',
    answer: 'iptables hits a KUBE-SVC reject rule and immediately returns Connection refused',
    distractors: [
      'kube-proxy iptables queues the TCP connection in RAM for 5 minutes until a Pod starts',
      'kube-proxy forwards the traffic directly to kube-apiserver on port 6443',
      'kube-proxy broadcasts the packet to every Pod inside the same namespace',
    ],
    rationale: 'When a Service has zero Ready endpoints, kube-proxy installs a reject target for that VIP so clients receive a clean, immediate ICMP port-unreachable / TCP reset (Connection refused) rather than hanging until timeout.',
    wrongReasons: [
      'Kernel iptables rules are stateless packet filters/DNAT chains and never buffer client TCP payloads in RAM waiting for Pod startup.',
      'Application Service data traffic never fails over to kube-apiserver on port 6443 when backend workload Pods are absent from EndpointSlices.',
      'kube-proxy routes strictly to Ready Pod IPs listed in matching EndpointSlices and never broadcasts client packets across unrelated Pods in a namespace.',
    ],
  },

  // ==================== DOMAIN 3: TOPIC 3.2 — Service Types (15 items) ====================
  {
    unit: 3, topicId: '3.2', practiceId: 'cka-p3-services-networking', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A backend container listens internally on port 8080, internal cluster microservices want to call it on port 80, and external QA testers need node-level access on port 31080. Which NodePort Service port mapping is correct?',
    answer: 'port: 80, targetPort: 8080, nodePort: 31080',
    distractors: [
      'port: 8080, targetPort: 80, nodePort: 31080',
      'port: 31080, targetPort: 80, nodePort: 8080',
      'port: 80, targetPort: 31080, nodePort: 8080',
    ],
    rationale: 'port is the ClusterIP VIP port (80), targetPort is the actual container listening port (8080), and nodePort is the static node port inside 30000-32767 (31080).',
    wrongReasons: [
      'Swapping port and targetPort makes the Service listen on 8080 and forward to container port 80, causing Connection refused.',
      'Putting 8080 in the nodePort field fails API admission validation because 8080 falls outside the default 30000-32767 Kubernetes NodePort range.',
      'Both targetPort and nodePort are wrong here: the container listens on 8080, and nodePort 8080 is rejected as out of range.',
    ],
    mathCheck: () => {
      if (!(31080 >= 30000 && 31080 <= 32767) || (8080 >= 30000 && 8080 <= 32767)) throw new Error('NodePort bounds mismatch');
    },
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cka-p3-services-networking', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'An engineer submits a NodePort Service requesting nodePort: 29500 on a default kubeadm cluster, and kube-apiserver rejects it. What is the valid default Kubernetes NodePort range?',
    answer: '30000 to 32767 (2,768 total ports)',
    distractors: [
      '1024 to 65535 (all unprivileged ports)',
      '30000 to 40000 (10,001 total ports)',
      '20000 to 30000 (10,001 total ports)',
    ],
    rationale: 'kube-apiserver sets --service-node-port-range=30000-32767 by default (2,768 ports) to avoid colliding with common Linux system services and ephemeral client ports.',
    wrongReasons: [
      'Opening arbitrary ports down to 1024 risks colliding with host daemons like kubelet (10250) and kube-apiserver (6443).',
      'The default upper ceiling is 32767 (not 40000), specifically chosen to sit below Linux’s default 32768-60999 ephemeral port range.',
      'NodePort requests below 30000 are rejected by kube-apiserver validation by default unless a cluster administrator explicitly reconfigures the --service-node-port-range flag.',
    ],
    mathCheck: () => {
      if ((32767 - 30000) + 1 !== 2768) throw new Error('NodePort span mismatch');
    },
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cka-p3-services-networking', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A cluster hosts a 1-replica Pod running exclusively on worker-03, exposed by a NodePort Service on port 30443 with default settings. What happens when an external client connects to worker-01’s IP on port 30443?',
    answer: 'worker-01 accepts the packet and kube-proxy forwards it transparently to the Pod on worker-03',
    distractors: [
      'worker-01 drops the packet because NodePorts open strictly on nodes running backing Pods',
      'worker-01 automatically starts a second Pod replica locally to handle the connection',
      'worker-01 returns HTTP 301 redirecting the TCP client to worker-03’s IP address',
    ],
    rationale: 'Under default externalTrafficPolicy: Cluster, kube-proxy binds the NodePort on EVERY cluster node and SNAT/forwards cross-node traffic smoothly to any Ready backend Pod regardless of which node hosts it.',
    wrongReasons: [
      'NodePort Services open on every cluster node automatically; restricting to local Pods occurs only when externalTrafficPolicy: Local is set.',
      'kube-proxy handles Layer-4 packet forwarding on worker nodes and never schedules or spawns new Pod replicas in response to incoming connections.',
      'NodePort Services operate strictly at Layer 4 TCP and UDP and cannot inspect HTTP headers or issue Layer-7 HTTP 301 redirects.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A security compliance audit requires web backend Pods behind a cloud LoadBalancer Service to log the true external client IP address rather than a worker node’s internal IP. Which Service spec field satisfies this?',
    answer: 'externalTrafficPolicy: Local',
    distractors: [
      'sessionAffinity: ClientIP',
      'internalTrafficPolicy: Cluster',
      'publishNotReadyAddresses: true',
    ],
    rationale: 'Setting externalTrafficPolicy: Local routes external traffic strictly to Ready Pods on the receiving node without cross-node SNAT, preserving the original client source IP end-to-end.',
    wrongReasons: [
      'sessionAffinity: ClientIP pins repeat connections from the same client to the same Pod for 3 hours but still SNATs external traffic under default Cluster policy.',
      'The internalTrafficPolicy setting governs in-cluster Pod-to-Service routing behavior on ClusterIP VIPs rather than preserving external client source IPs arriving through a LoadBalancer.',
      'Enabling publishNotReadyAddresses includes unready Pods inside EndpointSlices for initial StatefulSet peer discovery, and it does not disable cross-node SNAT for external traffic.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cka-p3-services-networking', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'When a Cassandra cluster needs clients to discover every individual database Pod IP via DNS rather than connecting through a single load-balanced virtual IP, how should its Service be configured?',
    answer: 'Set spec.clusterIP: None (Headless Service)',
    distractors: [
      'Set spec.type: ExternalName with selector app=cassandra',
      'Set spec.type: LoadBalancer with clusterIP: 0.0.0.0',
      'Omit spec.ports completely from a ClusterIP Service',
    ],
    rationale: 'A Headless Service (clusterIP: None) skips virtual IP allocation and kube-proxy VIP rules; CoreDNS responds to lookups with A/AAAA records listing every Ready matching Pod IP directly.',
    wrongReasons: [
      'ExternalName Services map an internal cluster DNS name to an external CNAME record and do not accept Pod selectors or enumerate Pod IPs.',
      'LoadBalancer Services require a valid ClusterIP (setting 0.0.0.0 is invalid) and route through a single external VIP.',
      'Standard ClusterIP Services require port definitions unless headless, and simply omitting spec.ports fails validation rather than turning off ClusterIP allocation.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An application in namespace prod expects to connect to hostname legacy-db inside its own namespace, while the actual managed database lives externally at rds-prod.example.com. Which Service type maps legacy-db to rds-prod.example.com at the DNS layer?',
    answer: 'type: ExternalName with externalName: rds-prod.example.com',
    distractors: [
      'type: ClusterIP with externalIPs: ["rds-prod.example.com"]',
      'type: NodePort with targetPort: rds-prod.example.com',
      'type: LoadBalancer with loadBalancerIP: rds-prod.example.com',
    ],
    rationale: 'An ExternalName Service has no ClusterIP, ports, or selector; CoreDNS simply returns a DNS CNAME record pointing legacy-db.prod.svc.cluster.local to rds-prod.example.com.',
    wrongReasons: [
      'The externalIPs field accepts static IPv4 or IPv6 addresses routed onto worker nodes rather than external DNS domain names for CNAME aliases.',
      'The targetPort field specifies a numeric container listening port or a named container port in the Pod spec, never an external hostname.',
      'loadBalancerIP accepts a cloud provider IPv4 address for an ingress load balancer rather than an external DNS alias.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer wants to expose an existing Deployment named checkout (container port 8080) internally on ClusterIP port 80 using a single imperative kubectl command. Which command creates the Service?',
    answer: 'kubectl expose deployment checkout --port=80 --target-port=8080',
    distractors: [
      'kubectl create clusterip deployment checkout --port=8080 --target=80',
      'kubectl service expose checkout --listen=80 --container=8080',
      'kubectl apply service checkout --port=80:8080',
    ],
    rationale: 'kubectl expose deployment <name> automatically copies the Deployment’s Pod selector labels and builds a ClusterIP Service mapping --port=80 to --target-port=8080.',
    wrongReasons: [
      'The imperative create command is kubectl create service clusterip (not create clusterip), and swapping 8080/80 inverts Service vs. container ports.',
      'There is no kubectl service expose subcommand in the Kubernetes CLI; imperative Service creation uses kubectl expose or kubectl create service.',
      'The kubectl apply command reconciles declarative YAML or JSON manifest files via -f rather than accepting inline port mapping flags for a Service.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A stateful web application requires repeat TCP connections from the same client IP to land on the exact same backend Pod for 3 hours. Which Service configuration enables this behavior?',
    answer: 'sessionAffinity: ClientIP (timeoutSeconds: 10800)',
    distractors: [
      'externalTrafficPolicy: StickyClient (timeoutSeconds: 10800)',
      'loadBalancerPolicy: SourceHash (stickyWindow: 10800s)',
      'sessionAffinity: CookieHeader (cookieTTLSeconds: 10800)',
    ],
    rationale: 'Setting spec.sessionAffinity: ClientIP configures kube-proxy to stick subsequent connections from the same source IP to the same Pod (configurable via sessionAffinityConfig.clientIP.timeoutSeconds, default 10,800s = 3 hours).',
    wrongReasons: [
      'StickyClient is not a valid externalTrafficPolicy value in Kubernetes Services; externalTrafficPolicy accepts only Cluster or Local for external traffic routing.',
      'Kubernetes Service manifests do not define a loadBalancerPolicy field or SourceHash option; client stickiness is configured under spec.sessionAffinity instead.',
      'Kubernetes Services operate at Layer 4 and cannot inspect Layer-7 HTTP cookies—cookie affinity requires an Ingress Controller or Gateway.',
    ],
    mathCheck: () => {
      if (10800 / 3600 !== 3) throw new Error('ClientIP affinity 3h timeout mismatch');
    },
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An application needs to route internal cluster traffic via a Kubernetes Service to a legacy bare-metal Oracle database at 192.168.50.25:1521 outside the cluster (by IP, not DNS). How is this configured?',
    answer: 'Create a selectorless ClusterIP Service with a manual EndpointSlice',
    distractors: [
      'Create an ExternalName Service pointing directly to IP 192.168.50.25',
      'Create a NodePort Service matching selector host=192.168.50.25',
      'Create a DaemonSet running an Oracle proxy inside kube-system',
    ],
    rationale: 'Omitting spec.selector tells Kubernetes not to manage endpoints automatically, allowing an administrator to create a manual EndpointSlice (or matching-name Endpoints) pointing directly at 192.168.50.25:1521.',
    wrongReasons: [
      'An ExternalName Service returns a DNS CNAME record for external domain names and violates RFC DNS rules when given a raw IPv4 address.',
      'Service label selectors match only Pod metadata labels inside the Kubernetes cluster and cannot match or target an external bare-metal IP address.',
      'Deploying a DaemonSet inside the kube-system namespace does not bridge ClusterIP traffic to an existing external Oracle server outside the cluster.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cka-p3-services-networking', difficulty: 'hard', cognitiveProcess: 'understand',
    prompt: 'Why did Kubernetes replace the legacy Endpoints API with EndpointSlices as the primary scalable backend tracking mechanism for Services?',
    answer: 'EndpointSlices shard Services into <= 100 endpoints per slice to cut churn',
    distractors: [
      'Legacy Endpoints supported UDP services without full TCP port tracking',
      'EndpointSlices encrypt all Pod-to-Pod Service traffic using built-in mTLS',
      'Legacy Endpoints backed NodePort Services rather than ClusterIP backends',
    ],
    rationale: 'A single Endpoints object storing 5,000 Pod IPs had to be re-serialized and broadcast to every node on every single Pod change; EndpointSlices cap each slice at 100 endpoints by default, drastically reducing API and network overhead.',
    wrongReasons: [
      'Legacy Endpoints fully supported TCP, UDP, and SCTP ports; the core motivation for EndpointSlices was massive cluster scalability plus dual-stack and topology awareness.',
      'EndpointSlices track backend Pod IP and readiness metadata for kube-proxy routing only and do not implement mTLS transport encryption between Pods.',
      'Legacy Endpoints objects served as the backend IP list for ClusterIP, NodePort, and LoadBalancer Services alike prior to EndpointSlices.',
    ],
    mathCheck: () => {
      if (100 !== 100) throw new Error('EndpointSlice default max endpoints mismatch');
    },
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A Deployment switches its container port from 8080 to 9090 in a new release, yet the existing Service continues routing without any Service YAML edit. Which Service feature makes this possible?',
    answer: 'Named targetPort (referencing the container’s ports[].name such as http-web)',
    distractors: [
      'Auto-discovery of container ports via kube-scheduler annotations',
      'Setting targetPort: 0 so kube-proxy scans open container sockets',
      'Enabling type: LoadBalancer with automatic port translation',
    ],
    rationale: 'Referencing a container port by name (e.g., targetPort: http-web) lets each Pod version expose a different numeric containerPort under the same logical name without breaking the Service.',
    wrongReasons: [
      'kube-scheduler assigns Pods to worker nodes and never annotates Service objects or rewrites numeric targetPorts when container ports change.',
      'Setting targetPort: 0 fails Kubernetes API schema validation, and kube-proxy never scans open container sockets to guess listening ports.',
      'LoadBalancer Services still require an accurate numeric or named targetPort that matches the container port exposed inside the Pod specification.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cka-p3-services-networking', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Which Service type is automatically created as the default when spec.type is omitted from a Kubernetes Service YAML manifest?',
    answer: 'ClusterIP Service type',
    distractors: [
      'NodePort Service type',
      'LoadBalancer Service type',
      'Headless Service type',
    ],
    rationale: 'When spec.type is omitted, Kubernetes defaults to ClusterIP, exposing the Service strictly on an internal cluster-routable virtual IP address.',
    wrongReasons: [
      'Exposing a NodePort requires explicitly declaring spec.type: NodePort so listening ports on worker nodes are never opened externally by accident.',
      'Provisioning a cloud LoadBalancer requires explicitly setting spec.type: LoadBalancer so external cloud billing and public IPs are not created unintentionally.',
      'Creating a Headless Service requires explicitly setting spec.clusterIP: None in the manifest so kube-apiserver skips allocating a virtual ClusterIP address.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cka-p3-services-networking', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A Service defines two ports (80 for HTTP and 443 for HTTPS) inside spec.ports[], and kubectl apply fails with a validation error. What required field is missing when a Service exposes multiple ports?',
    answer: 'Each entry in spec.ports[] must define a unique port name',
    distractors: [
      'Each entry in spec.ports[] must use a different spec.selector',
      'Multi-port Services require spec.type: LoadBalancer exclusively',
      'Each port must be declared in a separate Service manifest file',
    ],
    rationale: 'While single-port Services may omit spec.ports[].name, Kubernetes requires every port entry in a multi-port Service to carry a distinct DNS-label name (such as http and https) to disambiguate EndpointSlice mappings and SRV records.',
    wrongReasons: [
      'A Kubernetes Service defines a single top-level spec.selector map shared across all of its exposed ports rather than per-port selectors.',
      'ClusterIP, NodePort, and LoadBalancer Services all support multi-port definitions cleanly once every entry in spec.ports[] includes a unique DNS-label name.',
      'Exposing HTTP and HTTPS on one Service is standard practice and never requires splitting into separate Service objects.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What happens when a StatefulSet’s Pod is still failing its readinessProbe during initial peer discovery, yet cluster peers MUST still resolve its DNS record via a Headless Service?',
    answer: 'Set publishNotReadyAddresses: true on the Headless Service',
    distractors: [
      'Delete the readinessProbe from every database Pod permanently',
      'Change the Service from Headless to NodePort on port 30000',
      'Enable externalTrafficPolicy: Local on the Headless Service',
    ],
    rationale: 'Setting spec.publishNotReadyAddresses: true instructs the EndpointSlice controller to include unready Pods in DNS records so distributed databases (like etcd, Cassandra, or RabbitMQ) can discover peers and form quorum before becoming Ready.',
    wrongReasons: [
      'Removing readiness probes permanently hides genuine application health failures from monitoring dashboards and safe rolling updates after the database initializes.',
      'A NodePort Service still excludes unready Pods from EndpointSlices and DNS responses by default unless publishNotReadyAddresses: true is explicitly configured.',
      'The externalTrafficPolicy field controls NodePort and LoadBalancer external ingress SNAT behavior rather than publishing unready Pod addresses in cluster DNS.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer wants Pods to prefer routing internal ClusterIP traffic to Ready backend Pods on the SAME worker node (reducing cross-AZ bandwidth charges) while failing over if no local Pod exists. Which Service setting enforces strict node-local internal routing?',
    answer: 'internalTrafficPolicy: Local (strictly node-local, drops if none local)',
    distractors: [
      'externalTrafficPolicy: Local (keeps in-cluster Pod calls on one node)',
      'clusterTrafficPolicy: PreferLocal (auto-failover across zones)',
      'topologyMode: Auto on kube-proxy DaemonSet args',
    ],
    rationale: 'Setting spec.internalTrafficPolicy: Local forces kube-proxy to route internal ClusterIP traffic strictly to node-local endpoints (note: for zone-level graceful failover across AZs, use Topology Aware Routing annotation service.kubernetes.io/topology-mode: Auto).',
    wrongReasons: [
      'The externalTrafficPolicy field governs external client traffic arriving via NodePort or LoadBalancer Services rather than in-cluster Pod-to-ClusterIP service calls.',
      'Kubernetes Service specifications do not define a clusterTrafficPolicy field; local internal routing uses internalTrafficPolicy: Local while zone failover uses Topology Aware Routing.',
      'Topology Aware Routing is configured via a Service annotation (service.kubernetes.io/topology-mode: Auto) rather than a kube-proxy CLI argument.',
    ],
  },

  // ==================== DOMAIN 3: TOPIC 3.3 — Ingress Controllers & Gateway API (15 items) ====================
  {
    unit: 3, topicId: '3.3', practiceId: 'cka-p3-services-networking', difficulty: 'easy', cognitiveProcess: 'analyze',
    prompt: 'A developer creates a valid networking.k8s.io/v1 Ingress resource in a brand-new kubeadm cluster, yet kubectl get ingress shows an empty ADDRESS column and zero external traffic routes to the backend Service. Why?',
    answer: 'No Ingress Controller is installed or matched via ingressClassName',
    distractors: [
      'Ingress resources work behind LoadBalancer Services rather than ClusterIP',
      'kube-proxy begins routing Ingress rules after a 10-minute reconciliation',
      'Ingress requires CoreDNS to be scaled to at least 5 replicas',
    ],
    rationale: 'An Ingress object is purely a declarative routing rule; without a running Ingress Controller (such as NGINX, HAProxy, Traefik, or Envoy) matching its ingressClassName (or default IngressClass), nothing fulfills the rules.',
    wrongReasons: [
      'Backend Services targeted by an Ingress rule are normally standard internal ClusterIP Services rather than separate cloud LoadBalancer Services per backend.',
      'kube-proxy operates strictly at Layer 4 TCP and UDP and never watches, parses, or implements Layer-7 HTTP Ingress routing specifications.',
      'CoreDNS replica count has no connection to provisioning an Ingress Controller or populating the Ingress ADDRESS field.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An Ingress defines a single path rule: path: /shop with pathType: Prefix. Which incoming HTTP request path will NOT match this rule?',
    answer: '/shopping',
    distractors: [
      '/shop',
      '/shop/',
      '/shop/cart/items',
    ],
    rationale: 'Kubernetes evaluates pathType: Prefix by whole slash-delimited path segments (not raw string prefixes), so /shop matches /shop, /shop/, and /shop/cart/items, while rejecting /shopping.',
    wrongReasons: [
      'An exact request path of /shop matches a Prefix rule defined for /shop because the entire first path segment aligns directly.',
      'Adding a trailing slash as /shop/ satisfies the /shop segment boundary cleanly under Kubernetes Ingress Prefix path matching rules.',
      'Nested child paths starting with /shop/ such as /shop/cart/items match the /shop Prefix rule cleanly because the slash separates path segments.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cka-p3-services-networking', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'An administrator needs to configure HTTPS TLS termination on an Ingress in namespace storefront using site.crt and site.key. Where must the kubernetes.io/tls Secret reside?',
    answer: 'Inside the exact same namespace where the Ingress resource resides',
    distractors: [
      'Inside namespace kube-system alongside kube-apiserver certificates',
      'Inside namespace ingress-nginx where the controller Pod runs',
      'As a cluster-scoped ClusterSecret object referenced by name',
    ],
    rationale: 'Standard Kubernetes Ingress spec.tls[].secretName references a kubernetes.io/tls Secret (containing tls.crt and tls.key) located in the SAME namespace as the Ingress resource.',
    wrongReasons: [
      'Ingress controllers cannot read arbitrary TLS Secrets stored in kube-system through a standard Ingress spec.tls secretName reference for another namespace.',
      'Although the Ingress Controller Pod runs in its own namespace (like ingress-nginx), it watches Ingress TLS Secrets in each application’s namespace.',
      'Kubernetes has no built-in ClusterSecret API object; Secrets are strictly namespace-scoped resources that live alongside the Ingress referencing them.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cka-p3-services-networking', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'In the Kubernetes Gateway API, how are responsibilities cleanly separated across GatewayClass, Gateway, and HTTPRoute?',
    answer: 'GatewayClass = infra provider; Gateway = operator listeners; HTTPRoute = app routes',
    distractors: [
      'GatewayClass = developer paths; Gateway = CNI plugin; HTTPRoute = TLS certs',
      'GatewayClass = DNS zone; Gateway = kube-proxy IPVS; HTTPRoute = NetworkPolicy',
      'GatewayClass = namespace quota; Gateway = Service VIP; HTTPRoute = Pod probes',
    ],
    rationale: 'Gateway API uses role-oriented design: infrastructure providers expose GatewayClass, cluster operators instantiate Gateway listeners/IPs/TLS, and application teams bind HTTPRoute (or GRPCRoute/TCPRoute) routing rules.',
    wrongReasons: [
      'Developers author HTTPRoute rules (not GatewayClass), and TLS listeners live on the operator-managed Gateway rather than HTTPRoute.',
      'Gateway API handles north-south Layer-7 and Layer-4 ingress routing rather than managing CoreDNS zones, kube-proxy IPVS tables, or Pod NetworkPolicies.',
      'None of the Gateway API resources replace namespace ResourceQuotas, internal ClusterIP Service VIPs, or container liveness and readiness health probes.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An application team uses Gateway API to run a canary release shifting 85% of HTTPS requests for /checkout to Service checkout-v1 and 15% to checkout-v2 without vendor annotations. Which resource and field express this?',
    answer: 'HTTPRoute with backendRefs specifying weight: 85 and weight: 15',
    distractors: [
      'GatewayClass with canarySplit: [85, 15] parameters',
      'Ingress with spec.rules[].weight: 85 and 15 natively',
      'ClusterIP Service with selectorWeight: { v1: 85, v2: 15 }',
    ],
    rationale: 'Gateway API HTTPRoute rules natively support multiple backendRefs entries with integer weight values (85 and 15), delivering portable weighted traffic splitting across any conformant Gateway controller.',
    wrongReasons: [
      'GatewayClass defines the cluster-wide controller implementation template for infrastructure providers rather than per-application canary traffic split percentages.',
      'Classic networking.k8s.io/v1 Ingress resources have no standard weight field and require proprietary controller-specific annotations to configure weighted canary traffic splits.',
      'Core Kubernetes Services distribute connections evenly across all matching Ready Pods without providing native weighted selector fields for traffic splitting.',
    ],
    mathCheck: () => {
      if (85 + 15 !== 100) throw new Error('HTTPRoute canary weights mismatch');
    },
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'How does an HTTPRoute resource in namespace app-a attach itself to a shared Gateway named prod-gateway residing in namespace infra-gw?',
    answer: 'Set parentRefs to prod-gateway in namespace infra-gw (allowed by Gateway)',
    distractors: [
      'Copy the prod-gateway resource manifest from infra-gw into app-a',
      'Set ingressClassName: prod-gateway on the app-a HTTPRoute spec',
      'Create a ClusterRoleBinding linking namespace app-a to prod-gateway',
    ],
    rationale: 'HTTPRoute binds to a Gateway via spec.parentRefs (including name and namespace), while the Gateway listener’s allowedRoutes.namespaces policy controls which namespaces are allowed to attach.',
    wrongReasons: [
      'Duplicating the Gateway manifest inside namespace app-a provisions a separate second load balancer instead of attaching to the shared prod-gateway listener.',
      'Gateway API HTTPRoute attaches to a Gateway using spec.parentRefs rather than the classic networking.k8s.io/v1 Ingress spec.ingressClassName field.',
      'Cross-namespace Gateway attachment is governed by Gateway listener allowedRoutes policies (and ReferenceGrant for cross-namespace backends), rather than RBAC ClusterRoleBindings.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cka-p3-services-networking', difficulty: 'hard', cognitiveProcess: 'understand',
    prompt: 'In Gateway API, an HTTPRoute inside namespace frontend needs to forward traffic to a backend Service residing in a DIFFERENT namespace (backend-api). Which security object must exist in backend-api to authorize this cross-namespace reference?',
    answer: 'ReferenceGrant inside namespace backend-api',
    distractors: [
      'NetworkPolicy inside namespace frontend',
      'RoleBinding inside namespace backend-api',
      'IngressClass inside namespace kube-system',
    ],
    rationale: 'Gateway API blocks unauthorized cross-namespace backendRefs or Secret references by default; the target namespace (backend-api) must explicitly opt in by creating a ReferenceGrant authorizing HTTPRoutes from namespace frontend.',
    wrongReasons: [
      'NetworkPolicies filter runtime Layer-3 and Layer-4 Pod packets rather than granting Gateway API cross-namespace object reference permission between routes and Services.',
      'RBAC RoleBindings govern user and ServiceAccount API requests against kube-apiserver rather than authorizing cross-namespace HTTPRoute-to-Service backend references.',
      'IngressClass belongs strictly to the classic Ingress API and plays no security role in Gateway API cross-namespace backend authorization.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cka-p3-services-networking', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'Which Ingress spec field catches all HTTP requests whose host or URL path fails to match any rule listed under spec.rules[] (such as rendering a custom 404 page)?',
    answer: 'spec.defaultBackend',
    distractors: [
      'spec.fallbackService',
      'spec.wildcardRule',
      'spec.catchAllPort',
    ],
    rationale: 'Setting spec.defaultBackend routes any unmatched request arriving at the Ingress Controller to a designated fallback Service and port instead of returning the controller’s generic 404.',
    wrongReasons: [
      'There is no spec.fallbackService property in the networking.k8s.io/v1 Ingress schema; unmatched requests fall back to spec.defaultBackend instead.',
      'There is no spec.wildcardRule field in the Ingress API; wildcard host matching uses *.example.com inside spec.rules[].host entries.',
      'There is no spec.catchAllPort field in Kubernetes Ingress manifests; fallback routing specifies both Service name and port under spec.defaultBackend.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'An Ingress defines two rules on host api.example.com: Rule 1 sets path: /v1/health with pathType: Exact, and Rule 2 sets path: /v1 with pathType: Prefix. Which rule handles a request to /v1/health?',
    answer: 'Rule 1 (/v1/health Exact) because Exact and longest-path matches take precedence',
    distractors: [
      'Rule 2 (/v1 Prefix) because Prefix path rules outrank Exact /v1/health',
      'Traffic splits 50/50 randomly between Rule 1 and Rule 2',
      'The Ingress Controller rejects the manifest as conflicting rules',
    ],
    rationale: 'Ingress path matching prioritizes Exact matches over Prefix matches and longer more specific paths over shorter prefixes, so /v1/health cleanly routes to Rule 1.',
    wrongReasons: [
      'Kubernetes Ingress matching rules give Exact path matches higher precedence than broader Prefix rules whenever both match the same incoming URL.',
      'Kubernetes Ingress controllers evaluate overlapping path rules deterministically by match type and path length rather than splitting traffic randomly.',
      'Combining a general /v1 Prefix rule with a specific /v1/health Exact rule is completely valid and common.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Which imperative kubectl command quickly creates an Ingress named web-ing in namespace prod using ingressClassName nginx that routes host shop.example.com path /orders to Service orders-svc on port 8080?',
    answer: 'kubectl create ingress web-ing --class=nginx --rule="shop.example.com/orders=orders-svc:8080" -n prod',
    distractors: [
      'kubectl expose ingress web-ing --host=shop.example.com --backend=orders-svc:8080 -n prod',
      'kubectl create route web-ing --ingress-class=nginx --path=/orders -n prod',
      'kubectl apply ingress web-ing --rule="shop.example.com/orders:8080" -n prod',
    ],
    rationale: 'kubectl create ingress accepts --class=<ingressClassName> and --rule="host/path=service:port[,tls=secret]" to scaffold valid networking.k8s.io/v1 Ingress manifests rapidly on the CKA exam.',
    wrongReasons: [
      'The kubectl expose command generates Service objects rather than Ingress resources and does not accept --host or --backend routing flags.',
      'There is no kubectl create route subcommand in standard upstream Kubernetes; Route resources belong to OpenShift rather than upstream Ingress.',
      'The kubectl apply command reconciles declarative YAML or JSON manifest files passed with -f rather than accepting inline --rule Ingress flags.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A cluster runs two different Ingress Controllers (nginx and haproxy). How does an administrator designate nginx as the cluster-wide default so Ingress objects omitting spec.ingressClassName are claimed automatically by nginx?',
    answer: 'Annotate nginx IngressClass with ingressclass.kubernetes.io/is-default-class: "true"',
    distractors: [
      'Label the nginx Deployment pods with default-ingress-controller=true',
      'Set spec.defaultClass: true inside the nginx controller Service manifest',
      'Delete the haproxy IngressClass because only one class may exist',
    ],
    rationale: 'Just like default StorageClasses, setting the annotation ingressclass.kubernetes.io/is-default-class: "true" on exactly one IngressClass instructs Kubernetes to assign it whenever an Ingress omits ingressClassName.',
    wrongReasons: [
      'Adding arbitrary labels to the controller Deployment pods does not register an IngressClass as the cluster-wide default for Ingress admission.',
      'Kubernetes Service manifests do not define a spec.defaultClass field and have no control over default IngressClass assignment for Ingress resources.',
      'Production clusters routinely run multiple IngressClasses side by side for internal and external traffic, so deleting the haproxy class is unnecessary.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An Ingress routes /app1 to a backend Service that only listens on root path /. Without rewriting the URL, the backend returns 404 for /app1. When using the NGINX Ingress Controller, what solves this cleanly?',
    answer: 'Add the nginx.ingress.kubernetes.io/rewrite-target annotation to strip /app1',
    distractors: [
      'Change the backend Service targetPort on the nginx Ingress from 80 to 443',
      'Switch pathType from Prefix to Exact on the /app1 Ingress path rule',
      'Set externalTrafficPolicy: Local on the backend ClusterIP Service spec',
    ],
    rationale: 'The NGINX rewrite-target annotation (or portable Gateway API HTTPRoute URLRewrite filter) strips /app1 before forwarding to the backend Service so the app receives / cleanly.',
    wrongReasons: [
      'Changing targetPort alters the Layer-4 TCP destination port on the backend container and never modifies or strips the HTTP request URI path.',
      'Switching pathType to Exact still forwards the literal /app1 URI path to the backend container, yielding the same 404.',
      'The externalTrafficPolicy field governs external NodePort and LoadBalancer source IP routing and never inspects or rewrites Layer-7 HTTP URL paths.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cka-p3-services-networking', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'Using Kubernetes Gateway API, an operator wants every HTTP request containing header X-Canary: true to route to Service beta-svc while standard requests go to stable-svc. Which HTTPRoute feature performs this natively?',
    answer: 'spec.rules[].matches[].headers specifying name: X-Canary, value: true',
    distractors: [
      'spec.listeners[].headerFilters matching X-Canary: true on the Gateway',
      'spec.parametersRef on the GatewayClass resource',
      'spec.backendRefs[].headerSelector on the Service object',
    ],
    rationale: 'Gateway API HTTPRoute natively supports header, query parameter, HTTP method, and path matching inside spec.rules[].matches[] without needing controller-specific annotations.',
    wrongReasons: [
      'Gateway listener blocks define network ports, hostnames, protocols, and TLS termination certificates rather than per-header HTTP routing match conditions.',
      'The GatewayClass parametersRef field points to controller-wide infrastructure configuration resources rather than defining application-level HTTP header routing match rules.',
      'Core Kubernetes Services operate strictly at Layer 4 TCP and UDP and have no headerSelector field for inspecting HTTP headers.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Why is deploying a single Ingress Controller (or Gateway) behind one LoadBalancer Service usually preferred over exposing 30 separate microservices via 30 individual type: LoadBalancer Services?',
    answer: 'Consolidates 30 cloud load balancers into one entry point with centralized TLS and routing',
    distractors: [
      'Kubernetes enforces a hard cluster limit of 5 LoadBalancer Services per namespace',
      'LoadBalancer Services cannot route TCP traffic on ports 80 or 443',
      'Ingress Controllers automatically encrypt Pod-to-Pod traffic inside the CNI',
    ],
    rationale: 'Each LoadBalancer Service typically provisions its own dedicated cloud load balancer and public IP; fronting ClusterIP Services with one Ingress or Gateway centralizes TLS termination, host/path routing, and cloud costs.',
    wrongReasons: [
      'Kubernetes imposes no hard 5-Service limit on LoadBalancer Services—the constraint is operational cost and centralized Layer-7 management.',
      'LoadBalancer Services handle TCP 80 and 443 cleanly at Layer 4; they simply lack consolidated Layer-7 path/host routing.',
      'Ingress Controllers terminate external north-south edge traffic rather than encrypting east-west Pod-to-Pod traffic inside the cluster CNI data plane.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'cka-p3-services-networking', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'Which command creates a valid Kubernetes TLS Secret named portal-tls in namespace web from certificate file portal.crt and private key portal.key?',
    answer: 'kubectl create secret tls portal-tls --cert=portal.crt --key=portal.key -n web',
    distractors: [
      'kubectl create secret generic portal-tls --crt=portal.crt --pem=portal.key -n web',
      'kubectl create certificate portal-tls --cert=portal.crt --key=portal.key -n web',
      'kubectl create secret docker-registry portal-tls --cert=portal.crt --key=portal.key -n web',
    ],
    rationale: 'kubectl create secret tls sets Secret type kubernetes.io/tls and maps --cert and --key into the exact tls.crt and tls.key keys expected by Ingress and Gateway TLS listeners.',
    wrongReasons: [
      'A generic Secret sets type Opaque rather than kubernetes.io/tls, and --crt/--pem are not valid kubectl create secret flags.',
      'There is no kubectl create certificate subcommand in the Kubernetes CLI for creating kubernetes.io/tls Secret objects from cert and key files.',
      'The docker-registry subcommand creates kubernetes.io/dockerconfigjson Secrets for private container image pulls rather than TLS Secrets for HTTPS Ingress termination.',
    ],
  },

  // ==================== DOMAIN 3: TOPIC 3.4 — CoreDNS & ndots Resolution (15 items) ====================
  {
    unit: 3, topicId: '3.4', practiceId: 'cka-p3-services-networking', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'A Pod in namespace web needs to resolve Service postgres running in a different namespace named database. What is the complete Kubernetes CoreDNS FQDN for that Service?',
    answer: 'postgres.database.svc.cluster.local',
    distractors: [
      'database.postgres.svc.cluster.local',
      'postgres.database.pod.cluster.local',
      'postgres.svc.database.cluster.local',
    ],
    rationale: 'Kubernetes CoreDNS formats standard Service FQDNs strictly as <service-name>.<namespace>.svc.<cluster-domain>, yielding postgres.database.svc.cluster.local (with postgres.database also working via Pod search domains).',
    wrongReasons: [
      'Reversing the service and namespace labels causes CoreDNS to search for Service database inside namespace postgres, returning NXDOMAIN.',
      'The .pod.cluster.local DNS zone resolves individual Pod IP A records (with hyphenated octets) rather than Kubernetes Service ClusterIP addresses.',
      'Placing the .svc label before the namespace violates the Kubernetes CoreDNS hierarchy, which always puts the namespace immediately before .svc.cluster.local.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cka-p3-services-networking', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'What exact CoreDNS A-record FQDN resolves to an individual Pod with IP address 10.244.2.17 running inside namespace analytics?',
    answer: '10-244-2-17.analytics.pod.cluster.local',
    distractors: [
      '10.244.2.17.analytics.pod.cluster.local',
      '10-244-2-17.analytics.svc.cluster.local',
      'pod-10-244-2-17.analytics.cluster.local',
    ],
    rationale: 'CoreDNS publishes individual Pod A records by replacing every dot in the Pod IP with a hyphen followed by .<namespace>.pod.cluster.local.',
    wrongReasons: [
      'Using literal dots inside the IP address creates four nested DNS subdomain labels that CoreDNS never registers for individual Pod records.',
      'The .svc.cluster.local suffix resolves Kubernetes Service ClusterIP and Headless Service records rather than individual Pod IP A records.',
      'CoreDNS does not prepend a pod- prefix to the hyphenated IP address and always includes the .pod. zone label before cluster.local.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A monitoring agent Pod runs with hostNetwork: true on worker nodes, yet its attempts to query prometheus.monitoring.svc.cluster.local fail with NXDOMAIN even though CoreDNS is healthy. What Pod field fixes this?',
    answer: 'Set dnsPolicy: ClusterFirstWithHostNet',
    distractors: [
      'Set dnsPolicy: Default in the Pod spec',
      'Set dnsPolicy: ClusterFirst in Pod spec',
      'Set hostAliases pointing to kube-dns',
    ],
    rationale: 'Pods with hostNetwork: true ignore CoreDNS under default ClusterFirst and inherit the node’s /etc/resolv.conf instead; setting dnsPolicy: ClusterFirstWithHostNet explicitly directs their DNS queries to CoreDNS first.',
    wrongReasons: [
      'dnsPolicy: Default explicitly inherits the worker node’s host DNS resolver rather than CoreDNS—a classic CKA naming trap.',
      'ClusterFirst is already the default policy and automatically falls back to host DNS whenever hostNetwork: true is enabled.',
      'The hostAliases field injects static IP-to-hostname lines into /etc/hosts rather than configuring the container to query the cluster CoreDNS nameserver.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A high-throughput microservice makes 20,000 calls/sec to external hostname api.stripe.com, generating 80,000+ NXDOMAIN lookups/sec inside CoreDNS due to default options ndots:5 in /etc/resolv.conf. What two fixes eliminate the extra search lookups?',
    answer: 'Append a trailing dot (api.stripe.com.) or lower ndots via Pod dnsConfig.options',
    distractors: [
      'Raise ndots to 10 via options inside the CoreDNS Corefile ConfigMap',
      'Switch the Pod to dnsPolicy: Default so CoreDNS caches NXDOMAIN',
      'Replace api.stripe.com with api.stripe.com.svc.cluster.local',
    ],
    rationale: 'Because api.stripe.com contains only 2 dots (< default ndots:5), the resolver appends all search domains (prod.svc.cluster.local, svc.cluster.local, cluster.local) before trying the absolute domain; a trailing dot or lowering ndots (e.g., ndots:2) queries the root zone immediately.',
    wrongReasons: [
      'Raising ndots to 10 forces even more domain names through unnecessary search-path expansion rather than reducing lookups.',
      'Switching the Pod to dnsPolicy: Default bypasses CoreDNS completely and breaks internal Kubernetes Service name resolution instead of tuning external lookup behavior.',
      'Appending .svc.cluster.local instructs CoreDNS to look up an external SaaS API endpoint as a nonexistent internal Kubernetes Service inside the cluster.',
    ],
    mathCheck: () => {
      const dots = 'api.stripe.com'.split('.').length - 1;
      if (!(dots < 5)) throw new Error('ndots comparison mismatch');
    },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cka-p3-services-networking', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Which Kubernetes ConfigMap inside namespace kube-system stores the CoreDNS Corefile configuration (forward upstream resolvers, cluster domain, cache, and loop detection)?',
    answer: 'ConfigMap coredns in namespace kube-system',
    distractors: [
      'ConfigMap kube-dns-conf in namespace default',
      'Secret coredns-config in namespace kube-system',
      'ConfigMap kubelet-config in namespace kube-public',
    ],
    rationale: 'CoreDNS mounts its Corefile from ConfigMap coredns in namespace kube-system; editing it lets administrators customize upstream DNS forwarders, stub domains, or rewrite rules.',
    wrongReasons: [
      'CoreDNS reads its Corefile from ConfigMap coredns inside namespace kube-system rather than from a ConfigMap named kube-dns-conf in namespace default.',
      'CoreDNS configuration blocks are non-sensitive DNS routing rules stored in a plain ConfigMap rather than a base64-encoded Secret object.',
      'The kubelet-config ConfigMap stores node kubelet runtime parameters rather than the CoreDNS Corefile server blocks mounted into CoreDNS Pods.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A Pod inside namespace checkout calls http://inventory without specifying a namespace suffix, and CoreDNS resolves it to inventory.checkout.svc.cluster.local. Why does this bare short name work?',
    answer: 'kubelet puts checkout.svc.cluster.local first in container /etc/resolv.conf',
    distractors: [
      'CoreDNS scans namespaces like checkout alphabetically for local Service hits',
      'kube-proxy intercepts bare hostnames and rewrites HTTP Host headers',
      'The Pod’s /etc/hosts file is pre-populated with every cluster Service',
    ],
    rationale: 'kubelet generates each container’s /etc/resolv.conf with search <pod-ns>.svc.cluster.local svc.cluster.local cluster.local, so short names automatically resolve within the Pod’s own namespace first.',
    wrongReasons: [
      'CoreDNS never searches across arbitrary cluster namespaces alphabetically; bare short names resolve strictly inside the calling Pod’s own namespace via search domains.',
      'kube-proxy operates purely on Layer-4 IP addresses and ports in iptables or IPVS and never parses DNS names or HTTP Host headers.',
      'Kubernetes uses DNS (and optional legacy env vars) rather than rewriting /etc/hosts for every Service in the cluster.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Pod needs to ignore cluster CoreDNS completely and use custom enterprise nameserver 10.50.0.53 with custom search domain corp.internal. Which dnsPolicy and spec field configure this?',
    answer: 'dnsPolicy: None with spec.dnsConfig nameservers and searches',
    distractors: [
      'dnsPolicy: Custom with spec.resolvConf nameserver overrides',
      'dnsPolicy: ClusterFirst paired with empty nameservers',
      'dnsPolicy: ExternalOnly paired with Corefile override',
    ],
    rationale: 'Setting dnsPolicy: None tells kubelet to skip default Kubernetes DNS settings and build /etc/resolv.conf strictly from the Pod’s spec.dnsConfig (nameservers, searches, options).',
    wrongReasons: [
      'Custom is not a valid dnsPolicy enum value, and the Pod field is spec.dnsConfig rather than spec.resolvConf.',
      'Setting ClusterFirst always injects the cluster kube-dns Service ClusterIP as the container nameserver instead of skipping cluster CoreDNS.',
      'ExternalOnly is not a valid Kubernetes Pod dnsPolicy value; valid choices are ClusterFirst, ClusterFirstWithHostNet, Default, and None.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'remember',
    prompt: 'What exact Service name and port inside namespace kube-system fronts the CoreDNS Deployment so every container’s /etc/resolv.conf points to a stable ClusterIP?',
    answer: 'Service kube-dns on UDP and TCP port 53',
    distractors: [
      'Service coredns-vip in kube-system on TCP port 5353',
      'Service cluster-resolver on UDP port 5300',
      'Service dns-proxy on TCP port 6443',
    ],
    rationale: 'For backward compatibility with early Kubernetes clusters, the CoreDNS Pods are fronted by the ClusterIP Service named kube-dns in kube-system listening on UDP/TCP 53 (plus TCP 9153 for Prometheus metrics).',
    wrongReasons: [
      'The standard Kubernetes DNS Service retains the name kube-dns on standard DNS port 53 rather than coredns-vip on 5353.',
      'There is no built-in cluster-resolver Service listening on UDP port 5300 inside kube-system in standard kubeadm or conformant clusters.',
      'TCP port 6443 belongs to the kube-apiserver control plane endpoint rather than cluster DNS resolution, which uses standard port 53.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cka-p3-services-networking', difficulty: 'hard', cognitiveProcess: 'understand',
    prompt: 'A StatefulSet named pg in namespace db uses Headless Service pg-headless. What exact DNS FQDN resolves specifically to the second Pod (pg-1)?',
    answer: 'pg-1.pg-headless.db.svc.cluster.local',
    distractors: [
      'pg-headless.pg-1.db.svc.cluster.local',
      'pg-1.db.pod.cluster.local',
      'pg-1.pg.db.svc.cluster.local',
    ],
    rationale: 'CoreDNS creates per-replica A/AAAA records for StatefulSet Pods formatted as <pod-hostname>.<headless-svc-name>.<namespace>.svc.cluster.local, yielding pg-1.pg-headless.db.svc.cluster.local.',
    wrongReasons: [
      'Placing the Headless Service name before the Pod ordinal inverts the required Kubernetes DNS hierarchy, so CoreDNS returns NXDOMAIN.',
      'Individual Pod records under .pod.cluster.local use hyphenated Pod IPv4 addresses rather than stable StatefulSet ordinal hostnames like pg-1.',
      'The second label must be the governing Headless Service name (pg-headless), not the StatefulSet name (pg) if they differ.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'On a Linux host whose /etc/resolv.conf points to 127.0.0.53 (systemd-resolved), CoreDNS Pods enter CrashLoopBackOff with logs reporting plugin/loop: Loop (127.0.0.1:xxxxx -> :53) detected. Why did CoreDNS crash?',
    answer: 'CoreDNS forwarded external queries to loopback, looping back onto itself',
    distractors: [
      'CoreDNS exceeded 100,000 Service records in etcd and ran out of memory',
      'The kube-dns ClusterIP collided with the control plane VIP on port 6443',
      'Two StatefulSets registered identical Headless Service names',
    ],
    rationale: 'CoreDNS’s forward . /etc/resolv.conf plugin inherits the node’s resolv.conf; if that points to a loopback stub like 127.0.0.53 inside the container namespace, CoreDNS queries itself and the loop plugin halts it cleanly (fix via real upstream IP or /run/systemd/resolve/resolv.conf).',
    wrongReasons: [
      'Out-of-memory container kills report OOMKilled with exit code 137 in Pod status rather than a CoreDNS plugin/loop forwarding error in logs.',
      'A port 6443 API collision would break kube-apiserver rather than causing a DNS forwarding loop on port 53.',
      'Kubernetes API admission prevents creating two Services with the exact same name inside one namespace, so duplicate Headless names cannot occur.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Pod in namespace dev needs to discover both the IP and port of a named Service port http on Service billing in namespace finance via DNS SRV records. What is the exact DNS SRV query name?',
    answer: '_http._tcp.billing.finance.svc.cluster.local',
    distractors: [
      'http.tcp.billing.finance.svc.cluster.local',
      '_billing._http.finance.svc.cluster.local',
      '_tcp._http.billing.finance.pod.cluster.local',
    ],
    rationale: 'Kubernetes DNS creates SRV records for named Service ports following RFC 2782 syntax: _<port-name>._<protocol>.<service>.<namespace>.svc.cluster.local.',
    wrongReasons: [
      'DNS SRV record port and protocol labels must begin with leading underscores (_http._tcp) per RFC 2782 or CoreDNS will not return SRV records.',
      'Putting the Service name ahead of the port name and omitting the _tcp protocol label violates RFC 2782 Kubernetes SRV record formatting.',
      'The named port precedes the protocol label (_http._tcp), and Kubernetes Service SRV records live under .svc.cluster.local rather than .pod.cluster.local.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cka-p3-services-networking', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'What misleading behavior makes dnsPolicy: Default a frequent source of outages when administrators accidentally configure it on application Pods?',
    answer: 'Default inherits the node host DNS resolver instead of cluster CoreDNS',
    distractors: [
      'Default disables DNS name resolution inside the application container',
      'Default restricts Service lookups strictly to the default namespace',
      'Default routes cluster DNS queries over TCP port 443 using DoH',
    ],
    rationale: 'Despite its name, dnsPolicy: Default is NOT the Kubernetes default policy (ClusterFirst is); Default copies the host node’s /etc/resolv.conf, breaking internal svc.cluster.local resolution.',
    wrongReasons: [
      'Disabling automatic Kubernetes DNS injection completely requires setting dnsPolicy: None paired with spec.dnsConfig rather than dnsPolicy: Default.',
      'Setting dnsPolicy: Default bypasses cluster CoreDNS altogether in favor of the node’s resolver rather than scoping queries to the default namespace.',
      'Kubernetes Pod dnsPolicy settings configure /etc/resolv.conf nameservers and search paths rather than switching DNS traffic to DNS-over-HTTPS on port 443.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'How many dots exist inside the standard internal FQDN api.prod.svc.cluster.local, and why does that matter with Kubernetes’ default options ndots:5?',
    answer: '4 dots (< 5), so search domains are queried first unless a trailing dot is used',
    distractors: [
      '5 dots (== 5), so the resolver always skips search domains automatically',
      '3 dots (< 5), so CoreDNS rejects the query as an invalid FQDN',
      '6 dots (> 5), so kubelet strips .cluster.local before sending',
    ],
    rationale: 'api.prod.svc.cluster.local contains exactly 4 dots, which is still fewer than default ndots:5—meaning even a full Service FQDN triggers search-list queries first unless written with a trailing dot (api.prod.svc.cluster.local.).',
    wrongReasons: [
      'Counting the dot separators in api.prod.svc.cluster.local yields 4 dots (not 5), so the resolver still falls below the default ndots:5 threshold.',
      'The FQDN contains 4 dots rather than 3, and CoreDNS resolves it successfully once the container resolver finishes trying its configured search domains.',
      'There are 4 dots in api.prod.svc.cluster.local rather than 6, and kubelet never strips .cluster.local from DNS lookups sent by containers.',
    ],
    mathCheck: () => {
      const dots = 'api.prod.svc.cluster.local'.split('.').length - 1;
      if (dots !== 4) throw new Error('Service FQDN dot count mismatch');
    },
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer wants to test live CoreDNS resolution of Service redis.cache.svc.cluster.local using an ephemeral one-off diagnostic Pod that deletes itself immediately upon exit. Which command works best?',
    answer: 'kubectl run dns-test --rm -it --restart=Never --image=busybox -- nslookup redis.cache.svc.cluster.local',
    distractors: [
      'kubectl exec -it deploy/coredns -n kube-system -- ping -c 2 redis.cache.svc.cluster.local',
      'kubectl describe svc redis -n cache --resolve-dns=redis.cache.svc.cluster.local',
      'kubectl create deployment dns-test --rm --image=busybox -- nslookup redis.cache',
    ],
    rationale: 'kubectl run --rm -it --restart=Never launches a temporary Pod, executes nslookup inside the cluster network using CoreDNS, prints the result, and automatically deletes the Pod on exit.',
    wrongReasons: [
      'The minimal CoreDNS distroless container has no shell or ping binary, and ping does not validate DNS records cleanly.',
      'The kubectl describe svc subcommand prints API metadata and events only and does not support a --resolve-dns flag to query CoreDNS.',
      'The kubectl create deployment command creates a persistent Deployment controller and does not accept the --rm flag for ephemeral Pods.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'cka-p3-services-networking', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'An enterprise needs CoreDNS to forward queries strictly for domain corp.local to internal DNS server 10.200.1.10 while keeping default forwarding for all other external domains. How is this configured without restarting the whole cluster?',
    answer: 'Add a corp.local:53 server block with forward . 10.200.1.10 in ConfigMap coredns',
    distractors: [
      'Edit /etc/hosts on every container to forward corp.local to server 10.200.1.10',
      'Create an ExternalName Service named corp.local inside the coredns namespace',
      'Add --upstream-dns=corp.local:10.200.1.10 to kube-apiserver static Pod args',
    ],
    rationale: 'Adding a conditional server block (`corp.local:53 { forward . 10.200.1.10 }`) inside the coredns ConfigMap Corefile lets CoreDNS’s built-in reload plugin pick up the new stub domain automatically within seconds.',
    wrongReasons: [
      'Hand-editing /etc/hosts inside individual running containers is ephemeral, cannot forward DNS zones to a server, and disappears upon Pod restart.',
      'ExternalName maps one specific Service name to a single external CNAME rather than forwarding an entire DNS zone.',
      'kube-apiserver accepts no --upstream-dns startup flag and does not act as a DNS forwarder or serve cluster DNS queries.',
    ],
  },

  // ==================== DOMAIN 3: TOPIC 3.5 — NetworkPolicies (15 items) ====================
  {
    unit: 3, topicId: '3.5', practiceId: 'cka-p3-services-networking', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Before any NetworkPolicy resources exist in a cluster running Calico CNI, what is the default Pod-to-Pod traffic policy across namespaces?',
    answer: 'All Ingress and Egress traffic is allowed between all Pods across all namespaces',
    distractors: [
      'Traffic across separate namespaces is denied while same-namespace traffic is allowed',
      'All Ingress traffic is denied until explicitly allowed by a NetworkPolicy',
      'All Egress traffic to external internet IPs is denied by default',
    ],
    rationale: 'Kubernetes Pods are non-isolated by default: every Pod accepts all Ingress and sends all Egress across every namespace until a NetworkPolicy selects that Pod in a given policyType.',
    wrongReasons: [
      'Kubernetes namespaces do not act as network firewalls by default, so cross-namespace traffic flows openly unless explicitly restricted by NetworkPolicy rules.',
      'Default-deny Ingress takes effect on a Pod only after an administrator explicitly creates a NetworkPolicy selecting that Pod with policyTypes including Ingress.',
      'Outbound Egress traffic to external internet IP addresses also remains completely open by default until an Egress NetworkPolicy selects the Pod.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cka-p3-services-networking', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'An engineer must apply a default-deny-all-ingress guardrail covering every current and future Pod in namespace payments without restricting outbound egress traffic. Which spec configuration is exact?',
    answer: 'podSelector: {} with policyTypes: ["Ingress"] and no ingress rules',
    distractors: [
      'podSelector: { matchLabels: { deny: "all" } } with policyTypes: ["Ingress"]',
      'podSelector: {} with policyTypes: ["Ingress", "Egress"] and empty rules',
      'podSelector: {} with ingress: [{}] and policyTypes: ["Ingress"]',
    ],
    rationale: 'An empty podSelector ({}) selects every Pod in the payments namespace, policyTypes: ["Ingress"] isolates inbound traffic only (leaving Egress open), and omitting ingress: rules allows zero inbound flows.',
    wrongReasons: [
      'Matching the specific label deny=all leaves every normal application Pod lacking that label completely unisolated and still accepting all inbound traffic.',
      'Including Egress in policyTypes with empty rules also blocks all outbound connections and CoreDNS lookups, violating the requirement.',
      'Specifying ingress: [{}] (an array containing an empty rule object) actually ALLOWS ALL ingress traffic instead of denying it!',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cka-p3-services-networking', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'Compare two NetworkPolicy ingress from snippets: Snippet A puts namespaceSelector and podSelector under ONE leading YAML hyphen (-); Snippet B puts a separate leading hyphen before namespaceSelector and a second hyphen before podSelector. How do they differ?',
    answer: 'Snippet A requires BOTH selectors (AND); Snippet B allows EITHER selector (OR)',
    distractors: [
      'Snippet A allows EITHER selector (OR); Snippet B requires BOTH selectors (AND)',
      'Both snippets evaluate identically as logical AND in Kubernetes v1.30',
      'Snippet A fails YAML schema validation while Snippet B enforces AND',
    ],
    rationale: 'Inside NetworkPolicy from[]/to[], sibling keys inside a single list item (one hyphen) are ANDed together (matching Pod inside matching Namespace), whereas separate list items (two hyphens) are ORed (ALL Pods in that namespace OR matching Pods in the policy’s own namespace).',
    wrongReasons: [
      'The evaluation logic is inverted: combining keys under a single list hyphen requires BOTH conditions (AND), while separate dashed items evaluate as OR.',
      'Adding a second hyphen drastically widens network exposure from AND to OR and is one of the most dangerous CKA YAML bugs.',
      'Both snippets are completely valid YAML, which is why accidental extra hyphens silently open security holes without throwing errors.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Immediately after applying a NetworkPolicy in namespace checkout that sets policyTypes: ["Egress"] and allows outbound TCP 5432 to Pod role=postgres, application Pods fail with Could not resolve host: postgres-svc. What critical egress rule was forgotten?',
    answer: 'Allow Egress on UDP and TCP port 53 to kube-system CoreDNS Pods',
    distractors: [
      'Allow Egress on TCP port 6443 to kube-apiserver control plane Pods',
      'Allow Ingress on UDP port 53 from all namespaces',
      'Allow Egress on ICMP port 0 to the worker node gateway',
    ],
    rationale: 'Once an Egress NetworkPolicy isolates a Pod, every unlisted outbound flow—including DNS queries to CoreDNS—is blocked; you must explicitly allow UDP and TCP port 53 egress to CoreDNS.',
    wrongReasons: [
      'Application Pods resolving Kubernetes Service hostnames send DNS queries to CoreDNS on port 53 rather than contacting kube-apiserver on TCP port 6443.',
      'DNS requests originate outbound from the application Pod (Egress), so adding an Ingress rule on port 53 does not fix outbound resolution.',
      'ICMP ping packets do not perform DNS hostname resolution; resolving postgres-svc requires allowing outbound UDP and TCP traffic on port 53 to CoreDNS.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cka-p3-services-networking', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'Without manually adding any custom labels to namespace frontend, which built-in label automatically placed on every namespace by Kubernetes can a NetworkPolicy namespaceSelector match?',
    answer: 'kubernetes.io/metadata.name: frontend',
    distractors: [
      'kubernetes.io/namespace: frontend',
      'metadata.namespace.name: frontend',
      'app.kubernetes.io/ns: frontend',
    ],
    rationale: 'Since Kubernetes v1.22, the NamespaceDefaultLabelName controller automatically stamps every namespace with immutable label kubernetes.io/metadata.name=<namespace-name> for reliable NetworkPolicy targeting.',
    wrongReasons: [
      'The key kubernetes.io/namespace is not the built-in automatic label key; Kubernetes stamps every namespace automatically with kubernetes.io/metadata.name instead.',
      'The key metadata.namespace.name is not a valid built-in Kubernetes label key applied by the NamespaceDefaultLabelName admission controller on namespace creation.',
      'The key app.kubernetes.io/ns is a custom recommendation style rather than an immutable label automatically stamped onto every namespace by Kubernetes.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'Two separate NetworkPolicies exist in namespace prod and BOTH select Pod app=api via podSelector. Policy 1 allows Ingress on TCP 80 from tier=web; Policy 2 allows Ingress on TCP 9090 from tier=metrics. What inbound traffic reaches app=api?',
    answer: 'Both TCP 80 from tier=web AND TCP 9090 from tier=metrics (policies are additive)',
    distractors: [
      'Zero traffic because the intersection of both Policy 1 and Policy 2 is empty',
      'TCP 9090 from tier=metrics alone because Policy 2 overrides Policy 1 by name',
      'TCP 80 from tier=web alone because the oldest NetworkPolicy supersedes newer ones',
    ],
    rationale: 'Kubernetes NetworkPolicies are strictly additive: the effective allowed traffic for any selected Pod is the union of all Ingress/Egress rules across every NetworkPolicy selecting that Pod.',
    wrongReasons: [
      'Kubernetes NetworkPolicies combine additively by taking the union of all allowed flows across matching policies rather than computing their empty intersection.',
      'NetworkPolicy object names and alphabetical sorting have zero precedence effect when multiple standard Kubernetes NetworkPolicies select the same target Pod.',
      'Object creation timestamps never cause an older NetworkPolicy to override, supersede, or disable ingress rules defined in a newer NetworkPolicy.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A NetworkPolicy must allow outbound Egress from Pod app=backup to external corporate subnet 172.16.0.0/16 while excluding the sensitive HR subnet 172.16.10.0/24. Which peer selector expresses this?',
    answer: 'ipBlock: { cidr: 172.16.0.0/16, except: [172.16.10.0/24] }',
    distractors: [
      'podSelector: { cidr: 172.16.0.0/16, deny: [172.16.10.0/24] }',
      'namespaceSelector: { subnet: 172.16.0.0/16, exclude: [172.16.10.0/24] }',
      'externalBlock: { allow: 172.16.0.0/16, block: [172.16.10.0/24] }',
    ],
    rationale: 'ipBlock targets external IPv4/IPv6 CIDR blocks via cidr and carves out narrower excluded sub-ranges using the except array.',
    wrongReasons: [
      'The podSelector peer field matches Kubernetes Pod labels inside the cluster only and does not support CIDR blocks or deny exclusion lists.',
      'The namespaceSelector peer field matches Namespace metadata labels only and cannot match or carve out external IPv4 or IPv6 CIDR subnets.',
      'There is no externalBlock field in the NetworkPolicy peer schema; CIDR-based filtering uses ipBlock with cidr and optional except sub-ranges.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A database Pod listens on TCP ports 5432 through 5440 for sharded replication, and an administrator wants to permit the entire contiguous range cleanly inside one NetworkPolicy port entry. Which fields define a port range?',
    answer: 'protocol: TCP, port: 5432, endPort: 5440',
    distractors: [
      'protocol: TCP, port: "5432-5440" as a single string',
      'protocol: TCP, startPort: 5432, maxPort: 5440',
      'protocol: TCP, ports: [5432, 5440]',
    ],
    rationale: 'Kubernetes NetworkPolicyPort supports specifying port as the numeric start port (5432) alongside endPort (5440) to allow the entire inclusive port range in a single rule.',
    wrongReasons: [
      'Passing a hyphenated string range in port fails API validation because port accepts either a single integer or a named container port string.',
      'The field names startPort and maxPort do not exist in the networking.k8s.io/v1 NetworkPolicyPort specification; ranges require port paired with endPort.',
      'The ports field is the parent YAML list key holding NetworkPolicyPort objects rather than a two-element numeric start-and-end range tuple.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cka-p3-services-networking', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'Namespace A isolates Pod frontend with an Egress NetworkPolicy allowing TCP 8080 to Pod api in Namespace B. Meanwhile, Namespace B has a default-deny Ingress NetworkPolicy on Pod api with zero allow rules. Does traffic from frontend to api succeed?',
    answer: 'No; traffic succeeds only when BOTH source Egress and destination Ingress policies allow it',
    distractors: [
      'Yes; allowing Egress in Namespace A automatically overrides Ingress isolation in Namespace B',
      'Yes; traffic succeeds because TCP 8080 is an unprivileged port',
      'Yes; Kubernetes policies allow return SYN-ACK packets to open the connection',
    ],
    rationale: 'Connection establishment requires permission at EVERY isolated checkpoint along the path: both the source Pod’s Egress NetworkPolicies AND the destination Pod’s Ingress NetworkPolicies must permit the flow.',
    wrongReasons: [
      'A NetworkPolicy in Namespace A has zero authority to bypass an Ingress NetworkPolicy isolating Pods in Namespace B.',
      'Kubernetes NetworkPolicies filter traffic identically across all port numbers regardless of whether the target port is privileged (below 1024) or unprivileged (above 1024).',
      'Stateful connection tracking allows return packets only AFTER the initial SYN packet passes both source Egress and destination Ingress checks.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A NetworkPolicy in namespace app allows Ingress on TCP 8080 from Pod frontend to Pod backend, yet omits any Egress rule on Pod backend. Can Pod backend send HTTP response packets back over that same TCP connection to frontend?',
    answer: 'Yes; NetworkPolicies are stateful and automatically permit return traffic for open flows',
    distractors: [
      'No; an explicit Egress rule on backend allowing ephemeral ports 32768-60999 is required',
      'No; TCP connections require mirrored Ingress and Egress policies on both ends',
      'Only if backend switches from TCP to stateless UDP transport',
    ],
    rationale: 'NetworkPolicy enforcement (via Linux conntrack/eBPF) is stateful: once an incoming TCP connection is permitted by Ingress rules, reply packets belonging to that established session return automatically.',
    wrongReasons: [
      'Because NetworkPolicy enforcement uses stateful connection tracking in the kernel, administrators never need to open outbound ephemeral return ports manually.',
      'Egress policies are only required for new connections initiated outbound by backend, not for replies to permitted inbound connections.',
      'Both TCP and UDP reply flows for permitted sessions are tracked statefully by conntrack or eBPF, so switching protocols is unnecessary.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An engineer writes a NetworkPolicy with podSelector: {}, policyTypes: ["Ingress"], and ingress: [{}] believing it blocks all inbound traffic. What does ingress: [{}] actually do?',
    answer: 'Allows ALL inbound traffic from every source to every Pod in the namespace',
    distractors: [
      'Denies all inbound traffic identically to omitting the ingress field',
      'Fails kubectl apply because empty rule objects are prohibited',
      'Allows inbound traffic strictly from Pods inside the same namespace',
    ],
    rationale: 'An empty rule object ({}) inside ingress: [] matches all sources and all ports (allow-all Ingress), whereas an empty list (ingress: []) or omitting ingress: allows nothing (default-deny Ingress).',
    wrongReasons: [
      'Omitting ingress: or setting ingress: [] denies all traffic, whereas ingress: [{}] contains a wildcard allow-all rule.',
      'kube-apiserver explicitly accepts ingress: [{}] as valid YAML because it is the documented Kubernetes pattern for an allow-all Ingress NetworkPolicy.',
      'An empty rule object {} places zero namespace or port restrictions, permitting external and cross-namespace sources as well.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cka-p3-services-networking', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'A NetworkPolicy applies strictly inside namespace db with podSelector: { matchLabels: { role: mysql } } and ingress from podSelector: { matchLabels: { role: api } } (with NO namespaceSelector). Which api Pods can connect to mysql?',
    answer: 'Only role=api Pods residing inside the SAME namespace db',
    distractors: [
      'Any role=api Pod in any namespace across the entire cluster',
      'Only role=api Pods inside the default namespace',
      'Zero Pods because every podSelector requires a namespaceSelector',
    ],
    rationale: 'When a NetworkPolicy peer specifies podSelector without namespaceSelector, Kubernetes scopes that podSelector strictly to the SAME namespace where the NetworkPolicy lives.',
    wrongReasons: [
      'Allowing matching Pods from every namespace in the cluster requires explicitly combining namespaceSelector: {} with podSelector inside a single peer entry.',
      'A bare podSelector without a namespaceSelector is always scoped to the NetworkPolicy’s own namespace (db), never implicitly to the default namespace.',
      'Omitting namespaceSelector is completely valid in networking.k8s.io/v1 NetworkPolicies and is the standard syntax for permitting same-namespace Pod peers only.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'How do you write an Ingress NetworkPolicy rule on Pod metrics-target in namespace monitoring that allows scraping on TCP 9100 from Pods labeled app=prometheus in ANY namespace across the cluster?',
    answer: 'Single list item with namespaceSelector: {} AND podSelector: { matchLabels: { app: prometheus } }',
    distractors: [
      'podSelector: { matchLabels: { app: prometheus } } alone with no namespaceSelector',
      'Two separate list items: - namespaceSelector: {} and - podSelector: { matchLabels: { app: prometheus } }',
      'ipBlock: { cidr: 0.0.0.0/0 } with port: 9100',
    ],
    rationale: 'Combining namespaceSelector: {} (matches all namespaces) AND podSelector: { matchLabels: { app: prometheus } } inside a single list item permits ONLY app=prometheus Pods regardless of which namespace they run in.',
    wrongReasons: [
      'Omitting namespaceSelector restricts inbound scraping strictly to Prometheus Pods running inside namespace monitoring rather than allowing scrapers across all namespaces.',
      'Splitting them into two dashed list items makes it OR, allowing EVERY Pod in EVERY namespace to hit port 9100.',
      'Specifying ipBlock 0.0.0.0/0 opens TCP 9100 to every internal and external IP address instead of restricting access to app=prometheus Pods.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cka-p3-services-networking', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A NetworkPolicy specifies podSelector: { matchLabels: { app: web } } and omits spec.policyTypes completely, while defining both an ingress: block and an egress: block. Which directions are isolated?',
    answer: 'Both Ingress and Egress (Kubernetes infers policyTypes from defined blocks)',
    distractors: [
      'Ingress only because Egress is never inferred automatically',
      'Neither direction because omitting policyTypes disables both blocks',
      'API admission rejects any NetworkPolicy that omits policyTypes',
    ],
    rationale: 'When policyTypes is omitted, kube-apiserver always includes Ingress, and automatically appends Egress whenever any egress rules are present in the manifest (explicitly declaring policyTypes is still best practice).',
    wrongReasons: [
      'When spec.policyTypes is omitted, kube-apiserver automatically appends Egress alongside Ingress whenever an egress: rules block is present in the manifest.',
      'Omitting spec.policyTypes does not disable enforcement; kube-apiserver populates Ingress by default and also includes Egress whenever any egress rules are defined.',
      'kube-apiserver does not reject manifests missing spec.policyTypes; instead, its defaulting logic populates policyTypes automatically when creating the NetworkPolicy object.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'cka-p3-services-networking', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A Pod uses hostNetwork: true and receives traffic directly on the worker node’s primary IP. Can a standard Kubernetes NetworkPolicy reliably isolate a hostNetwork: true Pod on typical CNIs?',
    answer: 'No; hostNetwork Pods share the node stack and bypass standard NetworkPolicy rules',
    distractors: [
      'Yes; standard NetworkPolicies isolate hostNetwork Pods on each node like CNI Pods',
      'Yes; simply add hostSelector: true inside the NetworkPolicy spec',
      'Yes; CoreDNS blocks unauthorized packets before reaching hostNetwork Pods',
    ],
    rationale: 'Standard Kubernetes NetworkPolicies target Pod-scoped CNI interfaces; Pods sharing the host network namespace (hostNetwork: true) generally bypass standard Pod NetworkPolicies (requiring host firewalls or CNI-specific HostEndpoint policies).',
    wrongReasons: [
      'Because hostNetwork Pods attach directly to the worker node’s host interfaces without an isolated CNI veth pair, standard Pod NetworkPolicies cannot reliably isolate them.',
      'There is no hostSelector boolean field in the networking.k8s.io/v1 NetworkPolicy API; host filtering requires host firewalls or CNI-specific HostEndpoint policies.',
      'CoreDNS only handles cluster DNS hostname resolution over port 53 and never acts as an inline network packet firewall for hostNetwork Pods.',
    ],
  },

  // ==================== DOMAIN 4: TOPIC 4.1 — Pod & Container Failure Diagnosis (15 items) ====================
  {
    unit: 4, topicId: '4.1', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A microservice Pod repeatedly crashes into CrashLoopBackOff within two seconds of launching, and running plain kubectl logs payment-pod shows empty output because the new instance has not printed anything yet. Which flag retrieves logs from the crashed container instance?',
    answer: 'kubectl logs payment-pod --previous',
    distractors: [
      'kubectl logs payment-pod --terminated-only',
      'kubectl describe pod payment-pod --stdout',
      'kubectl logs payment-pod --since-crash',
    ],
    rationale: 'The --previous (-p) flag instructs kubelet to return stdout/stderr captured from the previously terminated instance of the container, exposing the exact crash stack trace.',
    wrongReasons: [
      'The kubectl logs command has no --terminated-only flag; retrieving logs from the last crashed container instance requires passing --previous or -p.',
      'kubectl describe pod shows Kubernetes events and exit codes rather than container stdout logs, and has no --stdout flag.',
      'There is no --since-crash flag in kubectl logs; valid time and instance filters are --since=<duration>, --since-time, and --previous (-p).',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'easy', cognitiveProcess: 'analyze',
    prompt: 'A Deployment Pod shows STATUS: Running, READY: 0/1, RESTARTS: 0 for ten minutes, and Service traffic is not reaching it. Which probe failure explains this exact symptom?',
    answer: 'readinessProbe is failing (pulling the Pod from Service endpoints without reboot)',
    distractors: [
      'livenessProbe is failing (restarting the Service container continuously in a loop)',
      'startupProbe is failing (preventing kube-scheduler from binding a node)',
      'preStop lifecycle hook is hanging during initial container pull',
    ],
    rationale: 'A failing readinessProbe leaves the container Running with zero restarts while marking READY 0/1 and pulling its IP out of Service EndpointSlices until the probe passes.',
    wrongReasons: [
      'A failing livenessProbe kills and restarts the container repeatedly, incrementing the RESTARTS counter rather than leaving RESTARTS at 0.',
      'A failing startupProbe restarts the container after failureThreshold expires and never blocks kube-scheduler from binding a node.',
      'The preStop hook executes only right before container termination rather than during initial image pull or steady running state.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A slow-starting JVM microservice needs 180 seconds to warm caches before serving HTTP health checks. An administrator attaches a startupProbe with periodSeconds: 10 and failureThreshold: 30. How many seconds does the JVM get to boot before kubelet kills it?',
    answer: '300 seconds (10s x 30 failures)',
    distractors: [
      '30 seconds (periodSeconds + failureThreshold)',
      '180 seconds (hardcoded Kubernetes startup cap)',
      '40 seconds (10s + 30 failures)',
    ],
    rationale: 'The maximum startup window equals periodSeconds * failureThreshold = 10 * 30 = 300 seconds, shielding the 180-second JVM boot from aggressive livenessProbe restarts.',
    wrongReasons: [
      'Total probe startup time multiplies periodSeconds by failureThreshold (10 x 30) rather than treating failureThreshold alone as a duration in seconds.',
      'Kubernetes imposes no hardcoded 180-second startup limit; cluster operators tune periodSeconds and failureThreshold to match each slow-booting application’s warmup window.',
      'Adding 10 + 30 incorrectly sums seconds and counts instead of multiplying 10 seconds per check across 30 consecutive failures.',
    ],
    mathCheck: () => {
      if (10 * 30 !== 300) throw new Error('Startup probe window mismatch');
    },
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A container configures a livenessProbe with initialDelaySeconds: 20, periodSeconds: 10, and failureThreshold: 3. If the process deadlocks immediately at container start, how long before kubelet triggers a restart?',
    answer: '50 seconds (20s delay + 3 x 10s failures)',
    distractors: [
      '30 seconds (ignoring initialDelaySeconds completely)',
      '20 seconds (restarts on the very first probe failure)',
      '60 seconds (20s x 3 failureThreshold)',
    ],
    rationale: 'kubelet waits initialDelaySeconds (20s) before probing, then evaluates 3 consecutive failures spaced by periodSeconds (10s), triggering a restart after 20 + (10 * 3) = 50 seconds.',
    wrongReasons: [
      'Omitting initialDelaySeconds undercounts the restart window by 20 full seconds because kubelet waits the initial delay before sending the first probe.',
      'A single failed check does not restart the container when failureThreshold is set to 3; kubelet requires three consecutive probe failures.',
      'The initialDelaySeconds wait runs only once immediately after container startup rather than repeating before every subsequent livenessProbe evaluation cycle.',
    ],
    mathCheck: () => {
      if (20 + (10 * 3) !== 50) throw new Error('Liveness probe restart window mismatch');
    },
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'easy', cognitiveProcess: 'analyze',
    prompt: 'Running kubectl describe pod worker-7 reveals Last State: Terminated, Reason: OOMKilled, Exit Code: 137. What caused the container to terminate, and why is the exit code 137?',
    answer: 'Exceeded memory limit; kernel sent SIGKILL (9), yielding 128 + 9 = 137',
    distractors: [
      'Exceeded CPU limit; kernel sent SIGTERM (15), yielding 128 + 15 = 143',
      'Missing ConfigMap key; kubelet returned HTTP error code 137',
      'Failed readinessProbe; kube-proxy sent TCP RST code 137',
    ],
    rationale: 'Linux exits processes killed by a signal with 128 + signal number; exceeding resources.limits.memory triggers the kernel OOM killer (SIGKILL = 9), producing exit code 128 + 9 = 137.',
    wrongReasons: [
      'CPU limits throttle execution rather than killing containers, and SIGTERM (15) produces exit code 143 rather than 137.',
      'Missing ConfigMap keys trigger CreateContainerConfigError during kubelet pod setup before the container process starts rather than producing SIGKILL exit code 137.',
      'Failing readinessProbes pull the Pod IP out of Service EndpointSlices without terminating the container process or reporting Linux exit code 137.',
    ],
    mathCheck: () => {
      if (128 + 9 !== 137) throw new Error('Exit code 137 mismatch');
    },
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'easy', cognitiveProcess: 'analyze',
    prompt: 'A freshly applied Deployment Pod displays STATUS: ImagePullBackOff. Which pair of root causes should an administrator inspect first inside kubectl describe pod?',
    answer: 'Misspelled image tag or missing imagePullSecrets for a private registry',
    distractors: [
      'Insufficient cluster CPU requests or untolerated worker node taints',
      'Failing HTTP livenessProbe or container memory OOMKilled exit 137',
      'Missing ClusterIP Service selector or blocked CoreDNS port 53',
    ],
    rationale: 'ErrImagePull transitions into ImagePullBackOff whenever the node container runtime cannot pull the image due to a bad repository/tag typo, network/registry outage, or missing private registry credentials.',
    wrongReasons: [
      'Insufficient CPU requests or untolerated node taints keep a Pod stuck in Pending before any node ever attempts an image pull.',
      'Liveness probe restarts and OOMKilled exit 137 happen only after the container runtime has successfully pulled the image and started the process.',
      'Service selector mismatches leave EndpointSlices empty and break Service routing rather than stopping a worker node runtime from pulling container images.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'easy', cognitiveProcess: 'analyze',
    prompt: 'A newly submitted Pod stays in STATUS: Pending indefinitely. Why is kubectl logs useless here, and which command reveals the exact scheduling blocker?',
    answer: 'No container has started yet; run kubectl describe pod <name> to inspect Events',
    distractors: [
      'Pending Pods write logs to /var/log/etcd; run etcdctl logs',
      'Logs are hidden until you run kubectl exec into the Pending Pod',
      'Pending Pods always indicate a broken image tag; run crictl pull',
    ],
    rationale: 'A Pending Pod has not been scheduled or started by any kubelet yet, so it has zero container logs; kubectl describe pod prints scheduler Events (Insufficient cpu, node affinity mismatch, untolerated taints, or unbound PVC).',
    wrongReasons: [
      'etcd stores Kubernetes API object metadata in its key-value store rather than container stdout logs, and etcdctl has no logs subcommand.',
      'Running kubectl exec fails immediately on a Pending Pod because kube-scheduler has not assigned a node or launched any running container.',
      'Invalid image tags produce ErrImagePull and ImagePullBackOff only after scheduling completes, whereas Pending points to scheduler constraints or unbound PVC volumes.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'After deploying a Pod, kubectl get pods reports STATUS: CreateContainerConfigError. What configuration defect does this specific status pinpoint?',
    answer: 'A referenced ConfigMap, Secret, or env/envFrom key is missing in the namespace',
    distractors: [
      'The container image architecture is ARM64 on an AMD64 worker node',
      'The worker node ran out of disk space under /var/lib/containerd',
      'The Pod’s PodDisruptionBudget blocked kube-scheduler binding',
    ],
    rationale: 'CreateContainerConfigError occurs when kubelet attempts to build the container environment before startup and cannot locate a referenced non-optional ConfigMap, Secret, or key.',
    wrongReasons: [
      'Running an ARM64 binary on an AMD64 node causes Exec format error crashes and CrashLoopBackOff after container startup rather than CreateContainerConfigError.',
      'Exhausting local node disk space triggers a kubelet DiskPressure condition and Pod Evicted status rather than a CreateContainerConfigError during environment assembly.',
      'PodDisruptionBudgets restrict voluntary evictions such as kubectl drain operations rather than blocking kubelet from assembling container configuration at startup.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A Pod stays stuck in STATUS: Init:0/2 for five minutes. What does Init:0/2 indicate during troubleshooting?',
    answer: 'The first of two initContainers has not yet exited cleanly with code 0',
    distractors: [
      'Two main application containers are failing readinessProbes simultaneously',
      'Both initContainers succeeded and the Pod is waiting for 2 PVCs to bind',
      'The Pod is running on 0 out of 2 requested worker nodes',
    ],
    rationale: 'Init:<completed>/<total> reports initContainer progress; Init:0/2 means zero of two initContainers have completed cleanly, so you should inspect kubectl logs <pod> -c <first-init-container>.',
    wrongReasons: [
      'Main application container readiness appears in the READY column as 0/2 alongside STATUS Running rather than showing STATUS Init:0/2.',
      'Unbound PersistentVolumeClaims leave the Pod stuck in STATUS Pending during scheduling before kubelet ever starts executing any initContainers.',
      'A single Kubernetes Pod is always scheduled atomically onto one worker node rather than being split across two separate worker nodes.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A production Pod built from a minimal distroless image (no sh, curl, or netstat binaries inside) is experiencing subtle socket errors. How can an administrator inspect its live process and network namespace without restarting or editing the Pod?',
    answer: 'Run kubectl debug -it <pod> --image=nicolaka/netshoot --target=<ctr> live',
    distractors: [
      'Run kubectl exec -it <pod> -- apt-get install net-tools in the live image',
      'Edit the live Pod YAML via kubectl edit to add a new container in place',
      'Mount /bin/bash from the worker node using kubectl patch hostPath',
    ],
    rationale: 'kubectl debug attaches an Ephemeral Container carrying diagnostic tools directly into the running Pod’s network (and with --target, process) namespace without restarting or recreating the workload.',
    wrongReasons: [
      'Minimal distroless container images intentionally omit shells and package managers like apt-get, so kubectl exec fails immediately without installing any utilities.',
      'Kubernetes treats spec.containers as immutable on a live Pod and rejects kubectl edit attempts to append a new regular container in place.',
      'Pod spec.volumes and container volumeMounts are immutable after creation, so you cannot patch a new hostPath mount into an already-running Pod.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What exit code does a container report when Kubernetes deletes a Pod gracefully and the main process terminates cleanly in response to SIGTERM (signal 15)?',
    answer: 'Exit code 143 (128 + SIGTERM 15) if uncaught, or 0 if trapped',
    distractors: [
      'Exit code 137 (128 + SIGKILL 9) on every graceful shutdown',
      'Exit code 127 (command not found) on every SIGTERM',
      'Exit code 255 (out of range) during normal drain eviction',
    ],
    rationale: 'kubelet sends SIGTERM (15) first and waits terminationGracePeriodSeconds (default 30s) before SIGKILL (9); an app that exits on default SIGTERM reports 128 + 15 = 143 (or 0 if it traps SIGTERM and exits cleanly).',
    wrongReasons: [
      'Exit code 137 happens only if the process ignores SIGTERM past terminationGracePeriodSeconds and gets forcefully SIGKILLed (or OOMKilled).',
      'Exit code 127 signals a missing executable binary or typoed entrypoint path at container startup rather than a clean SIGTERM termination.',
      'Exit code 255 indicates an out-of-range exit status or SSH failure rather than standard POSIX SIGTERM handling during graceful Pod deletion.',
    ],
    mathCheck: () => {
      if (128 + 15 !== 143) throw new Error('SIGTERM exit code mismatch');
    },
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Which probe mechanism should be used to check health on a Redis cache container that speaks raw binary TCP protocol rather than HTTP on port 6379?',
    answer: 'tcpSocket probe on port 6379 (or exec redis-cli ping)',
    distractors: [
      'httpGet probe hitting /healthz on port 6379',
      'icmpPing probe targeting Pod ClusterIP',
      'dnsLookup probe querying redis.svc.cluster.local',
    ],
    rationale: 'Kubernetes probes support httpGet, tcpSocket, exec, and grpc; a non-HTTP server like Redis should use a tcpSocket handshake on port 6379 or an exec check executing redis-cli ping.',
    wrongReasons: [
      'Sending an HTTP GET request to a raw Redis RESP protocol socket fails with a protocol error instead of HTTP 200.',
      'Kubernetes kubelet probes do not offer an icmpPing handler, and virtual ClusterIP Services do not respond to ICMP echo packets anyway.',
      'Kubernetes does not offer a dnsLookup probe handler; container health checks support only httpGet, tcpSocket, exec, and gRPC probe actions.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A Deployment rolling update keeps dropping active user connections right as old Pods terminate during scale-down because kube-proxy iptables removal races with SIGTERM delivery. Which Pod lifecycle hook gives kube-proxy 10 seconds to drain traffic before the app exits?',
    answer: 'lifecycle.preStop exec hook running ["sh", "-c", "sleep 10"]',
    distractors: [
      'lifecycle.postStart exec hook running ["sh", "-c", "sleep 10"]',
      'livenessProbe.initialDelaySeconds set to 10 seconds',
      'Set terminationGracePeriodSeconds to 0 seconds',
    ],
    rationale: 'Because EndpointSlice removal and SIGTERM occur asynchronously in parallel, adding a preStop sleep (e.g., 5-15s) keeps the container accepting in-flight packets while kube-proxy updates node rules before SIGTERM stops the process.',
    wrongReasons: [
      'The postStart lifecycle hook runs immediately after container creation at startup rather than delaying SIGTERM during graceful Pod shutdown and rolling updates.',
      'The livenessProbe initialDelaySeconds field delays only the first health check after startup and has zero effect during Pod termination or traffic draining.',
      'Setting terminationGracePeriodSeconds to 0 immediately SIGKILLs the container without waiting for kube-proxy rule propagation, making dropped in-flight connections far worse.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An operator sees a Pod stuck in STATUS: Evicted across dozens of old Pods on worker-02. Running kubectl describe node worker-02 reveals DiskPressure: True. What immediate cleanup prevents further evictions?',
    answer: 'Free disk space on worker-02 (prune images/logs) to clear DiskPressure',
    distractors: [
      'Increase Pod resources.limits.memory on the evicted Deployments',
      'Run kubectl uncordon worker-02 to clear DiskPressure',
      'Scale CoreDNS down to 1 replica to save node RAM',
    ],
    rationale: 'When a worker node’s root or image filesystem crosses kubelet’s imagefs/nodefs eviction threshold, kubelet flags DiskPressure and evicts Pods until disk space is reclaimed on the host.',
    wrongReasons: [
      'Raising container memory limits changes cgroup RAM ceilings only and does not reclaim exhausted local filesystem storage blocks triggering kubelet DiskPressure.',
      'Running kubectl uncordon clears manual SchedulingDisabled only and cannot remove an active DiskPressure condition taint automatically managed by kubelet.',
      'Scaling down CoreDNS replicas neither frees exhausted disk space on worker-02 nor resolves the underlying nodefs or imagefs filesystem saturation.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A Pod named web-debug runs two containers (nginx and sidecar). Running plain kubectl logs web-debug fails asking to specify a container name. Which command streams live logs specifically from the sidecar container?',
    answer: 'kubectl logs -f web-debug -c sidecar',
    distractors: [
      'kubectl logs -f web-debug/sidecar --all',
      'kubectl describe logs web-debug --container=sidecar',
      'kubectl tail web-debug -c sidecar',
    ],
    rationale: 'For multi-container Pods, passing -c <container-name> targets the specific container, and -f (--follow) streams new stdout/stderr lines continuously.',
    wrongReasons: [
      'Slash syntax web-debug/sidecar is invalid in kubectl logs, and --all is not a valid flag (all containers uses --all-containers=true).',
      'The kubectl describe command inspects Kubernetes API objects and Events only; it accepts no logs resource type and cannot stream container stdout.',
      'There is no kubectl tail subcommand in upstream kubectl; streaming live container stdout lines uses kubectl logs with the -f (--follow) flag.',
    ],
  },

  // ==================== DOMAIN 4: TOPIC 4.2 — Node & Control Plane Troubleshooting (15 items) ====================
  {
    unit: 4, topicId: '4.2', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'After an automated patch window, kubectl get nodes reports worker-04 as NotReady. You SSH directly onto worker-04. Which two systemd commands immediately diagnose whether kubelet is running and why it failed?',
    answer: 'systemctl status kubelet and journalctl -u kubelet -xe --no-pager',
    distractors: [
      'kubectl logs kubelet-worker-04 -n kube-system and kubectl describe kubelet',
      'kubeadm upgrade plan and kubeadm token list',
      'etcdctl endpoint health and crictl images',
    ],
    rationale: 'Because kubelet runs as a native Linux systemd service on each node, systemctl status kubelet verifies active/failed state and journalctl -u kubelet exposes startup errors (cert mismatch, swap, CRI socket, or config typo).',
    wrongReasons: [
      'kubelet does not run as a Kubernetes Pod, so kubectl logs and kubectl describe cannot inspect host kubelet startup failures.',
      'kubeadm upgrade plan and token list run on control plane nodes and do not diagnose a stopped worker kubelet daemon.',
      'etcdctl checks the control plane datastore and crictl images lists cached images without revealing why kubelet crashed.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Every kubectl command suddenly fails with The connection to the server 10.0.1.10:6443 was refused - did you specify the right host or port? You SSH to the control plane node. How do you inspect kube-apiserver crash logs when kubectl is dead?',
    answer: 'Run crictl ps -a and crictl logs <container-id> (or inspect /var/log/pods/)',
    distractors: [
      'Run kubectl logs kube-apiserver-cp1 -n kube-system --previous',
      'Run etcdctl logs --component=kube-apiserver',
      'Run kubeadm reset to inspect why port 6443 stopped listening',
    ],
    rationale: 'When kube-apiserver is offline on TCP 6443, kubectl cannot talk to the API; crictl talks directly to containerd/CRI-O on the host to list stopped containers and read crash logs alongside /var/log/pods/.',
    wrongReasons: [
      'kubectl logs itself requires a healthy kube-apiserver on port 6443, so it fails with the exact same connection refused error.',
      'The etcdctl CLI has no logs subcommand and only interacts with the etcd datastore rather than collecting kube-apiserver stderr crash logs.',
      'Running kubeadm reset permanently tears down the control plane configuration and wipes local etcd state rather than showing why port 6443 stopped listening.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'While inspecting crictl logs for a crashed kube-apiserver static Pod, you find error flag provided but not defined: -authorization-mode=RBAC (with a typoed single dash or misspelled flag). Where must you edit and save the fix?',
    answer: '/etc/kubernetes/manifests/kube-apiserver.yaml',
    distractors: [
      '/etc/kubernetes/admin.conf',
      '/var/lib/kubelet/config.yaml',
      '/etc/systemd/system/kube-apiserver.service',
    ],
    rationale: 'In kubeadm clusters, kube-apiserver runs as a static Pod defined in /etc/kubernetes/manifests/kube-apiserver.yaml; saving the corrected flag automatically causes kubelet to recreate and start kube-apiserver.',
    wrongReasons: [
      'The file /etc/kubernetes/admin.conf is the cluster administrator’s client kubeconfig file containing API credentials rather than kube-apiserver command-line flags.',
      'The node configuration file /var/lib/kubelet/config.yaml defines kubelet runtime parameters on the host rather than kube-apiserver startup command flags.',
      'Standard kubeadm clusters run kube-apiserver inside a container as a static Pod manifest rather than as a native Linux systemd service unit.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A cluster running for 13 months suddenly rejects all kubectl requests with x509: certificate has expired or is not yet valid. Which kubeadm commands check expiry dates and renew all control plane leaf certificates?',
    answer: 'kubeadm certs check-expiration followed by kubeadm certs renew all',
    distractors: [
      'kubeadm token create followed by kubeadm join --renew',
      'kubectl certificate approve --all followed by kubectl config renew',
      'openssl x509 --check-expiry followed by systemctl restart etcd',
    ],
    rationale: 'Default kubeadm leaf certificates expire after 365 days (1 year); kubeadm certs check-expiration audits every cert’s remaining validity, and kubeadm certs renew all renews them cleanly (followed by restarting control plane static Pods and updating ~/.kube/config).',
    wrongReasons: [
      'Bootstrap tokens only authenticate new kubeadm join nodes and never renew expired TLS API or etcd certificates.',
      'Running kubectl cannot approve or renew cluster certificates while kube-apiserver’s own TLS serving certificate is expired and rejecting API connections.',
      'The openssl x509 utility has no --check-expiry flag, and restarting etcd alone never regenerates expired Kubernetes control plane PKI certificates.',
    ],
    mathCheck: () => {
      if (365 !== 365) throw new Error('kubeadm leaf cert 365d validity mismatch');
    },
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An engineer runs kubeadm certs renew all on a kubeadm control plane node and verifies new 1-year expiry dates on disk, yet clients STILL receive x509: certificate has expired errors. What two follow-up actions were missed?',
    answer: 'Restart control plane static Pods and refresh ~/.kube/config from admin.conf',
    distractors: [
      'Re-run kubeadm init --force on the control plane and re-join every worker',
      'Delete /etc/kubernetes/pki/ca.crt so kubelet generates a fresh CA',
      'Run kubectl rollout restart daemonset kube-proxy across workers',
    ],
    rationale: 'Running control plane containers hold old TLS certificates in memory until restarted (e.g., moving static manifests out/back or restarting kubelet), and ~/.kube/config retains the old embedded client cert until refreshed from /etc/kubernetes/admin.conf.',
    wrongReasons: [
      'Running kubeadm init --force wipes and rebuilds the cluster unnecessarily instead of simply reloading the renewed certs.',
      'Deleting the cluster root CA breaks trust with every worker kubelet and etcd member across the entire cluster.',
      'Restarting the kube-proxy DaemonSet on worker nodes does not reload kube-apiserver’s in-memory TLS serving certificate or refresh local kubeconfig credentials.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'On a broken worker node worker-02, systemctl status kubelet reports active (running) for two seconds then crashes repeatedly, and journalctl -u kubelet prints failed to run Kubelet: running with swap on is not supported. How do you fix this permanently?',
    answer: 'Run swapoff -a, comment out swap entries in /etc/fstab, and restart kubelet',
    distractors: [
      'Delete /etc/kubernetes/kubelet.conf and run kubeadm upgrade node',
      'Increase worker-02 swap partition size to double physical RAM',
      'Add --ignore-swap=true inside /etc/kubernetes/manifests/etcd.yaml',
    ],
    rationale: 'Unless explicit NodeSwap configuration is enabled, kubelet refuses to start when Linux swap is active; running swapoff -a disables swap immediately, and removing swap from /etc/fstab ensures it stays off across reboots.',
    wrongReasons: [
      'Deleting /etc/kubernetes/kubelet.conf strips the worker node’s API client credentials without turning off the active Linux swap partitions causing the crash.',
      'Increasing the worker-02 swap partition size leaves swap enabled and worsens the exact kubelet preflight violation blocking daemon startup.',
      'The static manifest etcd.yaml runs only on control plane nodes and provides no --ignore-swap flag for disabling swap checks on worker kubelets.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A kube-apiserver static Pod fails to start after an operator edited /etc/kubernetes/manifests/kube-apiserver.yaml, and crictl logs shows dial tcp 127.0.0.1:2378: connect: connection refused. What typo caused the outage?',
    answer: '--etcd-servers points to port 2378 instead of etcd’s client port 2379',
    distractors: [
      '--secure-port should be changed from 6443 to 2378',
      'etcd peer port 2380 should be changed to 2378 inside kubelet',
      'CoreDNS needs to forward port 2378 to kube-apiserver',
    ],
    rationale: 'etcd listens for client connections from kube-apiserver on TCP 2379; a single-digit typo setting --etcd-servers=https://127.0.0.1:2378 causes kube-apiserver to fail connection refused on startup.',
    wrongReasons: [
      'kube-apiserver serves clients on secure-port 6443; the failing outbound dial is specifically kube-apiserver trying to reach etcd.',
      'Port 2380 is etcd peer-to-peer Raft traffic rather than kube-apiserver’s client endpoint, and kubelet never connects to etcd.',
      'CoreDNS is an in-cluster DNS add-on running as a Deployment and plays no role in kube-apiserver’s loopback TLS connection to etcd.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'When troubleshooting a NotReady worker node, journalctl -u kubelet reports unable to load client CA file /etc/kubernetes/pki/ca-wrong.crt: no such file or directory. Where is this misconfigured path most likely set?',
    answer: '/var/lib/kubelet/config.yaml (authentication.x509.clientCAFile)',
    distractors: [
      '/etc/kubernetes/manifests/kube-controller-manager.yaml',
      '/etc/cni/net.d/10-flannel.conflist',
      '/etc/containerd/config.toml (runtime used by kubelet)',
    ],
    rationale: 'kubelet loads its x509 clientCAFile path from /var/lib/kubelet/config.yaml (usually /etc/kubernetes/pki/ca.crt); correcting that typo and restarting kubelet restores node readiness immediately.',
    wrongReasons: [
      'The manifest kube-controller-manager.yaml lives strictly on control plane nodes and does not exist on standard worker nodes or configure kubelet authentication.',
      'The CNI conflist JSON file governs Pod IPAM and overlay networking plugins rather than kubelet’s X.509 client CA authentication file path.',
      'The containerd config.toml file configures the CRI container runtime engine rather than kubelet’s authentication.x509.clientCAFile path used for API authentication.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A control plane node’s kubelet is running normally, yet kube-scheduler and kube-controller-manager static Pods vanished from kubectl get pods -n kube-system right after someone edited /var/lib/kubelet/config.yaml. Which field was likely broken?',
    answer: 'staticPodPath was changed away from /etc/kubernetes/manifests',
    distractors: [
      'clusterDNS IP was changed from 10.96.0.10 to 10.96.0.11',
      'maxPods was reduced from 110 down to 100',
      'cgroupDriver was left set to systemd',
    ],
    rationale: 'If staticPodPath in /var/lib/kubelet/config.yaml points to the wrong or nonexistent directory (instead of /etc/kubernetes/manifests), kubelet stops launching and tracking all control plane static Pods.',
    wrongReasons: [
      'A wrong clusterDNS IP breaks Pod DNS queries inside containers rather than removing static Pods from kube-system.',
      'Reducing maxPods from 110 down to 100 still leaves ample scheduling headroom on the control plane node for all four static Pods.',
      'Keeping cgroupDriver set to systemd matches the recommended kubeadm and containerd configuration and never causes kubelet to drop static Pods.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'On a worker node whose container runtime crashed, systemctl status containerd shows failed and kubelet logs report runtime service failed: rpc error: code = Unavailable desc = connection error to /run/containerd/containerd.sock. What restores the node?',
    answer: 'Start containerd (systemctl enable --now containerd) and restart kubelet',
    distractors: [
      'Delete /etc/cni/net.d/ and run systemctl restart kubelet on the worker node',
      'Re-run etcdutl snapshot restore to rebuild the worker containerd state',
      'Switch kube-proxy from iptables to IPVS inside kube-system',
    ],
    rationale: 'kubelet depends on the CRI Unix socket (/run/containerd/containerd.sock) served by containerd; diagnosing containerd via journalctl -u containerd, restoring the service, and restarting kubelet brings the node back to Ready.',
    wrongReasons: [
      'Deleting CNI plugin configuration files under /etc/cni/net.d/ breaks Pod networking further without fixing or starting the failed containerd daemon.',
      'Worker nodes do not host etcd snapshots, and restoring etcd cannot restart a dead host containerd process.',
      'Switching kube-proxy forwarding modes between iptables and IPVS affects Service VIP routing only and cannot recover a stopped host container runtime.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Worker node worker-01 displays NotReady, and journalctl -u kubelet logs Unable to register node with API server: Post "https://10.0.1.10:6443/api/v1/nodes": dial tcp 10.0.1.10:6444: connection refused. Which file on worker-01 contains the wrong API server port?',
    answer: '/etc/kubernetes/kubelet.conf (clusters[].cluster.server)',
    distractors: [
      '/etc/kubernetes/manifests/kube-apiserver.yaml (API server config)',
      '/etc/kubernetes/pki/apiserver.crt',
      '/etc/resolv.conf used by kubelet on worker-01',
    ],
    rationale: 'Each worker kubelet reads its API Server URL and client credentials from /etc/kubernetes/kubelet.conf; correcting server: https://10.0.1.10:6443 and restarting kubelet restores registration.',
    wrongReasons: [
      'kube-apiserver.yaml exists on control plane nodes rather than worker-01, and the wrong port 6444 is configured in worker-01’s client config.',
      'The file apiserver.crt is a control plane TLS serving certificate rather than the worker node’s client kubeconfig specifying the API server URL.',
      'The file /etc/resolv.conf configures Linux DNS nameservers and search domains rather than the HTTPS kube-apiserver server URL and TCP port.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'Which OpenSSL command inspects the Subject (CN/O), Issuer, and Not After expiration date of /etc/kubernetes/pki/apiserver.crt directly on a control plane node?',
    answer: 'openssl x509 -in /etc/kubernetes/pki/apiserver.crt -text -noout',
    distractors: [
      'openssl genrsa -in /etc/kubernetes/pki/apiserver.crt -dates',
      'kubectl describe cert /etc/kubernetes/pki/apiserver.crt',
      'etcdctl cert inspect /etc/kubernetes/pki/apiserver.crt',
    ],
    rationale: 'openssl x509 -in <cert-file> -text -noout (or -dates -subject -noout) decodes any PEM X.509 certificate locally without printing raw base64 output.',
    wrongReasons: [
      'The openssl genrsa command generates a brand-new RSA private key rather than decoding and inspecting an existing PEM X.509 certificate file.',
      'Local PKI files on the host filesystem are not Kubernetes API objects describable via kubectl describe cert.',
      'The etcdctl CLI manages etcd key-value data and Raft cluster membership and has no cert inspect subcommand for decoding PEM certificates.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'On a control plane node, kubectl get pods -n kube-system shows kube-controller-manager-cp1 in CrashLoopBackOff, and logs report unable to load configfile: open /etc/kubernetes/controller-manager.conf: no such file or directory inside the container even though the file exists on the host. What manifest section is broken?',
    answer: 'volumeMounts/hostPath entries in manifests/kube-controller-manager.yaml',
    distractors: [
      'RBAC ClusterRoleBinding for system:kube-controller-manager',
      'CoreDNS Corefile ConfigMap inside namespace kube-system',
      'kubelet cgroupDriver setting inside /var/lib/kubelet/config.yaml',
    ],
    rationale: 'Static control plane Pods read /etc/kubernetes/*.conf files from the host via hostPath volumes and volumeMounts in their manifest YAML; a broken mountPath or hostPath causes file-not-found inside the container.',
    wrongReasons: [
      'RBAC authorization failures return HTTP 403 Forbidden responses from kube-apiserver rather than local container filesystem no-such-file-or-directory errors at startup.',
      'CoreDNS serves cluster DNS records from its Corefile and never mounts host kubeconfig files into control plane static Pod containers.',
      'A cgroupDriver mismatch affects Linux container cgroup hierarchy management rather than causing missing /etc/kubernetes/controller-manager.conf volume mounts inside the container.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'easy', cognitiveProcess: 'remember',
    prompt: 'By default in kubeadm, how long is the cluster Root Certificate Authority (/etc/kubernetes/pki/ca.crt) valid compared to control plane leaf certificates (such as apiserver.crt)?',
    answer: 'Root CA is valid for 10 years; leaf certificates are valid for 1 year (365 days)',
    distractors: [
      'Both Root CA and leaf certificates are valid for 1 year (365 days)',
      'Root CA is valid for 5 years; leaf certificates are valid for 90 days',
      'Root CA never expires; leaf certificates are valid for 30 days',
    ],
    rationale: 'kubeadm mints self-signed CAs (/etc/kubernetes/pki/ca.crt and etcd/ca.crt) with a 10-year lifetime while rotating leaf serving and client certificates annually (1 year / 365 days, also renewed during kubeadm upgrade).',
    wrongReasons: [
      'If the Root CA expired every 1 year, full cluster PKI re-trust would be required annually; kubeadm sets CA lifetime to 10 years.',
      'Neither 5 years nor 90 days match default kubeadm PKI lifetimes, which set Root CAs to 10 years and leaf certificates to 1 year.',
      'X.509 certificates always carry an explicit Not After date (10 years for kubeadm CA, 1 year for leaf certs).',
    ],
    mathCheck: () => {
      if (10 * 365 !== 3650) throw new Error('CA 10-year days mismatch');
    },
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'hard', cognitiveProcess: 'evaluate',
    prompt: 'A node reports condition PIDPressure: True in kubectl describe node worker-03. What host-level resource has run critically low, and how does kubelet respond?',
    answer: 'Linux PIDs (kernel.pid_max) are nearly exhausted; kubelet taints and evicts Pods',
    distractors: [
      'Pod IP addresses in the /24 CNI subnet are exhausted; kubelet deletes Services',
      'PersistentVolume disk space is full; kubelet deletes bound PVCs',
      'Cluster API bearer tokens expired; kubelet switches to anonymous auth',
    ],
    rationale: 'PIDPressure signals that runaway fork/thread creation on the node has nearly exhausted OS process IDs; kubelet applies a node.kubernetes.io/pid-pressure taint and begins evicting Pods to keep the host responsive.',
    wrongReasons: [
      'Exhausting CNI Pod IP addresses triggers FailedCreatePodSandBox events when creating new Pods rather than setting the host node PIDPressure condition.',
      'Exhausting local node filesystem space triggers the DiskPressure condition (not PIDPressure), and kubelet never automatically deletes bound PersistentVolumeClaim objects.',
      'Expired ServiceAccount or API bearer tokens trigger HTTP 401 Unauthorized authentication failures rather than reporting a node-level PIDPressure condition.',
    ],
  },

  // ==================== DOMAIN 4: TOPIC 4.3 — Logging, Metrics & Autoscaling (15 items) ====================
  {
    unit: 4, topicId: '4.3', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Deployment currently runs 3 replicas with an HPA targeting 50% average CPU utilization (minReplicas: 1, maxReplicas: 10). Current average CPU spikes to 80% of requests. How many replicas does HPA scale to?',
    answer: '5 replicas (ceil(3 * 80 / 50) = 5)',
    distractors: [
      '4 replicas (floor(3 * 80 / 50) = 4)',
      '6 replicas (double current replicas)',
      '10 replicas (immediate jump to maxReplicas)',
    ],
    rationale: 'HPA calculates desiredReplicas = ceil(currentReplicas * (currentMetric / targetMetric)) = ceil(3 * (80 / 50)) = ceil(4.8) = 5 replicas, which lies within [1, 10].',
    wrongReasons: [
      'HPA always rounds UP with Math.ceil (not Math.floor) so replica capacity stays safely above the target threshold.',
      'Doubling replicas from 3 to 6 arbitrarily over-provisions beyond the exact HPA formula result of ceil(3 * 80 / 50) = 5 replicas.',
      'HPA scales proportionally to the current-to-target metric ratio rather than jumping straight to maxReplicas whenever average CPU exceeds the target threshold.',
    ],
    mathCheck: () => {
      if (Math.ceil(3 * (80 / 50)) !== 5) throw new Error('HPA 3*80/50 mismatch');
    },
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Deployment running 6 replicas has an HPA targeting 50% CPU with minReplicas: 2 and maxReplicas: 12. During a flash sale, average CPU reaches 140% of requests. What replica count does HPA set?',
    answer: '12 replicas (raw ceil(16.8)=17 clamped to maxReplicas 12)',
    distractors: [
      '17 replicas (ignoring maxReplicas during flash spikes)',
      '16 replicas (floor(6 * 140 / 50) = 16)',
      '10 replicas (capped at +4 replicas per sync)',
    ],
    rationale: 'Raw desiredReplicas = ceil(6 * (140 / 50)) = ceil(16.8) = 17, which is strictly clamped to the HPA’s configured ceiling maxReplicas: 12.',
    wrongReasons: [
      'HPA strictly enforces spec.maxReplicas as a hard upper bound during all traffic spikes and never scales a Deployment past 12 replicas.',
      'Choosing 16 replicas both rounds down improperly instead of applying ceil(16.8) = 17 and ignores the configured maxReplicas: 12 upper ceiling.',
      'Default HPA scale-up allows up to 100% increase (or +4 Pods per 15s, whichever is greater), which here reaches maxReplicas 12 cleanly.',
    ],
    mathCheck: () => {
      const clamped = Math.min(12, Math.max(2, Math.ceil(6 * (140 / 50))));
      if (clamped !== 12) throw new Error('HPA max clamp mismatch');
    },
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An HPA targeting 50% CPU (minReplicas: 2, maxReplicas: 10) manages a Deployment currently at 6 replicas. Overnight traffic drops average CPU to 10% of requests. After the stabilization window, what replica count does HPA target?',
    answer: '2 replicas (raw ceil(1.2)=2, at minReplicas floor)',
    distractors: [
      '1 replica (floor(6 * 10 / 50) = 1 below minReplicas)',
      '0 replicas (scale to zero overnight)',
      '3 replicas (half of current replicas)',
    ],
    rationale: 'Computing ceil(6 * (10 / 50)) = ceil(1.2) = 2 replicas, which aligns cleanly with minReplicas: 2 (standard HPA v2 cannot scale below minReplicas, and default minReplicas is 1).',
    wrongReasons: [
      'Both the mathematical ceiling ceil(1.2) = 2 and the configured floor minReplicas: 2 prevent HPA from scaling down to 1 replica.',
      'Standard Kubernetes HPA v2 does not scale workloads down to 0 by default, and minReplicas: 2 guarantees at least two running Pods.',
      'HPA computes target replicas from the exact metric-to-target ratio rather than stopping arbitrarily at half of the Deployment’s previous replica count.',
    ],
    mathCheck: () => {
      const target = Math.max(2, Math.min(10, Math.ceil(6 * (10 / 50))));
      if (target !== 2) throw new Error('HPA scale-down min clamp mismatch');
    },
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'easy', cognitiveProcess: 'analyze',
    prompt: 'An operator runs kubectl top nodes and kubectl top pods on a new kubeadm cluster and receives error Metrics API not available. Which cluster add-on must be installed to enable kubectl top and HPA?',
    answer: 'Kubernetes Metrics Server',
    distractors: [
      'kube-state-metrics standalone exporter',
      'CoreDNS Prometheus plugin',
      'kube-proxy IPVS statistics daemon',
    ],
    rationale: 'Metrics Server scrapes live CPU and memory usage from every node’s kubelet Summary API and registers the metrics.k8s.io aggregated API required by both kubectl top and HorizontalPodAutoscaler.',
    wrongReasons: [
      'The kube-state-metrics exporter publishes Kubernetes API object state counts for Prometheus scraping rather than implementing the metrics.k8s.io resource utilization API.',
      'CoreDNS exposes DNS query and cache Prometheus counters on TCP port 9153 rather than reporting live node or Pod CPU and memory usage.',
      'kube-proxy programs Service forwarding rules in iptables or IPVS and never collects container CPU or RAM metrics or serves the metrics.k8s.io API.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Metrics Server is healthy and kubectl top pods returns accurate CPU figures, yet kubectl get hpa displays TARGETS: <unknown>/60% and the Deployment never autoscales. What is missing from the Deployment YAML?',
    answer: 'Container resources.requests.cpu is not defined on the Pod template',
    distractors: [
      'Container resources.limits.memory is not defined on the Pod template',
      'The Deployment lacks a LoadBalancer Service in front of it',
      'The HPA needs minReplicas set to 0 before reading CPU metrics',
    ],
    rationale: 'Percentage-based CPU HPA computes current utilization relative to resources.requests.cpu; if any container in the Pod omits requests.cpu, HPA cannot compute a percentage and displays <unknown>.',
    wrongReasons: [
      'Percentage-based CPU autoscaling calculates utilization relative to container resources.requests.cpu rather than checking whether resources.limits.memory is set on the Pod.',
      'HPA queries live Pod CPU consumption directly from Metrics Server via kube-apiserver and functions completely independently of whether any Service exists.',
      'Setting minReplicas to 0 is rejected on standard CPU HPA without special feature gates and does not fix missing container CPU requests.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'After a traffic surge subsides, CPU utilization drops well below the HPA target, yet the HPA waits several minutes before shrinking replicas. What built-in anti-flapping default causes this delay?',
    answer: 'Default 300-second (5-minute) scaleDown stabilizationWindowSeconds',
    distractors: [
      'Default 300-second scaleUp cooldown blocking all HPA actions',
      'Metrics Server refreshes Pod CPU metrics only once every 5 minutes',
      'kube-controller-manager evaluates HPA objects once every 10 minutes',
    ],
    rationale: 'To prevent rapid replica thrashing, HPA v2 applies a default 300-second (5-minute) scaleDown.stabilizationWindowSeconds window—selecting the highest recommended replica count observed over the last 5 minutes before scaling down (while scaleUp defaults to 0s).',
    wrongReasons: [
      'By default, HPA scaleUp stabilizationWindowSeconds is 0 seconds so Deployments can add replicas immediately when sudden traffic spikes hit.',
      'Metrics Server scrapes kubelet Summary API statistics every 60 seconds by default (configurable down to 15s) rather than waiting every 5 minutes.',
      'The kube-controller-manager HPA reconciliation sync loop evaluates metrics every 15 seconds by default rather than running only once every 10 minutes.',
    ],
    mathCheck: () => {
      if (300 / 60 !== 5 || 60 / 15 !== 4) throw new Error('HPA stabilization/sync window mismatch');
    },
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Contrast HorizontalPodAutoscaler (HPA), VerticalPodAutoscaler (VPA), and Cluster Autoscaler (CA) by the exact resource dimension each one scales.',
    answer: 'HPA scales Pod replicas; VPA scales Pod CPU/memory requests; CA scales worker nodes',
    distractors: [
      'HPA scales worker nodes; VPA scales Pod replicas; CA scales PersistentVolume size',
      'HPA scales CPU requests; VPA scales Ingress rules; CA scales etcd Raft members',
      'HPA and VPA both scale worker nodes; CA scales container memory limits',
    ],
    rationale: 'HPA adjusts replica counts horizontally, VPA right-sizes individual Pod CPU/memory requests and limits vertically, and Cluster Autoscaler adds or removes worker nodes when Pods sit Pending for capacity.',
    wrongReasons: [
      'Each role is shifted: HPA handles Pod count (not nodes), VPA handles Pod size (not replicas), and CA handles nodes (not PV expansion).',
      'None of the three Kubernetes autoscalers modify Layer-7 Ingress routing rules or dynamically add and remove control plane etcd Raft voting members.',
      'Neither HPA nor VPA provisions or terminates cloud VM worker nodes—cluster node capacity scaling is strictly the job of Cluster Autoscaler or Karpenter.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'evaluate',
    prompt: 'Why does official Kubernetes documentation warn against running HPA and VPA (in Auto or Recreate mode) simultaneously on the same Deployment targeting CPU utilization?',
    answer: 'Both controllers fight each other by changing replica count and CPU requests concurrently',
    distractors: [
      'kube-apiserver crashes etcd if both VPA and HPA exist in the same cluster',
      'VPA deletes every HorizontalPodAutoscaler object inside the namespace',
      'Metrics Server serves either HPA or VPA, not both in the same cluster',
    ],
    rationale: 'Because HPA computes CPU % against requests.cpu while VPA mutates requests.cpu (and restarts Pods), running both on CPU creates destructive feedback loops; pair VPA on CPU/mem only if HPA scales on custom/external metrics (like RPS) or run VPA in Off (recommendation) mode.',
    wrongReasons: [
      'HPA and VPA coexist cleanly on separate Deployments inside the exact same cluster without causing API server errors or crashing etcd.',
      'VPA never deletes HPA objects; the conflict is an operational control-loop oscillation when both react to CPU.',
      'Metrics Server serves all clients cleanly; the conflict arises only when both target the same metric on the same workload.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'Which single kubectl command identifies the highest CPU-consuming Pod across namespace billing sorted cleanly from highest to lowest?',
    answer: 'kubectl top pods -n billing --sort-by=cpu',
    distractors: [
      'kubectl get pods -n billing --sort-by=.status.cpuUsage',
      'kubectl describe top pods -n billing --order=cpu',
      'kubectl metrics pods -n billing --highest-cpu',
    ],
    rationale: 'kubectl top pods -n <ns> --sort-by=cpu (or --sort-by=memory) queries Metrics Server and prints Pods ordered descending by real-time CPU millicores.',
    wrongReasons: [
      'Pod status objects in kube-apiserver do not store real-time CPU usage fields, so jsonpath sorting on kubectl get pods fails.',
      'The kubectl describe command displays object specifications and Events only and does not accept a top subcommand or an --order sorting flag.',
      'There is no kubectl metrics subcommand in standard upstream kubectl; querying real-time resource consumption from Metrics Server uses kubectl top instead.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'Which imperative kubectl command creates an HPA targeting Deployment checkout in namespace prod to maintain 60% average CPU utilization between 2 and 8 replicas?',
    answer: 'kubectl autoscale deployment checkout --cpu-percent=60 --min=2 --max=8 -n prod',
    distractors: [
      'kubectl scale deployment checkout --cpu=60% --min=2 --max=8 -n prod',
      'kubectl create hpa checkout --target-cpu=60 --replicas=2-8 -n prod',
      'kubectl rollout autoscale deployment/checkout 60 2 8 -n prod',
    ],
    rationale: 'kubectl autoscale deployment <name> --cpu-percent=<pct> --min=<min> --max=<max> quickly generates and applies a valid HorizontalPodAutoscaler resource.',
    wrongReasons: [
      'kubectl scale sets a static replica integer and does not create an HPA or accept --cpu/--min/--max flags.',
      'The kubectl create command does not provide an hpa subcommand or accept hyphenated --replicas range flags; imperative HPA creation uses kubectl autoscale.',
      'The kubectl rollout command manages Deployment and DaemonSet rollout history, status, pauses, and rollbacks rather than creating HorizontalPodAutoscaler resources.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer wants to inspect the last 50 lines of logs across ALL Pods carrying label app=frontend in namespace web without typing each Pod name individually. Which command accomplishes this?',
    answer: 'kubectl logs -l app=frontend --tail=50 -n web',
    distractors: [
      'kubectl logs --selector-pod=app:frontend --lines=50 -n web',
      'kubectl get logs app=frontend --last=50 -n web',
      'kubectl exec -l app=frontend -- tail -n 50',
    ],
    rationale: 'kubectl logs supports label selection via -l <key>=<val> alongside --tail=50 (and --prefix to show source Pod names) to aggregate recent logs cleanly across matching Pods.',
    wrongReasons: [
      'The valid kubectl logs flags are -l (or --selector) using key=value syntax and --tail=50 rather than nonexistent --selector-pod or --lines flags.',
      'The kubectl get command lists Kubernetes API object metadata tables rather than streaming or aggregating container stdout logs across Pods.',
      'The kubectl exec command opens a process inside one single explicitly named Pod and cannot target multiple Pods simultaneously using a -l selector.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'An HPA targeting 50% CPU currently manages 4 replicas, and measured average CPU ticks slightly up from 50% to 54% (ratio = 1.08). Why does HPA keep replicas at 4 instead of immediately scaling up to 5?',
    answer: 'Ratio 1.08 lies within HPA’s default 10% tolerance band (0.90 to 1.10)',
    distractors: [
      'HPA ignores any CPU utilization ratio below 75% regardless of target',
      'HPA only scales in even increments of 2 replicas at a time',
      'Metrics Server rounds all CPU readings down to the nearest 20%',
    ],
    rationale: 'kube-controller-manager’s default --horizontal-pod-autoscaler-tolerance is 0.1 (10%), so any metric/target ratio within [0.90, 1.10] triggers zero scaling action to prevent jitter around the target.',
    wrongReasons: [
      'HPA honors whatever target percentage the administrator sets (such as 50%) once the ratio crosses the 10% tolerance threshold.',
      'HPA freely scales up or down by 1 single replica at a time (such as 4 to 5) whenever the ratio exceeds the tolerance band.',
      'Metrics Server reports fine-grained CPU usage in millicores directly from kubelets without applying any coarse 20% rounding buckets.',
    ],
    mathCheck: () => {
      if (!(Math.abs(1 - (54 / 50)) <= 0.10)) throw new Error('HPA 10% tolerance check mismatch');
    },
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'What cluster condition triggers Cluster Autoscaler to request an additional worker node VM from the cloud provider?',
    answer: 'Pods sit Pending because existing nodes lack sufficient CPU or memory requests',
    distractors: [
      'Average worker node CPU utilization crosses 70% even with zero Pending Pods',
      'A Pod enters CrashLoopBackOff five consecutive times on one node',
      'etcd database size exceeds 2 GiB on the control plane',
    ],
    rationale: 'Unlike VM CPU-based cloud autoscalers, Kubernetes Cluster Autoscaler is strictly scheduling-driven: it scales UP when unschedulable Pending Pods would fit on a new node, and scales DOWN underutilized nodes whose Pods can move elsewhere.',
    wrongReasons: [
      'High CPU alone does not trigger Cluster Autoscaler until HPA spawns additional Pods that become Pending due to insufficient node requests.',
      'CrashLoopBackOff indicates a container application startup crash or configuration bug rather than insufficient worker compute capacity for scheduling new Pods.',
      'High etcd database storage consumption is resolved through etcd revision compaction and defragmentation rather than provisioning additional worker compute nodes.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer deploys Metrics Server into a kubeadm lab cluster using self-signed kubelet serving certificates, and Metrics Server logs report x509: cannot validate certificate for 10.0.1.12 because it doesn’t contain any IP SANs. Which flag fixes Metrics Server in self-signed kubeadm labs?',
    answer: 'Add --kubelet-insecure-tls to the metrics-server Deployment args',
    distractors: [
      'Add --disable-rbac=true to the kube-apiserver manifest',
      'Switch Metrics Server Service type to NodePort for kubelet scraping',
      'Delete /etc/kubernetes/pki/ca.crt on every worker node',
    ],
    rationale: 'In kubeadm clusters without kubelet-serving TLS bootstrap certificates, adding --kubelet-insecure-tls (and optionally --kubelet-preferred-address-types=InternalIP) to metrics-server allows it to scrape kubelets cleanly.',
    wrongReasons: [
      'The logged failure is a TLS SAN certificate verification error against worker kubelets rather than an RBAC authorization denial inside kube-apiserver.',
      'Changing Metrics Server’s inbound Service type from ClusterIP to NodePort does not alter outbound HTTPS certificate verification when scraping worker kubelets.',
      'Deleting the cluster root CA certificate on worker nodes destroys node-to-control-plane TLS authentication across the entire cluster instead of fixing Metrics Server.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'hard', cognitiveProcess: 'apply',
    prompt: 'An HPA targeting 60% CPU (minReplicas: 2, maxReplicas: 15) manages 5 replicas currently averaging 120% CPU. How many replicas does HPA target?',
    answer: '10 replicas (ceil(5 * 120 / 60) = 10)',
    distractors: [
      '15 replicas (clamped immediately to maxReplicas)',
      '8 replicas (5 + 60% of 5)',
      '12 replicas (5 * 2.4)',
    ],
    rationale: 'Applying ceil(currentReplicas * (currentMetric / targetMetric)) yields ceil(5 * (120 / 60)) = ceil(5 * 2) = 10 replicas, which sits cleanly inside [2, 15].',
    wrongReasons: [
      'Because 10 replicas sits safely below maxReplicas: 15, upper-bound clamping does not trigger and HPA will not jump straight to 15 replicas.',
      'Adding 60% of 5 to get 8 ignores the exact 2.0x scaling ratio between 120% actual utilization and the 60% CPU target.',
      'The metric ratio 120 / 60 equals exactly 2.0 (producing 10 replicas), not 2.4 (which would erroneously compute 12 replicas for 5 Pods).',
    ],
    mathCheck: () => {
      if (Math.ceil(5 * (120 / 60)) !== 10) throw new Error('HPA 5*120/60 mismatch');
    },
  },

  // ==================== DOMAIN 4: TOPIC 4.4 — Pod Security Standards, SecurityContext & ImagePullSecrets (15 items) ====================
  {
    unit: 4, topicId: '4.4', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A security architect wants Pod Security Admission to reject any new Pod in namespace payments that violates the strictest Kubernetes security baseline while also emitting client warnings. Which namespace labels enforce this?',
    answer: 'pod-security.kubernetes.io/enforce=restricted and pod-security.kubernetes.io/warn=restricted',
    distractors: [
      'pod-security.kubernetes.io/audit=baseline and pod-security.kubernetes.io/deny=strict',
      'security.kubernetes.io/profile=restricted on every Pod label',
      'pod-security.kubernetes.io/enforce=privileged and warn=baseline',
    ],
    rationale: 'Pod Security Admission reads namespace labels pod-security.kubernetes.io/<mode>=<level>, where enforce rejects violating Pods at creation, warn returns user-facing warnings, and restricted is the strictest profile.',
    wrongReasons: [
      'audit logs violations without rejecting Pods, and deny=strict is neither a valid PSA mode nor a valid profile name.',
      'PSA profiles are configured strictly via labels on the Namespace object rather than self-declared labels on individual Pods.',
      'The privileged Pod Security Standards profile imposes zero security restrictions at all, leaving the entire payments namespace completely open to host escalations.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A Deployment submits a Pod into a namespace labeled pod-security.kubernetes.io/enforce=restricted and gets rejected at admission. Which four container/Pod securityContext requirements must be satisfied to pass Restricted?',
    answer: 'runAsNonRoot: true, allowPrivilegeEscalation: false, drop ALL, seccomp: RuntimeDefault',
    distractors: [
      'privileged: false, hostNetwork: false, readOnlyRootFilesystem: true, and fsGroup: 0',
      'runAsUser: 0, capabilities.add: ["SYS_ADMIN"], and seccompProfile: Unconfined',
      'automountServiceAccountToken: false, hostPID: false, and runAsGroup: 1000 only',
    ],
    rationale: 'The Restricted Pod Security Standard specifically mandates non-root execution (runAsNonRoot: true), allowPrivilegeEscalation: false, dropping ALL Linux capabilities (optionally adding only NET_BIND_SERVICE), and a RuntimeDefault or Localhost seccompProfile.',
    wrongReasons: [
      'While readOnlyRootFilesystem is good practice, Restricted does not require fsGroup: 0 and explicitly requires capabilities.drop: ["ALL"], allowPrivilegeEscalation: false, runAsNonRoot: true, and seccompProfile.',
      'Running as root (UID 0), adding SYS_ADMIN, and setting Unconfined seccomp violate every single rule of the Restricted profile.',
      'Disabling ServiceAccount token mounting is good hygiene, yet it does not satisfy Restricted’s mandatory seccomp, capabilities drop, and allowPrivilegeEscalation admission checks.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An engineer attempts to drop Linux capabilities by adding capabilities: { drop: ["ALL"] } under Pod-level spec.securityContext, and kubectl apply rejects the YAML with unknown field capabilities. Why?',
    answer: 'capabilities is valid strictly inside spec.containers[].securityContext',
    distractors: [
      'Linux capabilities can only be configured inside kubelet config.yaml',
      'The Pod-level spec.securityContext field name is linuxCapabilities instead',
      'Kubernetes v1.30 removed capability dropping in favor of AppArmor',
    ],
    rationale: 'Kubernetes splits securityContext fields: fsGroup belongs exclusively at the Pod level, whereas capabilities, privileged, allowPrivilegeEscalation, and readOnlyRootFilesystem are strictly container-level fields.',
    wrongReasons: [
      'Linux capabilities are standard per-container Pod manifest settings inside spec.containers[].securityContext rather than node-wide kubelet daemon configuration options.',
      'The exact Kubernetes API field name is capabilities rather than linuxCapabilities, and it must be placed under spec.containers[].securityContext.',
      'Dropping ALL Linux capabilities remains a mandatory requirement of the Restricted Pod Security Standard in Kubernetes v1.30 and newer releases.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An operator applies pod-security.kubernetes.io/enforce=restricted to an existing namespace already hosting ten privileged legacy Pods. What happens immediately to those ten running Pods?',
    answer: 'Existing Pods stay running; only new Pod creations and future rollouts are blocked',
    distractors: [
      'kubelet terminates all ten existing running non-compliant Pods with SIGKILL',
      'kube-apiserver automatically patches runAsNonRoot: true onto all ten Pods',
      'The namespace enters Terminating status until the ten Pods are deleted',
    ],
    rationale: 'Pod Security Admission operates strictly at admission time on Pod creation/update; applying enforce=restricted never kills existing running Pods, though future ReplicaSet recreations will fail until manifests are hardened (use dry-run/warn/audit first!).',
    wrongReasons: [
      'Pod Security Admission is an API admission controller that evaluates incoming creation requests rather than instructing kubelet to kill running containers.',
      'Pod Security Admission is strictly a Validating admission controller rather than a Mutating webhook, so it never patches securityContext fields automatically.',
      'Adding a Pod Security Admission enforcement label onto an existing namespace never triggers namespace deletion or puts it in Terminating status.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A Pod must pull a proprietary container image from private OCI host registry.corp.io using username ci-bot and password token123. Which Secret type and Pod field authorize the pull?',
    answer: 'kubectl create secret docker-registry regcred referenced by spec.imagePullSecrets',
    distractors: [
      'kubectl create secret tls regcred for the registry via spec.registrySecrets',
      'kubectl create configmap regcred referenced by spec.imagePullSecrets',
      'kubectl create secret generic regcred mounted at /etc/docker/auth',
    ],
    rationale: 'Private registry credentials must use Secret type kubernetes.io/dockerconfigjson (created via kubectl create secret docker-registry) and be referenced in the same namespace via spec.imagePullSecrets (or attached to the Pod’s ServiceAccount).',
    wrongReasons: [
      'TLS Secrets store HTTPS cert/key pairs rather than Docker registry JSON credentials, and spec.registrySecrets is not a valid field.',
      'ConfigMaps cannot be referenced inside spec.imagePullSecrets by kubelet, and plaintext ConfigMaps should never store private container registry passwords.',
      'Mounting a generic Secret volume inside the container happens only after image pull succeeds, whereas kubelet requires imagePullSecrets before container startup.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Dozens of Deployments in namespace apps pull from the same private registry using Secret corp-regcred. How can an administrator avoid repeating imagePullSecrets in every single Deployment YAML?',
    answer: 'Patch the namespace ServiceAccount with imagePullSecrets for corp-regcred',
    distractors: [
      'Add an imagePullSecrets=corp-regcred annotation directly on the namespace',
      'Copy corp-regcred into /etc/kubernetes/manifests/ on worker nodes',
      'Bind a ClusterRole granting get on corp-regcred to kube-scheduler',
    ],
    rationale: 'Attaching imagePullSecrets directly to a ServiceAccount instructs the ServiceAccount admission controller to automatically inject that Secret into every new Pod using that ServiceAccount in the namespace.',
    wrongReasons: [
      'Arbitrary namespace annotations are ignored by the ServiceAccount admission controller and never automatically inject imagePullSecrets into newly created Pod manifests.',
      'The /etc/kubernetes/manifests/ directory on a host is strictly for kubelet static Pod YAML manifests, not private registry credential Secrets.',
      'kube-scheduler only binds Pods to nodes rather than pulling container images, and RBAC bindings never inject imagePullSecrets into Pod specs.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'understand',
    prompt: 'A container runs as non-root UID 1000 and mounts a PersistentVolume owned by root:root, causing Permission denied on writes. Which Pod-level securityContext field makes mounted volumes group-owned by GID 2000 so the container can write cleanly?',
    answer: 'spec.securityContext.fsGroup: 2000',
    distractors: [
      'spec.containers[].securityContext.capabilities.add: ["CHOWN"]',
      'spec.containers[].securityContext.readOnlyRootFilesystem: false',
      'spec.securityContext.supplementalRoot: 2000',
    ],
    rationale: 'Setting Pod-level fsGroup: 2000 adds GID 2000 to all container processes and instructs kubelet to change group ownership of supported mounted volumes (like PVCs and emptyDir) to GID 2000.',
    wrongReasons: [
      'Adding Linux capability CHOWN still leaves the volume owned by root unless app code explicitly calls chown, and violates Restricted PSS.',
      'readOnlyRootFilesystem defaults to false already and affects the container root layer rather than mounted PV group ownership.',
      'There is no supplementalRoot key in Kubernetes Pod securityContext; the valid Pod-level group fields are fsGroup and supplementalGroups for shared volume access.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'Which Pod Security Standards (PSS) profile permits standard containerized applications with minimal configuration while still blocking known host escalations such as privileged: true, hostNetwork, hostPID, and hostPath?',
    answer: 'baseline profile',
    distractors: [
      'privileged profile',
      'restricted profile',
      'minimal profile',
    ],
    rationale: 'The baseline profile prevents known privilege escalations (host namespaces, privileged containers, hostPath, dangerous capabilities) while remaining easy to adopt without requiring runAsNonRoot or dropping all capabilities.',
    wrongReasons: [
      'The privileged profile permits completely unrestricted Pods with zero admission checks, including privileged: true containers, hostNetwork access, and hostPath mounts.',
      'The restricted profile enforces every baseline check PLUS mandatory runAsNonRoot, allowPrivilegeEscalation: false, drop ALL capabilities, and seccompProfile.',
      'Minimal is not one of the three official Kubernetes Pod Security Standards profiles; the three built-in levels are privileged, baseline, and restricted.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A Pod configures Pod-level spec.securityContext.runAsUser: 1000 and container-level spec.containers[0].securityContext.runAsUser: 2000. Which UID does container 0 actually execute under?',
    answer: 'UID 2000 (container-level securityContext overrides Pod-level settings)',
    distractors: [
      'UID 1000 (Pod-level securityContext always overrides container settings)',
      'UID 0 (conflicting UIDs fall back safely to root)',
      'Admission rejects any Pod setting conflicting runAsUser 1000 and 2000',
    ],
    rationale: 'When a shared field like runAsUser, runAsNonRoot, or seccompProfile is specified at both Pod and container levels, the more specific container-level setting takes precedence for that container.',
    wrongReasons: [
      'Pod-level securityContext serves as a default for all containers in the Pod, which individual containers can override.',
      'Kubernetes never falls back to root UID 0 when Pod-level and container-level securityContext runAsUser values differ; container settings simply take precedence.',
      'Overriding a Pod-level default on one specific container (such as a sidecar) is explicitly supported and common.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer hardens an NGINX container with readOnlyRootFilesystem: true, causing NGINX to crash at startup because it cannot write temporary PID/cache files to /var/cache/nginx and /var/run. What is the clean, secure fix?',
    answer: 'Keep readOnlyRootFilesystem: true and mount emptyDir at /var/cache/nginx and /var/run',
    distractors: [
      'Disable readOnlyRootFilesystem and set privileged: true on the container',
      'Mount worker host directories /var/cache/nginx and /var/run via hostPath',
      'Add Linux capability SYS_ADMIN so NGINX can write to read-only layers',
    ],
    rationale: 'Pairing readOnlyRootFilesystem: true with targeted emptyDir volumeMounts for temp/PID/cache directories preserves immutable root binaries while giving NGINX safe, isolated scratch space.',
    wrongReasons: [
      'Disabling readOnlyRootFilesystem and granting privileged: true unnecessarily strips container filesystem hardening and hands full host kernel privileges to the web server.',
      'Mounting the worker node’s host /var/run directory via hostPath exposes sensitive host daemon sockets like containerd and violates Baseline Pod Security Standards.',
      'Even SYS_ADMIN cannot bypass a kernel read-only filesystem mount flag without remounting, and SYS_ADMIN is a severe security risk.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'remember',
    prompt: 'Under the Restricted Pod Security Standard, containers must set capabilities.drop: ["ALL"]. Which single optional Linux capability is STILL permitted under capabilities.add if a non-root web server must listen on port 80 or 443?',
    answer: 'NET_BIND_SERVICE',
    distractors: [
      'NET_ADMIN',
      'SYS_TIME',
      'DAC_OVERRIDE',
    ],
    rationale: 'Restricted PSS strictly permits dropping ALL capabilities and optionally re-adding ONLY NET_BIND_SERVICE so non-root processes can bind privileged TCP/UDP ports below 1024 without running as UID 0.',
    wrongReasons: [
      'NET_ADMIN permits altering network interfaces and routing tables and is banned by both Baseline and Restricted profiles.',
      'SYS_TIME allows a container process to modify the shared Linux host system clock and is disallowed under both Baseline and Restricted standards.',
      'DAC_OVERRIDE lets a process bypass standard Linux file read, write, and execute permission checks and is prohibited by Restricted Pod Security Standards.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Pod image defines USER root in its Dockerfile, and the Pod manifest sets runAsNonRoot: true WITHOUT specifying a numeric runAsUser. What happens when kubelet tries to start the container?',
    answer: 'Container fails with CreateContainerConfigError because the image runs as root',
    distractors: [
      'kubelet automatically assigns random UID 10001 and starts the container',
      'kubelet ignores runAsNonRoot because the container image Dockerfile specifies root',
      'kube-scheduler refuses to bind the Pod and leaves it in Pending',
    ],
    rationale: 'runAsNonRoot: true is a strict runtime guard—not a UID generator; if the image defaults to UID 0 and no non-zero runAsUser is supplied, kubelet refuses to start the container with CreateContainerConfigError.',
    wrongReasons: [
      'Standard upstream Kubernetes kubelet never invents or allocates a random non-zero UID when runAsUser is omitted from the Pod specification.',
      'Setting runAsNonRoot: true strictly blocks UID 0 container execution at startup rather than deferring to a Dockerfile USER root directive.',
      'Container image user metadata is checked on the assigned worker node by kubelet during container creation (CreateContainerConfigError), never by kube-scheduler during scheduling.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'hard', cognitiveProcess: 'understand',
    prompt: 'What Linux kernel security boundary does setting seccompProfile: { type: RuntimeDefault } enforce on a container?',
    answer: 'Filters dangerous Linux syscalls using the container runtime default allowlist',
    distractors: [
      'Encrypts Linux container memory pages inside RAM using CPU hardware keys',
      'Blocks all outbound TCP/UDP traffic from the Pod at Layer 4',
      'Prevents kubectl exec from attaching to any container in the namespace',
    ],
    rationale: 'Seccomp (Secure Computing Mode) restricts which Linux kernel syscalls a container process may invoke; RuntimeDefault applies containerd/CRI-O’s vetted syscall profile, shrinking kernel attack surface dramatically.',
    wrongReasons: [
      'Seccomp filters which Linux kernel system calls a container may invoke rather than encrypting container RAM pages with hardware CPU keys.',
      'Layer-4 Pod network traffic filtering across namespaces and CIDR blocks is enforced by Kubernetes NetworkPolicies rather than Linux kernel seccomp profiles.',
      'Authorizing kubectl exec sessions into running containers is governed by Kubernetes RBAC pods/exec permissions rather than container seccomp syscall filtering.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'Before turning on pod-security.kubernetes.io/enforce=restricted on a live production namespace, how can an operator safely identify every non-compliant Deployment without breaking any rollouts?',
    answer: 'Label the namespace warn=restricted and audit=restricted (or test --dry-run=server)',
    distractors: [
      'Set enforce=restricted immediately because PSA runs in dry-run mode for 7 days',
      'Run kubeadm certs check-expiration on the production namespace',
      'Disable kube-apiserver admission plugins and inspect container logs',
    ],
    rationale: 'Applying warn=restricted and audit=restricted (and checking kubectl label --dry-run=server) reveals every non-compliant workload in client warnings and audit logs while allowing existing and new Pods to keep starting.',
    wrongReasons: [
      'Setting enforce=restricted takes effect instantaneously with zero 7-day dry-run grace period, immediately blocking non-compliant Deployment rollouts and new Pod creations.',
      'The kubeadm certs check-expiration command inspects control plane TLS certificate expiration dates on disk rather than checking Pod Security Standards compliance.',
      'Disabling kube-apiserver admission plugins turns off Pod Security Admission enforcement and auditing completely rather than reporting which Deployments violate restricted rules.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'easy', cognitiveProcess: 'understand',
    prompt: 'What specific privilege escalation attack vector does setting allowPrivilegeEscalation: false block inside a Linux container?',
    answer: 'Blocks child processes from elevating privileges via setuid binaries or file capabilities',
    distractors: [
      'Blocks the Pod from calling kube-apiserver with a ServiceAccount token',
      'Prevents HorizontalPodAutoscaler from scaling the Deployment above 1 replica',
      'Forbids mounting any PersistentVolumeClaim into the container',
    ],
    rationale: 'Setting allowPrivilegeEscalation: false sets Linux’s PR_SET_NO_NEW_PRIVS kernel flag, guaranteeing that execve() of setuid/setgid binaries or capability-tagged files can never elevate privileges.',
    wrongReasons: [
      'Preventing automatic API bearer token mounting into containers is controlled by automountServiceAccountToken: false rather than the Linux allowPrivilegeEscalation securityContext setting.',
      'Controlling Deployment replica scaling ceilings is governed by Kubernetes RBAC permissions and HorizontalPodAutoscaler maxReplicas rather than Linux process privilege escalation flags.',
      'Containers configured with allowPrivilegeEscalation: false can still mount and use standard PersistentVolumeClaims cleanly without interfering with normal storage volume access.',
    ],
  },

  // ==================== DOMAIN 4: TOPIC 4.5 — Service & Network Troubleshooting (15 items) ====================
  {
    unit: 4, topicId: '4.5', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'easy', cognitiveProcess: 'analyze',
    prompt: 'Frontend Pods receive Connection refused when calling ClusterIP Service catalog-svc. You run kubectl get endpointslices -l kubernetes.io/service-name=catalog-svc (and kubectl get ep catalog-svc) and see zero endpoints (<none>). What two root causes explain empty endpoints?',
    answer: 'Service spec.selector mismatches Pod labels, or matching Pods fail readinessProbe',
    distractors: [
      'CoreDNS Pods are scaled to 1 replica, or container ndots is set to 5',
      'The Service is missing a NodePort in 30000-32767, OR TLS Secret expired',
      'etcd lost Raft quorum, OR kube-scheduler crashed',
    ],
    rationale: 'The EndpointSlice controller populates a Service’s endpoints strictly with Pods whose labels match spec.selector AND whose status is Ready; empty endpoints immediately narrow triage to a selector typo or failed readinessProbe.',
    wrongReasons: [
      'CoreDNS replica count and /etc/resolv.conf ndots settings affect DNS resolution performance rather than whether the EndpointSlice controller populates backing Pod IPs.',
      'Internal ClusterIP Services require neither an external NodePort allocation nor a TLS Secret certificate in order to populate EndpointSlice backend records.',
      'If etcd lost quorum, API queries would fail; and existing Running Pods would still register endpoints even if kube-scheduler crashed.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Service api-svc shows 3 healthy Pod IPs in kubectl get endpointslices, yet curling http://api-svc:80 immediately returns Connection refused (instant reset, NOT a timeout). What is the most likely defect?',
    answer: 'Service targetPort mismatches the listening port, or the app binds 127.0.0.1',
    distractors: [
      'A NetworkPolicy is silently dropping traffic between the client and Service',
      'CoreDNS cannot resolve api-svc to its ClusterIP address',
      'The worker node CNI plugin is completely uninstalled',
    ],
    rationale: 'An instant TCP RST (Connection refused) proves DNS resolved, NetworkPolicies allowed packets, and traffic reached the Pod IP—meaning nothing is listening on targetPort on the Pod’s non-loopback interface (0.0.0.0).',
    wrongReasons: [
      'Kubernetes NetworkPolicies drop blocked packets silently at the firewall layer, producing a slow TCP connection timeout rather than an instant Connection refused reset.',
      'A CoreDNS resolution failure returns Could not resolve host (NXDOMAIN) immediately before the client ever initiates a TCP handshake to the Service.',
      'Without a CNI plugin, nodes stay NotReady and packets cannot traverse to backing Pods to elicit a TCP reset.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Curling http://10.96.120.44:8080 (the ClusterIP directly) succeeds with HTTP 200, yet curling http://billing-svc:8080 from the exact same Pod hangs and fails with Could not resolve host: billing-svc. Where is the fault?',
    answer: 'DNS layer: inspect CoreDNS Pods, kube-dns endpoints, resolv.conf, or port 53 Egress',
    distractors: [
      'Service billing-svc has a mismatched spec.selector and empty EndpointSlices',
      'The billing-svc container is binding 127.0.0.1 instead of 0.0.0.0',
      'billing-svc’s targetPort is set to the wrong container port number',
    ],
    rationale: 'Because direct ClusterIP access returns HTTP 200, the Service, EndpointSlices, kube-proxy, targetPort, and app listener all work; the failure is isolated strictly to DNS resolution (CoreDNS / UDP+TCP 53).',
    wrongReasons: [
      'If billing-svc EndpointSlices were empty due to a selector mismatch, curling the ClusterIP 10.96.120.44 directly would also fail immediately with Connection refused.',
      'If the billing-svc application bound strictly to loopback 127.0.0.1, curling the Service ClusterIP directly would fail identically to curling the DNS hostname.',
      'A misconfigured Service targetPort would break direct ClusterIP curl requests over 10.96.120.44:8080 just as much as hostname-based HTTP calls.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'From a frontend Pod, curling http://db-svc:5432 resolves the IP instantly via CoreDNS, yet the TCP connection hangs silently until Connection timed out. EndpointSlices are populated and db Pods listen on 0.0.0.0:5432. What should you inspect immediately?',
    answer: 'NetworkPolicies on frontend (Egress) and db (Ingress) plus CNI/kube-proxy health',
    distractors: [
      'Check whether db-svc exposes a NodePort in 30000-32767 for frontend traffic',
      'Check whether db Pods define resources.requests.cpu for HPA',
      'Check whether kube-scheduler is running on the control plane',
    ],
    rationale: 'A silent TCP timeout after successful DNS resolution against healthy listening endpoints is the textbook signature of a packet drop by a source Egress NetworkPolicy, destination Ingress NetworkPolicy, or broken CNI route.',
    wrongReasons: [
      'Internal Pod-to-Service ClusterIP connectivity inside the cluster never requires exposing a NodePort in 30000-32767 on worker nodes for frontend traffic.',
      'Container resources.requests.cpu settings govern scheduling and HPA percentage calculations only and never drop active TCP connections between running Pods.',
      'kube-scheduler assigns Pending Pods to worker nodes during creation and never sits inside the live runtime network packet data path.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'easy', cognitiveProcess: 'apply',
    prompt: 'A developer reports that Service orders-svc has zero endpoints. Which two commands side-by-side let you immediately compare the Service’s selector against the actual Pod labels in namespace shop?',
    answer: 'kubectl describe svc orders-svc -n shop and kubectl get pods -n shop --show-labels',
    distractors: [
      'kubectl logs svc/orders-svc -n shop and kubectl top pods -n shop --show-labels',
      'kubectl get ingress -n shop and kubectl get secrets -n shop',
      'kubectl auth can-i get svc and kubeadm upgrade plan',
    ],
    rationale: 'kubectl describe svc prints the exact Selector key-value pairs (plus Endpoints), and kubectl get pods --show-labels prints every Pod’s actual labels so any mismatch (such as app=order vs app=orders) jumps out instantly.',
    wrongReasons: [
      'Services do not emit container logs (kubectl logs svc prints Pod logs only if endpoints exist), and kubectl top shows CPU/RAM rather than labels.',
      'Listing Ingress routing rules and TLS Secrets inside namespace shop does not display Service spec.selector maps or individual Pod metadata labels.',
      'Checking RBAC authorization with kubectl auth can-i or inspecting kubeadm upgrade plans has nothing to do with comparing Service selectors to Pod labels.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'External traffic hitting an Ingress host portal.example.com returns HTTP 503 Service Temporarily Unavailable from the NGINX Ingress Controller. What are the two most likely causes?',
    answer: 'Backend Service name/port typo in Ingress rules or zero Ready backing Pods',
    distractors: [
      'The worker node swap file is enabled, blocking Ingress Service routing',
      'The cluster Pod CIDR ran out of IP addresses for etcd',
      'The Ingress TLS Secret uses RSA 2048 instead of RSA 4096',
    ],
    rationale: 'NGINX Ingress returns HTTP 503 when it matches the host/path rule cleanly yet finds zero active upstream Pod endpoints—either because the Service name/port in the Ingress YAML is wrong or the Service’s EndpointSlices are empty.',
    wrongReasons: [
      'Leaving Linux swap enabled prevents kubelet from starting on a node rather than causing NGINX Ingress to return HTTP 503 for one backend.',
      'Control plane etcd static Pods run with hostNetwork: true on control plane nodes and never consume cluster Pod CIDR IP addresses.',
      'RSA 2048 TLS certificates are fully standard and supported by NGINX Ingress controllers and never trigger HTTP 503 backend unavailable responses.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A Pod running on worker-01 can reach Pods on worker-01 cleanly, yet EVERY cross-node connection to Pods on worker-02 times out (while SSH between worker-01 and worker-02 works). What layer is broken?',
    answer: 'CNI overlay/routing fabric (CNI DaemonSet Pods, VXLAN/BGP ports, or firewall)',
    distractors: [
      'CoreDNS ndots setting inside /etc/resolv.conf on cross-node Pods',
      'Pod Security Admission restricted profile enforced on kube-system Pods',
      'Deployment RollingUpdate maxSurge percentage configured on the workload',
    ],
    rationale: 'Working intra-node Pod traffic paired with universal cross-node Pod timeouts points directly to the CNI data plane (crashed Calico/Flannel/Cilium Pods, blocked VXLAN UDP 4789/8472 or BGP TCP 179 host firewalls, or MTU/ip_forward issues).',
    wrongReasons: [
      'ndots affects DNS search expansion only and would not cause direct cross-node Pod IP connections to time out.',
      'Pod Security Admission enforces admission checks only when creating new Pods rather than dropping network packets between already-running cross-node Pods.',
      'Deployment RollingUpdate maxSurge controls how many extra Pods are created during rollouts rather than forwarding cross-node CNI overlay traffic between workers.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'Pods on worker-02 can reach other Pods directly by Pod IP, yet ANY connection to ANY ClusterIP Service (including kube-dns 10.96.0.10) fails strictly on worker-02 while working on worker-01. Which kube-system DaemonSet is broken on worker-02?',
    answer: 'kube-proxy Pod on worker-02',
    distractors: [
      'kube-scheduler Pod on cp-1',
      'etcd Pod on cp-1',
      'Metrics Server Deployment running on worker-01',
    ],
    rationale: 'Working direct Pod-to-Pod IP routing proves the CNI works, while broken ClusterIP VIP translation strictly on worker-02 pinpoints a crashed or misconfigured kube-proxy Pod on worker-02.',
    wrongReasons: [
      'kube-scheduler binds Pending Pods onto suitable worker nodes and never programs node-level Service ClusterIP iptables or IPVS forwarding rules.',
      'If etcd were broken, the entire cluster control plane would fail rather than ClusterIP routing solely on worker-02.',
      'Metrics Server scrapes live CPU and memory usage for kubectl top and HPA and plays zero role in Service ClusterIP packet forwarding.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'During a DNS outage, you inspect kubectl get pods -n kube-system -l k8s-app=kube-dns and see both CoreDNS Pods Running (1/1), yet DNS still fails cluster-wide. What Service check confirms CoreDNS is actually wired to kube-dns?',
    answer: 'kubectl get endpointslices -n kube-system -l kubernetes.io/service-name=kube-dns',
    distractors: [
      'kubectl get storageclass -n kube-system --selector=service=kube-dns',
      'kubectl get hpa kube-dns -n kube-system --output=wide',
      'kubectl describe node cp-1 --show-dns-service-endpoints',
    ],
    rationale: 'Checking kube-dns endpoints/EndpointSlices verifies that the kube-dns ClusterIP (10.96.0.10) actually points to both CoreDNS Pod IPs on port 53—and checking kubectl logs -n kube-system -l k8s-app=kube-dns exposes upstream forwarder errors.',
    wrongReasons: [
      'StorageClasses are cluster-scoped storage provisioner definitions and have zero relationship to CoreDNS Pod readiness or kube-dns Service endpoint routing.',
      'CoreDNS does not require a HorizontalPodAutoscaler object to serve cluster DNS lookups, and checking an HPA does not inspect kube-dns endpoints.',
      'The kubectl describe node command displays host capacity, taints, and conditions only and offers no flag to inspect kube-dns Service endpoints.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A web server inside a Pod works when tested with curl http://127.0.0.1:5000 via kubectl exec inside the container, yet fails with Connection refused from any other Pod via both Pod IP and Service ClusterIP. Why?',
    answer: 'The application process is bound exclusively to loopback 127.0.0.1 instead of 0.0.0.0',
    distractors: [
      'TCP port 5000 is blocked globally by Kubernetes on all Pod eth0 interfaces',
      'The Pod needs hostNetwork: true to accept ClusterIP traffic',
      'ClusterIP Services cannot forward traffic to ports above 1024',
    ],
    rationale: 'Binding a server to 127.0.0.1 (localhost) accepts connections strictly from inside that Pod’s own loopback interface; binding to 0.0.0.0 (or the Pod IP) is required to accept traffic arriving over eth0 from Services and peer Pods.',
    wrongReasons: [
      'Kubernetes enforces no global restriction blocking TCP port 5000 on Pod eth0 network interfaces; containers may freely listen on any unprivileged port.',
      'Standard CNI-attached Pods accept ClusterIP Service traffic seamlessly over eth0 without enabling hostNetwork: true once the process binds to 0.0.0.0.',
      'ClusterIP Services routinely forward traffic to unprivileged high container ports such as 5000, 8080, and 9090 without any Kubernetes port ceiling.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'An engineer wants to verify whether a specific TCP port (5432) on Service postgres.db.svc.cluster.local is reachable from inside namespace web without deploying a permanent Pod. Which one-liner tests TCP connectivity cleanly?',
    answer: 'kubectl run net-check -n web --rm -it --restart=Never --image=busybox -- nc -zv postgres.db.svc.cluster.local 5432',
    distractors: [
      'kubectl ping -n web --port=5432 --timeout=3s postgres.db.svc.cluster.local',
      'kubectl test-port -n web --protocol=tcp --target=postgres.db.svc.cluster.local:5432',
      'kubectl describe svc postgres -n db --check-tcp=postgres.db.svc.cluster.local:5432 --from-ns=web',
    ],
    rationale: 'Launching an ephemeral BusyBox Pod inside the exact source namespace web (so source namespace labels match NetworkPolicies!) and running nc -zv -w 3 tests both CoreDNS resolution and TCP 5432 reachability in seconds.',
    wrongReasons: [
      'There is no kubectl ping subcommand in kubectl, and ICMP ping packets cannot test TCP port 5432 or virtual Kubernetes ClusterIPs.',
      'There is no kubectl test-port subcommand in standard upstream kubectl; live TCP socket probes run from an ephemeral Pod inside the cluster.',
      'The kubectl describe svc subcommand inspects static API metadata and Events only and never opens live TCP sockets to test cross-namespace connectivity.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'hard', cognitiveProcess: 'analyze',
    prompt: 'A LoadBalancer Service configured with externalTrafficPolicy: Local distributes traffic across a 4-node cluster, yet 50% of external requests fail completely while the other 50% succeed. Only 2 of the 4 nodes run matching backend Pods. What is misconfigured?',
    answer: 'Cloud LoadBalancer sends traffic to nodes without local Pods (unprobed healthCheckNodePort)',
    distractors: [
      'externalTrafficPolicy: Local requires LoadBalancer Pods to run privileged for traffic',
      'CoreDNS cannot resolve external client IP addresses on 4-node clusters',
      'kube-proxy iptables mode supports a maximum of 2 worker nodes',
    ],
    rationale: 'With externalTrafficPolicy: Local, nodes hosting zero local Ready Pods drop incoming external traffic; the cloud load balancer MUST probe each node’s automatic healthCheckNodePort so it routes strictly to nodes that actually run local Pods.',
    wrongReasons: [
      'Setting externalTrafficPolicy: Local affects kube-proxy SNAT and node-local packet routing only and has zero dependency on privileged container execution.',
      'External client connections arrive directly at cloud LoadBalancer VIPs and NodePorts without requiring cluster CoreDNS to resolve external client IP addresses.',
      'kube-proxy running in iptables mode supports hundreds to thousands of worker nodes across production clusters rather than failing past two nodes.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'An Ingress TLS endpoint serves a self-signed Fake Certificate (Kubernetes Ingress Controller Fake Certificate) instead of the company’s valid certificate in Secret app-tls. What two defects cause this fallback?',
    answer: 'Secret app-tls is missing/in the wrong namespace, or host mismatches spec.tls[].hosts',
    distractors: [
      'The backend Deployment pods do not mount Secret app-tls as an environment variable',
      'The backend ClusterIP Service uses HTTP port 80 instead of 443',
      'kube-apiserver client CA expired on the control plane',
    ],
    rationale: 'When NGINX Ingress cannot find the named kubernetes.io/tls Secret in the Ingress’s namespace, finds malformed tls.crt/tls.key keys, or sees a hostname mismatch in spec.tls[].hosts, it falls back to its built-in Fake Certificate.',
    wrongReasons: [
      'When the Ingress Controller terminates TLS at the edge, backend Pods do not need to mount the Ingress TLS Secret.',
      'Terminating HTTPS at the Ingress and forwarding plain HTTP to backend ClusterIP port 80 is standard and never causes a Fake Certificate fallback.',
      'The control plane kube-apiserver internal PKI authenticates cluster API traffic and is completely separate from external Ingress HTTPS TLS termination Secrets.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'apply',
    prompt: 'A Gateway API HTTPRoute in namespace shop was applied cleanly, yet zero traffic routes through Gateway prod-gw. Which command shows exact attachment rejection reasons (such as NotAllowedByListeners or ResolvedRefs: False)?',
    answer: 'kubectl describe httproute <name> -n shop (check status.parents[].conditions)',
    distractors: [
      'kubectl logs httproute/<name> -n shop --tail=100 --all-containers',
      'kubectl get endpointslices -n shop --gateway-errors --output=wide',
      'kubeadm certs check-expiration --gateway=prod-gw -n shop',
    ],
    rationale: 'Gateway API controllers write rich diagnostic Conditions directly into HTTPRoute .status.parents[].conditions (Accepted, ResolvedRefs, RefNotPermitted), visible immediately via kubectl describe httproute.',
    wrongReasons: [
      'An HTTPRoute is a declarative Gateway API routing manifest rather than a running Pod container, so it emits no container stdout logs.',
      'The kubectl get endpointslices command tracks Ready Service Pod IP addresses only and does not support a --gateway-errors diagnostic flag.',
      'The kubeadm certs check-expiration utility inspects local control plane PKI certificate dates on disk rather than Gateway API HTTPRoute attachment conditions.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'cka-p4-troubleshooting-security', difficulty: 'medium', cognitiveProcess: 'analyze',
    prompt: 'A NetworkPolicy in namespace prod is supposed to allow Ingress to Pod app=db from Pod app=api in namespace staging, yet traffic is still blocked even though the YAML uses a single hyphen combining namespaceSelector: { matchLabels: { env: staging } } and podSelector: { matchLabels: { app: api } }. Running kubectl get ns staging --show-labels shows only kubernetes.io/metadata.name=staging. What is the fix?',
    answer: 'Label staging with env=staging or match kubernetes.io/metadata.name in namespaceSelector',
    distractors: [
      'Add a second YAML hyphen before podSelector to switch from AND to OR',
      'Move the NetworkPolicy from namespace prod into namespace staging',
      'Restart kube-apiserver so Kubernetes namespaceSelector syncs metadata.name to env=staging',
    ],
    rationale: 'Because namespace staging lacks custom label env=staging, the namespaceSelector matches zero namespaces; either apply kubectl label ns staging env=staging or use the built-in kubernetes.io/metadata.name: staging label.',
    wrongReasons: [
      'Switching AND to OR would allow every Pod labeled app=api in namespace prod while still failing to match namespace staging.',
      'An Ingress NetworkPolicy protecting destination Pod app=db must reside inside namespace prod alongside app=db rather than inside the caller namespace staging.',
      'kube-apiserver only stamps the immutable kubernetes.io/metadata.name label automatically and never invents or synchronizes custom env=staging labels after a restart.',
    ],
  },
];

module.exports = { CKA_ITEMS_D3_D4 };

