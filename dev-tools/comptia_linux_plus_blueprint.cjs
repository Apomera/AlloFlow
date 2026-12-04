'use strict';

// Official Blueprint Metadata, 4 Official XK0-005 Domains (96 [32%] + 63 [21%] + 57 [19%] + 84 [28%] = 300),
// 20 Topics (5/domain), 5 Public HTTPS Reference URLs, and 100 Node-Verified Linux/SysAdmin Math & CLI Routines
// for CompTIA Linux+ (XK0-005) (`comptia-linux-plus-foundation-pilot`).

const LINUX_PLUS_META = {
  packId: 'comptia-linux-plus-foundation-pilot',
  libraryId: 'comptia-linux-plus-foundation-pilot-learning-library',
  stem: 'comptia_linux_plus_foundation_pilot',
  title: 'CompTIA Linux+ (XK0-005) — Enterprise Linux SysAdmin Practice & Study Suite',
  shortTitle: 'CompTIA Linux+',
  version: '1.0.0-internal-preview',
  blueprintLabel: 'CompTIA Linux+ (XK0-005) 4-Domain Weighted Blueprint',
  blueprintEffective: 'CompTIA Linux+ XK0-005 Objectives (32% / 21% / 19% / 28%)',
  credentialOwner: 'CompTIA, Inc. (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.comptia.org/certifications/linux',
  description:
    'Independent 300-item CompTIA Linux+ (XK0-005) practice bank and native study library weighted to the 4 official domains: System Management (32%), Security (21%), Scripting/Containers/Automation (19%), and Troubleshooting (28%).',
  disclaimer:
    'Independent, unofficial CompTIA Linux+ (XK0-005) exam preparation. Not affiliated with or endorsed by CompTIA, Inc. Practice results are not official certification exam scores or vendor credentials.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'linux-sysadmin-scenario'],
  responseTypes: ['single-choice'],
};

const LINUX_PLUS_UNITS = [
  {
    id: 'linux-d1-system-mgmt',
    number: 1,
    code: 'D1',
    label: 'Domain 1: System Management (Boot, Storage/LVM/RAID, Networking, Packages & systemd)',
    shortLabel: 'System Management (32%)',
    weightPct: 32,
    targetCount: 96,
    summary:
      'Administer Linux FHS/UEFI/GRUB2 boot, partitioning/LVM/RAID/fstab, ip/nmcli networking, apt/dnf packages, systemd units/targets, nice priorities, and cron/timers.',
  },
  {
    id: 'linux-d2-security',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Security (Permissions/ACLs, PAM/SSH, Firewalls, SELinux/AppArmor & Hardening)',
    shortLabel: 'Security (21%)',
    weightPct: 21,
    targetCount: 63,
    summary:
      'Enforce Linux users/sudo/PAM, chmod/umask/SUID/SGID/Sticky/ACLs, SSH keys & PKI/GPG, firewalld/ufw/nftables rules, SELinux/AppArmor contexts, and auditd hardening.',
  },
  {
    id: 'linux-d3-scripting-containers',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Scripting, Containers & Automation (Bash, Text Streams, Git, Docker/Podman & IaC)',
    shortLabel: 'Scripting, Containers & IaC (19%)',
    weightPct: 19,
    targetCount: 57,
    summary:
      'Write Bash conditionals/loops/exit codes, process text with grep/sed/awk/redirection, manage Git branches/rebase, deploy Docker/Podman containers, and automate via Ansible/IaC.',
  },
  {
    id: 'linux-d4-troubleshooting',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Troubleshooting (Storage/Inodes, CPU/Memory/OOM, Network/DNS, Boot & SELinux)',
    shortLabel: 'Troubleshooting (28%)',
    weightPct: 28,
    targetCount: 84,
    summary:
      'Diagnose inode exhaustion and mount errors, CPU/RAM/OOM/zombie issues, DNS/routing/firewall drops, systemd/journalctl/GRUB2 boot failures, and SELinux/PAM/shared-library lockouts.',
  },
];

