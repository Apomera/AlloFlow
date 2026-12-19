# Pseudocode for MDS-RCA State of Maine Group (Version 2000)

## 1. Calculation Types and RUG Group Table

This specification provides vendor pseudocode for the State of Maine MDS-RCA Residential Care Grouper (Version 2000, last updated September 2002). It defines 15 Resource Utilization Group (RUG) classifications using two calculation types:

- **Hierarchical Type (`strClinicalGroup`, `dblClinicMedicaidWgt`):** A resident is placed in the first qualifying group in precedence order: (1) Impaired, (2) Complex, (3) Behavioral Health, (4) Physical, and (5) Not Classified (`BC1`).
- **Index Maximizing Type (`strPaymentGroup`, `dblPayMedicaidWgt`):** No order of precedence applies; all qualifying groups are evaluated and the resident is assigned to the group with the highest Medicaid Case Mix Index (CMI) weight.

| RUG Group | Hierarchy Category | Hier Order | Order | Short Description | Medicaid Weight (CMI) |
| --- | --- | --- | --- | --- | --- |
| IC1 | Impaired | 1 | 1 | Impaired 15–28 | 2.250 |
| IB1 | Impaired | 1 | 2 | Impaired 12–14 | 1.568 |
| IA1 | Impaired | 1 | 3 | Impaired 0–11 | 1.144 |
| CD1 | Complex | 2 | 4 | Complex 12+ | 1.944 |
| CC1 | Complex | 2 | 5 | Complex 7–11 | 1.593 |
| CB1 | Complex | 2 | 6 | Complex 2–6 | 1.205 |
| CA1 | Complex | 2 | 7 | Complex 0–1 | 0.938 |
| MC1 | Behavioral Health | 3 | 8 | Behavioral Health 16+ | 1.916 |
| MB1 | Behavioral Health | 3 | 9 | Behavioral Health 5–15 | 1.377 |
| MA1 | Behavioral Health | 3 | 10 | Behavioral Health 0–4 | 0.980 |
| PD1 | Physical | 4 | 11 | Physical 11+ | 1.418 |
| PC1 | Physical | 4 | 12 | Physical 8–10 | 1.019 |
| PB1 | Physical | 4 | 13 | Physical 4–7 | 1.004 |
| PA1 | Physical | 4 | 14 | Physical 0–3 | 0.731 |
| BC1 | Not Classified | 5 | 15 | Not Classified | 0.731 |

## 2. Pseudocode Syntax and Pre-Processing Rules

- Lines beginning with `**` are documentation/comment lines; lines ending with `_` continue onto the next line.
- MDS-RCA fields use the prefix `r_` (all required to be character variables, e.g., `r_B3`). Local variables use prefixes `str` (string), `int` (integer), `dbl` (double), and `bol` (boolean).
- Supported commands: `IF ... THEN ... ELSEIF ... ENDIF`, `FOR ... NEXT`, `VAL(str_var)`, `RETURN`, logical operators (`=`, `>`, `<`, `>=`, `<=`, `NOT`), and relational operators (`AND`, `OR`).
- **Required Pre-Processing:** Run edit checks on MDS-RCA records first and replace any invalid field value with `*`. Any record with `*` in any required MDS-RCA field is assigned to `BC1` (Not Classified) and skips classification logic.

## 3. MDS-RCA Input Fields Used in Grouper

| Domain | MDS-RCA Items | Description |
| --- | --- | --- |
| Cognitive Skills | `B3` | Cognitive skills for daily decision making (`B3 = 3` triggers Impaired group) |
| Mood and Anxiety Indicators | `E1a`–`E1r` (18 items) | Negative statements, repetitive questions/verbalizations, persistent anger, self-deprecation, unrealistic fears, recurrent bad-event statements, health/anxious complaints, unpleasant morning mood, insomnia, sad expressions, crying, repetitive movements, withdrawal, reduced social interaction, inflated self-worth, motor excitation |
| Physical Functioning (ADLs) | `G1aa`–`G1ga` (7 items) | Bed mobility, Transfer, Locomotion out of room, Dressing, Eating, Toilet use, Personal hygiene (score `8` recoded to `4`) |
| Diagnoses | `I1a, I1r, I1s, I1v, I1w, I1z, I1ww` | Diabetes mellitus, aphasia, cerebral palsy, hemiplegia/hemiparesis, multiple sclerosis, quadriplegia, explicit terminal prognosis |
| Health Conditions | `J1e, J1f` | Delusions and hallucinations |
| Skin and Ulcers | `M1b, M2a`–`M2d` | Burns; Stage 1 through Stage 4 ulcers |
| Injections and Treatments | `O4ag, P1aa, P1ab, P1bda` | Daily injections (7 days with diabetes), chemotherapy/radiation, oxygen, respiratory therapy (is greater than or equal to 5 days) |
| Behavioral Interventions | `P2a`–`P2j` (10 items) | Behavior evaluation/management, licensed mental health evaluation (90 days), group therapy, environmental changes, reorientation, validation/redirection, crisis intervention, crisis stabilization unit, other |
| Ongoing Monitoring and Orders | `P3a, P3b, P10` | Acute physical/psychiatric condition monitoring, new treatment/medication monitoring, physician orders in last 14 days (is greater than or equal to 4) |

