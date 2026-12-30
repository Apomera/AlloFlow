# Review permissions for a document kit

Use this worksheet to track what an owner has verified before sharing a kit. Keep the filled worksheet and any correspondence in an approved private location outside the repository.

From a checkout containing the kits, run the following command with a new private destination. It reads local files only and refuses to overwrite an existing worksheet.

```sh
node dev-tools/review_kit_permissions.cjs /path/to/private/review-kit-permissions.csv
```

The inventory combines portfolio entries, folders under `review_kits/*/remediated_documents` and standalone PDF, MP3, EPUB and Word files at the top of each kit. A folder and its portfolio entry share one row per kit. Check remote copies, archived packages, landing pages, embedded media and external links separately.

In a Git checkout the generator also reads file names from the current commit, including folders missing from a sparse checkout. It leaves the index alone. **Found in HEAD** records whether a corresponding file or folder was found in that commit. It cannot confirm that any item is published. A source archive without Git metadata uses only local evidence.

**Committed folder** and **Committed file** identify items without matching local copies. **Index reference** means only a portfolio entry was found. Inspect the source before relying on a filename or folder ID as a title. The formats column combines extensions found on disk and in the commit.

## Complete each record

1. Open the exact source version. Confirm the title, rights holder and relevant terms. Record an evidence reference the reviewer can retrieve privately. Leave the status **Unverified** if the basis is unclear.
2. Check which originals, adaptations, formats, audiences and distribution channels the evidence covers. Check third-party images and excerpts separately. Split the row if different items have different conditions.
3. Record required credit, conditions, who checked and when. Set a recheck date if needed. A working link, an accessibility audit or a draft label alone does not establish permission.
4. Record the decision and follow-up for each item. Refer unresolved questions to the person responsible for publication. Keep decisions about existing public copies separate from decisions about future releases.

Generate a new worksheet after a kit changes. Match earlier records on **Kit** and **Document ID**. Recheck sources and scope before carrying a decision forward. The generator never grants permission, edits a kit, removes a document or publishes anything.
