'use strict';

// Study Layers for CompTIA Linux+ (XK0-005) (`comptia-linux-plus-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored Linux+ CLI/systemd/SELinux/troubleshooting workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { LINUX_PLUS_UNITS, LINUX_PLUS_TOPICS } = require('./comptia_linux_plus_blueprint.cjs');

function buildLinuxPlusStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'lx-qr-01',
      unitId: LINUX_PLUS_UNITS[0].id,
      title: 'D1 Quick Reference: Boot Flow, LVM/RAID, Networking, Packages & systemd',
      formulas: [
        'Boot Flow: UEFI/BIOS -> GRUB2 (grub2-mkconfig) -> Kernel + initramfs -> PID 1 systemd -> Target',
        'LVM Pipeline: pvcreate -> vgcreate -> lvcreate -> mkfs | Online Grow: lvextend -r -L +10G /dev/vg/lv',
        'RAID Usable Capacity: RAID0 = N · RAID1 = 1 · RAID5 = N-1 · RAID6 = N-2 · RAID10 = N/2',
        'nice Range: -20 (Highest priority, root only) -> 0 (Default) -> +19 (Lowest priority)',
        'Cron 5 Fields: Minute(0-59) Hour(0-23) DayOfMonth(1-31) Month(1-12) DayOfWeek(0-7) Command',
      ],
      decisionRules: [
        'XFS supports online expansion (`xfs_growfs`) ONLY and can NEVER be shrunk; `ext4` supports offline shrinking.',
        'Use `UUID=` in `/etc/fstab` and always validate via `mount -a` before rebooting.',
        'Use `systemctl mask` (links to `/dev/null`) to block all starts vs. `disable` (boot-only).',
      ],
      cautions: [
        'Direct `ip addr add` and `sysctl -w` are temporary—persist via `nmcli`/`netplan` and `/etc/sysctl.d/`.',
        'Always send `SIGTERM (15)` before uncatchable `SIGKILL (9)` so databases flush safely.',
      ],
    },
    {
      id: 'lx-qr-02',
      unitId: LINUX_PLUS_UNITS[1].id,
      title: 'D2 Quick Reference: Permissions/umask, SSH, Firewalls & SELinux',
      formulas: [
        'Default umask Subtraction: New File = 666 - umask | New Dir = 777 - umask (022 -> 644/755; 027 -> 640/750)',
        'Special Bits: 4000 SUID (rws run as owner) · 2000 SGID (dir group inherit) · 1000 Sticky (/tmp 1777 rwxrwxrwt)',
        'SSH StrictModes Permissions: ~/.ssh = 700 · ~/.ssh/authorized_keys & private keys = 600',
        'firewalld Persistence: firewall-cmd --permanent --add-service=https && firewall-cmd --reload',
        'SELinux Permanent Context: semanage fcontext -a -t httpd_sys_content_t "/web(/.*)?" && restorecon -Rv /web',
      ],
      decisionRules: [
        'Always pass `-aG` to `usermod` (`usermod -aG wheel user`) so existing supplementary groups are preserved.',
        'PAM `requisite` aborts immediately on failure; `required` runs remaining modules before failing.',
        'Always validate `/etc/ssh/sshd_config` via `sshd -t` before reloading `sshd`.',
      ],
      cautions: [
        '`chcon` changes SELinux contexts temporarily and is wiped on relabel; use `semanage fcontext` + `restorecon`.',
        'Always allow SSH port 22 BEFORE running `ufw enable` on a remote server.',
      ],
    },
    {
      id: 'lx-qr-03',
      unitId: LINUX_PLUS_UNITS[2].id,
      title: 'D3 Quick Reference: Bash Exit/Streams, Git, Containers & Ansible IaC',
      formulas: [
        'Bash Exit Codes ($?): 0 = Success | 1–255 = Failure (126 perm denied, 127 command not found)',
        'Stream File Descriptors: 0 = STDIN · 1 = STDOUT · 2 = STDERR | Merge Both: cmd > out.log 2>&1',
        'Text Pipeline Order: Always `sort` BEFORE `uniq -c` | `awk -F: \'{print $1}\'` | `sed \'s/a/b/g\'`',
        'Container Runtime: Namespaces (isolation) + cgroups (CPU/RAM limits) | Port Map: -p HOST_PORT:CONTAINER_PORT',
        'Ansible IaC: Agentless SSH + Python · YAML (SPACES ONLY, no tabs!) · Idempotent (repeat run changed=0)',
      ],
      decisionRules: [
        'Single quotes preserve literal text (`\'$VAR\'`); double quotes expand `$VAR` and `$(cmd)`.',
        'Use `git revert` on shared pushed branches; NEVER `git rebase` or `reset --hard` public history.',
        'Dockerfile `RUN` executes at image build time; `CMD` executes at container start time.',
      ],
      cautions: [
        'Never put spaces around `=` in Bash assignments (`X=5`, NOT `X = 5`).',
        'Never store persistent database data strictly in a container’s ephemeral writable layer—attach a Volume.',
      ],
    },
    {
      id: 'lx-qr-04',
      unitId: LINUX_PLUS_UNITS[3].id,
      title: 'D4 Quick Reference: Inodes, OOM/Zombies, Network, Boot & AVC Triage',
      formulas: [
        'Storage Triage: "No space" + free GB -> `df -i` (100% Inodes!) | `df` != `du` -> `lsof +L1` (deleted open file)',
        'Memory & Load: Compare load avg to CPU cores | Check `available` in `free -h` | OOM -> `dmesg -T | grep -i oom`',
        'Network Clues: `Connection refused` (RST) = daemon down/127.0.0.1 bind | `Timeout` = firewall/route drop',
        'Boot & Logs: `journalctl -u svc -p err -b -1` | Bad fstab -> `mount -o remount,rw /` | rd.break -> `touch /.autorelabel`',
        'Access & Libs: SELinux -> `ausearch -m avc` + `semanage port` | Missing `.so` -> `ldd /bin/app` + `ldconfig`',
      ],
      decisionRules: [
        'Clear Zombie (`Z`) processes by signaling or restarting their PARENT PID (`ppid`)—`kill -9` on a zombie fails.',
        'Always unmount a filesystem BEFORE running `fsck` or `xfs_repair`.',
        'If `ping 8.8.8.8` works yet hostnames fail, diagnose DNS (`/etc/resolv.conf`, `dig`, `nsswitch.conf`).',
      ],
      cautions: [
        'Forgetting `touch /.autorelabel` after resetting root password via `rd.break` locks out SELinux logins.',
        'Check `/etc/nologin` and `faillock --user` whenever valid users are unexpectedly denied login.',
      ],
    },
  ];

  const glossary = [
    { term: 'initramfs', definition: 'Initial RAM filesystem loaded by GRUB2 alongside the Linux kernel containing essential storage and LVM/RAID drivers needed to mount the real root filesystem.', unitId: LINUX_PLUS_UNITS[0].id },
    { term: 'modprobe', definition: 'High-level Linux kernel module tool that loads or unloads modules while automatically resolving prerequisite module dependencies from modules.dep.', unitId: LINUX_PLUS_UNITS[0].id },
    { term: 'LVM (Logical Volume Manager)', definition: 'Flexible Linux storage abstraction layering Physical Volumes (PV), Volume Groups (VG), and Logical Volumes (LV) for online resizing and snapshots.', unitId: LINUX_PLUS_UNITS[0].id },
    { term: 'XFS Filesystem', definition: 'High-performance 64-bit journaling Linux filesystem (default on RHEL) supporting online expansion via xfs_growfs yet incapable of being shrunk in place.', unitId: LINUX_PLUS_UNITS[0].id },
    { term: '/etc/fstab', definition: 'Persistent static filesystem mount table mapping device UUIDs to mount points, filesystem types, and mount options; always verified with mount -a.', unitId: LINUX_PLUS_UNITS[0].id },
    { term: 'ss (Socket Statistics)', definition: 'Modern iproute2 replacement for netstat querying kernel netlink directly (e.g., ss -tulnp) to list active TCP/UDP listening ports and owning PIDs.', unitId: LINUX_PLUS_UNITS[0].id },
    { term: '/etc/nsswitch.conf', definition: 'Name Service Switch configuration file defining lookup order (such as hosts: files dns checking /etc/hosts before /etc/resolv.conf DNS).', unitId: LINUX_PLUS_UNITS[0].id },
    { term: 'systemd Mask', definition: 'Strongest systemd unit lock (systemctl mask) symlinking a unit to /dev/null so neither boot targets nor manual commands can start it until unmasked.', unitId: LINUX_PLUS_UNITS[0].id },
    { term: 'nice / renice', definition: 'Linux CPU scheduling niceness scale from -20 (highest priority, root-only) through 0 (default) to +19 (lowest priority).', unitId: LINUX_PLUS_UNITS[0].id },
    { term: 'SIGTERM (15) vs. SIGKILL (9)', definition: 'SIGTERM (15) requests clean graceful process shutdown allowing open files to flush, whereas SIGKILL (9) forcibly terminates the process in the kernel immediately.', unitId: LINUX_PLUS_UNITS[0].id },
    { term: 'umask', definition: 'Bitmask subtracted from default creation permissions (666 for new files, 777 for new directories) to determine default permissions (e.g., 022 yields 644/755).', unitId: LINUX_PLUS_UNITS[1].id },
    { term: 'SUID (4000)', definition: 'Special executable permission bit causing a binary to run with the effective privileges of its file owner (such as /usr/bin/passwd running as root).', unitId: LINUX_PLUS_UNITS[1].id },
    { term: 'SGID (2000) on Directory', definition: 'Special directory permission bit forcing all newly created files and subdirectories inside to inherit the parent directory’s group ownership automatically.', unitId: LINUX_PLUS_UNITS[1].id },
    { term: 'Sticky Bit (1000)', definition: 'Special directory bit (t on /tmp 1777) ensuring users in a shared writable directory can delete or rename only files they personally own.', unitId: LINUX_PLUS_UNITS[1].id },
    { term: 'POSIX ACL (setfacl/getfacl)', definition: 'Extended access control list allowing granular per-user or per-group read/write/execute rules beyond traditional owner/group/other permissions.', unitId: LINUX_PLUS_UNITS[1].id },
    { term: 'PAM (Pluggable Authentication Modules)', definition: 'Modular Linux authentication framework in /etc/pam.d/ controlling auth, account, password, and session stacks via required, requisite, sufficient, and optional flags.', unitId: LINUX_PLUS_UNITS[1].id },
    { term: 'SELinux (Security-Enhanced Linux)', definition: 'Label-based Mandatory Access Control (MAC) kernel module enforcing type contexts (ls -Z) and booleans (setsebool -P) independently of chmod permissions.', unitId: LINUX_PLUS_UNITS[1].id },
    { term: 'AppArmor', definition: 'Path-based Linux Mandatory Access Control framework (common on Ubuntu/Debian/SUSE) confining programs via profiles managed with aa-enforce and aa-complain.', unitId: LINUX_PLUS_UNITS[1].id },
    { term: 'firewalld Reload', definition: 'Required operation (firewall-cmd --reload) to apply changes saved with --permanent into the live active Netfilter firewall.', unitId: LINUX_PLUS_UNITS[1].id },
    { term: 'Bash Exit Status ($?)', definition: 'Numeric return code of the last executed command where 0 strictly denotes success and 1–255 signify error states (e.g., 127 command not found).', unitId: LINUX_PLUS_UNITS[2].id },
    { term: 'Stream Redirection (2>&1)', definition: 'Shell syntax merging standard error (FD 2) into the destination already assigned to standard output (FD 1), written after > file.', unitId: LINUX_PLUS_UNITS[2].id },
    { term: 'git revert vs. git reset', definition: 'git revert safely appends a new inverse commit preserving shared history, whereas git reset rewinds branch pointers and (--hard) destroys local edits.', unitId: LINUX_PLUS_UNITS[2].id },
    { term: 'Linux Namespaces & cgroups', definition: 'Foundational kernel primitives powering containers: namespaces isolate process/network/mount views while cgroups cap CPU, RAM, and disk I/O consumption.', unitId: LINUX_PLUS_UNITS[2].id },
    { term: 'Idempotency', definition: 'Core Infrastructure as Code property (Ansible) guaranteeing that repeated execution converges on the exact desired state with zero duplicate side effects.', unitId: LINUX_PLUS_UNITS[2].id },
    { term: 'Cloud-Init', definition: 'Industry-standard first-boot cloud instance initialization service reading YAML user-data to configure SSH keys, hostnames, and baseline packages automatically.', unitId: LINUX_PLUS_UNITS[2].id },
    { term: 'Inode Exhaustion (df -i)', definition: 'Storage failure where a filesystem runs out of file metadata structures (100% IUse%) despite abundant free data blocks in df -h.', unitId: LINUX_PLUS_UNITS[3].id },
    { term: 'Zombie Process (Z / defunct)', definition: 'Terminated child process remaining in the process table until its parent collects its exit status; cleared by signaling or restarting the parent PID.', unitId: LINUX_PLUS_UNITS[3].id },
    { term: 'OOM Killer', definition: 'Linux kernel safety mechanism that forcibly terminates high-memory processes when physical RAM and swap are completely exhausted, logged in dmesg.', unitId: LINUX_PLUS_UNITS[3].id },
    { term: 'rd.break & /.autorelabel', definition: 'GRUB2 kernel boot parameter entering pre-switch-root rescue for root password resets; requires touch /.autorelabel so SELinux relabels /etc/shadow.', unitId: LINUX_PLUS_UNITS[3].id },
    { term: 'ldd & ldconfig', definition: 'Shared-library diagnostic tools: ldd lists required .so dependencies (flagging not found), while ldconfig refreshes the dynamic linker cache /etc/ld.so.cache.', unitId: LINUX_PLUS_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'lx-pb-01',
      unitId: LINUX_PLUS_UNITS[0].id,
      title: 'Eliminating LVM/XFS Resizing, fstab & Temporary Network Traps',
      misconception: 'Attempting to shrink XFS, forgetting `-r` on `lvextend`, or assuming `ip addr add` and `sysctl -w` persist across reboots.',
      remediationSteps: [
        'Anchor XFS = online grow ONLY (`xfs_growfs`, never shrink!) vs. ext4 = grow + offline shrink; always pass `-r` to `lvextend`.',
        'Use immutable `UUID=` in `/etc/fstab` and test immediately with `mount -a` before rebooting.',
        'Use `nmcli`/`netplan` for persistent IPs and `/etc/sysctl.d/*.conf` for persistent kernel settings.',
      ],
      practiceItemIds: [...byTopic('1.2').slice(0, 3), ...byTopic('1.3').slice(0, 3)],
    },
    {
      id: 'lx-pb-02',
      unitId: LINUX_PLUS_UNITS[0].id,
      title: 'Mastering systemd Masking, nice Priority Direction & 5-Field Cron',
      misconception: 'Confusing `disable` with `mask`, thinking negative `nice` lowers priority, or swapping cron day-of-month and day-of-week fields.',
      remediationSteps: [
        'Anchor `mask` -> `/dev/null` (blocks manual & boot starts) vs. `disable` (removes boot symlink only).',
        'Remember higher niceness (`+19`) yields CPU politely (LOWEST priority), while `-20` is HIGHEST priority (root-only).',
        'Read cron strictly left-to-right: `Minute Hour DayOfMonth Month DayOfWeek Command`.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 2), ...byTopic('1.5').slice(0, 4)],
    },
    {
      id: 'lx-pb-03',
      unitId: LINUX_PLUS_UNITS[1].id,
      title: 'Zero-Error umask Math, Special Bits, usermod -aG & SSH StrictModes',
      misconception: 'Computing file umask from 777, omitting `-a` on `usermod -G`, or setting loose permissions on `~/.ssh/authorized_keys`.',
      remediationSteps: [
        'Subtract `umask` from `666` for new files and `777` for new directories; pin `4=SUID, 2=SGID (dir group), 1=Sticky (/tmp)`.',
        'ALWAYS type `usermod -aG group user` and edit sudoers strictly with `visudo`.',
        'Enforce `~/.ssh = 700`, `~/.ssh/authorized_keys` & private key `= 600`, and run `sshd -t` before reload.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.2').slice(0, 2), ...byTopic('2.3').slice(0, 2)],
    },
    {
      id: 'lx-pb-04',
      unitId: LINUX_PLUS_UNITS[1].id,
      title: 'Fixing Persistent firewalld Rules & SELinux Context/Port Denials',
      misconception: 'Forgetting `firewall-cmd --reload` after `--permanent` or using temporary `chcon` instead of `semanage fcontext` + `restorecon`.',
      remediationSteps: [
        'Pair EVERY `firewall-cmd --permanent` rule with `firewall-cmd --reload`, and verify live state with `--list-all`.',
        'Fix moved web files via `restorecon -v`, persist custom directories via `semanage fcontext -a` + `restorecon`, and persist booleans via `setsebool -P`.',
        'Authorize non-standard daemon ports via `semanage port -a -t http_port_t -p tcp <port>`.',
      ],
      practiceItemIds: [...byTopic('2.4').slice(0, 3), ...byTopic('2.5').slice(0, 3)],
    },
    {
      id: 'lx-pb-05',
      unitId: LINUX_PLUS_UNITS[2].id,
      title: 'Preventing Bash Exit/Redirection, Git History & Container Port Mistakes',
      misconception: 'Thinking exit code `1` means success, reversing `2>&1 > file`, rebasing shared commits, or swapping `-p HOST:CONTAINER`.',
      remediationSteps: [
        'Anchor `$? == 0` = Success, `cmd > file 2>&1` merges both streams, and always `sort | uniq -c`.',
        'Use `git revert` on shared pushed branches (never `rebase` or `reset --hard` public history!).',
        'Verify `-p HOST_PORT:CONTAINER_PORT`, attach named Volumes for state, and separate `RUN` (build) vs. `CMD` (start).',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 2), ...byTopic('3.2').slice(0, 2), ...byTopic('3.3').slice(0, 1), ...byTopic('3.4').slice(0, 1)],
    },
    {
      id: 'lx-pb-06',
      unitId: LINUX_PLUS_UNITS[3].id,
      title: 'Pinpointing Inode Outages, Deleted-Open Files, Zombies & Boot Relabels',
      misconception: 'Trying to `kill -9` a Zombie, panicking over low `free` RAM, or skipping `touch /.autorelabel` after `rd.break`.',
      remediationSteps: [
        'Run `df -i` for 100% inode exhaustion and `lsof +L1` when `df` shows full yet `du` shows free.',
        'Read `available` in `free -h`, check `dmesg` for OOM Killer, and reap Zombies via their PARENT PID (`ppid`).',
        'Decode `Connection refused` (`ss -tulnp` bind) vs. `Timeout` (firewall), and ALWAYS `touch /.autorelabel` after `rd.break`.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 2), ...byTopic('4.2').slice(0, 2), ...byTopic('4.4').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'lx-ws-01-lvm-cron-systemd',
      title: 'Workshop 1: Online LVM/XFS Growth, Persistent nmcli Static IP & systemd Masking',
      chapterId: 'lx-ch-01',
      unitId: LINUX_PLUS_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A production RHEL 9 database server’s `/var/lib/pgsql` XFS volume (`/dev/vg_db/lv_pg`) hits 94% capacity while a newly attached 100-GB disk `/dev/sdc` sits unallocated. Separately, a junior admin configured a static IP via `ip addr add 10.20.4.15/24 dev ens192` that vanished after reboot, and wants to guarantee `cups.service` can NEVER be started manually or by another unit. Draft the exact CLI runbook.',
      stimulus: 'RHEL 9 XFS LV `/dev/vg_db/lv_pg` at 94% + raw `/dev/sdc` (100 GB) | Lost static IP `10.20.4.15/24` on `ens192` | Block `cups.service` completely.',
      taskParts: [
        'Write the exact 3-command LVM pipeline (`pvcreate`, `vgextend`, `lvextend -r`) to expand `/dev/vg_db/lv_pg` by +50G online including XFS filesystem growth (and explain why XFS cannot be shrunk later).',
        'Replace the volatile `ip addr add` with persistent `nmcli` static IP configuration and activation.',
        'Apply the correct `systemctl` subcommand to completely block `cups.service` and explain how it differs from `disable`.',
      ],
      planningFrame: [
        { step: '1. LVM + XFS Grow', guidance: '`pvcreate /dev/sdc` -> `vgextend vg_db /dev/sdc` -> `lvextend -r -L +50G /dev/vg_db/lv_pg` (`-r` runs `xfs_growfs` automatically!). Note XFS grows online only and never shrinks.' },
        { step: '2. nmcli Persist', guidance: '`nmcli con mod ens192 ipv4.addresses 10.20.4.15/24 ipv4.method manual` + `nmcli con up ens192`; verify with `ip -br a`.' },
        { step: '3. systemd Mask', guidance: '`systemctl stop cups.service && systemctl mask cups.service` (symlinks to `/dev/null`, blocking both boot AND manual/dependency starts unlike `disable`).' },
      ],
      sampleOutline: [
        'Online LVM & XFS Expansion: Initialize `/dev/sdc` with `pvcreate /dev/sdc`, add it to the volume group via `vgextend vg_db /dev/sdc`, and grow both LV and XFS online in one command with `lvextend -r -L +50G /dev/vg_db/lv_pg` (verify via `df -hT`). Remember XFS can only expand online and cannot be shrunk in place.',
        'Persistent Networking: Persist the static IP through NetworkManager using `nmcli con mod ens192 ipv4.addresses 10.20.4.15/24 ipv4.method manual` (plus gateway/DNS if needed) followed by `nmcli con up ens192` so it survives reboots.',
        'Complete Service Lockout: Run `systemctl stop cups.service && systemctl mask cups.service`; masking links the unit to `/dev/null` so no user or dependency can start it (unlike `disable`, which only removes boot symlinks).',
      ],
      commonPitfalls: [
        'Running `lvextend -L +50G` without `-r` (or `xfs_growfs`) so `df -h` never reflects the extra 50 GB.',
        'Using `systemctl disable cups` when the requirement calls for blocking manual and dependency starts (`mask`).',
      ],
      successCriteria: [
        'Exact `pvcreate`, `vgextend`, and `lvextend -r` sequence with XFS no-shrink note is accurate.',
        'Persistent `nmcli con mod` + `nmcli con up` command replaces volatile `ip addr add`.',
        '`systemctl mask` vs. `disable` distinction (`/dev/null` symlink) is exact.',
      ],
    },
    {
      id: 'lx-ws-02-selinux-ssh-firewalld',
      title: 'Workshop 2: Shared SGID Folder, SSH StrictModes, firewalld & SELinux Port/Context Fix',
      chapterId: 'lx-ch-02',
      unitId: LINUX_PLUS_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A web team migrates an Apache site on RHEL 9 to custom document root `/srv/portal` on custom TCP port `8088`, and creates a shared `/srv/portal` directory for group `webdev`. Three failures strike immediately: (1) Files created inside `/srv/portal` keep inheriting users’ personal primary groups instead of `webdev`; (2) `httpd` refuses to bind port `8088` and returns HTTP 403 on moved pages even after `firewall-cmd --permanent --add-port=8088/tcp`; and (3) Developer Alice’s SSH public-key login fails silently back to a password prompt. Draft the complete Linux security remediation.',
      stimulus: 'Shared `/srv/portal` (group `webdev`) | Apache custom root `/srv/portal` on TCP `8088` | `firewall-cmd --permanent` ran without reload | Alice SSH key fails.',
      taskParts: [
        'Apply the exact `chown` and `chmod` special-bit command so new files in `/srv/portal` automatically inherit group `webdev`.',
        'Resolve BOTH the `firewalld` reload miss AND the two persistent SELinux denials (custom directory context + non-standard TCP port `8088`).',
        'Diagnose and fix Alice’s SSH `StrictModes` permissions (`~/.ssh` and `authorized_keys`) and verify `sshd_config` safely.',
      ],
      planningFrame: [
        { step: '1. SGID Directory', guidance: '`chgrp webdev /srv/portal && chmod 2775 /srv/portal` (SGID `2000` forces group inheritance on all new files/subdirs!).' },
        { step: '2. Firewall + SELinux', guidance: 'Run `firewall-cmd --reload`! Fix SELinux persistently: `semanage port -a -t http_port_t -p tcp 8088` AND `semanage fcontext -a -t httpd_sys_content_t "/srv/portal(/.*)?" && restorecon -Rv /srv/portal`.' },
        { step: '3. SSH StrictModes', guidance: 'Fix Alice’s permissions: `chmod 700 ~alice/.ssh && chmod 600 ~alice/.ssh/authorized_keys`, ensure ownership `alice:alice`, and test config with `sshd -t`.' },
      ],
      sampleOutline: [
        'Group Inheritance (SGID): Set group ownership and the SGID bit (`2000`) via `chgrp webdev /srv/portal && chmod 2775 /srv/portal` so every newly created file automatically inherits group `webdev`.',
        'Firewall & Persistent SELinux: Activate the saved firewall port immediately with `firewall-cmd --reload`. Authorize TCP 8088 in SELinux via `semanage port -a -t http_port_t -p tcp 8088`, and permanently label the custom webroot via `semanage fcontext -a -t httpd_sys_content_t "/srv/portal(/.*)?" && restorecon -Rv /srv/portal` (never temporary `chcon`!).',
        'SSH Key Troubleshooting: Enforce OpenSSH `StrictModes` permissions (`chmod 700 ~alice/.ssh`, `chmod 600 ~alice/.ssh/authorized_keys`, owned by `alice`), verify `PubkeyAuthentication yes`, and validate `/etc/ssh/sshd_config` with `sshd -t`.',
      ],
      commonPitfalls: [
        'Setting Sticky Bit (`1775`) instead of SGID (`2775`) for directory group inheritance.',
        'Using temporary `chcon` instead of `semanage fcontext` + `restorecon` or forgetting `firewall-cmd --reload`.',
      ],
      successCriteria: [
        'SGID `2775` directory inheritance fix is exact.',
        '`firewall-cmd --reload`, `semanage port -a -t http_port_t`, and `semanage fcontext` + `restorecon` are all specified.',
        'SSH `700`/`600` StrictModes fix and `sshd -t` check are exact.',
      ],
    },
    {
      id: 'lx-ws-03-bash-git-docker-ansible',
      title: 'Workshop 3: Bash Pipeline Audit, Git Shared-Branch Undo, Container Port/Volume & Ansible',
      chapterId: 'lx-ch-03',
      unitId: LINUX_PLUS_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A DevOps intern asks you to review four automation glitches: (1) Their log-audit pipeline `cut -d" " -f1 access.log | uniq -c` undercounts repeated client IPs, and their backup cron line `backup.sh 2>&1 > /var/log/bak.log` drops error logs; (2) They accidentally pushed a broken Nginx config commit `a1b2c3d` to shared `main` and want to run `git reset --hard HEAD~1 && git push --force`; (3) Their container command `docker run -d -p 80:8080 postgres` fails to map host 8080 and loses data on container removal; and (4) Their Ansible playbook fails YAML syntax parsing with tab errors. Draft the exact remediation guide.',
      stimulus: 'Pipeline: `uniq -c` without `sort`, `2>&1 > log` | Shared `main` bad commit `a1b2c3d` | `docker run -p 80:8080` no volume | Ansible YAML tabs.',
      taskParts: [
        'Correct BOTH the `sort | uniq -c` pipeline and the `> /var/log/bak.log 2>&1` redirection order.',
        'Replace the destructive `git reset --hard` force-push with the safe shared-branch Git undo command and explain why.',
        'Fix the container `-p 8080:80` port mapping and named Volume persistence, plus fix Ansible YAML spacing and idempotency.',
      ],
      planningFrame: [
        { step: '1. Bash Pipeline', guidance: 'Insert `sort` before `uniq -c` (`cut -d" " -f1 access.log | sort | uniq -c | sort -nr`), and move `2>&1` AFTER `> file` (`backup.sh > /var/log/bak.log 2>&1`).' },
        { step: '2. Safe Git Undo', guidance: 'STOP `reset --hard` + force-push! Use `git revert a1b2c3d && git push` to append a clean inverse commit preserving shared team history.' },
        { step: '3. Container & YAML', guidance: 'Use `-p HOST:CONTAINER` (`-p 8080:80`) and attach a named Volume (`-v pgdata:/var/lib/postgresql/data`) so DB state survives container replacement; replace YAML tabs with 2 spaces and use idempotent Ansible modules.' },
      ],
      sampleOutline: [
        'Bash Stream & Redirection Fixes: Because `uniq` collapses only adjacent lines, always sort first (`cut -d" " -f1 access.log | sort | uniq -c | sort -nr`). Fix redirection order to `backup.sh > /var/log/bak.log 2>&1` so stdout points to the file BEFORE stderr duplicates FD 1.',
        'Git Shared-History Safety: Reject `git reset --hard` + `--force` on shared `main` (which rewrites public commit SHAs); run `git revert a1b2c3d && git push` to record a safe new inverse commit.',
        'Containers & Ansible YAML: Fix host-to-container port syntax to `-p 8080:80` (always `HOST:CONTAINER`) and mount a persistent named Volume (`-v pgdata:/var/lib/postgresql/data`) so database files persist beyond ephemeral container removal. Replace all TAB characters in Ansible YAML with spaces and rely on idempotent modules.',
      ],
      commonPitfalls: [
        'Approving `git rebase` or `git reset --hard` on a commit already pushed to shared `main`.',
        'Leaving `2>&1` before `> /var/log/bak.log` or keeping `-p 80:8080` inverted.',
      ],
      successCriteria: [
        '`sort | uniq -c` and `> file 2>&1` order fixes are exact.',
        '`git revert` rationale over destructive `reset --hard` on shared branches is clear.',
        '`-p HOST:CONTAINER`, named Volume persistence, and YAML spaces-only / idempotency fixes are exact.',
      ],
    },
    {
      id: 'lx-ws-04-inodes-zombie-boot-triage',
      title: 'Workshop 4: Inode Outage, Deleted-Open Log, Zombie Process & rd.break Recovery Triage',
      chapterId: 'lx-ch-04',
      unitId: LINUX_PLUS_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During an on-call incident on two Linux servers, four simultaneous alerts fire: (1) Server A throws "No space left on device" on `/var` even though `df -h` shows 48% free space; (2) On Server B, an admin deleted a 60-GB `/var/log/app.log` via `rm`, yet `df -h` STILL reports 100% full; (3) Server B also lists 14 `<defunct>` (`Z`) child processes that ignore `kill -9`; and (4) After resetting a forgotten root password on Server A via GRUB2 `rd.break` + `chroot /sysroot` + `passwd`, SELinux blocks ALL logins on reboot. Draft a step-by-step SysAdmin incident resolution.',
      stimulus: 'Server A: No space + 48% free in `df -h`; post-`rd.break` SELinux login lockout | Server B: `df` 100% after `rm 60GB log`; 14 `<defunct>` zombies ignoring `kill -9`.',
      taskParts: [
        'Diagnose and resolve BOTH Server A’s inode exhaustion (`df -i`) AND Server B’s deleted-open file leak (`lsof +L1`).',
        'Explain why `kill -9` fails on `<defunct>` zombies and state the exact parent-PID (`ppid`) remediation.',
        'Specify the exact missing SELinux recovery step (`touch /.autorelabel`) required inside `rd.break` so Server A accepts root logins cleanly.',
      ],
      planningFrame: [
        { step: '1. Inodes & Open FD', guidance: 'Server A: run `df -i` -> 100% `IUse%` -> purge millions of tiny session/spool files. Server B: run `lsof +L1` -> find daemon holding deleted 60 GB FD -> restart/SIGHUP daemon (use `truncate -s 0` next time!).' },
        { step: '2. Reap Zombies', guidance: 'Zombies (`Z`) are already dead awaiting parent exit-code collection! Inspect `ps -o pid,ppid,stat,cmd`, then signal (`SIGCHLD`) or restart their PARENT PID (`ppid`).' },
        { step: '3. rd.break Relabel', guidance: 'Re-enter `rd.break` -> `mount -o remount,rw /sysroot` -> `chroot /sysroot` -> **`touch /.autorelabel`** -> `exit` -> `reboot` so SELinux restores `shadow_t` on `/etc/shadow`!' },
      ],
      sampleOutline: [
        'Storage Root Causes: On Server A, run `df -i` to confirm 100% inode exhaustion (`IUse% = 100%`) despite 48% free blocks, then locate and purge the directory filled with tiny files. On Server B, run `lsof +L1` to identify the running daemon still holding an open file descriptor to the deleted 60-GB `app.log`, then gracefully restart (or `SIGHUP`) that daemon to release the disk blocks immediately.',
        'Zombie Process Cleanup: Because `<defunct>` (`Z`) processes are already dead, `kill -9` has zero effect; run `ps -eo pid,ppid,stat,cmd | grep Z` to locate their parent process (PPID) and signal or restart the parent so the zombies are reaped cleanly.',
        'SELinux `rd.break` Fix: Changing `/etc/shadow` in `rd.break` without loaded SELinux policy stripped its `shadow_t` label; boot `rd.break` again, `mount -o remount,rw /sysroot`, `chroot /sysroot`, run `touch /.autorelabel`, and reboot so SELinux automatically restores proper contexts.',
      ],
      commonPitfalls: [
        'Running `fsck` on a live mounted filesystem instead of checking `df -i` and `lsof +L1`.',
        'Disabling SELinux permanently instead of creating `/.autorelabel` to restore `/etc/shadow` labels.',
      ],
      successCriteria: [
        '`df -i` inode exhaustion and `lsof +L1` deleted-open file triage are exact.',
        'Zombie parent-PID (`ppid`) explanation and resolution are accurate.',
        '`touch /.autorelabel` inside `chroot /sysroot` after `rd.break` is specified accurately.',
      ],
    },
  ];

  const flashcards = [
    { id: 'lx-fc-01', unitId: LINUX_PLUS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Trace the five stages of a modern Linux UEFI boot sequence in exact order.', back: 'UEFI Firmware (loads EFI System Partition) -> GRUB2 Bootloader (/boot/grub2/grub.cfg) -> Linux Kernel + initramfs -> PID 1 systemd -> Default systemd Target (multi-user or graphical).' },
    { id: 'lx-fc-02', unitId: LINUX_PLUS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do ext4 and XFS differ regarding filesystem resizing, and what flag grows an LVM filesystem automatically?', back: 'ext4 supports both growing and offline shrinking (resize2fs), whereas XFS supports online expansion ONLY (xfs_growfs) and can NEVER be shrunk; passing -r (--resizefs) to lvextend resizes the filesystem automatically.' },
    { id: 'lx-fc-03', unitId: LINUX_PLUS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State usable capacity formulas for RAID 0, RAID 1, RAID 5, RAID 6, and RAID 10 across N equal drives.', back: 'RAID 0 = N (0 fault tolerance); RAID 1 = 1 mirrored pair; RAID 5 = N - 1 (1 disk loss); RAID 6 = N - 2 (2 disk losses); RAID 10 = N / 2 (high speed plus mirrored redundancy).' },
    { id: 'lx-fc-04', unitId: LINUX_PLUS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare `systemctl disable` versus `systemctl mask` for a Linux systemd service unit.', back: 'systemctl disable removes automatic boot-target symlinks yet still permits manual or dependency starts, whereas systemctl mask symlinks the unit to /dev/null, blocking ALL manual and automatic starts.' },
    { id: 'lx-fc-05', unitId: LINUX_PLUS_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What is the Linux `nice` value range, which end is highest priority, and what are the 5 cron fields?', back: 'nice spans -20 (highest CPU priority, root-only) through 0 (default) to +19 (lowest priority); crontab schedules 5 fields in order: Minute, Hour, Day-of-Month, Month, Day-of-Week.' },
    { id: 'lx-fc-06', unitId: LINUX_PLUS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do you calculate default new-file and new-directory permissions from a `umask` (e.g., `027`)?', back: 'Subtract umask from base 666 for new regular files (never executable by default) and from 777 for new directories: umask 027 yields 640 (rw-r-----) for files and 750 (rwxr-x---) for directories.' },
    { id: 'lx-fc-07', unitId: LINUX_PLUS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare the three Linux special permission bits: SUID (4000), SGID (2000), and Sticky Bit (1000).', back: 'SUID (4000, rws) executes a binary with its owner’s privileges; SGID (2000) on a directory forces new files to inherit the directory’s group; Sticky Bit (1000, t on /tmp) lets only owners delete their own files.' },
    { id: 'lx-fc-08', unitId: LINUX_PLUS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Why must you always pass `-aG` to `usermod`, and how do PAM `required` vs. `requisite` differ?', back: 'usermod -aG appends supplementary groups while omitting -a wipes all existing secondary groups; PAM requisite aborts immediately on failure whereas required finishes running the stack before returning failure.' },
    { id: 'lx-fc-09', unitId: LINUX_PLUS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What exact OpenSSH permissions satisfy `StrictModes`, and how do you safely test `sshd_config`?', back: 'OpenSSH StrictModes requires ~/.ssh to be 700 (rwx------) and both ~/.ssh/authorized_keys and private keys to be 600 (rw-------); always run sshd -t to verify syntax before reloading sshd.' },
    { id: 'lx-fc-10', unitId: LINUX_PLUS_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do you persist a `firewalld` rule live AND permanently assign an SELinux context to `/srv/web`?', back: 'Run firewall-cmd --permanent ... followed by firewall-cmd --reload to activate live; persist SELinux contexts via semanage fcontext -a -t httpd_sys_content_t "/srv/web(/.*)?" && restorecon -Rv /srv/web.' },
    { id: 'lx-fc-11', unitId: LINUX_PLUS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do single quotes vs. double quotes, `$?` exit status, and `&&` vs. `||` work in Bash?', back: 'Single quotes keep text literal while double quotes expand $VAR and $(cmd); $? equals 0 on success (1–255 on error); && runs the next command only on exit 0 while || runs only on non-zero failure.' },
    { id: 'lx-fc-12', unitId: LINUX_PLUS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do you redirect BOTH stdout and stderr into one file, and why must `sort` precede `uniq`?', back: 'Write cmd > out.log 2>&1 (stdout first, then duplicate FD 2 to FD 1) to capture both streams cleanly; uniq collapses strictly consecutive duplicates, so always sort before piping to uniq -c.' },
    { id: 'lx-fc-13', unitId: LINUX_PLUS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'When should you use `git revert` instead of `git reset --hard` or `git rebase`?', back: 'Always use git revert on commits already pushed to a shared team branch because it appends a safe new inverse commit without rewriting shared SHAs, unlike reset --hard or rebase.' },
    { id: 'lx-fc-14', unitId: LINUX_PLUS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What two Linux kernel primitives power containers, and what is the `-p` port-mapping order?', back: 'Linux containers share the host kernel using Namespaces (PID/network/mount isolation) and cgroups (CPU/RAM/I/O limits); docker/podman run uses -p HOST_PORT:CONTAINER_PORT and named Volumes for persistent state.' },
    { id: 'lx-fc-15', unitId: LINUX_PLUS_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What makes Ansible agentless and idempotent, and what indentation rule applies to YAML?', back: 'Ansible pushes configurations over standard SSH + Python with zero agent daemon, uses idempotent modules so repeated runs produce changed=0 on converged hosts, and requires YAML spaces only (never tabs).' },
    { id: 'lx-fc-16', unitId: LINUX_PLUS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do you diagnose "No space left" with free GB in `df -h` versus a `df`/`du` discrepancy?', back: 'Run df -i to detect 100% inode exhaustion from millions of tiny files; when df shows full yet du shows free, run lsof +L1 to find a running daemon still holding a deleted giant file open.' },
    { id: 'lx-fc-17', unitId: LINUX_PLUS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Which `free -h` column reflects real usable RAM, and how do you remove `<defunct>` zombie processes?', back: 'Check the available column in free -h (since Linux reclaims buff/cache instantly); zombies (Z) are already dead and ignore kill -9—signal or restart their parent process (PPID) to reap them.' },
    { id: 'lx-fc-18', unitId: LINUX_PLUS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do `Connection refused` and `Connection timed out` differ during Linux network triage?', back: 'Connection refused (fast TCP RST) means packets reached the host yet no daemon is listening on that IP:port (check ss -tulnp for 127.0.0.1 bind); Connection timed out indicates silent firewall or routing drops.' },
    { id: 'lx-fc-19', unitId: LINUX_PLUS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do you inspect logs from a previous crashed boot, and what step follows `rd.break` password reset?', back: 'Run journalctl -b -1 -p err (with persistent /var/log/journal) to inspect the prior boot; after resetting root password via rd.break chroot /sysroot, always run touch /.autorelabel for SELinux.' },
    { id: 'lx-fc-20', unitId: LINUX_PLUS_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Which commands diagnose SELinux AVC denials, custom daemon ports, and missing shared `.so` libraries?', back: 'Run ausearch -m avc (or sealert) for SELinux denials, semanage port -a -t <type> -p tcp <port> for non-standard ports, and ldd /path/to/binary plus ldconfig to trace and resolve missing .so libraries.' },
  ];

  const memoryAids = [
    {
      id: 'lx-aid-01',
      unitId: LINUX_PLUS_UNITS[0].id,
      title: 'D1 Memory Anchor: "UEFI-GRUB-Kernel-systemd · PV-VG-LV -r · XFS Never Shrinks · -20 Boss"',
      content: 'Boot: UEFI -> GRUB2 (grub2-mkconfig) -> Kernel+initramfs -> systemd. LVM: pvcreate->vgcreate->lvcreate->lvextend -r (XFS grows only!). RAID: 0=N, 1=1, 5=N-1, 6=N-2, 10=N/2. Nice: -20 highest (root), +19 lowest. Mask = /dev/null lock.',
    },
    {
      id: 'lx-aid-02',
      unitId: LINUX_PLUS_UNITS[1].id,
      title: 'D2 Memory Anchor: "666/777 umask · 4-2-1 SUID/SGID/Sticky · -aG Append · --permanent + --reload"',
      content: 'umask: files from 666, dirs from 777. 4=SUID (owner), 2=SGID (dir group), 1=Sticky (/tmp). usermod -aG always! SSH: 700/.ssh, 600/keys, sshd -t. firewalld: --permanent ALWAYS needs --reload. SELinux: semanage fcontext + restorecon + setsebool -P.',
    },
    {
      id: 'lx-aid-03',
      unitId: LINUX_PLUS_UNITS[2].id,
      title: 'D3 Memory Anchor: "$?=0 Win · >file 2>&1 · sort|uniq · Revert Shared · -p Host:Cont · Spaces YAML"',
      content: 'Bash: 0=Success, single=literal, double=expand, >log 2>&1, sort BEFORE uniq -c! Git: revert on shared main (never rebase/reset --hard!). Containers: Namespaces+cgroups, -p HOST:CONTAINER, Volumes for state, RUN=build vs CMD=start. Ansible: SSH + spaces YAML + idempotent.',
    },
    {
      id: 'lx-aid-04',
      unitId: LINUX_PLUS_UNITS[3].id,
      title: 'D4 Memory Anchor: "df -i Inodes · lsof +L1 Open · Zombie=Parent · Refused=Bind · /.autorelabel"',
      content: 'No space + free GB -> df -i! df!=du -> lsof +L1! RAM -> free available + dmesg OOM. Zombie -> restart PARENT PID! Network -> Refused (ss bind) vs Timeout (firewall), IP ok + name fail = DNS. rd.break -> touch /.autorelabel! Missing .so -> ldd + ldconfig.',
    },
  ];

  const topicDiagnosticRoutes = LINUX_PLUS_TOPICS.map((t) => {
    const unit = LINUX_PLUS_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `lx-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = LINUX_PLUS_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `lx-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted Linux+ items.`,
    };
  });

  const spacedReviewPlans = LINUX_PLUS_UNITS.map((u, idx) => ({
    id: `lx-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = LINUX_PLUS_UNITS.map((u, idx) => ({
    id: `lx-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `lx-diag-0${idx + 1}-${['boot-lvm-systemd', 'permissions-firewall-selinux', 'bash-git-containers-iac', 'troubleshooting-playbooks'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'lx-ladder-foundation',
      title: 'Ladder 1: FHS, Permissions, Bash Basics & Core CLI Diagnostics (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'lx-ladder-applied',
      title: 'Ladder 2: LVM/RAID Math, SELinux, firewalld, Git & Docker/Ansible (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'lx-ladder-mastery',
      title: 'Ladder 3: Inode/OOM/Zombie Triage, rd.break Recovery & Complex Pipelines (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  // 3 weighted 90-item XK0-005 practice forms (29 + 19 + 17 + 25 = 90 items each!)
  const formSlices = [29, 19, 17, 25];
  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    LINUX_PLUS_UNITS.forEach((u, uIdx) => {
      const uItems = items.filter((it) => it.domainId === u.id);
      const take = formSlices[uIdx];
      formItems.push(...uItems.slice(fIdx * take, fIdx * take + take));
    });
    return {
      id: `lx-form-${fIdx + 1}`,
      title: `CompTIA Linux+ (XK0-005) Weighted Timed Form ${fIdx + 1} (90 Items · 90 Min)`,
      timeLimitMinutes: 90,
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

module.exports = { buildLinuxPlusStudyLayers };
