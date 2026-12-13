# Saving, loading, and managing storage

Your draft normally stays in the browser or desktop profile where you made it. Before moving to another computer, save a project file. Connected tools such as live sessions, shared links and online AI can send content elsewhere.

Read [Privacy and responsible AI](07-privacy-and-responsible-ai.md) for why the design is this way. This chapter is the operating manual.

## Where your work lives

Check these three things before you close a lesson.

- **Your work does not follow you to another device.** A lesson built on the classroom desktop is not on your laptop at home.
- **Clearing browsing data erases it.** "Clear cookies and site data" removes AlloFlow's work along with everything else. On a managed fleet, a device wipe or a profile reset does the same.
- **There is no default central AlloFlow project copy to recover.** Anyone who can access the same device profile may be able to access the local workspace, and exported or connected copies follow the access rules of their destination.

**Can’t find an older lesson?** Use the same device, browser profile and site address where you made it. If you previously used [the older browser app](https://alloflow-cdn.pages.dev/app/), open it there and save a project file before switching to [the current browser app](https://alloflow.dev/app/). Avoid clearing site data while you look.

## Save Project and reopen a copy

1. Choose **Save Project**. Give the file a recognizable name and keep the file extension AlloFlow supplies.
2. Check your downloads or the folder you selected. Move the file to a school-approved location where only the right people have access. A copy left on the same device can disappear if the device is reset.
3. Save any open work before testing **Load Project**. Select the file, then check the source text and one activity you created. Keep the original until you have verified the copy.

Project files may contain notes, answers and source material. For students, prepare a student copy or preview a share link instead of sending the whole project.

> **In Gemini Canvas, this matters even more.** Canvas storage behavior can vary by host session and browser policy. Do not rely on the tab to preserve a lesson. Download a project file before closing it.

## Getting finished work out

Saving a project preserves your ability to keep working. Exporting produces the thing students or colleagues actually receive. They are different jobs and you usually want both.

The **Export** options include:

- A **finished copy** to print or save as PDF.
- A **worksheet** version, which is the same material with the answers removed.
- A **teacher copy**, which adds answer keys, fact checks, analyses and UDL advice. Its own header tells you to keep it separate from student packets, and that instruction is there because the two look similar once printed.
- **Copy Link for Students**, which hands over the student route rather than a file.

For the full treatment of formats, margins, and what prints well, see [Documents and printing](15-documents-and-printing.md).

## Storage and recovery

AlloFlow has a **Storage and recovery** panel, and on a device used all year you will eventually want it.

### Recovery

![The Storage and recovery dialog headed "Continue where you left off?", reporting saved resource history from an earlier Gemini Canvas session with a Glossary holding two resources. Four buttons offer Continue previous work, Start a fresh workspace, Manage saved work showing one of twenty, and Import project file. A note explains AlloFlow keeps up to twenty recent device workspaces and that saving beyond that removes the oldest, and a warning notes saved work can be opened by anyone using the same browser profile on a shared computer.](../assets/live-screenshots/14-current-v1.2-storage-recovery.png)

When earlier work is found, AlloFlow asks before doing anything with it. Note the two limits stated in that dialog: twenty saved workspaces, oldest removed first, and the warning that anyone sharing your browser profile can open them.

If the app cannot find your previous session it says so directly, reporting that no restorable workspace was found rather than opening silently empty. You can also choose to **work without device recovery**, which is the right choice on a shared or public machine where you do not want work persisting after you walk away.

Where a recovery key is offered, it is shown **once**. Write it down at the moment it appears, because it cannot be shown again.

### Storage presets

Because browser storage is finite, AlloFlow lets you choose how much of it to use:

| Preset | What it targets |
| --- | --- |
| **Standard** | About 20 workspaces, 150MB, and 50 offline resources. This is the normal behaviour. |
| **Compact** | About 4 workspaces, 50MB, and 20 offline resources. Older unpinned draft-only work may expire. |
| **Automatic** | Uses Standard normally, and drops to Compact when the device reports storage pressure. |

**Automatic is the sensible default for a school device.** Choose Compact deliberately on a Chromebook that is short of space, and understand what you are agreeing to: unpinned drafts you have not saved as projects can be dropped. Anything you have saved as a project file is unaffected, because that file is outside the browser.

If you ever see a message that a plan could not be archived because storage may be full, this panel is where you go.

### On-device speech models

Download the voice you need while connected. Test it with the network off before class. Clearing stored data can remove a download. Online voices and AI conversations have separate connection and privacy settings.

- **Speech recognition (Whisper)** understands what you say.
- **Natural English voice (Kokoro)** reads English text aloud on the device. The initial download is about 88 MB.
- **Offline voices (Piper)** support several languages. In Voice Settings, download and preview the voice you need. Allow about 30 to 60 MB per voice. Check pronunciation with a fluent speaker.

Check the storage panel for available downloads and the space they use. Before removing a voice, confirm that nobody using the device needs it offline.

### Saved document repairs

In the document remediation workspace, set **Save work on this device** before choosing files. Your choice is remembered across sessions:

- **This tab only**: prevents new automatic document copies and recovery downloads in that workflow. Save manually before closing the tab. Earlier copies already in storage, manual downloads, and external AI provider policies remain unaffected.
- **Resume for 24 hours**: keeps recent remediation results on the device so you can reopen them within 24 hours. Recent work may include original source text, and opening a saved result leaves its original expiry intact rather than extending the timer. A separate opt-in may keep audit caches and page or batch progress longer.
- **Resume and download a project** (available for single documents): keeps 24-hour resume and downloads a `.alloflow.json` project file after each completed page range.

Recent remediation results, separate audit or progress caches, and downloaded project or export files have different lifetimes. On a shared device, delete downloaded files and clear local caches separately when finished. See [Make a document accessible](19-make-a-document-accessible.md) for the full remediation workflow.

## A storage routine that prevents the common losses

1. **Save Project whenever a lesson matters**, and name it something you will recognise in a downloads folder six weeks later.
2. **Export the student-facing copy** as soon as it is right, so the deliverable exists independently of the app.
3. **Set the storage preset to Automatic** and forget about it.
4. **Before a device refresh, an OS update, or handing back a loaner**, save your projects. IT will not know your work was in there.
5. **On a shared machine**, use "work without device recovery" and take your project file with you.

## If work has gone missing

**Lost work or a missing lesson?** Leave the original tab open if you can. Avoid clearing site data or resetting the device while you look.

1. **Return to the original workspace.** Check the device, browser profile and site address. A different profile on the same computer can show an empty workspace. If you switched sites, see the older browser address near the top of this chapter.
2. **Look for a file.** Check Downloads and your approved school folder. Search for your lesson name or a recently saved `.json` file. Save anything currently open before choosing **Load Project**.
3. **Check device recovery.** Look for **Open saved work** in AI settings. If there is a saved workspace, check the title and date before opening it. A message that no workspace was found applies to this browser profile and site. Check for separately saved files as well.
4. **Ask IT about changes.** A profile reset or cleared site data can remove a draft. Ask whether the school keeps a backup of the folder where you saved the project.

If the only copy was in cleared browser storage, recovery may be impossible. For the next class, look for a worksheet or printout you can still use. See [Troubleshooting](08-troubleshooting.md) if you have a file that will not open.
