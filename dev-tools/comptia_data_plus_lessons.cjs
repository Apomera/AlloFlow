'use strict';

// 5 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 5 Accessible Text-First SVG Diagrams for CompTIA Data+ (DA0-001 / Data Analytics Foundations).

const COMPTIA_DATA_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Data Concepts & Environments (Schemas, Relational/NoSQL & ETL/ELT)',
    summary: 'Design star vs. snowflake schemas, distinguish OLTP vs. OLAP and ACID vs. BASE, normalize relational tables (1NF–3NF), and select warehouses, lakes, lakehouses, and ETL/ELT pipelines.',
    sections: [
      {
        heading: 'Data Schemas (Star vs. Snowflake), Fact/Dimension Tables & OLTP vs. OLAP',
        keyTerms: ['star schema', 'snowflake schema', 'fact and dimension tables', 'OLTP vs OLAP', 'slowly changing dimension'],
        content: 'Analytical systems organize business metrics into dimensional schemas centered on a FACT TABLE (storing quantitative numeric measurements like revenue, quantity, and foreign keys at a defined grain) surrounded by DIMENSION TABLES (storing descriptive attributes like Customer, Product, Store, and Date). In a STAR SCHEMA, dimension tables are denormalized into single flat tables connected directly to the central fact table—delivering faster read queries with fewer joins. In a SNOWFLAKE SCHEMA, dimensions are normalized into hierarchical sub-tables (e.g., Product -> Subcategory -> Category)—reducing storage redundancy yet requiring more joins. Separate OLTP (Online Transaction Processing: high-volume normalized writes for live checkout/banking) from OLAP (Online Analytical Processing: read-optimized aggregated cubes/warehouses for BI reporting). Slowly Changing Dimensions (SCD) track attribute history: Type 1 overwrites old values, Type 2 inserts a new versioned row with effective dates to preserve full history, and Type 3 adds a "previous value" column.',
        examples: [
          'Star vs. Snowflake trade-off: BI dashboard requires sub-second sales rollups across 50M rows -> Star Schema minimizes joins for fastest query speed.',
          'SCD Type 2 history: a customer relocates from Ohio to Texas -> expire the Ohio row (EndDate) and insert a new active Texas row so historical Ohio sales stay accurate!',
          'OLTP vs. OLAP separation: run nightly analytical aggregations against an OLAP read warehouse rather than locking live OLTP point-of-sale checkout tables.',
        ],
        nonExamples: [
          'Storing repeating customer street addresses inside a 100-million-row Fact table instead of linking a Customer Dimension key.',
          'Using SCD Type 1 (overwrite) when compliance requires preserving historical customer region assignments for prior fiscal years.',
        ],
        misconception: 'Analysts sometimes assume Snowflake schemas are always faster than Star schemas because they save disk space; Snowflake’s extra normalized joins actually SLOW analytical reads compared to Star schemas.',
        dataRows: [
          ['Star vs Snowflake', 'Star = denormalized dims (faster BI); Snowflake = normalized sub-dims', 'Assuming Snowflake queries run faster than Star'],
          ['OLTP vs OLAP', 'OLTP = live normalized writes; OLAP = historical aggregated BI reads', 'Running heavy full-table BI scans on live OLTP'],
          ['SCD Type 1 vs 2', 'Type 1 overwrites; Type 2 inserts new dated row preserving history', 'Overwriting historical region via Type 1 audit loss'],
        ],
        retrieval: [
          'Why do BI analysts prefer a Star Schema over a Snowflake Schema when minimizing query join latency?',
          'Which Slowly Changing Dimension (SCD) type preserves full historical attribute timelines by inserting a new row?',
        ],
        transfer: 'Check workload first (Live writes = OLTP; BI analytics = OLAP Star Schema), and pick SCD Type 2 whenever history matters.',
        check: {
          prompt: 'Which dimensional modeling pattern connects denormalized dimension tables directly to one central fact table to minimize BI query joins?',
          choices: [
            'Star schema',
            'Snowflake normalized hierarchy',
            'Third normal OLTP table layout',
            'Unstructured raw blob storage',
          ],
          answerIndex: 0,
          rationale: 'A star schema keeps dimension tables denormalized one hop away from the central fact table, reducing join depth and accelerating analytical BI queries.',
        },
      },
      {
        heading: 'Relational Keys (PK/FK/Surrogate), Normalization (1NF–3NF) & ACID vs. BASE',
        keyTerms: ['primary and foreign key', 'surrogate vs natural key', '1NF 2NF 3NF normalization', 'referential integrity', 'ACID vs BASE'],
        content: 'Relational databases enforce structure and Referential Integrity through keys: a Primary Key (PK) uniquely identifies every row (NOT NULL, unique); a Foreign Key (FK) links a child table back to a parent PK (blocking orphan records); a Composite Key combines two+ columns; and a Surrogate Key (auto-increment integer/UUID) insulates warehouses from changes in Natural Keys (like email or SSN). Database Normalization eliminates update/insert/delete anomalies: 1NF (atomic single values per cell, no repeating groups), 2NF (in 1NF + no partial dependency on part of a composite key), and 3NF (in 2NF + no transitive dependency—every non-key column depends ONLY on "the key, the whole key, and nothing but the key!"). Transactional relational systems enforce ACID (Atomicity, Consistency, Isolation, Durability), whereas distributed NoSQL systems often trade immediate consistency for horizontal scale under BASE (Basically Available, Soft state, Eventual consistency).',
        examples: [
          '1NF violation: a single "PhoneNumbers" cell stores "555-0101, 555-0199" -> split into atomic rows or child table.',
          '3NF transitive fix: Orders table stores OrderID -> ZipCode -> CityName -> move ZipCode->CityName into a separate lookup table so changing a city name updates one row.',
          'ACID Atomicity: a bank transfer debits Checking and credits Savings—if step 2 crashes, step 1 rolls back cleanly so money never vanishes.',
        ],
        nonExamples: [
          'Using a mutable customer email address as the permanent Primary Key across 15 warehouse fact tables instead of an immutable Surrogate Key.',
          'Allowing an Order row to reference CustomerID = 9999 when no customer 9999 exists (breaks Referential Integrity!).',
        ],
        misconception: 'Beginners often confuse 2NF and 3NF; 2NF removes partial dependencies on PART of a composite primary key, while 3NF removes transitive dependencies between two NON-KEY columns.',
        dataRows: [
          ['1NF / 2NF / 3NF', '1NF atomic · 2NF no partial composite · 3NF no transitive non-key', 'Confusing 2NF partial key with 3NF non-key dependency'],
          ['Surrogate vs Natural', 'Surrogate = system ID (stable); Natural = business ID (may change)', 'Building warehouse joins on mutable email addresses'],
          ['ACID vs BASE', 'ACID = strict relational transactions · BASE = eventual NoSQL scale', 'Expecting strict immediate banking consistency from BASE'],
        ],
        retrieval: [
          'What exact anomaly does Third Normal Form (3NF) eliminate beyond Second Normal Form (2NF)?',
          'Why do data warehouses prefer integer Surrogate Keys over business Natural Keys?',
        ],
        transfer: 'Anchor 1NF = Atomic, 2NF = Whole composite key, 3NF = No non-key chain; ACID = strict banking, BASE = distributed eventual scale.',
        check: {
          prompt: 'Which relational normal form eliminates transitive dependencies where one non-key attribute depends on another non-key attribute?',
          choices: [
            '3NF',
            '1NF atomic cell rule only',
            'Unnormalized raw flat CSV',
            'Denormalized star fact table',
          ],
          answerIndex: 0,
          rationale: 'Third Normal Form (3NF) requires 2NF compliance plus removing transitive dependencies so every non-key attribute depends strictly on the primary key.',
        },
      },
      {
        heading: 'Structured, Semi-Structured & Unstructured Data + NoSQL Database Families',
        keyTerms: ['structured vs semi-structured', 'JSON XML Parquet', 'document key-value graph', 'columnar storage', 'schema on read'],
        content: 'Analytics platforms ingest three data shapes: (1) Structured Data (rigid tabular rows/columns with fixed schema-on-write, e.g., SQL tables); (2) Semi-Structured Data (self-describing tags/key-value hierarchy without rigid tables, e.g., JSON, XML, YAML, CSV logs, Avro, Parquet); and (3) Unstructured Data (no predefined data model—PDFs, audio calls, images, video, free-text emails). Choose NoSQL families by access pattern: Key-Value stores (Redis/DynamoDB for ultra-fast session/cart lookups), Document stores (MongoDB for nested JSON catalogs), Wide-Column/Columnar stores (Cassandra/BigQuery/Parquet for high-speed analytical column scans & high compression!), and Graph databases (Neo4j for fraud rings, social networks, and multi-hop relationship traversal). Columnar formats like Apache Parquet compress repeated values up to 5x–10x and read ONLY the requested columns instead of scanning entire rows.',
        examples: [
          'Columnar speed win: querying SUM(Revenue) on a 100-column Parquet file reads ONLY the single Revenue column rather than all 100 columns per row!',
          'Graph DB use case: detecting circular money-laundering chains across 6 account hops runs orders of magnitude faster in a Graph DB than 6 recursive SQL self-joins.',
          'Semi-structured JSON: an e-commerce API payload with nested {"orderId": 42, "items": [...]} carries keys/hierarchy without rigid tabular columns.',
        ],
        nonExamples: [
          'Classifying raw MP4 security camera video or call-center WAV audio files as "semi-structured" data (they are Unstructured!).',
          'Storing deeply nested variable product specs inside a rigid 200-null-column relational table when a Document store fits naturally.',
        ],
        misconception: 'Test-takers frequently misclassify JSON and XML as "unstructured data"; because JSON and XML contain explicit structural tags/keys and nested hierarchy, they are SEMI-STRUCTURED.',
        dataRows: [
          ['3 Data Shapes', 'Structured (SQL) · Semi-Structured (JSON/XML) · Unstructured (PDF/Video)', 'Calling JSON/XML unstructured data'],
          ['4 NoSQL Families', 'Key-Value (cache) · Document (JSON) · Columnar (analytics) · Graph (links)', 'Using Key-Value cache for 5-hop fraud graph analysis'],
          ['Row vs Columnar', 'Row = fast single-record OLTP · Columnar (Parquet) = fast BI sums', 'Scanning row-oriented CSVs instead of columnar Parquet'],
        ],
        retrieval: [
          'Why is JSON classified as semi-structured rather than unstructured data?',
          'Which storage orientation (row vs. columnar) accelerates `SUM(Sales)` across billions of rows and why?',
        ],
        transfer: 'Match shape to engine: JSON -> Document, Caching -> Key-Value, Fraud/Network -> Graph, Big BI Sums -> Columnar/Parquet.',
        check: {
          prompt: 'Which NoSQL storage engine is purpose-built for traversing multi-hop relationships such as fraud rings and social recommendation networks?',
          choices: [
            'Graph database',
            'Flat key-value session cache',
            'Fixed tabular CSV archive',
            'Single-column raw text log',
          ],
          answerIndex: 0,
          rationale: 'Graph databases store nodes and edges natively, making multi-hop relationship traversal (fraud rings, social networks, supply chains) vastly faster than recursive SQL joins.',
        },
      },
      {
        heading: 'Data Warehouses, Data Lakes, Lakehouses, Data Marts & ETL vs. ELT Pipelines',
        keyTerms: ['data warehouse vs lake', 'data mart', 'schema on write vs read', 'ETL vs ELT', 'batch vs streaming'],
        content: 'Enterprise data platforms layer storage cleanly: a Data Warehouse stores cleaned, structured, historical enterprise data using Schema-on-Write (Snowflake, Redshift, BigQuery); a Data Mart is a focused departmental subset of a warehouse (e.g., Finance Mart or Marketing Mart); a Data Lake stores massive raw structured, semi-structured, and unstructured files cheaply using Schema-on-Read (S3, ADLS); and a Data Lakehouse merges low-cost lake storage with warehouse ACID governance (Delta Lake/Iceberg). Compare integration pipelines: ETL (Extract -> Transform on staging server -> Load cleaned data into warehouse; protects compliance/PII before landing!) versus ELT (Extract -> Load raw data directly into scalable cloud lake/warehouse -> Transform inside the cloud compute engine using SQL/dbt!). Compare ingestion cadence: Batch (scheduled hourly/nightly bulk loads) vs. Streaming/CDC (near-real-time event pipelines like Kafka for fraud alerts).',
        examples: [
          'ETL compliance choice: masking regulated SSNs and dropping banned fields BEFORE loading into a shared analytics warehouse favors ETL.',
          'ELT cloud scale choice: landing 10 TB of raw JSON clickstreams into BigQuery/Snowflake first and transforming with SQL views later uses ELT.',
          'Data Mart governance: giving the Marketing team a curated Marketing Data Mart restricts access to HR payroll tables while speeding campaign queries.',
        ],
        nonExamples: [
          'Dumping uncataloged raw files into a Data Lake with zero metadata or governance (creates an unusable "Data Swamp"!).',
          'Using a nightly 24-hour batch pipeline when credit-card fraud detection requires sub-second real-time transaction blocking.',
        ],
        misconception: 'Analysts sometimes treat ETL and ELT as interchangeable; ETL transforms data BEFORE loading (ideal for pre-load PII stripping and legacy warehouses), while ELT loads raw data FIRST and transforms inside elastic cloud compute.',
        dataRows: [
          ['Warehouse vs Lake', 'Warehouse = structured Schema-on-Write · Lake = raw Schema-on-Read', 'Confusing Schema-on-Write (warehouse) with Schema-on-Read'],
          ['ETL vs ELT', 'ETL = Transform before Load (PII clean) · ELT = Load raw, SQL Transform', 'Reversing transformation timing between ETL and ELT'],
          ['Batch vs Streaming', 'Batch = nightly bulk jobs · Streaming = real-time fraud/IoT events', 'Picking nightly batch for live millisecond fraud blocking'],
        ],
        retrieval: [
          'How does Schema-on-Write in a Data Warehouse differ from Schema-on-Read in a Data Lake?',
          'When is ETL preferred over ELT for regulated sensitive personal data?',
        ],
        transfer: 'Warehouse = Schema-on-Write + curated; Lake = Schema-on-Read + raw; ETL = Transform pre-load; ELT = Cloud transform post-load.',
        check: {
          prompt: 'Which integration architecture loads raw data directly into scalable cloud storage first and executes SQL transformations inside the target engine afterward?',
          choices: [
            'ELT pipeline',
            'Legacy pre-staged ETL server',
            'Manual spreadsheet copy-paste',
            'Normalized OLTP trigger queue',
          ],
          answerIndex: 0,
          rationale: 'ELT (Extract, Load, Transform) lands raw data into elastic cloud lakes or warehouses first and leverages the target compute engine to transform it on demand.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Data Mining & Cleaning (SQL Joins, Windows, Imputation & Outliers)',
    summary: 'Master SQL join row counts, GROUP BY/HAVING, window functions, missing-value imputation, deduplication, API/CDC ingestion, scaling, and Tukey outlier fences.',
    sections: [
      {
        heading: 'SQL Joins (INNER, LEFT, RIGHT, FULL, CROSS) & Set Operators (UNION / UNION ALL)',
        keyTerms: ['INNER vs LEFT JOIN', 'FULL OUTER JOIN', 'CROSS JOIN Cartesian', 'UNION vs UNION ALL', 'join fan-out duplication'],
        content: 'SQL Joins combine tables horizontally on matching keys: INNER JOIN returns ONLY matching rows in both tables; LEFT JOIN returns ALL rows from the left table plus matches from the right (filling unmatched right columns with NULL—ideal for finding customers with ZERO orders via `WHERE right.id IS NULL`!); RIGHT JOIN keeps all right rows; FULL OUTER JOIN keeps every row from both sides; and CROSS JOIN yields the Cartesian product (M × N rows—no ON clause!). Watch for Join Fan-Out: joining a 1-row Orders table to a 3-row OrderItems table triples the OrderTotal if you naively `SUM(OrderTotal)`! Set operators stack tables vertically with matching column counts/types: UNION stacks AND deduplicates (slower sort/distinct), whereas UNION ALL stacks ALL rows preserving duplicates (faster!), INTERSECT returns common rows, and EXCEPT/MINUS returns left-only rows.',
        examples: [
          'Anti-join pattern: `SELECT c.id FROM customers c LEFT JOIN orders o ON c.id = o.cust_id WHERE o.cust_id IS NULL` isolates inactive customers who never ordered.',
          'UNION vs. UNION ALL: stacking 3 rows [A,B,C] and 2 rows [B,D] returns 4 rows with UNION (deduped) vs. 5 rows with UNION ALL.',
          'Cartesian CROSS JOIN: joining 4 regions to 12 months yields 4 × 12 = 48 region-month scaffold rows.',
        ],
        nonExamples: [
          'Running `SUM(o.order_total)` after joining Orders (1 row) to LineItems (4 rows) without aggregating LineItems first (quadruples revenue!).',
          'Using INNER JOIN when you need to retain departments that currently have zero employees assigned.',
        ],
        misconception: 'Analysts frequently assume `LEFT JOIN` always preserves the exact row count of the left table; if the right table has MULTIPLE matches for a left key (one-to-many), `LEFT JOIN` multiplies (fans out) those left rows!',
        dataRows: [
          ['Join Row Behavior', 'INNER = matches · LEFT = all left (+NULLs) · CROSS = M × N', 'Assuming LEFT JOIN can never increase left row count'],
          ['UNION vs UNION ALL', 'UNION deduplicates (slower) · UNION ALL keeps all rows (faster)', 'Using UNION when duplicate transaction rows must stay'],
          ['Fan-Out Guard', 'Aggregate child table to parent grain BEFORE joining', 'Summing parent revenue after a 1-to-many child join'],
        ],
        retrieval: [
          'If Table A has 5 rows and Table B has 4 rows, how many rows does `A CROSS JOIN B` return?',
          'How do you modify a `LEFT JOIN` to return strictly unmatched rows from the left table?',
        ],
        transfer: 'Verify join grain (1:1 vs 1:M fan-out!) before summing, use LEFT JOIN + IS NULL for unmatched gaps, and pick UNION ALL unless deduplication is needed.',
        check: {
          prompt: 'Which SQL vertical set operator stacks two compatible query results while preserving all duplicate rows and avoiding deduplication sort overhead?',
          choices: [
            'UNION ALL',
            'INNER JOIN matching keys only',
            'UNION distinct sorted stack',
            'CROSS JOIN Cartesian matrix',
          ],
          answerIndex: 0,
          rationale: 'UNION ALL appends every row from both queries without sorting or removing duplicates, making it faster and preserving exact duplicate transaction counts.',
        },
      },
      {
        heading: 'SQL Filtering, GROUP BY, HAVING, Window Functions & CTEs',
        keyTerms: ['WHERE vs HAVING', 'COUNT(*) vs COUNT(col)', 'ROW_NUMBER RANK DENSE_RANK', 'LAG and LEAD', 'Common Table Expression CTE'],
        content: 'SQL executes logically in strict order: FROM/JOIN -> WHERE (filters individual raw rows BEFORE grouping!) -> GROUP BY -> HAVING (filters aggregated groups AFTER grouping!) -> SELECT -> ORDER BY -> LIMIT. Never place an aggregate like `SUM(Sales) > 5000` inside `WHERE`—it MUST go in `HAVING`! Know NULL behavior: `COUNT(*)` counts ALL rows including NULLs, whereas `COUNT(col)` and `AVG(col)` IGNORE NULLs (`AVG([10, NULL, 20]) = 15`, NOT 10!). Window Functions (`OVER (PARTITION BY ... ORDER BY ...)`) compute rankings, running totals, and prior-period lookups (`LAG`/`LEAD`) WITHOUT collapsing rows like `GROUP BY`: for tied values `[100, 90, 90, 80]`, `ROW_NUMBER()` assigns `1,2,3,4`, `RANK()` assigns `1,2,2,4` (skips 3!), and `DENSE_RANK()` assigns `1,2,2,3` (no gaps!). CTEs (`WITH sales_cte AS (...)`) break multi-step logic into readable, testable stages.',
        examples: [
          'WHERE vs. HAVING: filter `WHERE region = "West"` BEFORE grouping by store, then filter `HAVING SUM(revenue) > 50000` AFTER grouping.',
          'NULL average trap: column values `[10, NULL, 20, NULL, 30]` -> `COUNT(*) = 5`, `COUNT(col) = 3`, `AVG(col) = (10+20+30)/3 = 20`!',
          'Ranking ties `[100, 90, 90, 80]`: `RANK()` jumps to 4 on 80, whereas `DENSE_RANK()` assigns 3 cleanly.',
        ],
        nonExamples: [
          'Writing `WHERE SUM(amount) > 1000` (causes an immediate SQL syntax error—aggregates belong in HAVING!).',
          'Using `GROUP BY` when you need each individual order row preserved alongside its customer’s running cumulative total (use a Window Function!).',
        ],
        misconception: 'Many analysts assume `AVG(col)` divides by total row count including NULLs; SQL `AVG()` excludes NULLs from BOTH numerator and denominator (use `COALESCE(col, 0)` ONLY when missing genuinely means zero!).',
        dataRows: [
          ['WHERE vs HAVING', 'WHERE filters rows pre-group · HAVING filters aggregates post-group', 'Putting SUM() or COUNT() inside a WHERE clause'],
          ['NULL Aggregation', 'COUNT(*) includes NULLs · COUNT(col)/AVG(col) ignore NULLs', 'Dividing SQL AVG() by total rows including NULLs'],
          ['Window Ranking', 'ROW_NUMBER (1,2,3,4) · RANK (1,2,2,4) · DENSE_RANK (1,2,2,3)', 'Assuming RANK() and DENSE_RANK() behave identically on ties'],
        ],
        retrieval: [
          'For values `[100, 90, 90, 80]`, what rank does `RANK()` versus `DENSE_RANK()` assign to `80`?',
          'Why does `AVG(col)` on `[10, NULL, 30]` return `20` instead of `13.33` in SQL?',
        ],
        transfer: 'Check SQL order (WHERE -> GROUP BY -> HAVING), guard NULLs in COUNT/AVG, and pick Window Functions whenever rows must stay intact.',
        check: {
          prompt: 'Which SQL clause filters grouped summary results AFTER `GROUP BY` aggregation has already been computed?',
          choices: [
            'HAVING',
            'WHERE raw row pre-filter',
            'FROM initial table join',
            'LIMIT final output cap',
          ],
          answerIndex: 0,
          rationale: 'WHERE filters individual rows before grouping, whereas HAVING evaluates aggregate conditions (such as HAVING SUM(sales) > 10000) after GROUP BY executes.',
        },
      },
      {
        heading: 'Data Profiling, Missing-Value Imputation, Deduplication & Feature Encoding',
        keyTerms: ['MCAR MAR MNAR missingness', 'median vs mean imputation', 'exact vs fuzzy dedup', 'one-hot encoding', 'data type casting'],
        content: 'Before modeling or reporting, analysts profile datasets (row counts, null rates, min/max, cardinality, format patterns) and clean defects systematically. Classify missing data: MCAR (Missing Completely At Random—dropping a tiny fraction causes minimal bias), MAR (Missing At Random—depends on observed variables like age), and MNAR (Missing Not At Random—depends on the unobserved value itself, e.g., high earners hiding income; simple deletion creates severe bias!). Choose imputation carefully: use MEDIAN imputation for heavily skewed numeric variables (resistant to extreme outliers!), MEAN for symmetric normal data, MODE for categorical labels, or Forward/Backward Fill (`FFILL`) for ordered time series—NEVER replace missing temperatures or salaries with `0` unless zero is truly accurate! Deduplication removes exact duplicate rows or merges near-duplicates via fuzzy matching ("Jon Smith" vs. "Jonathan Smith"). Encode text categories for models via One-Hot Encoding (nominal categories like Color with no order) vs. Label/Ordinal Encoding (ordered ranks like Low/Med/High).',
        examples: [
          'Skewed income imputation: household income has extreme millionaire outliers -> impute missing entries with MEDIAN rather than mean.',
          'Zero-fill hazard: replacing NULL blood-pressure readings with `0` destroys the clinical average and flags false cardiac arrests!',
          'Encoding choice: "Red, Green, Blue" has no numeric order -> use One-Hot Encoding (binary columns), NOT 1/2/3 which invents fake order.',
        ],
        nonExamples: [
          'Imputing missing customer ages with `0` and then computing average customer age.',
          'Applying arbitrary integer codes (1=Apple, 2=Orange, 3=Banana) into linear regression (implies Banana > Apple!).',
        ],
        misconception: 'Analysts often delete every row containing any NULL automatically (listwise deletion); when missingness is MNAR or affects 25%+ of rows, blind deletion destroys sample power and introduces serious selection bias.',
        dataRows: [
          ['Imputation Choice', 'Skewed = Median · Symmetric = Mean · Category = Mode · Time = FFILL', 'Filling missing numeric measurements blindly with 0'],
          ['Missingness Types', 'MCAR (random) · MAR (linked to observed) · MNAR (linked to hidden)', 'Assuming all missing survey incomes are purely random'],
          ['Categorical Encoding', 'Nominal (no order) = One-Hot · Ordinal (ranked) = Ordinal integers', 'Label-encoding unordered cities 1, 2, 3 in linear regression'],
        ],
        retrieval: [
          'Why is Median imputation safer than Mean imputation for heavily right-skewed salary datasets?',
          'When should you choose One-Hot Encoding instead of Ordinal integer encoding?',
        ],
        transfer: 'Profile nulls & skew first; never blind-fill with zero; Median for skewed, One-Hot for nominal categories, and flag MNAR bias.',
        check: {
          prompt: 'Which gap-filling approach best resists distortion from extreme high-end outliers when replacing missing values in a heavily right-skewed income column?',
          choices: [
            'Median imputation',
            'Zero-value constant replacement',
            'Unweighted arithmetic mean fill',
            'Maximum observed value substitution',
          ],
          answerIndex: 0,
          rationale: 'Because the median represents the 50th percentile middle value, it remains robust against extreme skew and outliers that pull the arithmetic mean upward.',
        },
      },
      {
        heading: 'Data Acquisition (APIs/CDC), Scaling/Normalization & Tukey Outlier Fences',
        keyTerms: ['REST API pagination', 'Change Data Capture CDC', 'min-max vs z-score scaling', 'Tukey 1.5x IQR fences', 'winsorizing outliers'],
        content: 'Analysts acquire external and operational data via REST APIs (JSON payloads, rate limits, pagination tokens), Web Scraping (respecting robots.txt & terms), Flat Files (CSV/Parquet), and Change Data Capture (CDC—streaming strictly row-level inserts/updates/deletes instead of reloading full tables!). When combining features on vastly different scales (e.g., Age 18–80 vs. Income $20k–$500k), apply Feature Scaling: Min-Max Normalization rescales cleanly to `[0, 1]` via `(x - min) / (max - min)` (sensitive to outliers), while Z-Score Standardization centers at mean 0, SD 1 via `(x - mean) / sd`. Detect statistical outliers objectively using Tukey’s 1.5×IQR Fences: `IQR = Q3 - Q1`, `Lower Fence = Q1 - 1.5 × IQR`, `Upper Fence = Q3 + 1.5 × IQR` (or `|z| > 3` for normal distributions). Never blindly delete legitimate extreme outliers (like genuine VIP whale buyers or fraud events!)—investigate cause first, separating data-entry errors (fix/drop) from real extremes (Winsorize/cap or analyze separately).',
        examples: [
          'Tukey fence math: Q1 = 50, Q3 = 74 -> IQR = 24 -> Upper Fence = 74 + 1.5(24) = 110; Lower Fence = 50 - 1.5(24) = 14 -> any value > 110 or < 14 is an outlier!',
          'Min-Max scaling: score = 65 in range [40, 90] -> (65 - 40) / (90 - 40) = 25 / 50 = 0.50.',
          'CDC efficiency: syncing only the 1,200 daily modified orders instead of dumping 50 million historical rows nightly via Change Data Capture.',
        ],
        nonExamples: [
          'Automatically deleting a $500,000 enterprise purchase order as an "outlier" before checking whether it is a real customer transaction.',
          'Running an unthrottled loop against a public REST API without respecting rate-limit headers (triggers HTTP 429 blocks!).',
        ],
        misconception: 'Beginners treat every statistical outlier as dirty data to delete immediately; in fraud analytics, anomaly detection, and VIP revenue reporting, true extreme outliers are often the MOST valuable signal in the entire dataset.',
        dataRows: [
          ['Tukey Outlier Fences', 'IQR = Q3 - Q1 · Low = Q1 - 1.5(IQR) · High = Q3 + 1.5(IQR)', 'Deleting valid VIP/fraud outliers without investigating'],
          ['Feature Scaling', 'Min-Max -> [0,1] · Z-Score -> mean 0, SD 1 (better w/ outliers)', 'Leaving income ($100k) and age (30) unscaled in k-NN'],
          ['CDC vs Full Load', 'CDC captures incremental row changes · Full Load copies all rows', 'Reloading 100M unchanged rows every hour unnecessarily'],
        ],
        retrieval: [
          'Given Q1 = 20 and Q3 = 40, what is the exact Tukey Upper Outlier Fence?',
          'Why should an analyst investigate an outlier BEFORE deleting or Winsorizing it?',
        ],
        transfer: 'Compute IQR = Q3 - Q1 -> Fence = Q3 + 1.5(IQR), scale via (x-min)/(max-min) or z-score, and always inspect outliers before dropping.',
        check: {
          prompt: 'In a dataset with Q1 = 20 and Q3 = 40, what is the exact Tukey Upper Outlier Fence (Q3 + 1.5 × IQR)?',
          choices: [
            '70',
            '60 adding IQR once only',
            '50 averaging Q1 and Q3',
            '100 multiplying Q3 by 2.5',
          ],
          answerIndex: 0,
          rationale: 'IQR = Q3 - Q1 = 40 - 20 = 20; the Tukey Upper Fence equals Q3 + 1.5 × IQR = 40 + 1.5(20) = 40 + 30 = 70.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Data Analysis & Applied Statistics (Inference, Regression & A/B)',
    summary: 'Compute descriptive statistics, interpret p-values/errors/CIs, select t-tests/ANOVA/chi-square/regression, and evaluate time-series growth, A/B lifts, and precision/recall/F1.',
    sections: [
      {
        heading: 'Descriptive Statistics: Central Tendency, Dispersion, Skewness & Z-Scores',
        keyTerms: ['mean median mode', 'variance and std dev', 'right vs left skew', 'empirical 68-95-99.7 rule', 'z-score'],
        content: 'Descriptive statistics summarize dataset center, spread, and shape. Center: Mean (sensitive to outliers), Median (robust middle 50th percentile), and Mode (most frequent—works on categorical data!). Spread: Range (`max - min`), Interquartile Range (`IQR = Q3 - Q1`, robust!), Variance (average squared deviation; divide by `n - 1` for SAMPLE variance!), and Standard Deviation (square root of variance, in original units). Shape: Right-Skewed (positive tail extends right -> Mean > Median, e.g., housing prices/incomes); Left-Skewed (negative tail extends left -> Mean < Median, e.g., easy exam scores). For symmetric Normal (bell-shaped) distributions, the Empirical Rule holds: ~68% within ±1 SD, ~95% within ±2 SD, and ~99.7% within ±3 SD. A Z-Score `z = (x - mean) / SD` expresses exactly how many standard deviations a value lies above or below the mean.',
        examples: [
          'Z-score math: score 86 with mean 70 and SD 8 -> z = (86 - 70) / 8 = +2.0 standard deviations above average.',
          'Right-skew check: home values `[250k, 270k, 280k, 290k, 1.9M]` -> Median = $280k, Mean = $598k (Mean >> Median -> report Median & IQR!).',
          'Sample SD: `[10, 12, 14, 16, 18]` -> mean = 14; squared devs sum = 16+4+0+4+16 = 40; sample variance = 40 / (5-1) = 10; s = 3.16.',
        ],
        nonExamples: [
          'Reporting Mean and Standard Deviation as the sole summary for heavily right-skewed billionaire wealth data.',
          'Dividing sample variance by `n` instead of `n - 1` (Bessel’s correction) when estimating population variance from a sample.',
        ],
        misconception: 'Candidates frequently reverse skew direction; skew is named after the LONG TAIL, not the hump! A long tail stretching to the right is RIGHT-SKEWED (Positive Skew) and pulls the Mean GREATER than the Median.',
        dataRows: [
          ['Symmetric vs Skewed', 'Normal -> Mean & SD · Skewed/Outliers -> Median & IQR', 'Using Mean & SD to describe skewed home prices'],
          ['Skew Tail Rule', 'Right-skew: tail right, Mean > Median · Left-skew: Mean < Median', 'Naming skew after the tallest peak instead of the tail'],
          ['Empirical Rule', '±1 SD = 68% · ±2 SD = 95% · ±3 SD = 99.7% (Normal only)', 'Applying 68-95-99.7 blindly to bimodal skewed data'],
        ],
        retrieval: [
          'In a right-skewed distribution, is the Mean greater than or less than the Median?',
          'If a test has mean 70 and SD 8, what is the z-score of an observation at 86?',
        ],
        transfer: 'Tail points to skew direction (Right tail -> Mean > Median -> use Median & IQR); Normal -> Mean, SD, and z = (x - mean)/SD.',
        check: {
          prompt: 'In a heavily right-skewed distribution of residential home sale prices, how does the arithmetic mean typically compare to the median?',
          choices: [
            'Mean exceeds median',
            'Median exceeds the mean',
            'Both match closely in value',
            'Mode equals the maximum value',
          ],
          answerIndex: 0,
          rationale: 'A long upper right tail pulls the arithmetic mean upward above the robust 50th-percentile median.',
        },
      },
      {
        heading: 'Inferential Statistics: Hypothesis Testing, p-Values, Errors, Power & CIs',
        keyTerms: ['null and alternative H0 H1', 'p-value threshold alpha', 'Type I vs Type II error', 'statistical power', '95% confidence interval'],
        content: 'Inferential statistics generalizes from a random sample to a population. Frame Null Hypothesis `H0` (no effect/difference) vs. Alternative `H1` (real effect). Compute the p-value—the probability of observing a test statistic at least as extreme as the sample result ASSUMING `H0` IS TRUE (it is NOT the probability that `H0` is true!). Decision rule: if `p < alpha` (commonly 0.05), REJECT `H0` (statistically significant); if `p >= alpha`, FAIL TO REJECT `H0` (never say "prove H0 true!"). Decision Errors: Type I Error (`alpha`, False Positive = rejecting a true `H0`) vs. Type II Error (`beta`, False Negative = failing to reject a false `H0`). Statistical Power = `1 - beta` (probability of detecting a true effect; increases with larger sample size `n`, larger effect size, or higher `alpha`). Confidence Intervals (`estimate ± z* × SE`) narrow as sample size `n` grows—quadrupling `n` (4×) cuts the Standard Error (`s / sqrt(n)`) and margin of error cleanly in HALF!',
        examples: [
          'p-value decision: `p = 0.018` against `alpha = 0.05` -> `0.018 < 0.05` -> reject `H0` (statistically significant at 5% level).',
          'Sample-size leverage: raising `n` from 100 to 400 multiplies `n` by 4 -> cuts standard error and CI width by 50%!',
          'Type I vs. Type II: launching a broken website checkout believing it improved conversion when it did not = Type I (False Positive).',
        ],
        nonExamples: [
          'Explaining `p = 0.03` to executives as "there is a 3% chance the null hypothesis is true" (classic p-value fallacy!).',
          'Claiming `p = 0.14` "proves the two marketing campaigns perform identically" (only means insufficient evidence to reject H0!).',
        ],
        misconception: 'The #1 statistics exam trap is interpreting a p-value as the probability that `H0` is true; `p` strictly measures `P(Data >= Observed | H0 is true)`. Also distinguish Statistical Significance from Practical Business Significance!',
        dataRows: [
          ['p-Value Rule', 'p < alpha -> Reject H0 · p >= alpha -> Fail to reject H0', 'Saying p = 0.04 means "4% chance H0 is true"'],
          ['Type I vs Type II', 'Type I (alpha) = False Positive · Type II (beta) = False Negative', 'Swapping alpha false positive with beta false negative'],
          ['CI & Sample Size', 'SE = s / sqrt(n); 4x sample size cuts Margin of Error in half', 'Thinking doubling n cuts Confidence Interval width in half'],
        ],
        retrieval: [
          'What is the difference between a Type I Error (alpha) and a Type II Error (beta)?',
          'By what factor must you increase sample size `n` to cut a Confidence Interval’s margin of error in half?',
        ],
        transfer: 'Anchor "p is low, H0 must go"; Type I = False Positive, Type II = False Negative; Power = 1 - beta; 4x sample size = half width.',
        check: {
          prompt: 'Which statistical mistake occurs when an analyst rejects a true null hypothesis (a false positive finding)?',
          choices: [
            'Type I error',
            'Type II false negative miss',
            'Sampling frame selection bias',
            'Multicollinearity variance drift',
          ],
          answerIndex: 0,
          rationale: 'A Type I error (probability alpha) is a false positive—erroneously rejecting a null hypothesis that is actually true in the population.',
        },
      },
      {
        heading: 'Statistical Tests & Regression (t-Test, ANOVA, Chi-Square, Pearson r & R²)',
        keyTerms: ['t-test vs ANOVA', 'chi-square categorical', 'Pearson correlation r', 'R-squared variance', 'correlation vs causation'],
        content: 'Choose the right statistical test by variable types: (1) t-Test compares numeric MEANS across 1 or 2 groups (independent 2-sample vs. paired before/after); (2) One-Way ANOVA compares numeric MEANS across 3 OR MORE groups simultaneously (avoiding inflated Type I error from multiple t-tests!); (3) Chi-Square (`χ²`) tests relationships/goodness-of-fit between CATEGORICAL count variables (`df = (rows - 1)(cols - 1)`); (4) Pearson Correlation `r` (`-1` to `+1`) measures linear strength & direction between TWO continuous numeric variables (remember: Correlation ≠ Causation—watch for confounding variables!). In Simple Linear Regression `ŷ = b0 + b1*x`, `b1` is slope (expected change in `y` per 1-unit rise in `x`), residual = `actual y - predicted ŷ`, and `R²` (Coefficient of Determination = `r²` in simple regression) shows the percentage of variance in `y` explained by `x` (e.g., `r = 0.80 -> R² = 0.64 = 64%`). Watch for Multicollinearity (correlated predictors distorting slopes) and Extrapolation outside the observed `x` range!',
        examples: [
          'Test selection: comparing mean checkout spend across 4 regional store layouts (3+ groups) -> One-Way ANOVA!',
          'Chi-square contingency: testing whether Plan Tier (Basic/Pro/Enterprise) is independent of Churn (Yes/No) -> 3×2 Chi-Square test (`df = (3-1)(2-1) = 2`).',
          'R-squared math: `r = -0.70` -> `R² = (-0.70)² = 0.49` -> 49% of variance in `y` is explained by the linear relationship with `x`.',
        ],
        nonExamples: [
          'Running a Pearson correlation on unordered categorical zip codes instead of a Chi-Square test.',
          'Concluding that ice-cream sales cause sunburns solely because `r = +0.88` (summer heat is the confounding variable!).',
        ],
        misconception: 'Analysts often forget that squaring a negative correlation (`r = -0.80`) STILL yields a positive `R² = +0.64` (64% variance explained), and that predicting far beyond historical `x` values is risky Extrapolation.',
        dataRows: [
          ['Test Selector', '2 Means = t-Test · 3+ Means = ANOVA · Categories = Chi-Square', 'Running 6 separate t-tests instead of one ANOVA'],
          ['Correlation & R²', 'r in [-1, +1] linear only · R² = % variance explained (r²)', 'Assuming r = 0 means zero curved relationship exists'],
          ['Regression Caution', 'Residual = y - yhat · Avoid extrapolation & multicollinearity', 'Treating observational correlation as proven causation'],
        ],
        retrieval: [
          'Which statistical test compares average sales across 4 different store-display layouts simultaneously?',
          'If Pearson correlation `r = -0.70`, what exact percentage of variance (`R²`) is explained?',
        ],
        transfer: 'Match data types cleanly: 2 numeric means -> t-test, 3+ numeric means -> ANOVA, 2 categories -> Chi-Square, 2 numeric linear -> Pearson r/Regression.',
        check: {
          prompt: 'Which hypothesis test compares the numeric means of THREE OR MORE independent groups simultaneously without inflating false-positive error?',
          choices: [
            'One-way ANOVA',
            'Paired two-sample t-test only',
            'Chi-square categorical table',
            'Simple linear Pearson slope',
          ],
          answerIndex: 0,
          rationale: 'One-way ANOVA tests whether at least one group mean differs across three or more groups in a single F-test, preventing the Type I error inflation of multiple pairwise t-tests.',
        },
      },
      {
        heading: 'Time Series (Moving Averages, YoY, CAGR), A/B Testing & Classification Metrics',
        keyTerms: ['YoY and CAGR growth', 'moving average smoothing', 'seasonality vs trend', 'A/B testing lift', 'precision recall F1'],
        content: 'Time-series analysis decomposes trends over time into Trend (long-term direction), Seasonality (predictable repeating calendar cycles like Q4 holiday retail), Cyclicality (multi-year macroeconomic swings), and Noise. Smooth short-term noise with Simple Moving Averages (SMA); compare annual performance fairly using Year-over-Year growth `YoY% = ((Curr - Prev) / Prev) × 100` (eliminating seasonal distortion!) and Compound Annual Growth Rate `CAGR = (End / Start)^(1/n) - 1`. In controlled A/B Testing, randomly split users into Control (A) and Treatment (B), lock sample size before starting (avoid "peeking" early which inflates false positives!), and report both relative lift and statistical significance. For binary Classification models (Confusion Matrix: TP, FP, TN, FN): Accuracy fails on imbalanced classes (99% non-fraud!); instead evaluate Precision = `TP / (TP + FP)` (minimize false alarms), Recall/Sensitivity = `TP / (TP + FN)` (catch real fraud/disease!), and F1 Score = `2 × (Precision × Recall) / (Precision + Recall)`.',
        examples: [
          'Precision vs. Recall math: TP = 80, FP = 20, FN = 20 -> Precision = 80/100 = 80%, Recall = 80/100 = 80%, F1 = 0.80.',
          'Imbalanced accuracy trap: 99.5% of transactions are legitimate—a dumb model predicting "Not Fraud" for every transaction scores 99.5% accuracy yet 0% Recall!',
          'CAGR math: revenue grows from $1,000k to $1,331k over 3 years -> `(1331/1000)^(1/3) - 1 = 1.10 - 1 = 10.0%` CAGR.',
        ],
        nonExamples: [
          'Comparing December holiday revenue against November revenue to declare permanent structural growth (confounds Q4 Seasonality—compare Dec vs. prior Dec YoY!).',
          'Stopping an A/B test on Day 2 the instant p dips to 0.049 before reaching planned sample size (peeking bias!).',
        ],
        misconception: 'Beginners celebrate 99% model Accuracy on rare-event fraud or medical screening datasets; always check Recall (catching true positives) and Precision (limiting false alarms) via the Confusion Matrix.',
        dataRows: [
          ['Time Series Metrics', 'YoY removes seasonality · CAGR = (End/Start)^(1/n)-1 · SMA smooths', 'Comparing Dec vs Nov without checking Q4 seasonality'],
          ['A/B Test Discipline', 'Randomize split, pre-set sample size, avoid early peeking', 'Stopping an experiment Day 1 upon first lucky spike'],
          ['Confusion Matrix', 'Precision = TP/(TP+FP) · Recall = TP/(TP+FN) · F1 harmonic mean', 'Relying solely on Accuracy on 99:1 imbalanced fraud data'],
        ],
        retrieval: [
          'Why is Year-over-Year (YoY) comparison safer than Month-over-Month comparison for a seasonal retail business?',
          'If a fraud detector has TP = 60, FP = 20, and FN = 40, what are its Precision and Recall?',
        ],
        transfer: 'Use YoY/CAGR for time series, pre-commit sample size in A/B tests, and swap Accuracy for Precision/Recall/F1 on imbalanced classes.',
        check: {
          prompt: 'In a binary classification confusion matrix, which metric equals `TP / (TP + FN)` and measures the share of actual positive cases successfully caught?',
          choices: [
            'Recall',
            'Precision false-alarm ratio',
            'Overall class accuracy rate',
            'Specificity true-negative rate',
          ],
          answerIndex: 0,
          rationale: 'Recall (Sensitivity) equals TP / (TP + FN), measuring what fraction of all truly positive cases (such as fraud or disease) the model successfully identified.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Visualization & Stakeholder Reporting (Charts, KPIs & Accessibility)',
    summary: 'Select optimal charts without visual distortion, compute funnel/cohort/SaaS KPIs, tailor executive vs. tactical dashboards, and enforce WCAG accessible design.',
    sections: [
      {
        heading: 'Chart Selection & Visual Encoding (Bar, Line, Scatter, Box, Heatmap & Pitfalls)',
        keyTerms: ['bar vs line chart', 'scatter plot correlation', 'box plot IQR', 'waterfall bridge chart', 'truncated y-axis distortion'],
        content: 'Effective data visualization matches chart geometry to the analytical question: Bar/Column Charts compare discrete categories cleanly (ALWAYS start bar baselines at ZERO so length stays proportional!); Line Charts show continuous trends over time; Histograms show continuous frequency distribution across contiguous bins (no gaps between bars!); Box Plots display 5-number summary (Min, Q1, Median, Q3, Max) plus Tukey outliers cleanly across groups; Scatter Plots reveal correlation, clusters, and outliers between TWO continuous variables (Bubble Charts add a 3rd size variable); Heatmaps reveal dense intensity matrices across two dimensions; and Waterfall Charts bridge starting-to-ending values via positive/negative step deltas (e.g., Revenue -> COGS -> OpEx -> Net Income). Avoid classic pitfalls: 3D tilted pie charts, >6 pie slices (switch to sorted horizontal bar!), unaligned dual Y-axes fabricating fake intersections, and truncated Y-axes on bar charts exaggerating tiny 1% shifts.',
        examples: [
          'Pie chart limit: comparing 14 regional sales branches -> use a sorted horizontal BAR chart, NEVER a cluttered 14-slice pie chart!',
          'Histogram vs. Bar chart: distribution of continuous customer wait times in 5-minute bins -> contiguous HISTOGRAM; sales by product line -> spaced BAR chart.',
          'Waterfall bridge: visualizing how Q1 ARR ($1.0M) + New ($250k) + Expansion ($80k) - Churn ($90k) arrives at Q2 ARR ($1.24M).',
        ],
        nonExamples: [
          'Truncating a bar chart’s Y-axis to start at $98 instead of $0 so $100 looks twice as tall as $99.',
          'Using a Line Chart to connect unordered categorical departments (HR -> Sales -> IT implies fake time continuity!).',
        ],
        misconception: 'Analysts often use Line Charts for categorical comparisons or truncate Bar Chart Y-axes to "zoom in"; Line Charts require ordered/continuous X-axes, and Bar Charts MUST anchor at zero so bar length honestly encodes magnitude.',
        dataRows: [
          ['Core Chart Match', 'Categories = Bar · Time = Line · 2 Numeric = Scatter · Spread = Box', 'Using a 12-slice 3D pie chart for regional comparison'],
          ['Histogram vs Bar', 'Histogram = continuous numeric bins (touching) · Bar = discrete cats', 'Mixing up histogram bin distributions with category bars'],
          ['Distortion Traps', 'Never truncate bar Y-axis; beware misleading dual Y-axes', 'Zooming bar Y-axis to 95-100% to exaggerate a 2% gain'],
        ],
        retrieval: [
          'Why must Bar Charts anchor their baseline at zero, whereas Line Charts may sometimes zoom their Y-axis with clear labeling?',
          'Which chart type best visualizes a step-by-step financial bridge from Gross Revenue to Net Profit?',
        ],
        transfer: 'Match task to geometry (Compare=Bar@0, Trend=Line, Relation=Scatter, Spread=Box, Bridge=Waterfall) and ban 3D pies & truncated bars.',
        check: {
          prompt: 'Which visualization best displays a 5-number summary (minimum, quartiles, median, maximum) alongside statistical outliers across multiple groups?',
          choices: [
            'Box plot',
            'Three-dimensional stacked pie',
            'Unordered dual-axis line graph',
            'Simple single-value KPI card',
          ],
          answerIndex: 0,
          rationale: 'A box-and-whisker plot compactly displays Q1, median, Q3 (IQR box), whiskers, and individual Tukey outliers, enabling fast side-by-side distribution comparisons.',
        },
      },
      {
        heading: 'KPI Frameworks, Conversion Funnels, Cohort Retention & Dashboard Tiers',
        keyTerms: ['KPI leading vs lagging', 'conversion funnel drop-off', 'cohort retention analysis', 'CAC LTV and NRR', 'strategic vs operational dashboard'],
        content: 'Key Performance Indicators (KPIs) tie metrics directly to SMART business objectives. Distinguish Lagging Indicators (backward-looking outcomes like quarterly revenue or churn rate) from Leading Indicators (predictive forward signals like free-trial activation or qualified sales pipeline). Core digital/SaaS KPIs: Conversion Funnel tracks sequential step survival (`Overall Conv = Purchases / Visitors`) to pinpoint the steepest drop-off step; Cohort Analysis groups users by acquisition month to measure Retention % over time (`Active in M3 / Cohort Size`); Net Revenue Retention `NRR = (Starting MRR + Expansion - Churn) / Starting MRR` (>100% signals net expansion!); and `LTV / CAC` evaluates unit-economics payback (healthy >= 3:1). Tailor Dashboard Tiers to audience: Strategic/Executive (high-level KPI cards, monthly/quarterly trends, zero clutter), Analytical/Tactical (interactive drill-down filters, root-cause comparisons for managers), and Operational (real-time live alerts, queue counts, SLA monitors for frontline teams).',
        examples: [
          'Funnel bottleneck: 10,000 visitors -> 3,000 product views (30%) -> 300 carts (10%) -> 240 purchases (80%) -> the steepest leak is View-to-Cart (10%)!',
          'NRR math: Starting MRR $100k + $20k expansion - $8k churn = $112k -> NRR = 112% (organic expansion outweighs churn!).',
          'Executive vs. Operational: CEO wants a 5-KPI Strategic board showing YoY ARR and NRR; warehouse dispatchers need a real-time Operational shipment-delay queue.',
        ],
        nonExamples: [
          'Flooding a CEO’s Strategic Executive Dashboard with 45 real-time server log tables and raw SQL filter widgets.',
          'Celebrating total page-view "Vanity Metrics" that rise while actual paid conversion and Net Revenue Retention collapse.',
        ],
        misconception: 'Analysts frequently confuse Vanity Metrics (raw page hits, total downloads) with Actionable KPIs tied to decisions, or hand Executives dense Operational row-level tables instead of high-level Strategic summaries.',
        dataRows: [
          ['Leading vs Lagging', 'Leading = predicts future (trials) · Lagging = confirms past (revenue)', 'Treating quarterly net profit as a leading predictor'],
          ['3 Dashboard Tiers', 'Strategic (Exec KPIs) · Tactical (Drill-down) · Operational (Real-time)', 'Sending raw real-time operational logs to board executives'],
          ['Unit Economics', 'NRR = (Start+Exp-Churn)/Start · LTV:CAC >= 3:1 · Cohort Retention', 'Optimizing vanity clicks while churn destroys NRR'],
        ],
        retrieval: [
          'What is the difference between a Strategic/Executive dashboard and an Operational dashboard?',
          'If Starting MRR is $100,000, Expansion is $20,000, and Churn is $8,000, what is Net Revenue Retention (NRR)?',
        ],
        transfer: 'Match dashboard tier to role (Exec=Strategic, Mgr=Tactical, Ops=Live), separate Leading vs. Lagging KPIs, and locate steepest funnel drop-offs.',
        check: {
          prompt: 'Which BI reporting tier delivers live, real-time SLA queues and immediate exception alerts for frontline supervisors managing daily workflows?',
          choices: [
            'Operational dashboard',
            'Annual strategic board deck',
            'Static printed quarterly ledger',
            'Ad-hoc exploratory notebook',
          ],
          answerIndex: 0,
          rationale: 'Operational dashboards monitor real-time or near-real-time frontline processes, SLA queues, and exception alerts requiring immediate same-day action.',
        },
      },
      {
        heading: 'Report Delivery Cadence, Self-Service BI & Stakeholder Storytelling',
        keyTerms: ['ad-hoc vs recurring report', 'self-service BI', 'data storytelling', 'executive summary', 'version control and refresh'],
        content: 'Report delivery must match business cadence and decision urgency: Ad-Hoc Reports answer a one-time urgent question (e.g., investigating a sudden Tuesday checkout outage); Recurring/Scheduled Reports automate daily, weekly, or monthly distribution (static PDF/email snapshots vs. dynamic live BI links); and Self-Service BI empowers business users to slice curated, governed semantic datasets safely without writing raw SQL. Follow clear Data Storytelling structure: (1) Context & Business Question -> (2) Key Takeaway / Executive Summary upfront (inverted pyramid!) -> (3) Supporting Evidence & Clean Annotated Visuals -> (4) Concrete Actionable Recommendation & Limitations/Assumptions. Always stamp every report with Data Source, Refresh Timestamp, Scope Filters, and Metric Definitions so stakeholders never misread stale snapshots or conflicting revenue definitions.',
        examples: [
          'Inverted pyramid storytelling: place the bottom-line finding ("Mobile checkout latency cut conversion 14%; fix saves $180k/mo") on Slide 1 before methodology.',
          'Ad-hoc vs. Recurring: a one-off board question on weather impact last Tuesday is Ad-Hoc; weekly Monday sales pacing is a Recurring Scheduled dashboard.',
          'Metadata footer: stamping "Source: prod_orders | Refreshed 2026-12-03 06:00 UTC | Excludes returns" prevents conflicting meeting numbers.',
        ],
        nonExamples: [
          'Burying the critical business recommendation on Slide 28 after 25 pages of raw SQL code and cleaning logs.',
          'Sending an uncertified static CSV snapshot with no timestamp or filter description to the CFO.',
        ],
        misconception: 'Technical analysts often present reports chronologically ("first I cleaned nulls, then I ran SQL, finally here is the answer"); stakeholders expect Executive-First storytelling leading immediately with the decision insight.',
        dataRows: [
          ['Delivery Modes', 'Ad-Hoc (one-time) · Recurring (scheduled) · Self-Service (governed BI)', 'Building a complex automated pipeline for a 1-time query'],
          ['Storytelling Order', 'Executive takeaway FIRST -> annotated visuals -> action & caveats', 'Starting a CEO brief with 15 slides of data-cleaning steps'],
          ['Report Metadata', 'Stamp source, refresh timestamp, metric formula & active filters', 'Circulating unlabelled exports with mismatched totals'],
        ],
        retrieval: [
          'When should an analyst build an Ad-Hoc analysis versus an automated Recurring dashboard?',
          'What four metadata elements should appear in every recurring stakeholder report footer?',
        ],
        transfer: 'Lead with the executive insight first, match cadence (Ad-Hoc vs Recurring vs Self-Service), and stamp source + refresh timestamp.',
        check: {
          prompt: 'Which reporting mode specifically answers a unique, one-time urgent business question rather than running on an automated weekly schedule?',
          choices: [
            'Ad-hoc report',
            'Automated monthly recurring PDF',
            'Static annual compliance ledger',
            'Enterprise master data catalog',
          ],
          answerIndex: 0,
          rationale: 'An ad-hoc report is created on demand to answer a specific one-time inquiry quickly, whereas recurring reports run automatically on fixed calendars.',
        },
      },
      {
        heading: 'Accessible & Ethical Visualization (WCAG Contrast, Colorblind Palettes & Honesty)',
        keyTerms: ['WCAG 4.5:1 contrast', 'colorblind-safe Okabe-Ito', 'redundant visual encoding', 'alt text and data tables', 'ethical visual framing'],
        content: 'Inclusive, ethical reporting ensures EVERY stakeholder—including ~8% of men with red-green color vision deficiency (deuteranopia/protanopia) and screen-reader users—interprets visuals accurately. Under W3C WCAG 2.1 AA standards: normal text requires >= 4.5:1 luminance contrast against its background; large text (>=18pt or 14pt bold) and non-text UI/chart graphical components require >= 3.0:1 contrast! NEVER rely on color ALONE to convey meaning (WCAG 1.4.1)—pair color with redundant encodings such as direct data labels, distinct line dash patterns, marker shapes (circle vs. triangle), or clear text icons. Swap red-vs-green palettes for colorblind-safe diverging palettes (such as Blue vs. Orange or Okabe-Ito / Viridis), and always provide concise Alt Text plus an accessible underlying tabular summary for assistive technology. Ethically, never cherry-pick start dates, omit contradictory confidence intervals, or misrepresent correlation as causation.',
        examples: [
          'Redundant encoding: distinguish Actual vs. Forecast lines using BOTH dark blue vs. burnt orange AND solid vs. dashed strokes with direct endpoint labels.',
          'WCAG contrast check: dark slate `#0f172a` text on white `#ffffff` exceeds 17:1 contrast (far above the 4.5:1 AA floor), whereas light gray `#94a3b8` fails!',
          'Colorblind palette fix: replacing red/green KPI traffic lights with Blue (checkmark) vs. Orange (warning triangle) works cleanly for deuteranopia.',
        ],
        nonExamples: [
          'Encoding Profit vs. Loss strictly with medium red and medium green dots of identical shape and zero labels.',
          'Publishing an image-only dashboard chart PNG with empty `alt=""` and no keyboard-accessible data table.',
        ],
        misconception: 'Designers frequently assume high contrast alone satisfies color accessibility; even high-contrast red and green can look identical to colorblind viewers unless paired with non-color cues (labels, shapes, patterns) and colorblind-safe hues.',
        dataRows: [
          ['WCAG 2.1 AA Contrast', 'Normal text >= 4.5:1 · Large text & chart graphics >= 3.0:1', 'Using pale gray axis labels below 3:1 contrast'],
          ['Color Independence', 'Never color alone—pair Blue/Orange with shapes, dashes & labels', 'Using red/green identical dots with no text labels'],
          ['Screen-Reader Access', 'Meaningful alt text + linear accessible summary data table', 'Exporting charts as unlabelled flat bitmap images'],
        ],
        retrieval: [
          'What exact WCAG 2.1 AA contrast ratios apply to normal report body text versus graphical chart elements?',
          'How do you redesign a red-vs-green status chart so colorblind readers interpret it effortlessly?',
        ],
        transfer: 'Enforce 4.5:1 text / 3.0:1 graphics, replace red/green with Blue/Orange + shapes/labels, and include alt text + data tables.',
        check: {
          prompt: 'Under W3C WCAG 2.1 Level AA guidelines, what minimum luminance contrast ratio is required for normal-sized report body text?',
          choices: [
            '4.5:1',
            '2.0:1 minimum light-gray floor',
            '1.5:1 muted watermark standard',
            '10.0:1 strictly pure black only',
          ],
          answerIndex: 0,
          rationale: 'WCAG 2.1 Level AA mandates at least 4.5:1 contrast for normal body text and at least 3.0:1 contrast for large text and non-text graphical components.',
        },
      },
    ],
  },
  {
    unit: 5,
    title: 'Chapter 5: Data Governance, Quality Dimensions & Privacy Controls',
    summary: 'Assign governance roles (Owner/Steward/Custodian), measure all six data quality dimensions, implement MDM and data lineage, and enforce PII/GDPR/CCPA privacy controls.',
    sections: [
      {
        heading: 'Data Governance Roles (Owner, Steward, Custodian), Policies & Metadata',
        keyTerms: ['data owner', 'data steward', 'data custodian', 'data dictionary', 'business vs technical metadata'],
        content: 'Effective Data Governance establishes clear accountability over organizational data assets. Memorize the three distinct governance roles: (1) Data Owner (senior business executive—such as VP of Finance or VP of HR—who holds ultimate accountability for data classification, access approval, and business policy); (2) Data Steward (day-to-day business/domain SME who defines business glossaries, monitors data quality rules, and resolves data discrepancies); and (3) Data Custodian (IT/engineering administrator who implements technical storage, backups, encryption, and RBAC permissions directed by the Owner). Distinguish Metadata ("data about data"): Technical Metadata (table schemas, column data types, ETL schedules), Business Metadata (KPI definitions, glossary terms, ownership), and Operational Metadata (row counts, refresh timestamps, audit access logs). A Data Dictionary documents exact field names, data types, length limits, allowed values, and nullability for every table.',
        examples: [
          'Role triad: VP of Sales (Data Owner) approves CRM access policy; Sales Ops Lead (Data Steward) enforces standardized Stage definitions; Cloud DBA (Data Custodian) configures encryption & nightly backups.',
          'Data Dictionary entry: `customer_tier | VARCHAR(12) | NOT NULL | Allowed: Bronze, Silver, Gold, Platinum`.',
          'Business vs. Technical metadata: "Net Revenue excludes returns and tax" = Business Metadata; `DECIMAL(12,2)` = Technical Metadata.',
        ],
        nonExamples: [
          'Making the IT database administrator (Custodian) unilaterally decide legal business classification and access policy (that is the Data Owner’s authority!).',
          'Confusing a Data Dictionary (table/column technical specifications) with a Business Glossary (plain-language enterprise KPI definitions).',
        ],
        misconception: 'Test-takers regularly confuse Data Owner, Data Steward, and Data Custodian; anchor Owner = Executive Policy/Accountability, Steward = Daily Quality/Definitions SME, Custodian = IT Technical Storage/Security.',
        dataRows: [
          ['Governance Roles', 'Owner (Exec policy) · Steward (Daily quality) · Custodian (IT ops)', 'Treating the IT DBA Custodian as the business Data Owner'],
          ['3 Metadata Types', 'Business (KPI defs) · Technical (schemas) · Operational (run logs)', 'Calling table row-refresh logs business metadata'],
          ['Dictionary vs Glossary', 'Dictionary = column types/constraints · Glossary = business terms', 'Mixing SQL field constraints into executive definitions'],
        ],
        retrieval: [
          'Contrast the exact responsibilities of a Data Owner, a Data Steward, and a Data Custodian.',
          'What specific information does a table-level Data Dictionary record?',
        ],
        transfer: 'Map governance roles cleanly: Owner = Executive Accountable, Steward = Daily Quality SME, Custodian = IT Technical Controls.',
        check: {
          prompt: 'Which data governance role is fulfilled by IT database engineers who manage backups, encryption, and technical access implementation?',
          choices: [
            'Data custodian',
            'Executive business data owner',
            'External privacy regulator board',
            'End-user marketing report viewer',
          ],
          answerIndex: 0,
          rationale: 'The Data Custodian is the IT/technical role responsible for storage infrastructure, backups, encryption, and enforcing access controls approved by the Data Owner.',
        },
      },
      {
        heading: 'Six Core Data Quality Dimensions & Quantitative Quality Metrics',
        keyTerms: ['completeness', 'accuracy', 'consistency', 'timeliness', 'uniqueness and validity'],
        content: 'Organizations measure data health across SIX canonical Data Quality Dimensions: (1) Completeness (% of required fields populated / non-null: `(Total - Nulls) / Total`); (2) Accuracy (how truthfully stored values match real-world reality—e.g., actual customer street address vs. wrong city); (3) Consistency (same entity matches uniformly across systems—e.g., CRM revenue equals ERP revenue); (4) Timeliness (data is fresh and delivered within SLA latency windows for decisions); (5) Uniqueness (zero unintended duplicate records for the same entity: `Unique Entities / Total Records`); and (6) Validity (values conform to defined format, range, or domain constraints—e.g., ISO date `YYYY-MM-DD`, valid 5-digit ZIP, age `0–120`). Notice that a record can be Valid AND Complete yet INACCURATE (e.g., a properly formatted email `wrong@example.com` that bounces because the customer’s real email changed!).',
        examples: [
          'Completeness math: 5,000 customer rows with 150 missing emails -> `(5000 - 150) / 5000 = 97.0%` Completeness.',
          'Validity vs. Accuracy: a birth date entered as `1995-02-30` fails VALIDITY (Feb 30 cannot exist!), whereas entering `1995-03-14` for someone born `1995-03-18` is valid format yet fails ACCURACY.',
          'Consistency failure: Salesforce lists Customer #104 as "Active" while the Billing ERP lists Customer #104 as "Canceled."',
        ],
        nonExamples: [
          'Calling a mismatched customer status across two systems a "Completeness" defect (both fields are populated—it is a CONSISTENCY defect!).',
          'Assuming 100% schema Validity guarantees real-world Accuracy.',
        ],
        misconception: 'Examinees frequently mix up Validity and Accuracy; Validity checks RULES/FORMAT (regex, data type, range), whereas Accuracy checks REAL-WORLD TRUTH.',
        dataRows: [
          ['Completeness & Unique', 'Completeness = non-null % · Uniqueness = zero duplicate entities', 'Confusing missing NULLs with duplicate rows'],
          ['Validity vs Accuracy', 'Validity = matches format/range rules · Accuracy = real-world truth', 'Calling "Feb 30" an accuracy bug instead of validity'],
          ['Consistency & Timely', 'Consistency = agrees across systems · Timeliness = meets SLA fresh', 'Calling a 3-day-late feed a consistency failure'],
        ],
        retrieval: [
          'How can a customer phone-number record be 100% Complete and 100% Valid yet fail Accuracy?',
          'If 1,000 customer rows contain 40 duplicate accounts, what is the dataset’s Uniqueness rate?',
        ],
        transfer: 'Pin the 6 dimensions: Nulls=Completeness, Dupes=Uniqueness, Format=Validity, Truth=Accuracy, Sync=Consistency, Freshness=Timeliness.',
        check: {
          prompt: 'Which data quality dimension is violated when an active customer appears in CRM as "Subscribed" yet simultaneously appears in Billing as "Canceled"?',
          choices: [
            'Consistency',
            'Completeness missing-null rate',
            'Timeliness refresh lag window',
            'Validity regex format pattern',
          ],
          answerIndex: 0,
          rationale: 'Consistency requires that the same data entity agrees uniformly across multiple enterprise systems without conflicting values.',
        },
      },
      {
        heading: 'Master Data Management (MDM), Data Lineage, Catalogs & Retention Lifecycle',
        keyTerms: ['Master Data Management MDM', 'golden record', 'data lineage', 'data catalog', 'retention and disposal'],
        content: 'Large organizations reconcile fragmented departmental silos using Master Data Management (MDM), which links, deduplicates, and synchronizes core business entities (Customers, Products, Suppliers, Locations) into a single authoritative "Golden Record" (Single Source of Truth). Data Lineage maps the complete end-to-end journey of every data element—from origin source systems through every ETL transformation, SQL join, and business calculation all the way to executive BI dashboards—enabling rapid Root-Cause Analysis (upstream) and Change Impact Analysis (downstream before altering a schema!). A Data Catalog provides a searchable inventory of enterprise datasets, lineage, owners, sensitivity tags, and quality scores. Data Lifecycle Management governs retention schedules (keeping tax/financial records for statutory periods like 7 years) and secure Cryptographic Erasure/Disposal once retention expires to shrink breach blast radius and storage cost.',
        examples: [
          'MDM Golden Record: merging "ACME Corp", "Acme Corporation", and "ACME Inc." from Sales, Support, and ERP into one verified master Customer ID.',
          'Downstream Impact Analysis: checking Data Lineage BEFORE renaming `net_rev_usd` reveals 14 executive BI dashboards that would break if renamed unannounced!',
          'Lifecycle disposal: securely purging 10-year-old expired marketing prospect emails past the 3-year retention policy reduces legal breach exposure.',
        ],
        nonExamples: [
          'Renaming a core warehouse column in production without consulting Data Lineage for downstream dashboard dependencies.',
          'Hoarding sensitive customer PII indefinitely "just in case" after its legal and business retention schedule has expired.',
        ],
        misconception: 'Analysts sometimes confuse Data Lineage with a Data Dictionary; a Data Dictionary describes static column definitions inside one table, whereas Data Lineage tracks how data FLOWS and transforms across the entire pipeline.',
        dataRows: [
          ['MDM Golden Record', 'Reconciles Customer/Product silos into 1 authoritative truth', 'Letting 4 departments keep conflicting customer IDs'],
          ['Data Lineage', 'Traces upstream root-cause & downstream schema-change impact', 'Breaking 10 BI reports by altering an unmapped column'],
          ['Retention & Disposal', 'Retain per legal mandate; securely destroy expired data promptly', 'Hoarding obsolete PII indefinitely beyond legal need'],
        ],
        retrieval: [
          'What is a "Golden Record" inside a Master Data Management (MDM) program?',
          'How does Data Lineage help both upstream bug triage and downstream schema changes?',
        ],
        transfer: 'MDM = 1 Golden Record across silos; Lineage = End-to-end flow (root cause + impact); Lifecycle = Enforce retention & purge expired PII.',
        check: {
          prompt: 'Which governance capability traces a dashboard metric backward to its origin systems and transformations to diagnose errors or predict schema-change impact?',
          choices: [
            'Data lineage',
            'Min-max feature normalization',
            'Simple moving average smoothing',
            'Colorblind dashboard encoding',
          ],
          answerIndex: 0,
          rationale: 'Data lineage documents the end-to-end origin, movement, and transformation history of data elements, powering both upstream root-cause debugging and downstream impact analysis.',
        },
      },
      {
        heading: 'Data Security & Privacy Controls (PII/PHI, RBAC, Masking, GDPR & CCPA)',
        keyTerms: ['PII and PHI classification', 'RBAC least privilege', 'masking vs tokenization', 'GDPR 72h and RTBF', 'CCPA consumer rights'],
        content: 'Data analysts handle sensitive regulated records—PII (Personally Identifiable Information: SSN, email, address, biometrics) and PHI (HIPAA Protected Health Information)—requiring layered technical and legal controls. Access controls follow Least Privilege via RBAC (Role-Based Access Control) and Row-Level Security (RLS, restricting regional managers strictly to their own territory rows!). Protect sensitive values via Encryption (AES-256 at rest, TLS 1.3 in transit), Data Masking (obscuring digits like `XXX-XX-4821` in non-prod/BI views), Tokenization (replacing sensitive card numbers with reversible vault tokens), Hashing (one-way irreversible digest for deduplication/passwords), and Anonymization/k-Anonymity (removing direct & quasi-identifiers so >= k individuals share each combination). Know major privacy regulations: GDPR (EU residents—explicit opt-in consent, Data Minimization, Right to Erasure/Be Forgotten, DSAR response within 30 days, breach notification within 72 hours) and CCPA/CPRA (California consumers—Right to Know, Right to Delete, Right to Opt-Out of Sale/Sharing, DSAR response within 45 days).',
        examples: [
          'Row-Level Security (RLS): one shared national Sales dashboard shows West Region rows ONLY to West managers and East rows ONLY to East managers automatically.',
          'Masking vs. Hashing: showing `***-**-1234` in a support dashboard is Dynamic Masking; storing one-way SHA-256 salted digests for matching is Hashing.',
          'GDPR vs. CCPA clock: GDPR mandates breach notice within 72 hours and DSAR fulfillment within 30 days; CCPA grants 45 days for consumer deletion/access requests.',
        ],
        nonExamples: [
          'Copying unmasked production customer SSNs and credit-card tables into a developer laptop sandbox for testing.',
          'Claiming removing Name alone fully anonymizes a dataset when ZIP code + Birth Date + Gender still uniquely re-identifies 87% of individuals!',
        ],
        misconception: 'Analysts frequently believe deleting direct identifiers (Name/Email) guarantees true anonymization; combining "quasi-identifiers" (5-digit ZIP + DOB + Gender) easily re-identifies individuals unless k-anonymity or aggregation is applied.',
        dataRows: [
          ['Privacy Techniques', 'Masking (partial hide) · Tokenization (vault swap) · Hash (1-way)', 'Using unmasked production PII inside dev test environments'],
          ['GDPR vs CCPA', 'GDPR = EU opt-in, 72h breach, 30d DSAR · CCPA = CA opt-out, 45d', 'Confusing GDPR 30-day DSAR with CCPA 45-day deadline'],
          ['Access & Re-ID Risk', 'RBAC + Least Privilege + RLS · Guard quasi-identifiers (ZIP+DOB)', 'Thinking dropping Name alone guarantees full anonymization'],
        ],
        retrieval: [
          'What is the difference between Dynamic Data Masking, Tokenization, and One-Way Hashing?',
          'Compare the statutory DSAR response timelines under EU GDPR versus California CCPA.',
        ],
        transfer: 'Enforce Least Privilege + RLS, mask/tokenize dev data, watch quasi-identifiers (ZIP+DOB), and pin GDPR (72h/30d) vs. CCPA (45d).',
        check: {
          prompt: 'Under EU GDPR breach notification rules, what maximum deadline after becoming aware of a qualifying personal-data breach applies for notifying the supervisory authority?',
          choices: [
            '72 hours',
            '30 full calendar days',
            '45 business days maximum',
            '180 days post-audit review',
          ],
          answerIndex: 0,
          rationale: 'GDPR Article 33 requires notifying the relevant supervisory authority without undue delay and, where feasible, no later than 72 hours after becoming aware of a personal-data breach.',
        },
      },
    ],
  },
];

function buildCompTiaDataPlusDiagrams() {
  return [
    {
      id: 'dp-diag-01-schema-etl',
      title: 'Star vs. Snowflake Schema & ETL vs. ELT Pipeline Architecture',
      chapterId: 'dp-ch-01',
      unitId: 'data-plus-d1-concepts-environments',
      caption: 'Visual comparison contrasting Star Schema (flat dimensions, fast BI reads) vs. Snowflake Schema (normalized hierarchies) alongside ETL (transform pre-load) vs. ELT (cloud transform post-load).',
      altText: 'Diagram showing Star Schema with central Fact table directly linked to denormalized Dimensions versus Snowflake with hierarchical sub-dimensions, paired with ETL pre-load transformation vs ELT post-load cloud transformation.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Star vs Snowflake and ETL vs ELT"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Dimensional Schemas &amp; ETL vs. ELT Architectures</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Star vs. Snowflake Schema</text><text x="187" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Star Schema (BI Speed)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Central Fact -&gt; Flat Denormalized Dims</text><text x="187" y="144" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Fewer joins; fastest OLAP aggregations</text><text x="187" y="176" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1e3a8a">Snowflake Schema (Normalized)</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Dims split into sub-tables (less storage)</text><text x="187" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#475569">SCD Type 2 preserves history via dated rows</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">ETL vs. ELT Data Integration</text><text x="533" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">ETL (Pre-Load Transform)</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Extract -&gt; Clean/Mask PII -&gt; Load Warehouse</text><text x="533" y="144" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Schema-on-Write governance &amp; compliance</text><text x="533" y="176" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#064e3b">ELT (Cloud Post-Load Transform)</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Extract -&gt; Load Raw Lake -&gt; SQL Transform</text><text x="533" y="218" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#475569">Schema-on-Read flexibility at petabyte scale</text></svg>',
    },
    {
      id: 'dp-diag-02-sql-execution-joins',
      title: 'SQL Logical Execution Order, Join Types & Tukey Outlier Fences',
      chapterId: 'dp-ch-02',
      unitId: 'data-plus-d2-mining-cleaning',
      caption: 'Visual reference mapping SQL logical execution order (FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY), join outputs, and Tukey 1.5x IQR outlier bounds.',
      altText: 'Diagram showing SQL logical execution order starting with FROM and WHERE through GROUP BY and HAVING to SELECT and ORDER BY, plus join matching rules and Tukey outlier fences Q1 minus 1.5 IQR and Q3 plus 1.5 IQR.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="SQL Execution Order and Cleaning Rules"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">SQL Logical Execution Order &amp; Data Cleaning Fences</text><rect x="24" y="48" width="672" height="60" rx="8" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="360" y="72" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="bold" fill="#312e81">1. FROM/JOIN  -&gt;  2. WHERE (rows)  -&gt;  3. GROUP BY  -&gt;  4. HAVING (groups)  -&gt;  5. SELECT  -&gt;  6. ORDER BY</text><text x="360" y="94" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">COUNT(*) includes NULLs | COUNT(col) &amp; AVG(col) IGNORE NULLs | Window Functions preserve rows</text><rect x="24" y="124" width="326" height="114" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Joins &amp; Set Operators</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">INNER = matches · LEFT = all left (+NULLs)</text><text x="187" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">CROSS = M x N · Watch 1:M Join Fan-Out!</text><text x="187" y="216" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">UNION dedupes · UNION ALL keeps all rows</text><rect x="370" y="124" width="326" height="114" rx="10" fill="#fdf2f8" stroke="#be185d" stroke-width="2"/><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#831843">Imputation &amp; Tukey Fences</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Skewed Numeric -&gt; Median (never blind 0!)</text><text x="533" y="194" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Lower = Q1 - 1.5(IQR) · Upper = Q3 + 1.5(IQR)</text><text x="533" y="216" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Investigate outliers before dropping/capping</text></svg>',
    },
    {
      id: 'dp-diag-03-stats-test-selector',
      title: 'Statistical Hypothesis Test Selector & Confusion Matrix Guide',
      chapterId: 'dp-ch-03',
      unitId: 'data-plus-d3-analysis-stats',
      caption: 'Decision guide routing data types to t-Test, ANOVA, Chi-Square, and Linear Regression alongside Precision, Recall, F1, and Type I/II error logic.',
      altText: 'Diagram mapping 2 numeric means to t-Test, 3 or more means to One-Way ANOVA, categorical counts to Chi-Square, and 2 numeric continuous variables to Pearson r and Regression, paired with Precision TP/(TP+FP), Recall TP/(TP+FN), and F1 formulas.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Statistical Test Selector and Confusion Matrix"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Applied Statistics Test Selector &amp; Classification Metrics</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Hypothesis Test Decision Map</text><text x="187" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">1-2 Group Means -&gt; t-Test</text><text x="187" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">3+ Group Means -&gt; One-Way ANOVA</text><text x="187" y="150" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Categorical Counts -&gt; Chi-Square (df=(r-1)(c-1))</text><text x="187" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">2 Continuous Vars -&gt; Pearson r / Regression</text><text x="187" y="206" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">p &lt; alpha -&gt; Reject H0 | 4x n -&gt; 1/2 CI Width</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Errors &amp; Classification Formulas</text><text x="533" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Type I (alpha) = False Positive</text><text x="533" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Type II (beta) = False Negative | Power = 1-beta</text><text x="533" y="154" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Precision = TP / (TP + FP)</text><text x="533" y="178" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Recall = TP / (TP + FN)</text><text x="533" y="206" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">F1 = 2(P x R)/(P + R) | YoY &amp; CAGR</text></svg>',
    },
    {
      id: 'dp-diag-04-viz-wcag-kpis',
      title: 'Chart Selection Matrix, Dashboard Tiers & WCAG 2.1 AA Accessibility',
      chapterId: 'dp-ch-04',
      unitId: 'data-plus-d4-viz-reporting',
      caption: 'Visual decision map pairing analytical goals with honest chart encodings, executive/tactical/operational dashboard tiers, and WCAG 4.5:1 / 3.0:1 colorblind-safe standards.',
      altText: 'Diagram pairing chart choices (Bar at zero, Line for time, Scatter for two numeric, Box for spread, Waterfall for bridge) with Strategic, Tactical, and Operational dashboard tiers plus WCAG 4.5:1 text and 3.0:1 chart contrast rules.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Chart Selection and WCAG Accessibility"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Chart Selection, Dashboard Tiers &amp; WCAG 2.1 AA Design</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Chart &amp; KPI Selection</text><text x="187" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Compare Categories -&gt; Bar (Baseline = 0!)</text><text x="187" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Continuous Time -&gt; Line Chart</text><text x="187" y="150" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Spread &amp; Outliers -&gt; Box Plot / Histogram</text><text x="187" y="174" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Step Bridge -&gt; Waterfall | Density -&gt; Heatmap</text><text x="187" y="206" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Strategic (Exec) · Tactical (Drill) · Operational (Live)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">WCAG 2.1 AA Accessible Reporting</text><text x="533" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">Normal Text &gt;= 4.5:1 Contrast</text><text x="533" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Large Text &amp; Chart Graphics &gt;= 3.0:1</text><text x="533" y="154" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">NEVER Color Alone (Use Blue/Orange + Labels)</text><text x="533" y="178" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Provide Alt Text + Accessible Data Table</text><text x="533" y="206" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Stamp Source, Refresh UTC &amp; Metric Formula</text></svg>',
    },
    {
      id: 'dp-diag-05-governance-privacy',
      title: 'Data Governance Triad, 6 Quality Dimensions & GDPR/CCPA Privacy',
      chapterId: 'dp-ch-05',
      unitId: 'data-plus-d5-governance-privacy',
      caption: 'Architecture map showing Owner/Steward/Custodian accountability, all 6 Data Quality dimensions, MDM Golden Record, Lineage, and GDPR vs. CCPA privacy deadlines.',
      altText: 'Diagram showing Data Owner (executive policy), Data Steward (daily quality), and Data Custodian (IT storage/security) alongside the six data quality dimensions (Completeness, Accuracy, Consistency, Timeliness, Uniqueness, Validity) plus MDM Golden Record, Lineage, and GDPR 72h/30d vs CCPA 45d rules.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Data Governance, Quality Dimensions and Privacy"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Data Governance, 6 Quality Dimensions &amp; Privacy Controls</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Roles, MDM &amp; 6 Quality Dimensions</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Owner (Exec) · Steward (SME) · Custodian (IT)</text><text x="187" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">1. Completeness (Non-Null) · 2. Accuracy (Truth)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">3. Consistency (Sync) · 4. Timeliness (SLA)</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">5. Uniqueness (No Dupes) · 6. Validity (Format)</text><text x="187" y="206" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">MDM = Golden Record | Lineage = End-to-End Flow</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#b91c1c" stroke-width="2"/><text x="533" y="74" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7f1d1d">Security &amp; Privacy Controls</text><text x="533" y="102" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">RBAC + Least Privilege + Row-Level Security</text><text x="533" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Masking · Tokenization · Hashing · k-Anonymity</text><text x="533" y="156" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">GDPR (EU): 72h Breach · 30d DSAR · Opt-In</text><text x="533" y="180" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#7f1d1d">CCPA (CA): 45d DSAR · Opt-Out of Sale</text><text x="533" y="208" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#475569">Guard Quasi-Identifiers (ZIP + DOB + Gender)</text></svg>',
    },
  ];
}

module.exports = { COMPTIA_DATA_CHAPTER_SPECS, buildCompTiaDataPlusDiagrams };
