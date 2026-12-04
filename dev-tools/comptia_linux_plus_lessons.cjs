'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for CompTIA Linux+ (XK0-005).

const LINUX_PLUS_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: System Management (Boot, LVM/RAID, Networking, Packages & systemd)',
    summary: 'Administer Linux FHS/UEFI/GRUB2 boot, partitioning/LVM/RAID/fstab, ip/nmcli networking, apt/dnf packages, systemd units/targets, nice priorities, and cron/timers.',
    sections: [
      {
        heading: 'Linux Filesystem Hierarchy (FHS), UEFI/GRUB2 Boot & Kernel Modules',
        keyTerms: ['FHS /etc /var /proc /sys', 'UEFI ESP and GRUB2', 'initramfs', 'lsmod modprobe rmmod', 'sysctl kernel parameters'],
        content: 'The Linux Filesystem Hierarchy Standard (FHS) organizes directories cleanly: `/etc` stores host configuration files; `/var` holds variable data (logs in `/var/log`, spools, web content); `/proc` and `/sys` are virtual in-memory filesystems exposing live process/kernel parameters and hardware topology; `/dev` holds device nodes; `/boot` holds the kernel (`vmlinuz`), `initramfs`, and GRUB2 files; and `/tmp` holds world-writable temporary files protected by the sticky bit (`1777`). Trace the Linux Boot Sequence in exact order: Firmware (UEFI loads bootloader from the FAT32 EFI System Partition `/boot/efi`, or legacy BIOS MBR) -> Bootloader (`GRUB2` reads `/boot/grub2/grub.cfg`; regenerate via `grub2-mkconfig` or `update-grub` after editing `/etc/default/grub`!) -> Linux Kernel + `initramfs` (temporary root filesystem providing storage drivers) -> PID 1 (`systemd`) activates the default target (`multi-user.target` or `graphical.target`). Manage loadable kernel modules using `lsmod` (list), `modinfo` (inspect), `modprobe` (load WITH automatic dependencies!), `modprobe -r` (unload cleanly vs. low-level `insmod`/`rmmod`), and tune runtime kernel parameters via `sysctl -w` (temporary) or `/etc/sysctl.d/*.conf` + `sysctl --system` (persistent).',
        examples: [
          'Kernel module dependency win: `modprobe br_netfilter` automatically resolves and loads prerequisite modules, whereas `insmod` requires an exact file path and fails on missing dependencies.',
          'GRUB2 persistence: editing `GRUB_TIMEOUT=5` inside `/etc/default/grub` does NOTHING until you regenerate the active config via `grub2-mkconfig -o /boot/grub2/grub.cfg` (or `update-grub` on Debian/Ubuntu).',
          'Virtual `/proc` inspection: reading `/proc/cpuinfo`, `/proc/meminfo`, or `/proc/cmdline` queries live kernel memory rather than disk files.',
        ],
        nonExamples: [
          'Editing `/boot/grub/grub.cfg` directly by hand (the next kernel update overwrites manual edits—always edit `/etc/default/grub` and rebuild!).',
          'Using `sysctl -w net.ipv4.ip_forward=1` expecting IP forwarding to survive a server reboot without writing `/etc/sysctl.d/*.conf`.',
        ],
        misconception: 'Admins frequently edit `/etc/default/grub` and immediately reboot expecting changes to apply; GRUB2 strictly reads generated `grub.cfg`, so you must run `grub2-mkconfig` or `update-grub` before rebooting.',
        dataRows: [
          ['FHS Virtual Dirs', '/proc (live processes/kernel) · /sys (hardware/drivers) · /var/log (logs)', 'Thinking /proc files consume permanent SSD disk blocks'],
          ['Boot Sequence', 'UEFI/BIOS -> GRUB2 -> Kernel + initramfs -> PID 1 systemd -> Target', 'Editing /boot/grub/grub.cfg directly instead of /etc/default/grub'],
          ['Kernel Modules', 'modprobe (resolves deps) · modprobe -r (unload) · sysctl -p (persist)', 'Running insmod without dependency handling or skipping sysctl.d'],
        ],
        retrieval: [
          'What is the exact role of `initramfs` during the Linux kernel boot sequence?',
          'Why is `modprobe` preferred over `insmod` when loading a Linux kernel module?',
        ],
        transfer: 'Trace boot strictly (UEFI -> GRUB2 -> Kernel+initramfs -> systemd), regenerate GRUB2 after `/etc/default/grub` edits, and use `modprobe` + `/etc/sysctl.d/`.',
        check: {
          prompt: 'Which Linux command loads a kernel module while automatically resolving and loading all prerequisite module dependencies?',
          choices: [
            'modprobe',
            'insmod manual path loader',
            'lsmod active module lister',
            'dmesg kernel ring viewer',
          ],
          answerIndex: 0,
          rationale: 'modprobe reads modules.dep to automatically load required prerequisite modules before loading the target module, whereas insmod loads only a single raw .ko file path.',
        },
      },
      {
        heading: 'Storage Partitioning, Filesystems (ext4/XFS/Btrfs), fstab, LVM & RAID',
        keyTerms: ['GPT vs MBR', 'ext4 vs XFS shrink limit', 'UUID in /etc/fstab', 'LVM PV VG LV lvextend -r', 'RAID 0/1/5/6/10'],
        content: 'Linux storage layers progress cleanly from physical disks to mounted filesystems. Compare partition tables: MBR supports max 4 primary partitions and <= 2 TiB disks, whereas GPT supports 128 default partitions, > 2 TiB disks, and UEFI boot (`parted`/`gdisk` vs. `fdisk`). Know core filesystems: `ext4` (mature journaling, supports BOTH growing AND offline shrinking via `resize2fs`), `XFS` (high-performance 64-bit RHEL default—supports online GROWING via `xfs_growfs`, CANNOT be shrunk!), and `Btrfs` (copy-on-write snapshots & subvolumes). Mount persistently in `/etc/fstab` using immutable `UUID=` (from `blkid`) instead of volatile `/dev/sdb1`, and ALWAYS verify edits with `mount -a` BEFORE rebooting! Master Logical Volume Manager (LVM): `pvcreate` (Physical Volume) -> `vgcreate` (Volume Group) -> `lvcreate` (Logical Volume) -> `mkfs` -> grow seamlessly online with `lvextend -r -L +10G /dev/vg0/lv_data` (`-r` resizes the filesystem simultaneously!). Compare Software RAID (`mdadm`): RAID 0 (striping, N× capacity, 0 fault tolerance), RAID 1 (mirroring, 1× capacity, survives N-1 failures), RAID 5 (distributed parity, (N-1)× capacity, survives 1 disk loss), RAID 6 (dual parity, (N-2)× capacity, survives 2 losses), and RAID 10 (mirrored stripes, (N/2)× capacity, fast + redundant).',
        examples: [
          'LVM one-step online growth: `lvextend -r -l +100%FREE /dev/vg_app/lv_var` expands BOTH the logical volume AND its underlying ext4/XFS filesystem immediately.',
          'RAID 5 capacity math: four 4-TB drives in RAID 5 provide `(4 - 1) × 4 TB = 12 TB` usable capacity while surviving 1 failed drive.',
          'fstab safety habit: running `mount -a` right after editing `/etc/fstab` catches typos immediately instead of dropping the server into Emergency Mode on next reboot!',
        ],
        nonExamples: [
          'Attempting to shrink an XFS partition with `resize2fs` (`XFS` cannot be shrunk—only backup, recreate smaller, and restore!).',
          'Running `lvextend -L +20G` WITHOUT `-r` (or `xfs_growfs`/`resize2fs`) and wondering why `df -h` still shows the old smaller size.',
        ],
        misconception: 'Admins often forget `-r` on `lvextend` (leaving the filesystem unexpanded even though `lvs` shows larger block space) or try to shrink an XFS volume in place (XFS supports online expansion ONLY, never shrinking!).',
        dataRows: [
          ['ext4 vs XFS', 'ext4: grow + offline shrink · XFS: online grow ONLY (NEVER shrinks!)', 'Trying to shrink an XFS filesystem with resize2fs'],
          ['LVM Pipeline', 'pvcreate -> vgcreate -> lvcreate -> mkfs · lvextend -r grows FS too', 'Expanding LV without resizing the underlying filesystem'],
          ['RAID Math', 'RAID0: N · RAID1: 1 · RAID5: N-1 · RAID6: N-2 · RAID10: N/2', 'Assuming RAID 0 provides disk-failure redundancy'],
        ],
        retrieval: [
          'What is the exact four-command sequence to build a mounted LVM volume from raw disk `/dev/sdb`, and what flag makes `lvextend` resize the filesystem too?',
          'How much usable capacity do five 4-TB drives provide in RAID 5 versus six 4-TB drives in RAID 6?',
        ],
        transfer: 'Use GPT + UUID in `/etc/fstab` + `mount -a`, remember XFS never shrinks, pass `-r` to `lvextend`, and pin RAID capacity formulas (N, 1, N-1, N-2, N/2).',
        check: {
          prompt: 'Which flag passed to `lvextend` automatically resizes the underlying ext4 or XFS filesystem immediately after expanding the logical volume?',
          choices: [
            '-r (--resizefs)',
            '-f (--force) wipe option',
            '-s (--snapshot) clone mode',
            '-z (--zero) header clear',
          ],
          answerIndex: 0,
          rationale: 'Passing -r (--resizefs) to lvextend invokes fsadm/resize2fs/xfs_growfs automatically so the filesystem grows in lockstep with the expanded logical volume.',
        },
      },
      {
        heading: 'Linux Networking (ip, nmcli, Routing, DNS/nsswitch, Bonding & ss)',
        keyTerms: ['ip addr and ip route', 'nmcli NetworkManager', '/etc/hosts vs /etc/resolv.conf', 'nsswitch.conf order', 'ss -tulnp socket check'],
        content: 'Modern Linux replaces legacy `ifconfig`/`route`/`netstat` with the `iproute2` suite (`ip` and `ss`). Inspect interfaces and routing via `ip -br addr` (or `ip a`), `ip link set eth0 up`, and `ip route show` (longest-prefix match wins; tie broken by lowest metric!). Changes made directly via `ip addr add` are TEMPORARY—persist settings via NetworkManager (`nmcli con mod ens192 ipv4.addresses 10.0.1.50/24 ipv4.method manual` + `nmcli con up ens192`), `netplan apply` (Ubuntu `/etc/netplan/*.yaml`), or `systemd-networkd`. Name resolution follows `/etc/nsswitch.conf` (`hosts: files dns` checks static `/etc/hosts` FIRST, then DNS servers in `/etc/resolv.conf` or `systemd-resolved` via `resolvectl status`!). Inspect live listening ports with `ss -tulnp` (TCP, UDP, Listening, Numeric, Processes—never legacy `netstat`!). Combine multiple NICs for failover/throughput using Linux Bonding (`mode=1` active-backup, `mode=4` 802.3ad LACP) or `nmcli` teaming.',
        examples: [
          'Longest-prefix routing: packet to `10.10.1.40` matches both `10.10.1.0/26` and `10.10.0.0/16` -> kernel ALWAYS chooses the more specific `/26` route!',
          'Persistent static IP with `nmcli`: `nmcli con mod eth0 ipv4.addresses 192.168.10.20/24 ipv4.gateway 192.168.10.1 ipv4.dns 1.1.1.1 ipv4.method manual && nmcli con up eth0`.',
          'Checking listening sockets: `ss -tulnp | grep :443` immediately identifies which PID owns TCP port 443 without reverse-DNS slowdown.',
        ],
        nonExamples: [
          'Running `ip addr add 10.0.0.5/24 dev eth0` and assuming the static IP will survive a server reboot.',
          'Checking `/etc/resolv.conf` only while overlooking a stale rogue entry inside `/etc/hosts` that overrides DNS because `nsswitch.conf` lists `files` first.',
        ],
        misconception: 'Admins often assume `ip addr add` or `ip route add` persists across reboots; `iproute2` modifies live kernel state ONLY—persistent configs require `nmcli`, `netplan`, or `/etc/systemd/network/`.',
        dataRows: [
          ['Modern vs Legacy', 'ip a (ifconfig) · ip r (route) · ss -tulnp (netstat)', 'Expecting ip addr add to survive a server reboot'],
          ['DNS Resolution', '/etc/nsswitch.conf -> files (/etc/hosts) then dns (/etc/resolv.conf)', 'Ignoring stale /etc/hosts overrides during DNS triage'],
          ['NIC Bonding', 'mode=1 active-backup (failover) · mode=4 802.3ad LACP (switch agg)', 'Configuring LACP mode=4 without matching switch port-channel'],
        ],
        retrieval: [
          'Which configuration file determines whether Linux consults `/etc/hosts` before querying DNS servers in `/etc/resolv.conf`?',
          'What exact `ss` flags display all listening TCP and UDP ports with numeric port numbers and owning process names?',
        ],
        transfer: 'Use `ip` + `ss -tulnp` for live inspection, `nmcli`/`netplan` for persistence, and trace `nsswitch.conf` -> `/etc/hosts` -> `/etc/resolv.conf`.',
        check: {
          prompt: 'Which modern `iproute2` command and flag set lists all actively listening TCP and UDP sockets using numeric ports alongside their owning PIDs?',
          choices: [
            'ss -tulnp',
            'ip route show table all',
            'nmcli general status list',
            'dig +short localhost any',
          ],
          answerIndex: 0,
          rationale: 'ss -tulnp queries kernel netlink sockets directly to display TCP (-t), UDP (-u), listening (-l), numeric (-n), and owning process/PID (-p) details without legacy netstat.',
        },
      },
      {
        heading: 'Package Management (apt/dpkg, dnf/rpm, Snap/Flatpak) & Localization/Time',
        keyTerms: ['apt vs dpkg', 'dnf vs rpm', 'apt-cache and rpm -qf', 'timedatectl chrony NTP', 'localectl UTF-8'],
        content: 'Linux distributions divide primarily into Debian-family (`.deb`) and Red Hat-family (`.rpm`) package ecosystems. On Debian/Ubuntu: `apt update` refreshes repository metadata, `apt install`/`apt upgrade`/`apt remove` (keeps configs) vs. `apt purge` (deletes configs too!) handle dependencies automatically, while low-level `dpkg -i file.deb` installs local `.deb` files without auto-resolving dependencies (`dpkg -S /path` finds owning package). On RHEL/Rocky/Fedora: `dnf install`/`dnf update`/`dnf remove` (replacing legacy `yum`) resolve repo dependencies cleanly (`dnf provides */cmd`), while low-level `rpm -ivh`/`rpm -Uvh`/`rpm -qa`/`rpm -qf /usr/bin/curl` (query file owner!) operate directly on RPM metadata. Universal sandboxed formats include Snap (daemon-managed, auto-updating) and Flatpak (desktop sandboxing). Compiling from source follows `./configure && make && sudo make install` (shared libraries indexed via `ldconfig` / `/etc/ld.so.conf.d/`). Manage time & locale via `timedatectl` (NTP sync via `chronyd` / `chronyc sources`) and `localectl` (`LANG=en_US.UTF-8`).',
        examples: [
          'Owning-package lookup: `rpm -qf /etc/ssh/sshd_config` (RHEL) or `dpkg -S /etc/ssh/sshd_config` (Debian) instantly tells you which package installed a file!',
          'Remove vs. Purge on Ubuntu: `apt remove nginx` leaves `/etc/nginx/` behind for reinstall, whereas `apt purge nginx` removes both binaries AND config files.',
          'Time synchronization check: `chronyc tracking` or `timedatectl status` confirms active NTP sync—essential for Kerberos, TLS certificates, and SIEM log correlation.',
        ],
        nonExamples: [
          'Running `apt upgrade` without first running `apt update` (installs from stale cached repository indexes!).',
          'Using `rpm -i app.rpm` expecting it to automatically download 14 missing library dependencies from remote repos (use `dnf install ./app.rpm` instead!).',
        ],
        misconception: 'Candidates frequently confuse `rpm -qf` (which package owns an ALREADY-installed file) with `dnf provides` (which repository package would provide a MISSING file or command).',
        dataRows: [
          ['Debian (.deb)', 'apt (auto-deps: update/install/purge) · dpkg -i/-l/-S (low-level)', 'Assuming apt remove deletes /etc configuration files'],
          ['RHEL (.rpm)', 'dnf (auto-deps: install/provides) · rpm -qa/-qf/-qi (low-level)', 'Confusing rpm -qf (installed file) with dnf provides'],
          ['Time & Libraries', 'timedatectl / chronyc sources · ldconfig updates /etc/ld.so.cache', 'Forgetting to run ldconfig after adding custom /usr/local/lib'],
        ],
        retrieval: [
          'What is the difference between `apt remove` and `apt purge` on a Debian/Ubuntu host?',
          'Which `rpm` query command identifies which installed package owns `/usr/sbin/sshd`?',
        ],
        transfer: 'Pair high-level (`apt`/`dnf`) for auto-deps with low-level (`dpkg`/`rpm`) for local queries (`dpkg -S` / `rpm -qf`), and sync time via `chronyd`/`timedatectl`.',
        check: {
          prompt: 'On a Red Hat Enterprise Linux server, which command identifies which installed RPM package owns the existing file `/usr/bin/curl`?',
          choices: [
            'rpm -qf /usr/bin/curl',
            'dnf autoremove /usr/bin/curl',
            'apt purge /usr/bin/curl',
            'ldconfig -p /usr/bin/curl',
          ],
          answerIndex: 0,
          rationale: 'rpm -qf (--query --file) queries the local RPM database to report the exact installed package that provides a specified file path.',
        },
      },
      {
        heading: 'systemd Units/Targets, Process Scheduling (nice/signals) & cron/Timers',
        keyTerms: ['systemctl enable --now', 'systemctl mask vs disable', 'multi-user vs graphical target', 'nice -20 to 19', 'crontab 5 fields'],
        content: '`systemd` (PID 1) orchestrates parallel service startup via unit files (`.service`, `.socket`, `.timer`, `.mount`, `.target`) stored in `/usr/lib/systemd/system/` (vendor defaults) and overridden cleanly in `/etc/systemd/system/` (`systemctl edit --full` or drop-ins + `systemctl daemon-reload`). Master key verbs: `systemctl enable --now nginx` (enables at boot AND starts immediately), `systemctl disable` (stops auto-start at boot yet can still be started manually/by dependency), vs. `systemctl mask` (symlinks to `/dev/null`, COMPLETELY blocking manual or dependency startup!). Targets replace SysV runlevels: `multi-user.target` (CLI Runlevel 3), `graphical.target` (GUI Runlevel 5), `rescue.target` (single-user), and `emergency.target` (minimal read-only root); switch defaults via `systemctl set-default`. Manage process priorities with `nice`/`renice`: values range from `-20` (HIGHEST CPU priority—requires `root`!) through `0` (default) to `+19` (LOWEST CPU priority—regular users can only raise nice value!). Send POSIX signals cleanly via `kill`: `SIGHUP (1)` reloads configs, `SIGINT (2)` Ctrl-C, `SIGTERM (15)` default graceful shutdown, and `SIGKILL (9)` uncatchable immediate kernel termination. Schedule recurring jobs in `crontab -e` using 5 fields (`min hour dom month dow command` — e.g., `30 2 * * 1-5` = 2:30 AM weekdays!) or modern `systemd` `.timer` units (`at` for one-shot jobs).',
        examples: [
          'Mask vs. Disable: `systemctl mask bluetooth.service` prevents ANY script or user from starting Bluetooth until `systemctl unmask` is run.',
          'Nice priority trap: lowering a batch job’s priority so web traffic stays responsive requires INCREASING its nice number (`renice +15 -p 4210`), NOT decreasing it!',
          'Cron syntax check: `0 */4 * * 0` runs every 4 hours on the hour strictly on Sundays (day-of-week `0` or `7`).',
        ],
        nonExamples: [
          'Running `kill -9 <pid>` on a database server as the first step instead of graceful `SIGTERM (15)` (corrupts unflushed transactions!).',
          'Editing a `.service` unit file inside `/usr/lib/systemd/system/` directly without `daemon-reload` (overwritten on next package upgrade!).',
        ],
        misconception: 'Almost everyone initially reverses `nice` values! Remember: being "nicer" (`+19`) means yielding CPU politely to others (LOWEST priority), while `-20` is selfish (HIGHEST priority, root-only)!',
        dataRows: [
          ['systemd Verbs', 'enable --now (boot+start) · disable (no boot) · mask (/dev/null block)', 'Confusing disable with mask (mask blocks ALL starts)'],
          ['Nice & Signals', 'nice: -20 highest (root), +19 lowest · SIGTERM(15) before SIGKILL(9)', 'Setting nice -15 thinking negative lowers CPU priority'],
          ['Cron 5 Fields', 'min(0-59) hr(0-23) dom(1-31) mon(1-12) dow(0-7) cmd · at = one-shot', 'Swapping day-of-month (3rd) and day-of-week (5th) fields'],
        ],
        retrieval: [
          'How does `systemctl mask` differ from `systemctl disable` for a Linux service?',
          'Which `nice` value grants the HIGHEST CPU scheduling priority (`-20` or `+19`), and who can assign negative values?',
        ],
        transfer: 'Anchor `enable --now` / `mask` -> `/dev/null`, `nice -20` = highest (root) / `+19` = lowest, `SIGTERM(15)` before `SIGKILL(9)`, and cron `M H DoM Mon DoW`.',
        check: {
          prompt: 'Which `systemctl` subcommand symlinks a unit file to `/dev/null` so neither boot targets nor administrators can start the service until unmasked?',
          choices: [
            'mask',
            'disable boot symlink only',
            'stop active runtime instance',
            'reload configuration cleanly',
          ],
          answerIndex: 0,
          rationale: 'systemctl mask links the unit to /dev/null, blocking both automatic boot activation and manual or dependency-triggered startup until explicitly unmasked.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Security (Permissions/ACLs, PAM/SSH, Firewalls & SELinux)',
    summary: 'Enforce Linux account/sudo/PAM controls, chmod/umask/SUID/SGID/Sticky/ACLs, SSH hardening & PKI/GPG, firewalld/ufw/nftables rules, SELinux/AppArmor, and auditd.',
    sections: [
      {
        heading: 'Users, Groups, /etc/passwd & /etc/shadow, chage, sudo & PAM',
        keyTerms: ['/etc/passwd vs /etc/shadow', 'usermod -aG append', 'chage password aging', 'visudo /etc/sudoers.d', 'PAM required requisite sufficient'],
        content: 'Linux stores public account metadata in `/etc/passwd` (`user:x:UID:GID:comment:home:shell`—world-readable `644`; root = UID `0`, regular users >= `1000`) and hashed passwords + aging fields in `/etc/shadow` (`000` or `640` root-only!). Always lock/expire accounts safely via `usermod -L` / `passwd -l` or set `/usr/sbin/nologin` for service accounts. CRITICAL COMMAND TRAP: adding a user to a supplementary group MUST include `-a` (`usermod -aG wheel alice`)—omitting `-a` WIPES all existing secondary groups! Configure password aging (`min`, `max`, `warn`, `inactive`, `expire`) via `chage -M 90 -W 7 alice`. Delegate root privileges strictly via `visudo` (syntax-checks `/etc/sudoers` or `/etc/sudoers.d/` drop-ins before saving so you never lock out `sudo`!). Pluggable Authentication Modules (PAM in `/etc/pam.d/`) control auth (`auth`, `account`, `password`, `session`) using four control flags: `required` (must pass, yet keeps checking remaining modules before failing), `requisite` (fails IMMEDIATELY on failure), `sufficient` (if passes and no prior `required` failed, succeeds immediately!), and `optional`.',
        examples: [
          'Safe group addition: `usermod -aG docker,wheel bob` appends both groups while preserving Bob’s existing supplementary groups.',
          'Password aging check: `chage -l alice` displays last password change, max days, warning days, and account expiration.',
          'PAM `requisite` vs. `required`: `pam_faillock` marked `requisite` stops authentication instantly when an account is locked, whereas `required` runs remaining modules to avoid leaking which check failed.',
        ],
        nonExamples: [
          'Running `usermod -G docker alice` without `-a` (silently strips Alice out of `wheel` and all other supplementary groups!).',
          'Editing `/etc/sudoers` directly with `nano` instead of `visudo` (one syntax typo breaks `sudo` for every admin on the box!).',
        ],
        misconception: 'Forgetting `-a` in `usermod -aG` is one of the most notorious real-world Linux mistakes AND Linux+ exam traps; `-G` alone REPLACES the entire supplementary group list!',
        dataRows: [
          ['Account Files', '/etc/passwd (world-read metadata) · /etc/shadow (root-only hashes)', 'Expecting password hashes to live inside /etc/passwd'],
          ['usermod & sudo', 'usermod -aG (APPEND!) · visudo (syntax-checks /etc/sudoers)', 'Running usermod -G without -a and wiping existing groups'],
          ['PAM Flags', 'required (keep going, fail) · requisite (stop now) · sufficient (pass)', 'Confusing required (continues chain) with requisite (halts)'],
        ],
        retrieval: [
          'What happens if an administrator runs `usermod -G wheel alice` without the `-a` flag?',
          'How do PAM control flags `required` and `requisite` behave differently when a module fails?',
        ],
        transfer: 'Always pair `-aG` on `usermod`, edit sudo strictly via `visudo`, protect `/etc/shadow`, and separate PAM `required` (continues) vs. `requisite` (immediate halt).',
        check: {
          prompt: 'Which PAM control flag immediately aborts the authentication stack and denies access the instant its module fails, without evaluating remaining modules?',
          choices: [
            'requisite',
            'required deferred-fail check',
            'sufficient early-pass check',
            'optional non-blocking check',
          ],
          answerIndex: 0,
          rationale: 'A requisite PAM module stops processing immediately upon failure and returns failure to the application, whereas required continues executing the rest of the stack before failing.',
        },
      },
      {
        heading: 'Discretionary Permissions (chmod, chown, umask), SUID/SGID/Sticky & ACLs',
        keyTerms: ['octal 4/2/1 permissions', 'umask 022 and 027', 'SUID 4000 SGID 2000 Sticky 1000', 'setfacl and getfacl', 'chattr +i immutable'],
        content: 'Standard POSIX permissions assign `r=4`, `w=2`, `x=1` across User (owner), Group, and Others (`chmod 750 dir`, `chown alice:devs file`). Remember `umask` subtracts default permissions for NEW files (base `666`—files never get execute by default!) and NEW directories (base `777`): `umask 022` yields files `644` (`rw-r--r--`) and dirs `755` (`rwxr-xr-x`); `umask 027` yields files `640` and dirs `750`; `umask 077` yields private `600`/`700`. Master the three Special Permission Bits: (1) SUID (`4000`, `s` in owner execute, e.g., `/usr/bin/passwd` `4755` = `rwsr-xr-x`) executes a binary with the FILE OWNER’S privileges; (2) SGID (`2000`, `s` in group execute) on a DIRECTORY (`2775` = `rwxrwsr-x`) forces all newly created files inside to inherit the DIRECTORY’S group! (3) Sticky Bit (`1000`, `t` in others execute, e.g., `/tmp` `1777` = `rwxrwxrwt`) prevents users from deleting files they do not own inside a shared directory! (Uppercase `S`/`T` means the special bit is set WITHOUT underlying `x`!). For fine-grained per-user access beyond u/g/o, use POSIX ACLs (`setfacl -m u:bob:rw file`, inspect via `getfacl`, indicated by `+` in `ls -l`), and lock critical files against even `root` modification via `chattr +i file` (inspect with `lsattr`).',
        examples: [
          'Shared team folder pattern: `chmod 2770 /srv/project` sets SGID (`2000`) so every file created by Alice or Bob automatically inherits the `project` group!',
          'Sticky bit on `/tmp`: permissions `drwxrwxrwt` (`1777`) allow everyone to create files while ensuring only each file’s owner (or root) can delete or rename their own file.',
          'Uppercase `S` clue: `chmod 4644 script` displays `-rwSr--r--` (capital `S`) because owner execute `x` is missing!',
        ],
        nonExamples: [
          'Computing `umask 022` on a new file from base `777` instead of `666` (new files are NEVER created executable by default!).',
          'Granting SUID (`4755`) to an interactive Bash shell script (Linux ignores SUID on interpreted scripts and poses massive privilege-escalation risks on binaries!).',
        ],
        misconception: 'Candidates routinely calculate new-file `umask` from `777` instead of `666` and confuse `SGID (2000)` on a directory (group inheritance) with `Sticky Bit (1000)` (delete protection)!',
        dataRows: [
          ['umask Bases', 'New Files: 666 - umask · New Dirs: 777 - umask (022 -> 644/755)', 'Subtracting umask from 777 for newly created regular files'],
          ['Special Bits', '4=SUID (run as owner) · 2=SGID (dir group inherit) · 1=Sticky (/tmp)', 'Confusing SGID group inheritance (2000) with Sticky Bit (1000)'],
          ['ACLs & chattr', 'setfacl -m u:user:rwx / getfacl (+) · chattr +i (immutable even root)', 'Thinking chmod 444 prevents root from modifying a file'],
        ],
        retrieval: [
          'If a user’s `umask` is `027`, what exact octal permissions do newly created files and directories receive?',
          'Why does `/tmp` display `drwxrwxrwt` (`1777`), and what does the lowercase `t` enforce?',
        ],
        transfer: 'Compute files from `666` / dirs from `777`, pin `4=SUID, 2=SGID, 1=Sticky`, remember capital `S`/`T` = missing `x`, and use `setfacl` / `chattr +i` for granular/immutable locks.',
        check: {
          prompt: 'When a user has a default `umask` of `027`, what exact octal permissions are assigned to a newly created regular file versus a newly created directory?',
          choices: [
            '640 file, 750 dir',
            'File 750 and directory 750',
            'File 644 and directory 755',
            'File 600 and directory 700',
          ],
          answerIndex: 0,
          rationale: 'Subtracting umask 027 from base 666 yields 640 (rw-r-----) for new files, while subtracting 027 from base 777 yields 750 (rwxr-x---) for new directories.',
        },
      },
      {
        heading: 'SSH Hardening, Key-Based Auth, Port Forwarding, PKI/TLS & GPG',
        keyTerms: ['ssh-keygen and ssh-copy-id', 'PermitRootLogin no', 'PasswordAuthentication no', 'SSH -L local vs -R remote tunnel', 'gpg --sign and openssl'],
        content: 'OpenSSH (`sshd` on TCP port 22, configured in `/etc/ssh/sshd_config`) is the primary remote Linux administration channel. Harden `sshd_config` systematically: set `PermitRootLogin no`, disable password logins (`PasswordAuthentication no`, `PubkeyAuthentication yes`), restrict users via `AllowUsers`/`AllowGroups`, and test syntax BEFORE restarting via `sshd -t`! Generate Ed25519 keys with `ssh-keygen -t ed25519` and deploy the public key cleanly via `ssh-copy-id user@host`. CRITICAL PERMISSIONS: `~/.ssh` MUST be `700` and `~/.ssh/authorized_keys` + private key (`id_ed25519`) MUST be `600`—OpenSSH `StrictModes` silently refuses overly permissive keys! Master SSH Tunneling: Local Forwarding (`ssh -L 8080:db.internal:5432 bastion`) forwards local port 8080 through bastion to an internal DB; Remote Forwarding (`ssh -R 9000:localhost:80 remote`) exposes a local port on the remote server; Dynamic SOCKS proxy (`ssh -D 1080 host`). Use `openssl` for TLS certificates/CSR inspection (`openssl x509 -in cert.pem -text -noout`) and `gpg` for file encryption (`gpg -c` symmetric / `gpg -e -r` asymmetric) and detached signatures (`gpg --verify`).',
        examples: [
          'SSH safe reload: always run `sshd -t` to validate `/etc/ssh/sshd_config` before `systemctl reload sshd`—and keep your current SSH session open while testing a second login!',
          'Local SSH tunnel: `ssh -L 3307:10.0.2.50:3306 ops@jumpbox` lets a local database client connect to `localhost:3307` and reach private DB `10.0.2.50:3306` encrypted.',
          'StrictModes fix: if SSH key auth keeps prompting for a password, check `ls -ld ~/.ssh ~/.ssh/authorized_keys` and fix to `700` and `600` immediately!',
        ],
        nonExamples: [
          'Setting `chmod 644 ~/.ssh/id_ed25519` (OpenSSH rejects world-readable private keys immediately!).',
          'Disabling `PasswordAuthentication no` BEFORE verifying that public-key login works on a second terminal.',
        ],
        misconception: 'Admins frequently blame firewalls when key-based SSH falls back to password prompts; the #1 culprit is wrong permissions on `~/.ssh` (must be `700`) or `~/.ssh/authorized_keys` (must be `600`) triggering `StrictModes`.',
        dataRows: [
          ['SSH Key Perms', '~/.ssh = 700 · id_ed25519 & authorized_keys = 600 (StrictModes!)', 'Leaving authorized_keys group-writable (664) so sshd ignores it'],
          ['sshd_config Locks', 'PermitRootLogin no · PasswordAuthentication no · sshd -t check', 'Restarting sshd with a syntax typo and locking out remote access'],
          ['SSH Tunnels', '-L local->remote target · -R remote->local · -D SOCKS proxy', 'Swapping -L local forwarding with -R reverse forwarding'],
        ],
        retrieval: [
          'What exact octal permissions are required on `~/.ssh` and `~/.ssh/authorized_keys` for OpenSSH key authentication to succeed?',
          'What command validates `/etc/ssh/sshd_config` for syntax errors before restarting `sshd`?',
        ],
        transfer: 'Verify `700`/`600` SSH permissions, run `sshd -t` before reload, pair `PermitRootLogin no` + `PasswordAuthentication no`, and map `-L`/`-R`/`-D` tunnels.',
        check: {
          prompt: 'Which OpenSSH command validates `/etc/ssh/sshd_config` syntax errors before reloading the daemon so administrators avoid locking themselves out?',
          choices: [
            'sshd -t',
            'ssh-keygen -f check',
            'ssh-copy-id --verify',
            'ss -tulnp sshd',
          ],
          answerIndex: 0,
          rationale: 'sshd -t (test mode) parses /etc/ssh/sshd_config and reports any configuration syntax or keyword errors immediately without restarting the live SSH service.',
        },
      },
      {
        heading: 'Host Firewalls (firewalld, ufw, nftables/iptables) & Port Hardening',
        keyTerms: ['firewall-cmd --permanent --reload', 'firewalld zones', 'ufw allow/deny', 'nftables vs iptables', 'INPUT OUTPUT FORWARD chains'],
        content: 'Linux host firewalls filter packets via kernel Netfilter (`nftables` is the modern engine replacing legacy `iptables`), managed via high-level frontends `firewalld` (RHEL/Fedora/Rocky) and `ufw` (Ubuntu/Debian). In `firewalld`, rules belong to named Zones (`public`, `internal`, `dmz`, `drop`). CRITICAL EXAM TRAP: `firewall-cmd --add-service=https` modifies ONLY runtime rules (lost on reboot!), while `firewall-cmd --permanent --add-service=https` writes strictly to disk and does NOT take effect until you run `firewall-cmd --reload`! Inspect active rules via `firewall-cmd --list-all`. On Ubuntu/Debian, `ufw default deny incoming`, `ufw allow 22/tcp`, `ufw allow from 10.0.1.0/24 to any port 5432`, and `ufw enable` / `ufw status numbered` provide clean host filtering. In low-level `iptables`/`nftables`, remember the three core filter chains: `INPUT` (destined TO this host), `OUTPUT` (originating FROM this host), and `FORWARD` (routed THROUGH this host to another network)—and remember rules evaluate TOP-TO-BOTTOM (first match wins, so an early `DROP` blocks a later `ALLOW`!).',
        examples: [
          'firewalld two-step persistence: `firewall-cmd --permanent --add-port=8443/tcp && firewall-cmd --reload` applies the rule both live AND across reboots!',
          'ufw subnet restriction: `ufw allow from 192.168.50.0/24 to any port 3306 proto tcp` opens MySQL strictly to the internal app subnet.',
          'Chain distinction: blocking inbound SSH to the server itself belongs on the `INPUT` chain, whereas blocking routed traffic on a Linux router uses the `FORWARD` chain.',
        ],
        nonExamples: [
          'Running `firewall-cmd --permanent --add-service=http` and testing port 80 immediately WITHOUT running `firewall-cmd --reload` (still blocked!).',
          'Placing a broad `iptables -A INPUT -j DROP` rule BEFORE `ALLOW` port 22/443 rules (appends vs. inserts: `-I` inserts at top, `-A` appends at bottom!).',
        ],
        misconception: 'Candidates constantly forget that `firewall-cmd --permanent` does NOT update the live running firewall until `firewall-cmd --reload` is executed!',
        dataRows: [
          ['firewalld Rules', 'No flag = runtime only · --permanent = disk only (needs --reload!)', 'Forgetting firewall-cmd --reload after adding a --permanent rule'],
          ['ufw Essentials', 'ufw default deny incoming · ufw allow 22/tcp · ufw status numbered', 'Enabling ufw before allowing SSH port 22 on a remote cloud VM'],
          ['Netfilter Chains', 'INPUT (to host) · OUTPUT (from host) · FORWARD (routed through)', 'Putting a server’s inbound web rule on FORWARD instead of INPUT'],
        ],
        retrieval: [
          'Why does port 443 stay blocked immediately after running `firewall-cmd --permanent --add-service=https`?',
          'Which Netfilter chain filters packets routed THROUGH a Linux gateway from one subnet to another?',
        ],
        transfer: 'Always pair `--permanent` with `--reload` in `firewalld`, allow SSH before `ufw enable`, and match `INPUT`/`OUTPUT`/`FORWARD` chains with top-down rule order.',
        check: {
          prompt: 'After running `firewall-cmd --permanent --add-service=https` on a RHEL server, which command activates the new persistent rule in the live running firewall?',
          choices: [
            'firewall-cmd --reload',
            'firewall-cmd --get-zones',
            'ufw status numbered',
            'ip link set eth0 up',
          ],
          answerIndex: 0,
          rationale: 'firewall-cmd --permanent updates only stored configuration files on disk; running firewall-cmd --reload loads those permanent rules into the live runtime firewall.',
        },
      },
      {
        heading: 'Mandatory Access Control (SELinux & AppArmor), auditd & Kernel Hardening',
        keyTerms: ['SELinux Enforcing Permissive Disabled', 'ls -Z and chcon vs semanage', 'restorecon -Rv', 'setsebool -P', 'AppArmor aa-enforce'],
        content: 'Even if discretionary `chmod` permissions allow access, Mandatory Access Control (MAC)—SELinux (RHEL/Fedora) or AppArmor (Ubuntu/Debian/SUSE)—can still block a compromised process! SELinux operates in three modes (`getenforce` / `/etc/selinux/config`): `Enforcing` (blocks AND logs AVC denials), `Permissive` (allows yet logs denials for troubleshooting—toggle live via `setenforce 0`/`1`), and `Disabled` (requires reboot!). Every file and process carries a 4-field SELinux context (`user:role:type:level`, viewed via `ls -Z` and `ps -eZ`), where the TYPE (`httpd_sys_content_t`) drives targeted policy enforcement! CRITICAL PERSISTENCE TRAP: `chcon` changes a file’s context TEMPORARILY (wiped on relabel!), whereas `semanage fcontext -a -t httpd_sys_content_t "/web(/.*)?"` followed by `restorecon -Rv /web` writes a PERMANENT policy rule and relabels cleanly! Toggle SELinux feature switches persistently with `setsebool -P httpd_can_network_connect on` (`-P` persists across reboots!). AppArmor confines programs by FILE PATH profiles (`/etc/apparmor.d/`, managed with `aa-status`, `aa-enforce`, `aa-complain`). Track security events via `auditd` (`auditctl`, `ausearch`, `aureport`).',
        examples: [
          'Classic SELinux `mv` vs. `cp` trap: `mv /root/index.html /var/www/html/` PRESERVES the wrong `admin_home_t` context so Apache gets HTTP 403 -> fix instantly via `restorecon -v /var/www/html/index.html`!',
          'Persistent custom webroot: `semanage fcontext -a -t httpd_sys_content_t "/srv/web(/.*)?" && restorecon -Rv /srv/web`.',
          'SELinux boolean persistence: `setsebool -P httpd_enable_homedirs on` survives reboot, whereas omitting `-P` resets on reboot.',
        ],
        nonExamples: [
          'Using `chcon -t httpd_sys_content_t /srv/web` expecting the label to survive a filesystem relabel (`restorecon`).',
          'Disabling SELinux completely in `/etc/selinux/config` instead of fixing a single mislabeled directory or boolean.',
        ],
        misconception: 'Moving (`mv`) a file from `/tmp` or `/root` into `/var/www/html/` carries over its original SELinux context (`user_tmp_t`/`admin_home_t`), causing Apache 403 errors even when `chmod 644` looks completely fine—`restorecon` fixes it cleanly!',
        dataRows: [
          ['SELinux Modes', 'Enforcing (block+log) · Permissive (allow+log) · Disabled (reboot)', 'Thinking setenforce 0 persists across reboots'],
          ['Context Fixes', 'chcon = temporary · semanage fcontext + restorecon = PERMANENT!', 'Using chcon alone for a custom web directory policy'],
          ['SELinux vs AppArmor', 'SELinux = inode labels (ls -Z, RHEL) · AppArmor = file paths (Ubuntu)', 'Confusing AppArmor path profiles with SELinux context labels'],
        ],
        retrieval: [
          'Why does `mv /root/page.html /var/www/html/` trigger an SELinux Apache denial whereas `cp /root/page.html /var/www/html/` succeeds?',
          'Which two commands permanently assign `httpd_sys_content_t` to a custom `/srv/site` directory?',
        ],
        transfer: 'Check `getenforce` & `ls -Z`, fix moved files with `restorecon`, persist custom paths via `semanage fcontext` + `restorecon` and booleans via `setsebool -P`, and map AppArmor to path profiles.',
        check: {
          prompt: 'Which SELinux command restores the default policy-defined security context on a file that was moved from `/root` into `/var/www/html/`?',
          choices: [
            'restorecon',
            'getenforce mode checker',
            'setenforce permissive toggle',
            'aa-complain profile tool',
          ],
          answerIndex: 0,
          rationale: 'restorecon resets a file’s SELinux label to match the default context rules defined for its destination directory path (/var/www/html -> httpd_sys_content_t).',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Scripting, Containers & Automation (Bash, Streams, Git, Docker & IaC)',
    summary: 'Write Bash scripts with exit codes and loops, transform streams with grep/sed/awk, manage Git workflows, deploy Docker/Podman containers, and automate with Ansible/IaC.',
    sections: [
      {
        heading: 'Bash Shell Scripting: Variables, Quoting, Exit Codes ($?), Conditionals & Loops',
        keyTerms: ['#!/bin/bash shebang', 'single vs double quotes', '$? exit status 0', '&& vs || chaining', 'if/for/while test flags'],
        content: 'Every executable Bash script starts with a shebang (`#!/bin/bash` or `#!/usr/bin/env bash`) and requires execute permission (`chmod +x script.sh`). Understand Bash quoting strictly: Single quotes `\'$USER\'` preserve EVERYTHING literally (no variable expansion!); Double quotes `"$USER"` expand variables and `$(command)` substitutions while preserving spaces cleanly; Backslash `\\` escapes a single character. Master special variables: `$0` (script name), positional args `$1–$9`, `$#` (argument count), `$@` (all args preserving quotes), `$$` (current shell PID), and `$?` (EXIT STATUS of last command—`0` = SUCCESS, non-zero `1–255` = FAILURE; `126` = permission denied, `127` = command not found!). Chain commands with exit logic: `cmd1 && cmd2` runs `cmd2` ONLY if `cmd1` exits `0`; `cmd1 || cmd2` runs `cmd2` ONLY if `cmd1` fails (non-zero!). Master `test` / `[ ... ]` operators: numeric (`-eq`, `-ne`, `-gt`, `-lt`, `-ge`, `-le`), string (`=`, `!=`, `-z` empty, `-n` non-empty), and file checks (`-f` regular file, `-d` directory, `-e` exists, `-r/-w/-x` readable/writable/executable), plus `for`, `while`, and `case` control loops.',
        examples: [
          'Quoting contrast: `NAME=ops; echo "$NAME" \'$NAME\'` prints `ops $NAME`—double quotes expand, single quotes stay literal!',
          'Short-circuit fallback: `grep -q "prod" /etc/hosts || echo "Missing prod entry"` prints the warning ONLY when `grep` returns non-zero (not found).',
          'Numeric vs. string test trap: inside `[ "$count" -gt 10 ]`, use `-gt` for numbers—using `>` inside single brackets redirects output into a file named `10`!',
        ],
        nonExamples: [
          'Writing `COUNT = 5` with spaces around `=` in Bash (Bash tries to run a command named `COUNT`—always write `COUNT=5` with zero spaces!).',
          'Checking `[ "$a" > "$b" ]` inside single brackets instead of `[ "$a" -gt "$b" ]` or `[[ "$a" > "$b" ]]`.',
        ],
        misconception: 'Programmers coming from Python/C often assume `1` means true/success in Bash exit codes; in POSIX/Linux shells, `0` ALWAYS means SUCCESS and any non-zero (`1–255`) means FAILURE!',
        dataRows: [
          ['Bash Quoting', 'Single \'...\' = literal · Double "..." = expands $VAR & $(cmd)', 'Putting spaces around = in variable assignment (X = 5 fails)'],
          ['Exit & Chaining', '$? = 0 success, !=0 fail · && runs on 0 · || runs on fail', 'Assuming exit code 1 means success instead of failure'],
          ['Test Operators', 'Numeric: -eq -gt -lt · File: -f -d -e -x · String: -z (empty)', 'Using > inside single [ ] brackets (creates a redirected file!)'],
        ],
        retrieval: [
          'What exact exit code in `$?` represents success in Bash, and what does exit code `127` signify?',
          'How does `cmd1 && cmd2` differ from `cmd1 || cmd2` when `cmd1` fails?',
        ],
        transfer: 'Remember `0` = success, no spaces around `=`, single quotes = literal / double = expand, `-gt`/`-eq` for numbers, and `&&` (on success) vs. `||` (on failure).',
        check: {
          prompt: 'In a Bash script, which special variable stores the numeric exit status of the most recently executed foreground command?',
          choices: [
            '$?',
            '$# total argument counter',
            '$$ current shell process ID',
            '$0 invoked script filename',
          ],
          answerIndex: 0,
          rationale: 'Bash automatically updates $? after every command with its numeric exit status (0 for success, 1–255 for errors such as 127 command not found).',
        },
      },
      {
        heading: 'Text Stream Processing (grep, sed, awk, cut, sort, uniq, xargs) & Redirection',
        keyTerms: ['stdin 0 stdout 1 stderr 2', '2>&1 and tee', 'grep -E -i -v -r', 'sed s/old/new/g -i', 'awk -F field extraction'],
        content: 'Linux pipelines chain small single-purpose utilities across standard file descriptors: `0` = STDIN, `1` = STDOUT, `2` = STDERR. Master redirection: `>` overwrites stdout, `>>` appends stdout, `2>` redirects stderr, `&>` or `> out.log 2>&1` merges BOTH stdout and stderr into one file (order matters—`2>&1` goes AFTER `> file`!), `tee file` splits stdout simultaneously to screen AND file, and `2>/dev/null` silences errors cleanly. Master the core text-processing toolkit: `grep` searches regex patterns (`-i` ignore case, `-v` invert/exclude, `-r` recursive, `-E` extended regex, `-c` count); `sed` edits streams (`sed \'s/old/new/g\'` replaces all occurrences per line; `-i` edits file in place); `awk` processes delimited columns (`awk -F: \'{print $1, $3}\' /etc/passwd` prints username and UID!); `cut -d, -f2` extracts fixed CSV columns; `sort | uniq -c` counts unique lines (`uniq` ONLY collapses ADJACENT duplicates, so ALWAYS `sort` before `uniq`!); and `xargs` converts piped lines into command arguments (`find . -name "*.log" -print0 | xargs -0 rm`).',
        examples: [
          'Merging output streams: `backup.sh > /var/log/bak.log 2>&1` captures BOTH normal output and error messages into `/var/log/bak.log`.',
          'Sort before uniq: `cut -d" " -f1 access.log | sort | uniq -c | sort -nr | head -5` lists the top 5 client IPs cleanly!',
          'Awk filtering: `awk -F: \'$3 >= 1000 {print $1}\' /etc/passwd` lists every regular user account with UID >= 1000.',
        ],
        nonExamples: [
          'Running `uniq access.log` WITHOUT sorting first (misses duplicate IPs separated by other lines!).',
          'Writing `cmd 2>&1 > output.log` expecting stderr to enter `output.log` (reversing order sends stderr to the terminal instead!).',
        ],
        misconception: 'Students constantly forget that `uniq` removes ONLY consecutive adjacent duplicates—you MUST pipe through `sort | uniq` to deduplicate an unsorted log file!',
        dataRows: [
          ['Redirection FDs', '0=stdin · 1=stdout · 2=stderr · >file 2>&1 merges both · tee splits', 'Writing 2>&1 BEFORE >file so stderr escapes to screen'],
          ['grep / sed / awk', 'grep -v (exclude) · sed s/a/b/g (global) · awk -F: \'{print $1}\'', 'Omitting g flag in sed and replacing only the 1st match/line'],
          ['sort | uniq', 'Always sort BEFORE uniq -c; xargs passes stdin as command args', 'Running uniq on an unsorted log expecting full deduplication'],
        ],
        retrieval: [
          'Why must you pipe an unsorted log file through `sort` before running `uniq -c`?',
          'What does `awk -F: \'{print $1, $7}\' /etc/passwd` output from each line of `/etc/passwd`?',
        ],
        transfer: 'Pin FDs `0/1/2` (`>file 2>&1`), `sort | uniq -c`, `grep -iv`, `sed s/old/new/g`, and `awk -F` for column parsing.',
        check: {
          prompt: 'Which redirection syntax captures BOTH standard output (FD 1) and standard error (FD 2) from `backup.sh` into `/var/log/backup.log`?',
          choices: [
            'backup.sh > /var/log/backup.log 2>&1',
            'backup.sh 2>&1 > /var/log/backup.log',
            'backup.sh 1< /var/log/backup.log 0>&2',
            'backup.sh | /var/log/backup.log 2>0',
          ],
          answerIndex: 0,
          rationale: 'Redirecting stdout to the file first (> file) and then pointing stderr to stdout (2>&1) directs both file descriptors cleanly into /var/log/backup.log.',
        },
      },
      {
        heading: 'Git Version Control: Branching, Merge vs. Rebase, Reset vs. Revert & Stash',
        keyTerms: ['git add commit push pull', 'merge vs rebase', 'reset vs revert', 'git stash and cherry-pick', '.gitignore'],
        content: 'Git tracks infrastructure scripts, Dockerfiles, and Ansible playbooks across three local zones: Working Directory -> Staging Area (`git add`) -> Local Repository (`git commit`) -> Remote (`git push` / `git fetch` / `git pull` = fetch + merge). Isolate changes on branches (`git checkout -b feat` or `git switch -c feat`) and integrate via `git merge` (preserves branch history with a merge commit or fast-forward) versus `git rebase` (replays commits linearly atop a new base—NEVER rebase commits already pushed to a shared public branch!). Master undo safety: `git revert <hash>` creates a NEW inverse commit that safely undoes an old change WITHOUT rewriting shared history; `git reset --soft` moves HEAD keeping staged changes, `--mixed` (default) unstages changes, and `--hard` DESTROYS uncommitted local edits! Use `git stash` to temporarily shelve dirty working changes when switching branches, `git cherry-pick <hash>` to copy one specific commit onto another branch, and `.gitignore` to prevent secrets, `.env` keys, and build logs from entering Git.',
        examples: [
          'Safe shared-branch undo: if a bad Ansible commit was already pushed to `main`, run `git revert <commit>` rather than `git reset --hard` + force-push!',
          'Fetch vs. Pull: `git fetch` downloads remote commits into tracking branches (`origin/main`) safely without altering your local working files; `git pull` fetches AND immediately merges.',
          'Quick branch switch: run `git stash`, switch to `hotfix`, fix the bug, return, and run `git stash pop` to resume your draft work.',
        ],
        nonExamples: [
          'Running `git rebase` on a shared `main` branch already pulled by five teammates (rewrites commit SHAs and breaks teammates’ history!).',
          'Adding `.env` to `.gitignore` AFTER it was already committed without running `git rm --cached .env`.',
        ],
        misconception: 'Beginners confuse `git reset` with `git revert`; remember `revert` is SAFE for shared pushed branches (adds a new undo commit), whereas `reset --hard` rewrites local history and discards working changes.',
        dataRows: [
          ['Fetch vs Pull', 'git fetch = download only · git pull = fetch + merge/rebase', 'Assuming git fetch modifies your active local working files'],
          ['Merge vs Rebase', 'merge = preserves branch topology · rebase = linear (local only!)', 'Rebasing shared commits already pushed to a team branch'],
          ['Revert vs Reset', 'revert = new safe undo commit · reset --hard = destructive rewind', 'Using git reset --hard to undo a commit on shared main'],
        ],
        retrieval: [
          'Why is `git revert` safer than `git reset --hard` for undoing a commit already pushed to a shared `main` branch?',
          'How does `git fetch` differ from `git pull`?',
        ],
        transfer: 'Use `revert` on shared branches, never `rebase` public commits, use `fetch` to inspect safely before merging, and `stash` dirty trees before switching.',
        check: {
          prompt: 'Which Git command safely undoes a faulty commit that has already been pushed to a shared team branch by recording a brand-new inverse commit?',
          choices: [
            'git revert',
            'git reset --hard local wipe',
            'git stash temporary shelve',
            'git rebase history rewrite',
          ],
          answerIndex: 0,
          rationale: 'git revert preserves public commit history by appending a new commit that reverses the targeted changes cleanly without requiring a destructive force-push.',
        },
      },
      {
        heading: 'Containers (Docker/Podman CLI, Dockerfiles, Volumes, Networks & Kubernetes)',
        keyTerms: ['containers vs VMs', 'Dockerfile FROM COPY RUN CMD', 'docker run -d -p -v', 'rootless Podman', 'Kubernetes Pod Deployment Service'],
        content: 'Unlike Virtual Machines (which virtualize an entire guest OS kernel via a hypervisor), Linux Containers share the HOST OS Linux kernel while isolating processes using kernel Namespaces (PID, net, mnt, ipc, uts, user) and limiting CPU/RAM via Control Groups (`cgroups`)! Both Docker and daemonless/rootless Podman run OCI-compliant images with nearly identical CLI syntax: `docker build -t app:1.0 .`, `docker run -d --name web -p 8080:80 -v data_vol:/var/lib/app nginx` (CRITICAL PORT ORDER: `-p HOST_PORT:CONTAINER_PORT`—so `-p 8080:80` exposes container port 80 on host port 8080!), `docker ps -a`, `docker logs web`, and `docker exec -it web /bin/bash`. Write lean Dockerfiles: `FROM` (base image), `WORKDIR`, `COPY` (local files only; preferred over `ADD`), `RUN` (executes at BUILD time creating layers), `EXPOSE` (documentation metadata), `ENV`, and `CMD` (default RUNTIME command—overridable) vs. `ENTRYPOINT` (fixed executable). Persist stateful data beyond ephemeral container deletion using named Volumes (`-v vol:/path`) or Bind Mounts (`-v /host:/container:Z` for SELinux!). Understand basic Kubernetes orchestration: Pod (smallest deployable unit of 1+ containers), Deployment (desired replica count & rolling updates), Service (stable network endpoint/load balancer), and ConfigMap/Secret.',
        examples: [
          'Port mapping order: `podman run -d -p 8443:443 nginx` maps host port `8443` -> container port `443` (always `Host:Container`!).',
          'RUN vs. CMD timing: `RUN apt-get install -y curl` executes once while BUILDING the image; `CMD ["nginx", "-g", "daemon off;"]` executes every time a container STARTS.',
          'Rootless Podman edge: Podman requires no privileged root background daemon and supports `:Z` volume relabeling cleanly under SELinux.',
        ],
        nonExamples: [
          'Writing database files strictly inside the container’s ephemeral writable layer without a mounted Volume (all data vanishes when the container is removed!).',
          'Reversing `-p 80:8080` when trying to map host port 8080 to an app listening on container port 80.',
        ],
        misconception: 'Test-takers frequently reverse `-p HOST:CONTAINER` port syntax and confuse `RUN` (build-time layer creation) with `CMD` (runtime container startup command).',
        dataRows: [
          ['Kernel Isolation', 'Namespaces (PID/net/mnt view) + cgroups (CPU/RAM limits); shared kernel', 'Thinking containers each boot their own separate guest OS kernel'],
          ['Docker/Podman CLI', '-p HOST:CONTAINER · -v vol:/path · exec -it (live shell) · logs', 'Reversing -p port order or storing DB state without a Volume'],
          ['Dockerfile Verbs', 'RUN = build-time · CMD = default runtime · COPY over ADD', 'Putting container startup daemons inside RUN instead of CMD'],
        ],
        retrieval: [
          'What two Linux kernel features isolate container processes and cap container CPU/RAM usage?',
          'In `docker run -d -p 9090:80 nginx`, which port is opened on the Linux host versus inside the container?',
        ],
        transfer: 'Anchor Namespaces (isolation) + cgroups (resource limits), `-p HOST:CONTAINER`, named Volumes for persistence, and `RUN` (build) vs. `CMD` (start).',
        check: {
          prompt: 'Which two native Linux kernel mechanisms provide container process/network isolation and hardware CPU/memory resource limits respectively?',
          choices: [
            'Namespaces and cgroups',
            'Hypervisors and virtual BIOS',
            'Swap partitions and cron jobs',
            'GRUB2 stages and fstab UUIDs',
          ],
          answerIndex: 0,
          rationale: 'Linux containers rely on kernel namespaces to isolate views of PIDs, mounts, and networks, and control groups (cgroups) to enforce CPU, memory, and I/O limits.',
        },
      },
      {
        heading: 'Infrastructure as Code & Automation (Ansible, Cloud-Init, YAML/JSON & CI/CD)',
        keyTerms: ['declarative IaC', 'Ansible agentless SSH', 'idempotency', 'inventory playbook YAML', 'cloud-init bootstrap'],
        content: 'Infrastructure as Code (IaC) replaces brittle manual server setup with version-controlled, repeatable definitions (Terraform provisions cloud infrastructure; Ansible, Puppet, and Chef configure OS packages and services). CompTIA Linux+ emphasizes **Ansible**: agentless architecture pushing configurations strictly over standard SSH (requiring only Python on managed nodes!), organized into an **Inventory** file (grouping hosts like `[webservers]`) and human-readable YAML **Playbooks** invoking **Idempotent** modules (`apt`, `dnf`, `service`, `copy`, `template`, `user`). **Idempotency** means running the exact same playbook once or ten times yields the exact same desired state (`changed=0` on repeat runs, making zero unintended duplicate edits!). Know **Cloud-Init** (`/etc/cloud/`, user-data YAML) for automating first-boot cloud VM provisioning (creating SSH keys, setting hostnames, installing baseline packages) and **CI/CD Pipelines** (Continuous Integration automates lint/build/unit-test on every Git commit; Continuous Delivery/Deployment automates staged rollout). Master YAML rules strictly: indentation uses SPACES ONLY (never tabs!), `key: value` maps, and `- item` lists.',
        examples: [
          'Idempotency check: running an Ansible task `ansible.builtin.package: name=nginx state=present` twice installs nginx on Run 1 (`changed=1`) and reports `ok / changed=0` on Run 2.',
          'Agentless advantage: unlike Puppet/Chef agents, Ansible needs zero background agent daemon installed on managed Linux servers—just SSH access + Python.',
          'Cloud-Init bootstrap: passing a `#cloud-config` YAML payload at VM launch automatically configures `ssh_authorized_keys` and updates packages on Boot #1.',
        ],
        nonExamples: [
          'Using TAB characters to indent YAML lines inside an Ansible playbook (causes immediate YAML parser syntax failure!).',
          'Writing a non-idempotent shell task `echo "export ENV=prod" >> /etc/profile` inside a playbook without `lineinfile` (appends duplicate lines on every single run!).',
        ],
        misconception: 'Beginners sometimes confuse IaC provisioning tools (Terraform creating cloud VPCs/VMs) with Configuration Management (Ansible configuring packages/files inside Linux OS) or forget that YAML forbids TAB indentation.',
        dataRows: [
          ['Ansible Core', 'Agentless over SSH + Python · Inventory + YAML Playbooks · Idempotent', 'Thinking Ansible requires installing a special root agent daemon'],
          ['Idempotency', 'Repeat runs converge to exact desired state (changed=0 on Run 2)', 'Appending lines blindly via shell >> instead of lineinfile'],
          ['Cloud-Init & YAML', 'cloud-init bootstraps first-boot VMs · YAML uses SPACES only (no tabs)', 'Indenting Ansible YAML playbooks with Tab characters'],
        ],
        retrieval: [
          'What does "idempotency" mean when running an Ansible playbook multiple times against the same Linux server?',
          'How does Ansible connect to managed Linux nodes without installing a proprietary agent daemon?',
        ],
        transfer: 'Anchor Ansible = agentless SSH + YAML (spaces only!) + idempotency, Cloud-Init = first-boot VM bootstrap, and Terraform = infrastructure provisioning.',
        check: {
          prompt: 'Which foundational property of Ansible configuration modules guarantees that applying the same playbook repeatedly converges on the exact same system state without duplicate side effects?',
          choices: [
            'Idempotency',
            'Polymorphism in object code',
            'Fragmentation of disk blocks',
            'Virtualization via hypervisor',
          ],
          answerIndex: 0,
          rationale: 'Idempotent modules inspect current state first and apply changes only when drift exists, so running the playbook repeatedly produces the identical target state safely.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Troubleshooting (Storage/Inodes, CPU/OOM, Network, Boot & SELinux)',
    summary: 'Diagnose inode exhaustion and read-only mounts, CPU/RAM/OOM/zombie issues, DNS/routing/firewall drops, systemd/journalctl/GRUB2 boot errors, and SELinux/PAM/ldd lockouts.',
    sections: [
      {
        heading: 'Storage & Disk Triage (Inode Exhaustion df -i, du, iostat, fsck & Read-Only Mounts)',
        keyTerms: ['df -h vs df -i inodes', 'du -sh disk usage', 'iostat and iotop', 'fsck unmounted only', 'remount rw / read-only FS'],
        content: 'Classic Linux+ storage mystery: a web server throws `"No space left on device"`, yet `df -h` shows **45% free disk space**! What happened? **INODE EXHAUSTION!** Run `df -i`—every single file (even a 0-byte session/mail file) consumes 1 inode, and once `IUse%` hits `100%`, zero new files can be created until you locate and purge the directory holding millions of tiny files (or recreate with more inodes!). A second classic mystery: `df -h` shows 100% full, yet `du -sh /*` accounts for only 30% -> a running process is still holding an open file descriptor to a **DELETED** giant log file (`lsof +L1` finds deleted-but-open files; restart that daemon or truncate instead of `rm` to free the disk blocks!). Diagnose disk I/O bottlenecks using `iostat -xz 1` (`%util`, `await`) and `iotop` (per-process I/O). Repair corrupted filesystems ONLY while UNMOUNTED (`umount /dev/sdb1 && fsck /dev/sdb1` for ext4; `xfs_repair` for XFS—never run `fsck` on a mounted rw volume!). When kernel I/O errors force a filesystem read-only (`ro`), check `dmesg` / `smartctl -H` for failing hardware.',
        examples: [
          'Inode outage check: `df -h` shows 50 GB free, `df -i` shows `IUse% = 100%` on `/var` -> clear stale tiny files in `/var/spool/` or `/var/lib/php/sessions/`.',
          'Deleted-open file leak: `lsof +L1` reveals `java` holding a deleted 40 GB `app.log (deleted)` -> restart `java` (or use `truncate -s 0` next time) to reclaim 40 GB immediately!',
          'Safe filesystem check: unmount `/data` first, then run `fsck -y /dev/vg0/lv_data` (or boot rescue/initramfs for root `/`).',
        ],
        nonExamples: [
          'Running `fsck -y /dev/sda2` on an actively mounted read-write filesystem (causes severe filesystem corruption!).',
          'Deleting a giant 30 GB active log file with `rm` without restarting or signaling (`SIGHUP`) the logging daemon (space stays consumed until closed!).',
        ],
        misconception: 'Admins routinely panic when `df -h` and `du -sh` disagree or when "No space left" happens with 40% free space; check `df -i` (100% inodes) and `lsof +L1` (deleted open files) immediately!',
        dataRows: [
          ['Inode Exhaustion', 'df -h has free GB, yet df -i = 100% -> millions of tiny files', 'Adding a bigger disk instead of checking df -i inode saturation'],
          ['df vs du Mismatch', 'lsof +L1 finds deleted giant file still held open by a daemon', 'Using rm on an active log instead of truncate -s 0 or logrotate'],
          ['fsck & I/O Triage', 'Unmount BEFORE fsck / xfs_repair · iostat/iotop find I/O wait', 'Running fsck on a live mounted read-write root partition'],
        ],
        retrieval: [
          'If `df -h` shows 60% free space yet creating a 1-byte file fails with "No space left on device," what command diagnoses the root cause?',
          'Why can `df -h` still report 100% disk full immediately after you `rm` a 50 GB active application log file?',
        ],
        transfer: 'Pair `df -h` + `df -i` (inodes) + `lsof +L1` (deleted open files), check `iostat`/`iotop` for I/O bottlenecks, and ALWAYS unmount before `fsck`.',
        check: {
          prompt: 'A server reports "No space left on device" when creating a new file even though `df -h` shows 40% free disk capacity. Which command immediately checks for inode exhaustion?',
          choices: [
            'df -i',
            'free -m memory check',
            'lsmod module listing',
            'ip route table dump',
          ],
          answerIndex: 0,
          rationale: 'df -i reports inode counts and usage percentages per mounted filesystem; when IUse% reaches 100%, no new files can be created regardless of remaining free disk blocks.',
        },
      },
      {
        heading: 'CPU Load, Memory/Swap, OOM Killer, lsof & Zombie Process Triage',
        keyTerms: ['load average vs CPU cores', 'free -h available vs free', 'OOM killer dmesg', 'zombie Z state parent PID', 'vmstat and top/htop'],
        content: 'Interpret Linux performance metrics accurately! **Load Average** (`uptime` / `top` shows 1-, 5-, and 15-minute averages) measures runnable + uninterruptible-I/O processes: on a 4-core CPU, a load average of `4.0` = 100% saturation, whereas `8.0` = 200% overloaded (wait queue)! On Memory (`free -h`), DO NOT panic if the `free` column looks tiny—Linux aggressively uses spare RAM for disk `buff/cache` and reclaims it instantly; ALWAYS inspect the **`available`** column! High swap-in/swap-out (`si`/`so` in `vmstat 1`) signals **thrashing** (severe RAM starvation). When RAM + Swap completely exhaust, the kernel **OOM Killer** terminates high-memory processes (confirm via `dmesg -T | grep -i oom` or `journalctl -k`). Inspect process states in `ps aux`: `R` (running), `S` (sleeping), `D` (uninterruptible I/O sleep—cannot be killed until I/O resolves!), `T` (stopped), and **`Z` (Zombie / defunct)**—a dead child whose parent never reaped its exit status! CRITICAL ZOMBIE TRAP: `kill -9` on a Zombie PID does NOTHING because it is already dead—identify its Parent PID (`ps -o pid,ppid,stat,cmd`) and signal/restart the **PARENT** process!',
        examples: [
          'Load interpretation: a 2-core VM showing load average `5.20, 4.90, 4.60` is over 250% saturated—check `top` (`%us` CPU vs `%wa` disk I/O wait!).',
          'Zombie cleanup: `ps aux | grep Z` shows PID 8120 `<defunct>` with PPID 4102 -> send `SIGCHLD` or restart parent PID `4102` (never waste time running `kill -9 8120`!).',
          'Port/file owner lookup: `lsof -i :8080` or `lsof /mnt/usb` shows which process blocks unmounting `/mnt/usb` ("target is busy").',
        ],
        nonExamples: [
          'Running `kill -9 <zombie_pid>` expecting a `<defunct>` zombie entry to disappear from `ps`.',
          'Rebooting a healthy Linux server simply because `free -h` shows low `free` RAM while `buff/cache` and `available` are huge.',
        ],
        misconception: 'Two huge Linux+ traps: (1) thinking low `free` RAM in `free -h` means a memory leak (check `available`, since Linux caches disk in RAM!); (2) trying to `kill -9` a Zombie process instead of signaling/restarting its Parent PID!',
        dataRows: [
          ['Load & Memory', 'Compare load avg to CPU core count · Check `available` in `free -h`', 'Panicking over low `free` RAM when `buff/cache` is reclaimable'],
          ['OOM & Thrashing', 'vmstat si/so spikes = swap thrashing · dmesg shows OOM Killer', 'Ignoring kernel OOM logs when a database process vanishes'],
          ['Zombie (Z) State', 'Already dead! Signal/restart PARENT PID (ppid); kill -9 on Z fails', 'Running kill -9 repeatedly on a <defunct> zombie PID'],
        ],
        retrieval: [
          'Why does running `kill -9` directly against a Zombie (`Z` / `<defunct>`) process fail to remove it from the process table?',
          'Which column of `free -h` accurately estimates how much RAM can be allocated to new applications without swapping?',
        ],
        transfer: 'Compare load vs. core count, read `available` in `free -h`, check `dmesg` for OOM Killer, trace `lsof` for busy mounts, and reap Zombies via their PARENT PID.',
        check: {
          prompt: 'An administrator finds several `<defunct>` zombie (`Z`) processes in `ps aux` that ignore `kill -9`. What is the correct way to clear these zombie entries?',
          choices: [
            'Signal or restart their parent process',
            'Run kill -15 three times on each zombie',
            'Set nice -20 on every zombie PID',
            'Run fsck directly on /proc directory',
          ],
          answerIndex: 0,
          rationale: 'A zombie process has already terminated and only remains in the process table awaiting exit-status collection; signaling or restarting its parent process (PPID) clears the entry.',
        },
      },
      {
        heading: 'Network, DNS & Firewall Diagnostics (ping, traceroute, dig, ss, tcpdump, curl)',
        keyTerms: ['OSI bottom-up triage', 'dig and host DNS', 'ss -tulnp vs firewall', 'tcpdump packet capture', 'curl -Iv HTTP/TLS'],
        content: 'Troubleshoot Linux connectivity systematically from local interface outward: (1) Link & IP (`ip -br link`, `ip -br addr` — is interface `UP`, correct subnet mask?); (2) Local Gateway & Routing (`ip route`, `ping <gateway>`, `ip neigh` ARP table); (3) Path & Drops (`traceroute` / `mtr` pinpoints exact hop latency or loss); (4) DNS Resolution (`dig @8.8.8.8 example.com`, `resolvectl status`, check `/etc/hosts` & `/etc/nsswitch.conf`—if `ping 8.8.8.8` works yet `ping example.com` fails, it is strictly a **DNS** fault!); (5) Service Listening & Host Firewall (`ss -tulnp` checks whether daemon binds `127.0.0.1` loopback-only vs. `0.0.0.0` all interfaces! Then verify `firewall-cmd --list-all` / `nft list ruleset`!); (6) Live Packet & App Verification (`tcpdump -i eth0 port 443 -nn` inspects live SYN/RST/drops on the wire; `curl -Iv https://site` verifies HTTP status codes and TLS certificate expiry/CN!).',
        examples: [
          'Loopback bind trap: `curl localhost:8080` works locally yet remote users get "Connection refused" -> `ss -tulnp` shows app listening on `127.0.0.1:8080` instead of `0.0.0.0:8080`!',
          'DNS vs. Routing split: `ping 1.1.1.1` succeeds with 12ms latency while `curl https://example.com` fails with "Could not resolve host" -> check `/etc/resolv.conf` and UDP/TCP port 53.',
          'Packet-level proof: `tcpdump -i ens192 -nn tcp port 5432` confirms whether client SYN packets even reach the PostgreSQL host or get dropped upstream by a cloud security group.',
        ],
        nonExamples: [
          'Assuming a firewall is blocking port 8080 without first checking `ss -tulnp` to verify the web daemon is actually running and bound to `0.0.0.0`!',
          'Ignoring a `Connection refused` (TCP RST = reachable host, no service listening!) vs. `Connection timed out` (packets silently dropped by firewall/routing!).',
        ],
        misconception: 'Distinguish the two gold-standard TCP error clues immediately: **`Connection refused`** (fast TCP RST) means packets REACHED the server yet no process is listening on that IP:port; **`Connection timed out`** means a firewall or broken route is silently DROPPING packets!',
        dataRows: [
          ['Refused vs Timeout', 'Refused (RST) = daemon down or bound 127.0.0.1 · Timeout = firewall drop', 'Blaming an upstream firewall when the local daemon isn’t listening'],
          ['DNS Isolation', 'ping IP works + hostname fails -> /etc/resolv.conf & dig @dns', 'Rebuilding kernel routes when only DNS resolution is broken'],
          ['Wire & App Checks', 'ss -tulnp (bind addr) · tcpdump -nn (packets) · curl -Iv (TLS/HTTP)', 'Skipping loopback vs 0.0.0.0 bind check in ss -tulnp'],
        ],
        retrieval: [
          'What is the diagnostic difference between a fast `Connection refused` error and a hanging `Connection timed out` error?',
          'Why can a web app respond to `curl http://127.0.0.1:8080` locally yet refuse connections from another machine even with port 8080 open in `firewalld`?',
        ],
        transfer: 'Walk the stack cleanly (`ip a` -> `ip r` -> `ping IP` -> `dig` -> `ss -tulnp` bind check -> `firewall-cmd` -> `tcpdump`/`curl -Iv`) and decode Refused vs. Timeout.',
        check: {
          prompt: 'A Linux host can ping `8.8.8.8` with zero packet loss, yet `curl https://updates.example.org` immediately fails with "Could not resolve host." Which subsystem is failing?',
          choices: [
            'DNS name resolution',
            'Physical Ethernet cable link',
            'Default IPv4 gateway route',
            'Local swap memory allocation',
          ],
          answerIndex: 0,
          rationale: 'Successful ICMP pings to an external IP prove link, local IP, and default routing work cleanly; failure to translate a hostname points directly to DNS configuration or reachability.',
        },
      },
      {
        heading: 'Boot Recovery, systemd Failed Units & Log Triage (journalctl, dmesg, rsyslog)',
        keyTerms: ['systemctl --failed', 'journalctl -u -p -b -f', 'dmesg kernel ring', 'rd.break root reset', 'rescue vs emergency target'],
        content: 'When a Linux server fails to boot or a daemon crashes, read structured logs before guessing! Use `systemctl --failed` and `systemctl status nginx -l` to see exact exit codes and recent errors. Query the binary systemd journal via `journalctl`: `-u nginx` (filter by service unit), `-p err` (severity priority errors & higher), `-b` (current boot; `-b -1` PREVIOUS crashed boot—requires persistent `/var/log/journal`!), `--since "1 hour ago"`, `-f` (follow live), and `-k` (kernel messages, alongside `dmesg -T`). Traditional text logs live in `/var/log/` (`syslog` or `messages`, `auth.log` or `secure`, managed by `rsyslog` and rotated by `logrotate` so logs never fill `/var`). For boot failures: if a bad `/etc/fstab` entry drops the system into `emergency.target`, remount root read-write (`mount -o remount,rw /`), fix `/etc/fstab`, and `systemctl reboot`! To recover a lost `root` password from the GRUB2 boot menu: press `e` -> append `rd.break` (RHEL) or `init=/bin/bash` (Debian) to the `linux` kernel line -> `Ctrl+X` -> `mount -o remount,rw /sysroot` -> `chroot /sysroot` -> `passwd root` -> **`touch /.autorelabel`** (CRITICAL on SELinux hosts so `/etc/shadow` gets relabeled!) -> reboot!',
        examples: [
          'Previous-boot crash audit: `journalctl -b -1 -p err` immediately surfaces fatal errors right before yesterday’s unexpected kernel panic or power loss.',
          'Lost root password SELinux rule: omitting `touch /.autorelabel` after `passwd` inside `rd.break` leaves `/etc/shadow` mislabeled so SELinux blocks ALL logins on reboot!',
          'Emergency fstab repair: after an invalid UUID stalls boot, enter root password in Emergency Mode, run `mount -o remount,rw /`, comment out the broken `/etc/fstab` line, test `mount -a`, and reboot.',
        ],
        nonExamples: [
          'Running `passwd root` inside `rd.break` on a RHEL server and rebooting WITHOUT `touch /.autorelabel` (locks out every user via SELinux!).',
          'Running `journalctl -b -1` without persistent `/var/log/journal/` storage configured (volatile `/run/log/journal` vanishes on reboot!).',
        ],
        misconception: 'The #1 Linux+ boot-recovery trap is forgetting **`touch /.autorelabel`** after resetting the root password via `rd.break` on an SELinux-enabled system—without it, `/etc/shadow` gets the wrong SELinux context and login fails!',
        dataRows: [
          ['journalctl Flags', '-u unit · -p err · -b -1 (prev boot) · -f (follow) · -k (kernel)', 'Expecting -b -1 logs without persistent /var/log/journal'],
          ['Boot Recovery', 'Bad fstab -> emergency -> mount -o remount,rw / · rd.break = root reset', 'Forgetting touch /.autorelabel after rd.break root password reset'],
          ['Log Rotation', '/var/log/secure (RHEL) · /var/log/auth.log (Debian) · logrotate', 'Letting unrotated logs fill /var to 100% and crash daemons'],
        ],
        retrieval: [
          'Why is running `touch /.autorelabel` mandatory after resetting the root password via `rd.break` on an SELinux-enforcing server?',
          'Which `journalctl` command shows all error-level messages from the PREVIOUS boot?',
        ],
        transfer: 'Triage services via `systemctl --failed` + `journalctl -u <svc> -p err -b`, remount `/` rw for bad `fstab`, and NEVER skip `touch /.autorelabel` after `rd.break`.',
        check: {
          prompt: 'After resetting a forgotten root password inside `chroot /sysroot` via GRUB2 `rd.break` on an SELinux-enforcing RHEL host, what critical step prevents SELinux from blocking subsequent logins?',
          choices: [
            'touch /.autorelabel',
            'chmod 777 /etc/shadow',
            'rm -rf /boot/grub2',
            'systemctl mask sshd',
          ],
          answerIndex: 0,
          rationale: 'Modifying /etc/shadow inside rd.break without loaded SELinux policy strips its shadow_t context; creating /.autorelabel triggers automatic SELinux relabeling on the next boot.',
        },
      },
      {
        heading: 'Access Lockouts, SELinux Denials (ausearch/sealert), PAM & Shared Libraries (ldd)',
        keyTerms: ['ausearch -m avc', 'sealert -a audit.log', 'semanage port -a', 'ldd missing shared lib', 'faillock --reset'],
        content: 'When a Linux user or service gets `"Permission denied"` even though `chmod` and `chown` look completely open, diagnose all four remaining layers systematically: (1) **Directory Execute (`x`) Bit**: traversing into ANY directory requires `x` permission on EVERY parent directory along the path (without `x`, even `r` cannot `cd` or read files inside!); (2) **SELinux AVC Denials**: check `ausearch -m avc -ts recent` or `sealert -a /var/log/audit/audit.log`—common culprits include mislabeled web content (fix: `restorecon`), blocked network ports (e.g., running Apache on non-standard port `8081` requires `semanage port -a -t http_port_t -p tcp 8081`!), or disabled booleans (`setsebool -P`); (3) **Account / PAM Lockouts**: check `passwd -S user` (`L` = locked!), `chage -l user` (expired!), `/etc/nologin` (blocks all non-root logins!), or `faillock --user alice` (failed-attempt lockout—clear via `faillock --user alice --reset`!); (4) **Missing Shared Libraries**: if a binary fails with `"error while loading shared libraries: libfoo.so.2: cannot open shared object file"`, run **`ldd /path/to/binary`** to identify exact `not found` `.so` dependencies, install the missing library or add its path to `/etc/ld.so.conf.d/`, and rebuild the linker cache with **`ldconfig`**!',
        examples: [
          'Non-standard Apache port SELinux fix: `httpd` refuses to bind TCP `8088` even with `firewalld` open -> `ausearch -m avc` reveals port denial -> `semanage port -a -t http_port_t -p tcp 8088`!',
          'Shared-library triage: `ldd /usr/local/bin/reportgen` outputs `libpq.so.5 => not found` -> install `libpq` package and run `ldconfig`!',
          'PAM brute-force lockout: user enters wrong password 5 times and gets locked out -> inspect `faillock --user bob` and unlock cleanly with `faillock --user bob --reset`.',
        ],
        nonExamples: [
          'Running `chmod 777` recursively on `/var/www` when the actual blocker is an SELinux `http_port_t` or `httpd_sys_content_t` AVC denial!',
          'Forgetting that `/etc/nologin` blocks ALL regular user SSH logins even when passwords and keys are valid.',
        ],
        misconception: 'When Apache fails to start on a custom port like `8088`, admins blame `firewalld`—yet `firewalld` never stops a local daemon from BINDING a port; **SELinux** (`semanage port -a -t http_port_t`) or a port collision (`ss -tulnp`) does!',
        dataRows: [
          ['SELinux Diagnostics', 'ausearch -m avc · sealert · semanage port -a -t http_port_t', 'Blaming firewalld when httpd cannot even bind a custom port'],
          ['Account Lockouts', 'passwd -S · chage -l · faillock --reset · check /etc/nologin', 'Ignoring /etc/nologin when every non-root login fails at once'],
          ['Shared Libraries', 'ldd /bin/app (lists missing .so) · /etc/ld.so.conf.d/ + ldconfig', 'Recompiling the kernel instead of running ldd and ldconfig'],
        ],
        retrieval: [
          'Which command lists all shared library (`.so`) dependencies of an executable and highlights any missing libraries?',
          'If Apache refuses to start after changing its listening port from `80` to `8081` on an SELinux-enforcing server, which `semanage` command resolves it?',
        ],
        transfer: 'Verify parent dir `x` bits, inspect SELinux via `ausearch -m avc` + `semanage port`/`restorecon`, clear lockouts via `faillock --reset`/`/etc/nologin`, and trace `.so` errors with `ldd` + `ldconfig`.',
        check: {
          prompt: 'A compiled Linux application exits immediately with "cannot open shared object file." Which command inspects the binary to identify the missing `.so` library dependencies?',
          choices: [
            'ldd',
            'df -i inode counter',
            'ausearch AVC query',
            'chage account viewer',
          ],
          answerIndex: 0,
          rationale: 'ldd prints the shared object (.so) libraries required by an executable and explicitly flags any unresolved libraries as "not found" so you can install them or update ldconfig.',
        },
      },
    ],
  },
];

function buildLinuxPlusDiagrams() {
  return [
    {
      id: 'lx-diag-01-boot-lvm-systemd',
      title: 'Linux Boot Sequence, LVM/RAID Storage Stack & systemd/Cron Scheduling',
      chapterId: 'lx-ch-01',
      unitId: 'linux-d1-system-mgmt',
      caption: 'Visual architecture tracing UEFI -> GRUB2 -> Kernel/initramfs -> systemd alongside LVM (PV->VG->LV), RAID usable math, nice priorities, and 5-field cron schedules.',
      altText: 'Diagram depicting the Linux boot sequence from UEFI and GRUB2 through kernel initramfs to PID 1 systemd, paired with LVM PV-VG-LV layering, RAID 0/1/5/6/10 formulas, nice priority range -20 to +19, and cron 5-field syntax.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Linux Boot Sequence, LVM, RAID and systemd"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Linux Boot Flow, LVM/RAID Storage &amp; systemd Control</text><rect x="24" y="48" width="672" height="58" rx="8" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="360" y="72" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="bold" fill="#1e3a8a">1. UEFI/BIOS -&gt; 2. GRUB2 (grub.cfg) -&gt; 3. Kernel + initramfs -&gt; 4. PID 1 systemd -&gt; Target</text><text x="360" y="94" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">modprobe (deps) | /etc/fstab UUID + mount -a | systemctl enable --now / mask (/dev/null)</text><rect x="24" y="122" width="326" height="116" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">LVM &amp; RAID Capacity</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">PV -&gt; VG -&gt; LV (lvextend -r grows FS!)</text><text x="187" y="192" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">RAID5 = N-1 · RAID6 = N-2 · RAID10 = N/2</text><text x="187" y="214" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#047857">ext4: grow+shrink · XFS: grow ONLY (never shrinks!)</text><rect x="370" y="122" width="326" height="116" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="533" y="146" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Processes, Networking &amp; Cron</text><text x="533" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">nice: -20 Highest (root) ... +19 Lowest</text><text x="533" y="192" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Cron: Min Hr DoM Mon DoW | ss -tulnp | nmcli</text><text x="533" y="214" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#854d0e">SIGTERM(15) graceful before SIGKILL(9) force</text></svg>',
    },
    {
      id: 'lx-diag-02-permissions-firewall-selinux',
      title: 'Permissions/umask/Special Bits, SSH, firewalld & SELinux MAC Controls',
      chapterId: 'lx-ch-02',
      unitId: 'linux-d2-security',
      caption: 'Visual security matrix pairing octal/umask/SUID/SGID/Sticky math with SSH 700/600 hardening, firewalld --permanent + --reload, and SELinux context/boolean persistence.',
      altText: 'Diagram covering Linux octal permissions and umask calculation from 666/777, SUID 4000, SGID 2000, Sticky 1000 bits, SSH key permissions 700 and 600, firewalld permanent plus reload workflow, and SELinux semanage plus restorecon.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Linux Permissions, SSH, Firewall and SELinux Security"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Linux Security: Permissions, SSH, Firewalls &amp; SELinux</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Permissions, umask &amp; Accounts</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">File: 666 - umask · Dir: 777 - umask</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">4=SUID(rws) · 2=SGID(dir grp) · 1=Sticky(/tmp)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">usermod -aG (APPEND!) · visudo · setfacl (+)</text><text x="187" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SSH: ~/.ssh=700 · authorized_keys=600 · sshd -t</text><text x="187" y="204" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">PAM: required (keeps going) vs requisite (halts now)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Firewalls &amp; SELinux / AppArmor</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">firewall-cmd --permanent ... &amp;&amp; --reload!</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Chains: INPUT (host) · OUTPUT · FORWARD (route)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">SELinux: chcon (temp) vs semanage+restorecon</text><text x="533" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">setsebool -P (persist) · getenforce / ls -Z</text><text x="533" y="204" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">AppArmor: Path Profiles (aa-enforce / aa-complain)</text></svg>',
    },
    {
      id: 'lx-diag-03-bash-git-containers-iac',
      title: 'Bash Streams/Exit Codes, Git Flows, Docker/Podman & Ansible IaC',
      chapterId: 'lx-ch-03',
      unitId: 'linux-d3-scripting-containers',
      caption: 'Visual automation blueprint linking Bash redirection (0/1/2), grep/sed/awk, Git revert vs. reset, Docker/Podman -p HOST:CONTAINER, and agentless Ansible idempotency.',
      altText: 'Diagram mapping Bash file descriptors 0/1/2 and exit codes, grep/sed/awk text streams, Git merge/rebase/revert/reset safety, Docker/Podman kernel namespaces and cgroups with host-to-container port mapping, and Ansible idempotent YAML playbooks.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Bash Scripting, Git, Containers and Ansible IaC"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Bash Streams, Git Workflows, Containers &amp; Ansible IaC</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Bash Scripting &amp; Text Streams</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">$? = 0 (Success) | &amp;&amp; (on 0) | || (on fail)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">\'single\' = literal · "double" = expands $VAR</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">FD 0/1/2: cmd &gt; out.log 2&gt;&amp;1 | tee splits</text><text x="187" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">sort | uniq -c · grep -iv · sed s/a/b/g · awk -F</text><text x="187" y="204" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Git: revert (safe shared) vs reset --hard (local)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Containers &amp; Ansible Automation</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Namespaces (isolate) + cgroups (CPU/RAM)</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">docker/podman run -d -p HOST:CONT -v vol:/data</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Dockerfile: RUN (build) vs CMD (start)</text><text x="533" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Ansible: Agentless SSH + YAML (Spaces Only!)</text><text x="533" y="204" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Idempotent (Run 2 = changed=0) · cloud-init</text></svg>',
    },
    {
      id: 'lx-diag-04-troubleshooting-playbooks',
      title: 'Linux SysAdmin Troubleshooting Decision Tree (Inodes, OOM, Net, Boot & AVC)',
      chapterId: 'lx-ch-04',
      unitId: 'linux-d4-troubleshooting',
      caption: 'Visual diagnostic map routing symptoms directly to root-cause tools: df -i / lsof +L1, free available / dmesg OOM / parent PID zombies, Refused vs. Timeout, rd.break /.autorelabel, and ldd/ausearch.',
      altText: 'Diagram mapping Linux failure symptoms to diagnostic commands: df -i and lsof +L1 for storage, free available and dmesg OOM and parent PID for memory and zombies, ss -tulnp and dig and tcpdump for networking, journalctl and rd.break touch /.autorelabel for boot, and ausearch and ldd for access/libraries.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Linux Troubleshooting Diagnostic Matrix"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Linux+ Troubleshooting Decision Tree (XK0-005)</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Storage, CPU, RAM &amp; Processes</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">No Space + Free GB -&gt; df -i (100% Inodes!)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">df != du -&gt; lsof +L1 (Deleted Open Log!)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">RAM Check -&gt; free -h `available` · dmesg OOM</text><text x="187" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#c2410c">Zombie (Z) -&gt; Signal/Restart PARENT PID!</text><text x="187" y="204" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Unmount BEFORE fsck/xfs_repair · iostat/iotop</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Network, Boot, SELinux &amp; Libraries</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Refused (RST) = ss bind · Timeout = Firewall</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">IP OK + Name Fail -&gt; dig / /etc/resolv.conf</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Boot/Logs -&gt; journalctl -u -p err -b -1</text><text x="533" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">rd.break Root Reset -&gt; touch /.autorelabel!</text><text x="533" y="204" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">SELinux: ausearch -m avc · Missing .so: ldd + ldconfig</text></svg>',
    },
  ];
}

module.exports = { LINUX_PLUS_CHAPTER_SPECS, buildLinuxPlusDiagrams };