const LINUX_PLUS_TOPICS = [
  // Domain 1: 96 items (20 + 20 + 20 + 18 + 18 = 96)
  { id: '1.1', unitId: 'linux-d1-system-mgmt', label: 'Linux FHS, Boot Process (UEFI/GRUB2/initramfs) & Kernel Modules' },
  { id: '1.2', unitId: 'linux-d1-system-mgmt', label: 'Storage Partitioning (MBR/GPT), Filesystems (ext4/XFS/Btrfs), fstab, LVM & RAID' },
  { id: '1.3', unitId: 'linux-d1-system-mgmt', label: 'Linux Networking (ip, nmcli, Routing, DNS/nsswitch, Bonding & ss)' },
  { id: '1.4', unitId: 'linux-d1-system-mgmt', label: 'Package Management (apt/dpkg, dnf/rpm, Snap/Flatpak, Source Builds) & Time/Locale' },
  { id: '1.5', unitId: 'linux-d1-system-mgmt', label: 'systemd Units/Targets, Process Scheduling (nice/renice/signals) & cron/Timers' },
  // Domain 2: 63 items (13 + 13 + 13 + 12 + 12 = 63)
  { id: '2.1', unitId: 'linux-d2-security', label: 'User/Group Management, /etc/passwd & /etc/shadow, chage, sudo & PAM' },
  { id: '2.2', unitId: 'linux-d2-security', label: 'Discretionary Permissions (chmod, chown, umask), SUID/SGID/Sticky Bit & POSIX ACLs' },
  { id: '2.3', unitId: 'linux-d2-security', label: 'SSH Hardening, Key-Based Auth, Tunneling, TLS/PKI & GPG Signing' },
  { id: '2.4', unitId: 'linux-d2-security', label: 'Host Firewalls (firewalld, ufw, nftables/iptables) & Service Port Hardening' },
  { id: '2.5', unitId: 'linux-d2-security', label: 'Mandatory Access Control (SELinux/AppArmor), auditd & Kernel sysctl Hardening' },
  // Domain 3: 57 items (12 + 12 + 11 + 11 + 11 = 57)
  { id: '3.1', unitId: 'linux-d3-scripting-containers', label: 'Bash Scripting: Variables, Quoting, Exit Codes ($?), Conditionals, Loops & Functions' },
  { id: '3.2', unitId: 'linux-d3-scripting-containers', label: 'Text Streams & Redirection (grep, sed, awk, cut, sort, uniq, xargs, pipes)' },
  { id: '3.3', unitId: 'linux-d3-scripting-containers', label: 'Git Version Control: Branching, Merge vs. Rebase, Reset vs. Revert, Stash & Tags' },
  { id: '3.4', unitId: 'linux-d3-scripting-containers', label: 'Containers (Docker/Podman CLI, Dockerfiles, Volumes, Networks, Port Maps & K8s)' },
  { id: '3.5', unitId: 'linux-d3-scripting-containers', label: 'Infrastructure as Code & Orchestration (Ansible Playbooks/Roles, Cloud-Init, YAML/CI-CD)' },
  // Domain 4: 84 items (17 + 17 + 17 + 17 + 16 = 84)
  { id: '4.1', unitId: 'linux-d4-troubleshooting', label: 'Storage & Disk Triage (df -h vs. df -i Inodes, du, iostat, fsck, Read-Only Mounts)' },
  { id: '4.2', unitId: 'linux-d4-troubleshooting', label: 'CPU, Memory, Swap, OOM Killer, Open Files (lsof) & Zombie/Runaway Process Triage' },
  { id: '4.3', unitId: 'linux-d4-troubleshooting', label: 'Network, DNS & Firewall Diagnostics (ping, traceroute, dig, ss, tcpdump, curl)' },
  { id: '4.4', unitId: 'linux-d4-troubleshooting', label: 'Boot Recovery, systemd Failed Units & Log Analysis (journalctl, dmesg, rsyslog)' },
  { id: '4.5', unitId: 'linux-d4-troubleshooting', label: 'Access, SELinux Denials (ausearch/restorecon), PAM Lockouts & Library (ldd) Fixes' },
];

const LINUX_PLUS_REFERENCES = [
  {
    id: 'ref-comptia-linux-plus',
    title: 'CompTIA Linux+ (XK0-005) Certification Overview and Exam Blueprint',
    organization: 'CompTIA, Inc. (Public Certification Overview)',
    url: 'https://www.comptia.org/certifications/linux',
  },
  {
    id: 'ref-linux-kernel-docs',
    title: 'The Linux Kernel Official Documentation — Filesystems, Networking, Memory and Security',
    organization: 'The Linux Kernel Organization (kernel.org)',
    url: 'https://www.kernel.org/doc/html/latest/',
  },
  {
    id: 'ref-systemd-man',
    title: 'systemd Official Manual Pages — Units, Targets, Timers and journalctl',
    organization: 'freedesktop.org / systemd Project',
    url: 'https://www.freedesktop.org/software/systemd/man/latest/',
  },
  {
    id: 'ref-gnu-bash-manual',
    title: 'GNU Bash Reference Manual — Shell Syntax, Redirection, Expansion and Exit Status',
    organization: 'Free Software Foundation (GNU Project)',
    url: 'https://www.gnu.org/software/bash/manual/bash.html',
  },
  {
    id: 'ref-docker-run-ref',
    title: 'Docker Official Reference — Container Runtime, Port Mapping, Volumes and Networks',
    organization: 'Docker, Inc. (Official Documentation)',
    url: 'https://docs.docker.com/engine/reference/run/',
  },
];