## 4. Grouper Logic Summary and Complete Vendor Pseudocode

For each valid record, total ADL score is computed across all 7 Section G items (recoding `8` to `4`):

intADL

=

Bed

+

Transfer

+

Locomotion

+

Dressing

+

Eating

+

Toilet

+

Hygiene

Mood/Behavioral Health (`bolMood = TRUE`) is triggered when intE 1 Count is greater than 1, intP 2 Count is greater than 2, `r_J1e = "1"`, or `r_J1f = "1"`. The complete vendor pseudocode from Pages 5–14 is preserved verbatim below:

```
**********************************************BEGINNING OF PSEUDOCODE****************************************
intRsCount = number of records to be grouped
move to the first record
** loop through records one at a time and execute code
FOR <each record>
** assigns starting values to rugiii variables

strFieldPutInComplex = ""
strFieldPutInUnclassified = ""
strFieldPutInBehavioral = ""
strFieldPutInImpaired = ""
strClinicalGroup = "BC1"
strPaymentGroup = "BC1"
dblPayMedicaidWgt = -999.9
dblClinicMedicaidWgt = -999.9
bolComplex = FALSE
bolMood = FALSE
intADL_Bed = 0
intADL_Transfer = 0
intADL_Locomotion = 0
intADL_Dressing = 0
intADL_Eating = 0
intADL_Toilet = 0
intADL_Hygiene = 0
intADL = 0
intE1Count = 0
intP2Count = 0
**************************************************************************
** Catch stars for unclassified here (records with invalid values)
**************************************************************************
IF <r_B3> = "*" THEN
bolUnclassified = TRUE
ELSEIF r_E1a = "*" THEN
bolUnclassified = TRUE
ELSEIF r_E1b = "*" THEN
bolUnclassified = TRUE
ELSEIF r_E1c = "*" THEN
bolUnclassified = TRUE
ELSEIF r_E1d = "*" THEN
bolUnclassified = TRUE
ELSEIF r_E1e = "*" THEN
bolUnclassified = TRUE
ELSEIF r_E1f = "*" THEN
bolUnclassified = TRUE
ELSEIF r_E1g = "*" THEN
bolUnclassified = TRUE
ELSEIF r_E1h = "*" THEN
bolUnclassified = TRUE
ELSEIF r_E1i = "*" THEN
bolUnclassified = TRUE
ELSEIF r_E1j = "*" THEN
bolUnclassified = TRUE
ELSEIF r_E1k = "*" THEN
bolUnclassified = TRUE
ELSEIF r_E1l = "*" THEN
bolUnclassified = TRUE
ELSEIF r_E1m = "*" THEN
bolUnclassified = TRUE
ELSEIF r_E1n = "*" THEN

bolUnclassified = TRUE
ELSEIF r_E1o = "*" THEN
bolUnclassified = TRUE
ELSEIF r_E1p = "*" THEN
bolUnclassified = TRUE
ELSEIF r_E1q = "*" THEN
bolUnclassified = TRUE
ELSEIF r_E1r = "*" THEN
bolUnclassified = TRUE
ELSEIF r_G1aa = "*" THEN
bolUnclassified = TRUE
ELSEIF r_G1ba = "*" THEN
bolUnclassified = TRUE
ELSEIF r_G1ca = "*" THEN
bolUnclassified = TRUE
ELSEIF r_G1da = "*" THEN
bolUnclassified = TRUE
ELSEIF r_G1ea = "*" THEN
bolUnclassified = TRUE
ELSEIF r_G1fa = "*" THEN
bolUnclassified = TRUE
ELSEIF r_G1ga = "*" THEN
bolUnclassified = TRUE
ELSEIF r_I1a = "*" THEN
bolUnclassified = TRUE
ELSEIF r_I1r = "*" THEN
bolUnclassified = TRUE
ELSEIF r_I1s = "*" THEN
bolUnclassified = TRUE
ELSEIF r_I1v = "*" THEN
bolUnclassified = TRUE
ELSEIF r_I1w = "*" THEN
bolUnclassified = TRUE
ELSEIF r_I1z = "*" THEN
bolUnclassified = TRUE
ELSEIF r_I1ww = "*" THEN
bolUnclassified = TRUE
ELSEIF r_J1e = "*" THEN
bolUnclassified = TRUE
ELSEIF r_J1f = "*" THEN
bolUnclassified = TRUE
ELSEIF r_M1b = "*" THEN
bolUnclassified = TRUE
ELSEIF r_M2a = "*" THEN
bolUnclassified = TRUE
ELSEIF r_M2b = "*" THEN
bolUnclassified = TRUE
ELSEIF r_M2c = "*" THEN
bolUnclassified = TRUE
ELSEIF r_M2d = "*" THEN
bolUnclassified = TRUE
ELSEIF r_O4ag = "*" THEN
bolUnclassified = TRUE
ELSEIF r_P1aa = "*" THEN
bolUnclassified = TRUE
ELSEIF r_P1ab = "*" THEN

bolUnclassified = TRUE
ELSEIF r_P1bda = "*" THEN
bolUnclassified = TRUE
ELSEIF r_P2a = "*" THEN
bolUnclassified = TRUE
ELSEIF r_P2b = "*" THEN
bolUnclassified = TRUE
ELSEIF r_P2c = "*" THEN
bolUnclassified = TRUE
ELSEIF r_P2d = "*" THEN
bolUnclassified = TRUE
ELSEIF r_P2e = "*" THEN
bolUnclassified = TRUE
ELSEIF r_P2f = "*" THEN
bolUnclassified = TRUE
ELSEIF r_P2g = "*" THEN
bolUnclassified = TRUE
ELSEIF r_P2h = "*" THEN
bolUnclassified = TRUE
ELSEIF r_P2i = "*" THEN
bolUnclassified = TRUE
ELSEIF r_P2j = "*" THEN
bolUnclassified = TRUE
ELSEIF r_P3a = "*" THEN
bolUnclassified = TRUE
ELSEIF r_P3b = "*" THEN
bolUnclassified = TRUE
ELSEIF r_P10 = "**" Or r_P10 = "*" THEN
bolUnclassified = TRUE
End IF
IF bolUnclassified = TRUE THEN
strClinical Group = "BC1"
strPaymentGroup = "BC1"
dblClinicMedicaidWgt = CMI for BC1 rug group
dblPayMedicaidWgt = CMI for BC1 rug group
ELSE ' if all valid values then do the following
************************************************************************
** Calculate ADL scores
************************************************************************
IF r_G1aa = "0" THEN
intADL_Bed = 0
ELSEIF r_G1aa = "1" THEN
intADL_Bed = 1
ELSEIF r_G1aa = "2" THEN
intADL_Bed = 2
ELSEIF r_G1aa = "3" THEN
intADL_Bed = 3
ELSEIF (r_G1aa = "4" Or r_G1aa = "8") THEN
intADL_Bed = 4
End IF

**ADL SCORE FOR TRANSFER
IF r_G1ba = "0" THEN
intADL_Transfer = 0
ELSEIF r_G1ba = "1" THEN
intADL_Transfer = 1
ELSEIF r_G1ba = "2" THEN
intADL_Transfer = 2
ELSEIF r_G1ba = "3" THEN
intADL_Transfer = 3
ELSEIF (r_G1ba = "4" Or r_G1ba = "8") THEN
intADL_Transfer = 4
End IF
**ADL SCORE FOR LOCOMOTION
IF r_G1ca = "0" THEN
intADL_Locomotion = 0
ELSEIF r_G1ca = "1" THEN
intADL_Locomotion = 1
ELSEIF r_G1ca = "2" THEN
intADL_Locomotion = 2
ELSEIF r_G1ca = "3" THEN
intADL_Locomotion = 3
ELSEIF (r_G1ca = "4" Or r_G1ca = "8") THEN
intADL_Locomotion = 4
End IF
**ADL SCORE FOR DRESSING
IF r_G1da = "0" THEN
intADL_Dressing = 0
ELSEIF r_G1da = "1" THEN
intADL_Dressing = 1
ELSEIF r_G1da = "2" THEN
intADL_Dressing = 2
ELSEIF r_G1da = "3" THEN
intADL_Dressing = 3
ELSEIF (r_G1da = "4" Or r_G1da = "8") THEN
intADL_Dressing = 4
End IF
**ADL SCORE FOR EATING
IF r_G1ea = "0" THEN
intADL_Eating = 0
ELSEIF r_G1ea = "1" THEN
intADL_Eating = 1
ELSEIF r_G1ea = "2" THEN
intADL_Eating = 2
ELSEIF r_G1ea = "3" THEN
intADL_Eating = 3
ELSEIF (r_G1ea = "4" Or r_G1ea = "8") THEN
intADL_Eating = 4
End IF

**ADL SCORE FOR TOILET
IF r_G1fa = "0" THEN
intADL_Toilet = 0
ELSEIF r_G1fa = "1" THEN
intADL_Toilet = 1
ELSEIF r_G1fa = "2" THEN
intADL_Toilet = 2
ELSEIF r_G1fa = "3" THEN
intADL_Toilet = 3
ELSEIF (r_G1fa = "4" Or r_G1fa = "8") THEN
intADL_Toilet = 4
End IF
**ADL SCORE FOR HYGIENE
IF r_G1ga = "0" THEN
intADL_Hygiene = 0
ELSEIF r_G1ga = "1" THEN
intADL_Hygiene = 1
ELSEIF r_G1ga = "2" THEN
intADL_Hygiene = 2
ELSEIF r_G1ga = "3" THEN
intADL_Hygiene = 3
ELSEIF (r_G1ga = "4" Or r_G1ga = "8") THEN
intADL_Hygiene = 4
End IF
**************************************************************************
** get total ADL SCORE
**************************************************************************
intADL = intADL_Bed + intADL_Transfer + intADL_Locomotion + intADL_Dressing
intADL = intADL + intADL_Eating + intADL_Toilet + intADL_Hygiene
***************************************************************************
**SET COMPLEX FLAG
***************************************************************************
IF r_I1a = "1" And r_O4ag = "7" THEN
bolComplex = TRUE
ELSEIF r_I1r = "1" Or r_I1s = "1" Or r_I1v = "1" THEN
bolComplex = TRUE
ELSEIF r_I1w = "1" Or r_I1ww = "1" Or r_I1z = "1" _
Or r_M1b = "1" THEN
bolComplex = TRUE
ELSEIF r_P3a = "1" Or r_P3a = "2" _
Or r_P3a = "3" THEN
bolComplex = TRUE
ELSEIF r_P3b = "1" Or r_P3b = "2" _
Or r_P3b = "3" THEN
bolComplex = TRUE
ELSEIF r_P1aa = "1" Or r_P1ab = "1" THEN

bolComplex = TRUE
ELSEIF VAL(r_P1bda) >= 5 Or VAL(r_P10) >= 4 THEN
bolComplex = TRUE
ELSEIF r_M2a > "0" Or r_M2b > "0" Or r_M2c > "0" Or r_M2d > "0" THEN
bolComplex = TRUE
End IF
** end SET complex flag
**Calculate BEHAVIOR COUNTS
IF r_E1a > "0" THEN
intE1Count = intE1Count + 1
End IF
IF r_E1b > "0" THEN
intE1Count = intE1Count + 1
End IF
IF r_E1c > "0" THEN
intE1Count = intE1Count + 1
End IF
IF r_E1d > "0" THEN
intE1Count = intE1Count + 1
End IF
IF r_E1e > "0" THEN
intE1Count = intE1Count + 1
End IF
IF r_E1f > "0" THEN
intE1Count = intE1Count + 1
End IF
IF r_E1g > "0" THEN
intE1Count = intE1Count + 1
End IF
IF r_E1h > "0" THEN
intE1Count = intE1Count + 1
End IF
IF r_E1i > "0" THEN
intE1Count = intE1Count + 1
End IF
IF r_E1j > "0" THEN
intE1Count = intE1Count + 1
IF r_E1k > "0" THEN
intE1Count = intE1Count + 1
End IF
IF r_E1l > "0" THEN
intE1Count = intE1Count + 1
End IF
IF r_E1m > "0" THEN
intE1Count = intE1Count + 1
End IF
IF r_E1n > "0" THEN
intE1Count = intE1Count + 1
End IF
IF r_E1o > "0" THEN
intE1Count = intE1Count + 1
End IF

IF r_E1p > "0" THEN
intE1Count = intE1Count + 1
End IF
IF r_E1q > "0" THEN
intE1Count = intE1Count + 1
End IF
IF r_E1r > "0" THEN
intE1Count = intE1Count + 1
End IF
IF r_P2a = "1" THEN
intP2Count = intP2Count + 1
End IF
IF r_P2b = "1" THEN
intP2Count = intP2Count + 1
End IF
IF r_P2c = "1" THEN
intP2Count = intP2Count + 1
End IF
IF r_P2d = "1" THEN
intP2Count = intP2Count + 1
End IF
IF r_P2e = "1" THEN
intP2Count = intP2Count + 1
End IF
IF r_P2f = "1" THEN
intP2Count = intP2Count + 1
End IF
IF r_P2g = "1" THEN
intP2Count = intP2Count + 1
End IF
IF r_P2h = "1" THEN
intP2Count = intP2Count + 1
End IF
IF r_P2i = "1" THEN
intP2Count = intP2Count + 1
End IF
IF r_P2j = "1" THEN
intP2Count = intP2Count + 1
End IF
** sets mood indicated to TRUE if condition is met
IF intE1Count > 1 Or intP2Count > 2 THEN
bolMood = TRUE
End IF
IF r_J1e = "1" THEN
bolMood = TRUE
End IF
IF r_J1f = "1" THEN
bolMood = TRUE
End IF

**************************************************************************************************************
** CALCULATE CLINICAL GROUP and PAYMENT GROUP
***************************************************************************************************************
** checks if B3 equals 3 then record falls into the Impaired Hier group for the Hierarchical Group
IF r_B3 = "3" THEN
** checks ADL score to determine which of the Impair subgroups will the record fall into
IF intADL >= 15 THEN
strClinicalGroup = "IC1"
strPaymentGroup = "IC1"
dblPayMedicaidWgt = CMI for the IC1 group
dblClinicMedicaidWgt = CMI for the IC1 group
ELSEIF intADL >= 12 And intADL <= 14 THEN
strClinicalGroup = "IB1"
strPaymentGroup = "IB1"
dblPayMedicaidWgt = CMI for the IB1 group
dblClinicMedicaidWgt = CMI for the IB1 group
ELSEIF intADL >= 0 And intADL <= 11 THEN
strClinicalGroup = "IA1"
strPaymentGroup = "IA1"
dblPayMedicaidWgt = CMI for the IA1 group
dblClinicMedicaidWgt = CMI for the IA1 group
End IF ** intADL >=15
End IF ** b3 = 3
** checks for complex flag if TRUE then using ADL score determines which of the Complex subgroup the record falls into
** for the Hierarchical Group then checks the CMI to see if its lower than the current CMI if it is then the dblPayMedicaidWgt
** is set to the current CMI
IF bolComplex = TRUE THEN
IF intADL >= 12 THEN
IF strClinicalGroup = "BC1" THEN ** clinical group has not been previously set by qualifying for a rug group thus far
strClinicalGroup = "CD1"
dblClinicMedicaidWgt = CMI for the CD1 rug group
End IF
IF dblPayMedicaidWgt < dblClinicMedicaidWgt THEN
dblPayMedicaidWgt = CMI for the CD1 rug group
strPaymentGroup = "CD1"
End IF
ELSEIF intADL >= 7 And intADL <= 11 THEN
IF strClinicalGroup = "BC1" THEN
strClinicalGroup = "CC1"
dblClinicMedicaidWgt = CMI for the CC1 rug group
End IF
IF dblPayMedicaidWgt < CMI for the CC1 rug group THEN
dblPayMedicaidWgt = CMI for the CC1 rug group
strPaymentGroup = "CC1"
End IF

ELSEIF intADL >= 2 And intADL <= 6 THEN
IF strClinicalGroup = "BC1" THEN
strClinicalGroup = "CB1"
dblClinicMedicaidWgt = CMI for the CB1 rug group
End IF
IF dblPayMedicaidWgt < CMI for the CB1 rug group THEN
dblPayMedicaidWgt = CMI for the CB1 rug group
strPaymentGroup = "CB1"
End IF
ELSEIF intADL >= 0 And intADL <= 1 THEN
IF strClinicalGroup = "BC1" THEN
strClinicalGroup = "CA1"
dblClinicMedicaidWgt = CMI for the CA1 rug group
End IF
IF dblPayMedicaidWgt < CMI for the CA1 rug group THEN
dblPayMedicaidWgt = CMI for the CA1 rug group
strPaymentGroup = "CA1"
End IF
End IF ** intADL >= 12
End IF ** end complex group
** checks for mood flag if TRUE then using ADL score determines which of the mod subgroup the record falls into for the
** Hierarchical group
IF bolMood = TRUE THEN
IF intADL >= 16 THEN
IF strClinicalGroup = "BC1" THEN
strClinicalGroup = "MC1"
dblClinicMedicaidWgt = CMI for the MC1 rug group
End IF
IF dblPayMedicaidWgt < CMI for the MC1 rug group THEN
dblPayMedicaidWgt = CMI for the MC1 rug group
strPaymentGroup = "MC1"
End IF
ELSEIF intADL >= 5 And intADL <= 15 THEN
IF strClinicalGroup = "BC1" THEN
strClinicalGroup = "MB1"
dblClinicMedicaidWgt = CMI for the MB1 rug group
End IF
IF dblPayMedicaidWgt < CMI for the MB1 rug group THEN
dblPayMedicaidWgt = CMI for the MB1 rug group
strPaymentGroup = "MB1"
End IF
ELSEIF intADL >= 0 And intADL <= 4 THEN
IF strClinicalGroup = "BC1" THEN
strClinicalGroup = "MA1"
dblClinicMedicaidWgt = CMI for the MA1 rug group
End IF
IF dblPayMedicaidWgt CMI for the MA1 rug group THEN
dblPayMedicaidWgt = CMI for the MA1 rug group
strPaymentGroup = "MA1"
End IF
End IF ** intadl>=16
End IF **end bolMood = TRUE
** sets to which physical group dependent on adl score

IF intADL >= 11 THEN
IF strClinicalGroup = "BC1" THEN
strClinicalGroup = "PD1"
dblClinicMedicaidWgt = CMI for the PD1 rug group
End IF
IF dblPayMedicaidWgt < CMI for the PD1 rug group THEN
dblPayMedicaidWgt = CMI for the PD1 rug group
strPaymentGroup = "PD1"
End IF
ELSEIF intADL >= 8 And intADL <= 10 THEN
IF strClinicalGroup = "BC1" THEN
strClinicalGroup = "PC1"
dblClinicMedicaidWgt = CMI for the PC1 rug group
End IF
IF dblPayMedicaidWgt < CMI for the PC1 rug group THEN
dblPayMedicaidWgt CMI for the PC1 rug group
strPaymentGroup = "PC1"
End IF
ELSEIF intADL >= 4 And intADL <= 7 THEN
IF strClinicalGroup = "BC1" THEN
strClinicalGroup = "PB1"
dblClinicMedicaidWgt = CMI for the PB1 rug group
End IF
IF dblPayMedicaidWgt < CMI for the PB1 rug group THEN
dblPayMedicaidWgt = CMI for the PB1 rug group
strPaymentGroup = "PB1"
End IF
ELSEIF intADL >= 0 And intADL <= 3 THEN
IF strClinicalGroup = "BC1" THEN
strClinicalGroup = "PA1"
dblClinicMedicaidWgt = CMI for the PA1 rug group
End IF
IF dblPayMedicaidWgt < CMI for the PA1 rug group THEN
dblPayMedicaidWgt = CMI for the PA1 rug group
strPaymentGroup = "PA1"
End IF
End IF **int adl >=11
End IF ** end IF strFieldPutInUnclassified <> ""
** Update the following:
Hierarchical Type Rug Group = strClinicalGroup
Hierarchical Type CMI = dblClinicMedicaidWgt
Index type Rug Group = strPaymentGroup
Index type CMI = dblPayMedicaidWgt
** move to next record
NEXT intI
** end after last record processed
RETURN
```
