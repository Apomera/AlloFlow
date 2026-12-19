# Adult Family Care Home RUG and Classification Group Calculator Worksheet

## 1. Step 1: Calculate Assistance with Living Skills (ALS) Score

Using the codes from the MDS-ALS assessment form, enter the appropriate scores into Column (A) to determine the Assistance with Living Skills (ALS) score.

| Domain | MDS-ALS Item(s) | Item Description | Scoring Rule (Column A) |
| --- | --- | --- | --- |
| Modified Cognitive Skills | `B3` | Cognitive skills for daily decision-making | If B 3 is greater than 0, Score = 1; otherwise Score = 0. |
| Indicators of Depression, Anxiety, and/or Sad Mood | `E1a` through `E1r` | Negative statements (E1a); Repetitive questions (E1b); Repetitive verbalizations (E1c); Persistent anger (E1d); Self deprecation (E1e); Unrealistic fears (E1f); Recurrent statements of something terrible (E1g); Repetitive health complaints (E1h); Repetitive anxious complaints/concerns (E1i); Unpleasant mood in morning (E1j); Insomnia/sleep pattern change (E1k); Sad, pained, worried facial expressions (E1l); Crying, tearfulness (E1m); Repetitive physical movements (E1n); Withdrawal from activities (E1o); Reduced social interaction (E1p); Inflated self-worth (E1q); Excited behavior, motor excitation (E1r). | Count items in Section E1 with value > 0. If count is 0, 1, or 2, Score = 0; if the count of open paren E 1 is greater than 0 close paren is greater than or equal to 3, Score = 1. |
| Telephone or Arranging Transportation | `G5Ac`, `G5Ag` | Transportation (G5Ac); Assistance to use telephone (G5Ag) | If G of 5 A c is a member of the set 1 comma 2 or G of 5 A g is a member of the set 1 comma 2, Score = 1; otherwise Score = 0. |
| Management of Incontinence Supplies | `H4` | Ability to manage incontinent supplies | If H4 = 0, Score = 0; If H4 = 1, Score = 1; If H4 = 2, Score = 2; If H4 = 3, Score = 0. |
| Self-Administration of Medications | `O5f` | Self-administration of over-the-counter medications | If O5f = 1, Score = 0; otherwise Score = 1. |
| Medication Preparation and Administration | `O6` | Did resident prepare and administer any of their own medications | If O6 = 0, Score = 1; If O6 = 1, Score = 2; If O6 = 2, Score = 1; If O6 = 3, Score = 0. |
| Physician's Orders | `P10` | Number of days physician changed orders | If P 10 is greater than 0, Score = 1; otherwise Score = 0. |

**Daily Living Assistance (ALS) Total:** Sum all outlined boxes in Step 1, Column A (maximum possible ALS score: 9).

## 2. Step 2: Calculate Activities of Daily Living (ADL) Score

Score each of the 7 self-performance ADL items in Column (B) using: Response 0 = 0; Response 1 = 1; Response 2 = 2; Response 3 = 3; Response 4 = 4; Response 8 = 4. Sum all 7 items to calculate the ADL score (range 0 to 28).

| Item Code | Description | Response-to-Score Mapping (Column B) |
| --- | --- | --- |
| G1Aa | Bed mobility, self-performance | 0->0, 1->1, 2->2, 3->3, 4->4, 8->4 |
| G1Ba | Transfer, self-performance | 0->0, 1->1, 2->2, 3->3, 4->4, 8->4 |
| G1Ca | Locomotion, self-performance | 0->0, 1->1, 2->2, 3->3, 4->4, 8->4 |
| G1Da | Dressing, self-performance | 0->0, 1->1, 2->2, 3->3, 4->4, 8->4 |
| G1Ea | Eating, self-performance | 0->0, 1->1, 2->2, 3->3, 4->4, 8->4 |
| G1Fa | Toilet use, self-performance | 0->0, 1->1, 2->2, 3->3, 4->4, 8->4 |
| G1Ga | Personal hygiene, self-performance | 0->0, 1->1, 2->2, 3->3, 4->4, 8->4 |

## 3. Step 3: Instrumental Activities of Daily Living and Bathing (IADL/B) Score

Score Bathing (`G2`) and the 7 IADL items in Column (B) using: Response 0 = 0; Response 1 = 1; Response 2 = 2; Response 3 = 3; Response 4 = 4; Response 8 = 0. Sum Bathing + Total IADL to compute Total IADL/B.

| Item Code | Category | Description | Response-to-Score Mapping (Column B) |
| --- | --- | --- | --- |
| G2 | Bathing | Bathing, self-performance | 0->0, 1->1, 2->2, 3->3, 4->4, 8->0 |
| G5Aa | IADL | Arranging for shopping | 0->0, 1->1, 2->2, 3->3, 4->4, 8->0 |
| G5Ab | IADL | Shopping | 0->0, 1->1, 2->2, 3->3, 4->4, 8->0 |
| G5Ad | IADL | Managing finances | 0->0, 1->1, 2->2, 3->3, 4->4, 8->0 |
| G5Ae | IADL | Managing cash, allowance | 0->0, 1->1, 2->2, 3->3, 4->4, 8->0 |
| G5Af | IADL | Prepares snack | 0->0, 1->1, 2->2, 3->3, 4->4, 8->0 |
| G5Ah | IADL | Light housework | 0->0, 1->1, 2->2, 3->3, 4->4, 8->0 |
| G5Ai | IADL | Laundry | 0->0, 1->1, 2->2, 3->3, 4->4, 8->0 |

## 4. MaineCare Adult Family Care Home RUG Classification Group Chart

Use the Assistance with Living Skills (ALS) score and max of open paren ADL comma IADL slash cap B close paren (the higher of the ADL and IADL/B scores) to determine the MaineCare Adult Family Care Home RUG classification group and case-mix weight:

| Rank | RUG Code | ALS Score | ADL Score | IADL/B Score | Weight |
| --- | --- | --- | --- | --- | --- |
| 1 | AV2 | ALS 7-9 | ADL 7-28 | Not required | 1.657 |
| 2 | AV1 | ALS 7-9 | ADL 0-6 | Not required | 1.210 |
| 3 | AH2 | ALS 5-6 | ADL 7-28 | Not required | 1.360 |
| 4 | AH1 | ALS 5-6 | ADL 0-6 | Not required | 1.027 |
| 5 | AM2 | ALS 2-4 | Not required | IADL/B 12-18 | 0.924 |
| 6 | AM1 | ALS 2-4 | Not required | IADL/B 10-11 | 0.804 |
| 7 | AL1 | ALS 0-4 | Not required | IADL/B 0-9 | 0.551 |
| 8 | BC1 | Unclassified | Unclassified | Unclassified | 0.551 |