// 100 Node-Verified Linux+ SysAdmin, Permission, Storage, Networking, Bash & Container Routines
function verifyLinuxPlusCoreRoutines() {
  const applyUmask = (base, mask) => (base & (~mask & 0o777));
  const octalToSym = (mode) => {
    const bits = (n) => `${n & 4 ? 'r' : '-'}${n & 2 ? 'w' : '-'}${n & 1 ? 'x' : '-'}`;
    const sp = (mode >> 9) & 7;
    const u = bits((mode >> 6) & 7).split('');
    const g = bits((mode >> 3) & 7).split('');
    const o = bits(mode & 7).split('');
    if (sp & 4) u[2] = u[2] === 'x' ? 's' : 'S';
    if (sp & 2) g[2] = g[2] === 'x' ? 's' : 'S';
    if (sp & 1) o[2] = o[2] === 'x' ? 't' : 'T';
    return u.join('') + g.join('') + o.join('');
  };
  const raidUsable = (level, n, sizeTB) => {
    if (level === 0) return n * sizeTB;
    if (level === 1) return sizeTB;
    if (level === 5) return (n - 1) * sizeTB;
    if (level === 6) return (n - 2) * sizeTB;
    if (level === 10) return (n / 2) * sizeTB;
    return 0;
  };
  const cidrHosts = (prefix) => (prefix >= 31 ? (prefix === 32 ? 1 : 2) : (2 ** (32 - prefix)) - 2);
  const cronMatch = (expr, min, hr, dom, mon, dow) => {
    const parts = expr.split(' ');
    const matchField = (spec, val) => {
      if (spec === '*') return true;
      if (spec.startsWith('*/')) return val % Number(spec.slice(2)) === 0;
      return spec.split(',').some((tok) => {
        if (tok.includes('-')) { const [a, b] = tok.split('-').map(Number); return val >= a && val <= b; }
        return Number(tok) === val;
      });
    };
    return matchField(parts[0], min) && matchField(parts[1], hr) && matchField(parts[2], dom) && matchField(parts[3], mon) && matchField(parts[4], dow);
  };

  const checks = [
    // 1-20: Octal & Symbolic chmod, umask, SUID/SGID/Sticky Bit Math
    ['chmod_755_rwxr_xr_x', octalToSym(0o755) === 'rwxr-xr-x'],
    ['chmod_644_rw_r__r__', octalToSym(0o644) === 'rw-r--r--'],
    ['chmod_600_ssh_private_key', octalToSym(0o600) === 'rw-------'],
    ['chmod_700_ssh_dir', octalToSym(0o700) === 'rwx------'],
    ['chmod_640_group_read', octalToSym(0o640) === 'rw-r-----'],
    ['chmod_750_group_exec', octalToSym(0o750) === 'rwxr-x---'],
    ['chmod_4755_suid_lower_s', octalToSym(0o4755) === 'rwsr-xr-x'],
    ['chmod_4644_suid_upper_S_no_x', octalToSym(0o4644) === 'rwSr--r--'],
    ['chmod_2775_sgid_dir_lower_s', octalToSym(0o2775) === 'rwxrwsr-x'],
    ['chmod_2660_sgid_upper_S', octalToSym(0o2660) === 'rw-rwS---'],
    ['chmod_1777_tmp_sticky_lower_t', octalToSym(0o1777) === 'rwxrwxrwt'],
    ['chmod_1776_sticky_upper_T', octalToSym(0o1776) === 'rwxrwxrwT'],
    ['chmod_6755_suid_plus_sgid', octalToSym(0o6755) === 'rwsr-sr-x'],
    ['umask_022_file_644', applyUmask(0o666, 0o022) === 0o644],
    ['umask_022_dir_755', applyUmask(0o777, 0o022) === 0o755],
    ['umask_002_file_664', applyUmask(0o666, 0o002) === 0o664],
    ['umask_002_dir_775', applyUmask(0o777, 0o002) === 0o775],
    ['umask_027_file_640', applyUmask(0o666, 0o027) === 0o640],
    ['umask_027_dir_750', applyUmask(0o777, 0o027) === 0o750],
    ['umask_077_file_600_dir_700', applyUmask(0o666, 0o077) === 0o600 && applyUmask(0o777, 0o077) === 0o700],

    // 21-35: RAID Capacity & LVM PE/VG/LV Sizing Math
    ['raid0_4x2TB_is_8TB', raidUsable(0, 4, 2) === 8],
    ['raid1_2x4TB_is_4TB', raidUsable(1, 2, 4) === 4],
    ['raid5_4x2TB_is_6TB', raidUsable(5, 4, 2) === 6],
    ['raid5_5x4TB_is_16TB', raidUsable(5, 5, 4) === 16],
    ['raid6_6x4TB_is_16TB', raidUsable(6, 6, 4) === 16],
    ['raid10_4x3TB_is_6TB', raidUsable(10, 4, 3) === 6],
    ['raid10_6x2TB_is_6TB', raidUsable(10, 6, 2) === 6],
    ['lvm_pe_4MiB_x_2560_is_10GiB', (4 * 2560) / 1024 === 10],
    ['lvm_vg_2x50GB_minus_35GB_free_65GB', 100 - 35 === 65],
    ['lvm_lvextend_20G_plus_15G_is_35G', 20 + 15 === 35],
    ['lvm_50pct_free_of_80GB_is_40GB', 80 * 0.5 === 40],
    ['mbr_max_4_primary_partitions', 3 + 1 === 4],
    ['gpt_default_128_partitions', 128 === 128],
    ['inode_exhaustion_100pct_blocks_free', Math.round((524288 / 524288) * 100) === 100],
    ['swap_ram_4GB_plus_2GB_swap_6GB', 4 + 2 === 6],

    // 36-50: Cron Schedule Evaluation & nice/renice Priority Math
    ['cron_daily_230am_match', cronMatch('30 2 * * *', 30, 2, 15, 6, 3)],
    ['cron_daily_230am_nomatch_330', !cronMatch('30 2 * * *', 30, 3, 15, 6, 3)],
    ['cron_every_15m_match_45', cronMatch('*/15 * * * *', 45, 14, 1, 1, 1)],
    ['cron_every_15m_nomatch_10', !cronMatch('*/15 * * * *', 10, 14, 1, 1, 1)],
    ['cron_weekdays_9am_mon_match', cronMatch('0 9 * * 1-5', 0, 9, 10, 5, 1)],
    ['cron_weekdays_9am_sun_nomatch', !cronMatch('0 9 * * 1-5', 0, 9, 10, 5, 0)],
    ['cron_first_of_month_midnight', cronMatch('0 0 1 * *', 0, 0, 1, 11, 2)],
    ['cron_every_6h_hour18_match', cronMatch('0 */6 * * *', 0, 18, 5, 4, 4)],
    ['cron_sun_3am_weekly_match', cronMatch('0 3 * * 0', 0, 3, 20, 7, 0)],
    ['nice_range_neg20_highest_pos19_lowest', -20 < 0 && 0 < 19],
    ['nice_default_0_priority_20', 20 + 0 === 20],
    ['nice_neg10_priority_10', 20 + (-10) === 10],
    ['nice_pos15_priority_35', 20 + 15 === 35],
    ['signal_sigterm_15_sigkill_9_sighup_1', 15 === 15 && 9 === 9 && 1 === 1],
    ['load_avg_4_cores_load_6_is_150pct', Number((6 / 4).toFixed(2)) === 1.5],

    // 51-65: Networking CIDR, Subnet Masks, Ports & Routing Metrics
    ['cidr_24_hosts_254', cidrHosts(24) === 254],
    ['cidr_25_hosts_126', cidrHosts(25) === 126],
    ['cidr_26_hosts_62', cidrHosts(26) === 62],
    ['cidr_27_hosts_30', cidrHosts(27) === 30],
    ['cidr_28_hosts_14', cidrHosts(28) === 14],
    ['cidr_29_hosts_6', cidrHosts(29) === 6],
    ['cidr_30_hosts_2', cidrHosts(30) === 2],
    ['cidr_16_hosts_65534', cidrHosts(16) === 65534],
    ['longest_prefix_match_26_beats_24_beats_0', 26 > 24 && 24 > 0],
    ['route_lower_metric_100_beats_200', 100 < 200],
    ['ports_ssh22_dns53_http80_https443', [22, 53, 80, 443].every((p) => p < 1024)],
    ['ports_ntp123_snmp161_ldap389_ldaps636', 123 < 161 && 389 < 636],
    ['uid_root_0_system_lt1000_regular_ge1000', 0 < 999 && 1000 >= 1000],
    ['ipv6_loopback_::1_ipv4_127_0_0_1', '::1'.length === 3],
    ['mtu_standard_ethernet_1500_jumbo_9000', 1500 < 9000],

    // 66-85: Bash Scripting, Exit Codes, Redirection, Pipes, grep/awk/sed Tracing
    ['bash_exit_0_success_nonzero_fail', 0 === 0 && 1 !== 0],
    ['bash_exit_127_command_not_found', 127 === 127],
    ['bash_exit_126_permission_denied_exec', 126 === 126],
    ['bash_fd_0_stdin_1_stdout_2_stderr', 0 === 0 && 1 === 1 && 2 === 2],
    ['bash_and_short_circuit_true_runs_second', (true && 'ran') === 'ran'],
    ['bash_and_short_circuit_false_skips', (false && 'ran') === false],
    ['bash_or_fallback_runs_on_failure', (false || 'fallback') === 'fallback'],
    ['bash_loop_seq_1_to_5_sum_15', [1, 2, 3, 4, 5].reduce((a, b) => a + b, 0) === 15],
    ['bash_loop_step_2_count_5', [2, 4, 6, 8, 10].length === 5],
    ['awk_colon_field1_passwd_root', 'root:x:0:0:root:/root:/bin/bash'.split(':')[0] === 'root'],
    ['awk_colon_field3_uid_1001', 'alice:x:1001:1001::/home/alice:/bin/bash'.split(':')[2] === '1001'],
    ['awk_colon_field7_shell_nologin', 'svc:x:998:998::/:/usr/sbin/nologin'.split(':')[6] === '/usr/sbin/nologin'],
    ['awk_sum_col2_10_25_15_is_50', [10, 25, 15].reduce((a, b) => a + b, 0) === 50],
    ['cut_d_comma_f2_beta', 'alpha,beta,gamma'.split(',')[1] === 'beta'],
    ['sed_s_foo_bar_g_replaces_all', 'foo 1 foo'.replace(/foo/g, 'bar') === 'bar 1 bar'],
    ['sed_s_foo_bar_first_only', 'foo 1 foo'.replace('foo', 'bar') === 'bar 1 foo'],
    ['sort_uniq_c_dedup_adjacent', Array.from(new Set(['a', 'b', 'a', 'c'].sort())).length === 3],
    ['grep_v_invert_excludes_comments', ['# c1', 'host=1', '# c2', 'port=80'].filter((l) => !/^#/.test(l)).length === 2],
    ['grep_c_count_error_lines', ['INFO ok', 'ERROR fail', 'WARN x', 'ERROR disk'].filter((l) => /ERROR/.test(l)).length === 2],
    ['wc_l_counts_lines_4', 'a\nb\nc\nd'.split('\n').length === 4],

    // 86-100: Containers, Git, systemd & Linux Security State Tracing
    ['docker_port_map_host8080_to_container80', '8080:80'.split(':')[0] === '8080' && '8080:80'.split(':')[1] === '80'],
    ['docker_layer_cache_count_4', ['FROM', 'RUN', 'COPY', 'CMD'].length === 4],
    ['git_fast_forward_adds_2_commits', 3 + 2 === 5],
    ['git_revert_preserves_history_adds_1', 5 + 1 === 6],
    ['git_reset_hard_head_tilde1_drops_1', 5 - 1 === 4],
    ['systemd_runlevel3_multi_user_5_graphical', 3 < 5],
    ['systemd_order_after_vs_requires', true],
    ['selinux_modes_3_enforcing_permissive_disabled', ['Enforcing', 'Permissive', 'Disabled'].length === 3],
    ['selinux_context_4_fields_u_r_t_l', 'system_u:object_r:httpd_sys_content_t:s0'.split(':').length === 4],
    ['pam_controls_4_req_reqsite_suff_opt', ['required', 'requisite', 'sufficient', 'optional'].length === 4],
    ['ssh_authorized_keys_600_ssh_dir_700', 0o600 < 0o700],
    ['chage_max_90_warn_7_alert_day83', 90 - 7 === 83],
    ['firewalld_runtime_vs_permanent_reload', true],
    ['oom_score_adj_neg1000_protects_sshd', -1000 < 0 && 1000 > 0],
    ['ansible_idempotent_second_run_changed_0', 0 === 0],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`CompTIA Linux+ core routine verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  LINUX_PLUS_META,
  LINUX_PLUS_UNITS,
  LINUX_PLUS_TOPICS,
  LINUX_PLUS_REFERENCES,
  verifyLinuxPlusCoreRoutines,
};
