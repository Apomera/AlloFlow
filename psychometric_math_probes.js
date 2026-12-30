// psychometric_math_probes.js
// Duplicate of psychometric_math_probes.json, the file the app actually loads
// (AlloFlowANTI.txt fetches the JSON). Both are written by
// dev-tools/generate_fixed_math_probe_forms.cjs; do not edit either by hand.
// tests/math_review3_probe_forms_equivalence.test.js fails if they drift.
// Version 2 fixed forms A/B/C (2026-10-20): parallel slot blueprints per grade,
// standards claims in each form's `standards` field.
(function (data) {
  window.MATH_PROBE_BANKS = data.MATH_PROBE_BANKS;
  window.MISSING_NUMBER_PROBES = data.MISSING_NUMBER_PROBES;
  window.QUANTITY_DISCRIMINATION_PROBES = data.QUANTITY_DISCRIMINATION_PROBES;
})({
  "MATH_PROBE_BANKS": {
    "1": {
      "A": {
        "version": 2,
        "operation": "mixed",
        "difficulty": "within20",
        "timeLimit": 120,
        "standards": [
          "1.OA.6"
        ],
        "problems": [
          {
            "a": 16,
            "b": 2,
            "op": "add",
            "symbol": "+",
            "answer": 18
          },
          {
            "a": 18,
            "b": 9,
            "op": "sub",
            "symbol": "−",
            "answer": 9
          },
          {
            "a": 4,
            "b": 8,
            "op": "add",
            "symbol": "+",
            "answer": 12
          },
          {
            "a": 13,
            "b": 4,
            "op": "sub",
            "symbol": "−",
            "answer": 9
          },
          {
            "a": 9,
            "b": 7,
            "op": "add",
            "symbol": "+",
            "answer": 16
          },
          {
            "a": 18,
            "b": 1,
            "op": "sub",
            "symbol": "−",
            "answer": 17
          },
          {
            "a": 13,
            "b": 5,
            "op": "add",
            "symbol": "+",
            "answer": 18
          },
          {
            "a": 15,
            "b": 7,
            "op": "sub",
            "symbol": "−",
            "answer": 8
          },
          {
            "a": 9,
            "b": 6,
            "op": "add",
            "symbol": "+",
            "answer": 15
          },
          {
            "a": 14,
            "b": 5,
            "op": "sub",
            "symbol": "−",
            "answer": 9
          },
          {
            "a": 14,
            "b": 1,
            "op": "add",
            "symbol": "+",
            "answer": 15
          },
          {
            "a": 11,
            "b": 6,
            "op": "sub",
            "symbol": "−",
            "answer": 5
          },
          {
            "a": 3,
            "b": 9,
            "op": "add",
            "symbol": "+",
            "answer": 12
          },
          {
            "a": 15,
            "b": 1,
            "op": "sub",
            "symbol": "−",
            "answer": 14
          },
          {
            "a": 4,
            "b": 9,
            "op": "add",
            "symbol": "+",
            "answer": 13
          },
          {
            "a": 14,
            "b": 3,
            "op": "sub",
            "symbol": "−",
            "answer": 11
          },
          {
            "a": 8,
            "b": 8,
            "op": "add",
            "symbol": "+",
            "answer": 16
          },
          {
            "a": 13,
            "b": 3,
            "op": "sub",
            "symbol": "−",
            "answer": 10
          },
          {
            "a": 5,
            "b": 9,
            "op": "add",
            "symbol": "+",
            "answer": 14
          },
          {
            "a": 11,
            "b": 7,
            "op": "sub",
            "symbol": "−",
            "answer": 4
          },
          {
            "a": 8,
            "b": 7,
            "op": "add",
            "symbol": "+",
            "answer": 15
          },
          {
            "a": 13,
            "b": 5,
            "op": "sub",
            "symbol": "−",
            "answer": 8
          },
          {
            "a": 11,
            "b": 7,
            "op": "add",
            "symbol": "+",
            "answer": 18
          },
          {
            "a": 11,
            "b": 3,
            "op": "sub",
            "symbol": "−",
            "answer": 8
          },
          {
            "a": 11,
            "b": 1,
            "op": "add",
            "symbol": "+",
            "answer": 12
          }
        ]
      },
      "B": {
        "version": 2,
        "operation": "mixed",
        "difficulty": "within20",
        "timeLimit": 120,
        "standards": [
          "1.OA.6"
        ],
        "problems": [
          {
            "a": 14,
            "b": 2,
            "op": "add",
            "symbol": "+",
            "answer": 16
          },
          {
            "a": 13,
            "b": 6,
            "op": "sub",
            "symbol": "−",
            "answer": 7
          },
          {
            "a": 7,
            "b": 6,
            "op": "add",
            "symbol": "+",
            "answer": 13
          },
          {
            "a": 12,
            "b": 7,
            "op": "sub",
            "symbol": "−",
            "answer": 5
          },
          {
            "a": 2,
            "b": 9,
            "op": "add",
            "symbol": "+",
            "answer": 11
          },
          {
            "a": 15,
            "b": 2,
            "op": "sub",
            "symbol": "−",
            "answer": 13
          },
          {
            "a": 13,
            "b": 1,
            "op": "add",
            "symbol": "+",
            "answer": 14
          },
          {
            "a": 12,
            "b": 9,
            "op": "sub",
            "symbol": "−",
            "answer": 3
          },
          {
            "a": 7,
            "b": 7,
            "op": "add",
            "symbol": "+",
            "answer": 14
          },
          {
            "a": 11,
            "b": 5,
            "op": "sub",
            "symbol": "−",
            "answer": 6
          },
          {
            "a": 12,
            "b": 6,
            "op": "add",
            "symbol": "+",
            "answer": 18
          },
          {
            "a": 16,
            "b": 8,
            "op": "sub",
            "symbol": "−",
            "answer": 8
          },
          {
            "a": 6,
            "b": 6,
            "op": "add",
            "symbol": "+",
            "answer": 12
          },
          {
            "a": 18,
            "b": 3,
            "op": "sub",
            "symbol": "−",
            "answer": 15
          },
          {
            "a": 3,
            "b": 8,
            "op": "add",
            "symbol": "+",
            "answer": 11
          },
          {
            "a": 19,
            "b": 2,
            "op": "sub",
            "symbol": "−",
            "answer": 17
          },
          {
            "a": 7,
            "b": 4,
            "op": "add",
            "symbol": "+",
            "answer": 11
          },
          {
            "a": 18,
            "b": 8,
            "op": "sub",
            "symbol": "−",
            "answer": 10
          },
          {
            "a": 5,
            "b": 7,
            "op": "add",
            "symbol": "+",
            "answer": 12
          },
          {
            "a": 15,
            "b": 6,
            "op": "sub",
            "symbol": "−",
            "answer": 9
          },
          {
            "a": 6,
            "b": 8,
            "op": "add",
            "symbol": "+",
            "answer": 14
          },
          {
            "a": 14,
            "b": 9,
            "op": "sub",
            "symbol": "−",
            "answer": 5
          },
          {
            "a": 13,
            "b": 2,
            "op": "add",
            "symbol": "+",
            "answer": 15
          },
          {
            "a": 12,
            "b": 8,
            "op": "sub",
            "symbol": "−",
            "answer": 4
          },
          {
            "a": 12,
            "b": 1,
            "op": "add",
            "symbol": "+",
            "answer": 13
          }
        ]
      },
      "C": {
        "version": 2,
        "operation": "mixed",
        "difficulty": "within20",
        "timeLimit": 120,
        "standards": [
          "1.OA.6"
        ],
        "problems": [
          {
            "a": 13,
            "b": 4,
            "op": "add",
            "symbol": "+",
            "answer": 17
          },
          {
            "a": 12,
            "b": 5,
            "op": "sub",
            "symbol": "−",
            "answer": 7
          },
          {
            "a": 7,
            "b": 8,
            "op": "add",
            "symbol": "+",
            "answer": 15
          },
          {
            "a": 16,
            "b": 9,
            "op": "sub",
            "symbol": "−",
            "answer": 7
          },
          {
            "a": 6,
            "b": 5,
            "op": "add",
            "symbol": "+",
            "answer": 11
          },
          {
            "a": 19,
            "b": 6,
            "op": "sub",
            "symbol": "−",
            "answer": 13
          },
          {
            "a": 17,
            "b": 1,
            "op": "add",
            "symbol": "+",
            "answer": 18
          },
          {
            "a": 12,
            "b": 6,
            "op": "sub",
            "symbol": "−",
            "answer": 6
          },
          {
            "a": 8,
            "b": 6,
            "op": "add",
            "symbol": "+",
            "answer": 14
          },
          {
            "a": 12,
            "b": 4,
            "op": "sub",
            "symbol": "−",
            "answer": 8
          },
          {
            "a": 17,
            "b": 2,
            "op": "add",
            "symbol": "+",
            "answer": 19
          },
          {
            "a": 14,
            "b": 6,
            "op": "sub",
            "symbol": "−",
            "answer": 8
          },
          {
            "a": 8,
            "b": 9,
            "op": "add",
            "symbol": "+",
            "answer": 17
          },
          {
            "a": 16,
            "b": 1,
            "op": "sub",
            "symbol": "−",
            "answer": 15
          },
          {
            "a": 9,
            "b": 9,
            "op": "add",
            "symbol": "+",
            "answer": 18
          },
          {
            "a": 16,
            "b": 5,
            "op": "sub",
            "symbol": "−",
            "answer": 11
          },
          {
            "a": 8,
            "b": 5,
            "op": "add",
            "symbol": "+",
            "answer": 13
          },
          {
            "a": 14,
            "b": 1,
            "op": "sub",
            "symbol": "−",
            "answer": 13
          },
          {
            "a": 9,
            "b": 2,
            "op": "add",
            "symbol": "+",
            "answer": 11
          },
          {
            "a": 13,
            "b": 7,
            "op": "sub",
            "symbol": "−",
            "answer": 6
          },
          {
            "a": 6,
            "b": 9,
            "op": "add",
            "symbol": "+",
            "answer": 15
          },
          {
            "a": 11,
            "b": 4,
            "op": "sub",
            "symbol": "−",
            "answer": 7
          },
          {
            "a": 18,
            "b": 1,
            "op": "add",
            "symbol": "+",
            "answer": 19
          },
          {
            "a": 13,
            "b": 8,
            "op": "sub",
            "symbol": "−",
            "answer": 5
          },
          {
            "a": 11,
            "b": 3,
            "op": "add",
            "symbol": "+",
            "answer": 14
          }
        ]
      }
    },
    "2": {
      "A": {
        "version": 2,
        "operation": "mixed",
        "difficulty": "within100",
        "timeLimit": 120,
        "standards": [
          "2.NBT.5"
        ],
        "problems": [
          {
            "a": 13,
            "b": 68,
            "op": "add",
            "symbol": "+",
            "answer": 81
          },
          {
            "a": 31,
            "b": 18,
            "op": "sub",
            "symbol": "−",
            "answer": 13
          },
          {
            "a": 11,
            "b": 46,
            "op": "add",
            "symbol": "+",
            "answer": 57
          },
          {
            "a": 96,
            "b": 14,
            "op": "sub",
            "symbol": "−",
            "answer": 82
          },
          {
            "a": 12,
            "b": 75,
            "op": "add",
            "symbol": "+",
            "answer": 87
          },
          {
            "a": 74,
            "b": 59,
            "op": "sub",
            "symbol": "−",
            "answer": 15
          },
          {
            "a": 26,
            "b": 49,
            "op": "add",
            "symbol": "+",
            "answer": 75
          },
          {
            "a": 73,
            "b": 21,
            "op": "sub",
            "symbol": "−",
            "answer": 52
          },
          {
            "a": 42,
            "b": 53,
            "op": "add",
            "symbol": "+",
            "answer": 95
          },
          {
            "a": 28,
            "b": 17,
            "op": "sub",
            "symbol": "−",
            "answer": 11
          },
          {
            "a": 52,
            "b": 11,
            "op": "add",
            "symbol": "+",
            "answer": 63
          },
          {
            "a": 61,
            "b": 12,
            "op": "sub",
            "symbol": "−",
            "answer": 49
          },
          {
            "a": 42,
            "b": 38,
            "op": "add",
            "symbol": "+",
            "answer": 80
          },
          {
            "a": 83,
            "b": 36,
            "op": "sub",
            "symbol": "−",
            "answer": 47
          },
          {
            "a": 45,
            "b": 26,
            "op": "add",
            "symbol": "+",
            "answer": 71
          },
          {
            "a": 98,
            "b": 11,
            "op": "sub",
            "symbol": "−",
            "answer": 87
          },
          {
            "a": 29,
            "b": 44,
            "op": "add",
            "symbol": "+",
            "answer": 73
          },
          {
            "a": 78,
            "b": 19,
            "op": "sub",
            "symbol": "−",
            "answer": 59
          },
          {
            "a": 43,
            "b": 43,
            "op": "add",
            "symbol": "+",
            "answer": 86
          },
          {
            "a": 36,
            "b": 25,
            "op": "sub",
            "symbol": "−",
            "answer": 11
          },
          {
            "a": 35,
            "b": 48,
            "op": "add",
            "symbol": "+",
            "answer": 83
          },
          {
            "a": 26,
            "b": 13,
            "op": "sub",
            "symbol": "−",
            "answer": 13
          },
          {
            "a": 36,
            "b": 37,
            "op": "add",
            "symbol": "+",
            "answer": 73
          },
          {
            "a": 83,
            "b": 49,
            "op": "sub",
            "symbol": "−",
            "answer": 34
          },
          {
            "a": 58,
            "b": 41,
            "op": "add",
            "symbol": "+",
            "answer": 99
          }
        ]
      },
      "B": {
        "version": 2,
        "operation": "mixed",
        "difficulty": "within100",
        "timeLimit": 120,
        "standards": [
          "2.NBT.5"
        ],
        "problems": [
          {
            "a": 42,
            "b": 18,
            "op": "add",
            "symbol": "+",
            "answer": 60
          },
          {
            "a": 80,
            "b": 19,
            "op": "sub",
            "symbol": "−",
            "answer": 61
          },
          {
            "a": 21,
            "b": 38,
            "op": "add",
            "symbol": "+",
            "answer": 59
          },
          {
            "a": 97,
            "b": 84,
            "op": "sub",
            "symbol": "−",
            "answer": 13
          },
          {
            "a": 64,
            "b": 13,
            "op": "add",
            "symbol": "+",
            "answer": 77
          },
          {
            "a": 62,
            "b": 16,
            "op": "sub",
            "symbol": "−",
            "answer": 46
          },
          {
            "a": 26,
            "b": 69,
            "op": "add",
            "symbol": "+",
            "answer": 95
          },
          {
            "a": 82,
            "b": 11,
            "op": "sub",
            "symbol": "−",
            "answer": 71
          },
          {
            "a": 12,
            "b": 65,
            "op": "add",
            "symbol": "+",
            "answer": 77
          },
          {
            "a": 75,
            "b": 34,
            "op": "sub",
            "symbol": "−",
            "answer": 41
          },
          {
            "a": 31,
            "b": 62,
            "op": "add",
            "symbol": "+",
            "answer": 93
          },
          {
            "a": 72,
            "b": 56,
            "op": "sub",
            "symbol": "−",
            "answer": 16
          },
          {
            "a": 49,
            "b": 33,
            "op": "add",
            "symbol": "+",
            "answer": 82
          },
          {
            "a": 84,
            "b": 56,
            "op": "sub",
            "symbol": "−",
            "answer": 28
          },
          {
            "a": 19,
            "b": 31,
            "op": "add",
            "symbol": "+",
            "answer": 50
          },
          {
            "a": 97,
            "b": 73,
            "op": "sub",
            "symbol": "−",
            "answer": 24
          },
          {
            "a": 16,
            "b": 77,
            "op": "add",
            "symbol": "+",
            "answer": 93
          },
          {
            "a": 80,
            "b": 52,
            "op": "sub",
            "symbol": "−",
            "answer": 28
          },
          {
            "a": 55,
            "b": 41,
            "op": "add",
            "symbol": "+",
            "answer": 96
          },
          {
            "a": 68,
            "b": 52,
            "op": "sub",
            "symbol": "−",
            "answer": 16
          },
          {
            "a": 39,
            "b": 34,
            "op": "add",
            "symbol": "+",
            "answer": 73
          },
          {
            "a": 28,
            "b": 13,
            "op": "sub",
            "symbol": "−",
            "answer": 15
          },
          {
            "a": 19,
            "b": 32,
            "op": "add",
            "symbol": "+",
            "answer": 51
          },
          {
            "a": 96,
            "b": 59,
            "op": "sub",
            "symbol": "−",
            "answer": 37
          },
          {
            "a": 23,
            "b": 65,
            "op": "add",
            "symbol": "+",
            "answer": 88
          }
        ]
      },
      "C": {
        "version": 2,
        "operation": "mixed",
        "difficulty": "within100",
        "timeLimit": 120,
        "standards": [
          "2.NBT.5"
        ],
        "problems": [
          {
            "a": 37,
            "b": 59,
            "op": "add",
            "symbol": "+",
            "answer": 96
          },
          {
            "a": 44,
            "b": 17,
            "op": "sub",
            "symbol": "−",
            "answer": 27
          },
          {
            "a": 58,
            "b": 21,
            "op": "add",
            "symbol": "+",
            "answer": 79
          },
          {
            "a": 75,
            "b": 44,
            "op": "sub",
            "symbol": "−",
            "answer": 31
          },
          {
            "a": 23,
            "b": 44,
            "op": "add",
            "symbol": "+",
            "answer": 67
          },
          {
            "a": 87,
            "b": 58,
            "op": "sub",
            "symbol": "−",
            "answer": 29
          },
          {
            "a": 45,
            "b": 36,
            "op": "add",
            "symbol": "+",
            "answer": 81
          },
          {
            "a": 88,
            "b": 77,
            "op": "sub",
            "symbol": "−",
            "answer": 11
          },
          {
            "a": 41,
            "b": 13,
            "op": "add",
            "symbol": "+",
            "answer": 54
          },
          {
            "a": 53,
            "b": 12,
            "op": "sub",
            "symbol": "−",
            "answer": 41
          },
          {
            "a": 75,
            "b": 22,
            "op": "add",
            "symbol": "+",
            "answer": 97
          },
          {
            "a": 53,
            "b": 18,
            "op": "sub",
            "symbol": "−",
            "answer": 35
          },
          {
            "a": 18,
            "b": 66,
            "op": "add",
            "symbol": "+",
            "answer": 84
          },
          {
            "a": 91,
            "b": 57,
            "op": "sub",
            "symbol": "−",
            "answer": 34
          },
          {
            "a": 28,
            "b": 14,
            "op": "add",
            "symbol": "+",
            "answer": 42
          },
          {
            "a": 97,
            "b": 21,
            "op": "sub",
            "symbol": "−",
            "answer": 76
          },
          {
            "a": 34,
            "b": 56,
            "op": "add",
            "symbol": "+",
            "answer": 90
          },
          {
            "a": 60,
            "b": 14,
            "op": "sub",
            "symbol": "−",
            "answer": 46
          },
          {
            "a": 35,
            "b": 31,
            "op": "add",
            "symbol": "+",
            "answer": 66
          },
          {
            "a": 69,
            "b": 41,
            "op": "sub",
            "symbol": "−",
            "answer": 28
          },
          {
            "a": 52,
            "b": 38,
            "op": "add",
            "symbol": "+",
            "answer": 90
          },
          {
            "a": 79,
            "b": 44,
            "op": "sub",
            "symbol": "−",
            "answer": 35
          },
          {
            "a": 16,
            "b": 55,
            "op": "add",
            "symbol": "+",
            "answer": 71
          },
          {
            "a": 92,
            "b": 54,
            "op": "sub",
            "symbol": "−",
            "answer": 38
          },
          {
            "a": 31,
            "b": 16,
            "op": "add",
            "symbol": "+",
            "answer": 47
          }
        ]
      }
    },
    "3": {
      "A": {
        "version": 2,
        "operation": "mixed",
        "difficulty": "facts",
        "timeLimit": 120,
        "standards": [
          "3.OA.7"
        ],
        "problems": [
          {
            "a": 9,
            "b": 7,
            "op": "mul",
            "symbol": "×",
            "answer": 63
          },
          {
            "a": 27,
            "b": 9,
            "op": "div",
            "symbol": "÷",
            "answer": 3
          },
          {
            "a": 9,
            "b": 6,
            "op": "mul",
            "symbol": "×",
            "answer": 54
          },
          {
            "a": 10,
            "b": 2,
            "op": "div",
            "symbol": "÷",
            "answer": 5
          },
          {
            "a": 6,
            "b": 3,
            "op": "mul",
            "symbol": "×",
            "answer": 18
          },
          {
            "a": 21,
            "b": 7,
            "op": "div",
            "symbol": "÷",
            "answer": 3
          },
          {
            "a": 2,
            "b": 5,
            "op": "mul",
            "symbol": "×",
            "answer": 10
          },
          {
            "a": 54,
            "b": 9,
            "op": "div",
            "symbol": "÷",
            "answer": 6
          },
          {
            "a": 3,
            "b": 4,
            "op": "mul",
            "symbol": "×",
            "answer": 12
          },
          {
            "a": 40,
            "b": 5,
            "op": "div",
            "symbol": "÷",
            "answer": 8
          },
          {
            "a": 9,
            "b": 3,
            "op": "mul",
            "symbol": "×",
            "answer": 27
          },
          {
            "a": 18,
            "b": 3,
            "op": "div",
            "symbol": "÷",
            "answer": 6
          },
          {
            "a": 6,
            "b": 8,
            "op": "mul",
            "symbol": "×",
            "answer": 48
          },
          {
            "a": 72,
            "b": 8,
            "op": "div",
            "symbol": "÷",
            "answer": 9
          },
          {
            "a": 3,
            "b": 5,
            "op": "mul",
            "symbol": "×",
            "answer": 15
          },
          {
            "a": 56,
            "b": 8,
            "op": "div",
            "symbol": "÷",
            "answer": 7
          },
          {
            "a": 6,
            "b": 6,
            "op": "mul",
            "symbol": "×",
            "answer": 36
          },
          {
            "a": 15,
            "b": 3,
            "op": "div",
            "symbol": "÷",
            "answer": 5
          },
          {
            "a": 3,
            "b": 8,
            "op": "mul",
            "symbol": "×",
            "answer": 24
          },
          {
            "a": 32,
            "b": 8,
            "op": "div",
            "symbol": "÷",
            "answer": 4
          },
          {
            "a": 2,
            "b": 6,
            "op": "mul",
            "symbol": "×",
            "answer": 12
          },
          {
            "a": 45,
            "b": 5,
            "op": "div",
            "symbol": "÷",
            "answer": 9
          },
          {
            "a": 9,
            "b": 2,
            "op": "mul",
            "symbol": "×",
            "answer": 18
          },
          {
            "a": 10,
            "b": 5,
            "op": "div",
            "symbol": "÷",
            "answer": 2
          },
          {
            "a": 9,
            "b": 5,
            "op": "mul",
            "symbol": "×",
            "answer": 45
          }
        ]
      },
      "B": {
        "version": 2,
        "operation": "mixed",
        "difficulty": "facts",
        "timeLimit": 120,
        "standards": [
          "3.OA.7"
        ],
        "problems": [
          {
            "a": 7,
            "b": 6,
            "op": "mul",
            "symbol": "×",
            "answer": 42
          },
          {
            "a": 30,
            "b": 6,
            "op": "div",
            "symbol": "÷",
            "answer": 5
          },
          {
            "a": 8,
            "b": 8,
            "op": "mul",
            "symbol": "×",
            "answer": 64
          },
          {
            "a": 12,
            "b": 4,
            "op": "div",
            "symbol": "÷",
            "answer": 3
          },
          {
            "a": 5,
            "b": 8,
            "op": "mul",
            "symbol": "×",
            "answer": 40
          },
          {
            "a": 36,
            "b": 9,
            "op": "div",
            "symbol": "÷",
            "answer": 4
          },
          {
            "a": 7,
            "b": 4,
            "op": "mul",
            "symbol": "×",
            "answer": 28
          },
          {
            "a": 24,
            "b": 6,
            "op": "div",
            "symbol": "÷",
            "answer": 4
          },
          {
            "a": 6,
            "b": 5,
            "op": "mul",
            "symbol": "×",
            "answer": 30
          },
          {
            "a": 14,
            "b": 2,
            "op": "div",
            "symbol": "÷",
            "answer": 7
          },
          {
            "a": 5,
            "b": 5,
            "op": "mul",
            "symbol": "×",
            "answer": 25
          },
          {
            "a": 28,
            "b": 4,
            "op": "div",
            "symbol": "÷",
            "answer": 7
          },
          {
            "a": 9,
            "b": 9,
            "op": "mul",
            "symbol": "×",
            "answer": 81
          },
          {
            "a": 56,
            "b": 7,
            "op": "div",
            "symbol": "÷",
            "answer": 8
          },
          {
            "a": 3,
            "b": 7,
            "op": "mul",
            "symbol": "×",
            "answer": 21
          },
          {
            "a": 63,
            "b": 9,
            "op": "div",
            "symbol": "÷",
            "answer": 7
          },
          {
            "a": 7,
            "b": 8,
            "op": "mul",
            "symbol": "×",
            "answer": 56
          },
          {
            "a": 16,
            "b": 4,
            "op": "div",
            "symbol": "÷",
            "answer": 4
          },
          {
            "a": 5,
            "b": 9,
            "op": "mul",
            "symbol": "×",
            "answer": 45
          },
          {
            "a": 18,
            "b": 9,
            "op": "div",
            "symbol": "÷",
            "answer": 2
          },
          {
            "a": 5,
            "b": 4,
            "op": "mul",
            "symbol": "×",
            "answer": 20
          },
          {
            "a": 12,
            "b": 2,
            "op": "div",
            "symbol": "÷",
            "answer": 6
          },
          {
            "a": 7,
            "b": 2,
            "op": "mul",
            "symbol": "×",
            "answer": 14
          },
          {
            "a": 15,
            "b": 5,
            "op": "div",
            "symbol": "÷",
            "answer": 3
          },
          {
            "a": 4,
            "b": 8,
            "op": "mul",
            "symbol": "×",
            "answer": 32
          }
        ]
      },
      "C": {
        "version": 2,
        "operation": "mixed",
        "difficulty": "facts",
        "timeLimit": 120,
        "standards": [
          "3.OA.7"
        ],
        "problems": [
          {
            "a": 7,
            "b": 7,
            "op": "mul",
            "symbol": "×",
            "answer": 49
          },
          {
            "a": 48,
            "b": 8,
            "op": "div",
            "symbol": "÷",
            "answer": 6
          },
          {
            "a": 8,
            "b": 7,
            "op": "mul",
            "symbol": "×",
            "answer": 56
          },
          {
            "a": 25,
            "b": 5,
            "op": "div",
            "symbol": "÷",
            "answer": 5
          },
          {
            "a": 4,
            "b": 6,
            "op": "mul",
            "symbol": "×",
            "answer": 24
          },
          {
            "a": 42,
            "b": 6,
            "op": "div",
            "symbol": "÷",
            "answer": 7
          },
          {
            "a": 2,
            "b": 7,
            "op": "mul",
            "symbol": "×",
            "answer": 14
          },
          {
            "a": 49,
            "b": 7,
            "op": "div",
            "symbol": "÷",
            "answer": 7
          },
          {
            "a": 2,
            "b": 8,
            "op": "mul",
            "symbol": "×",
            "answer": 16
          },
          {
            "a": 24,
            "b": 3,
            "op": "div",
            "symbol": "÷",
            "answer": 8
          },
          {
            "a": 4,
            "b": 4,
            "op": "mul",
            "symbol": "×",
            "answer": 16
          },
          {
            "a": 21,
            "b": 3,
            "op": "div",
            "symbol": "÷",
            "answer": 7
          },
          {
            "a": 9,
            "b": 8,
            "op": "mul",
            "symbol": "×",
            "answer": 72
          },
          {
            "a": 16,
            "b": 8,
            "op": "div",
            "symbol": "÷",
            "answer": 2
          },
          {
            "a": 8,
            "b": 4,
            "op": "mul",
            "symbol": "×",
            "answer": 32
          },
          {
            "a": 54,
            "b": 6,
            "op": "div",
            "symbol": "÷",
            "answer": 9
          },
          {
            "a": 8,
            "b": 6,
            "op": "mul",
            "symbol": "×",
            "answer": 48
          },
          {
            "a": 32,
            "b": 4,
            "op": "div",
            "symbol": "÷",
            "answer": 8
          },
          {
            "a": 4,
            "b": 9,
            "op": "mul",
            "symbol": "×",
            "answer": 36
          },
          {
            "a": 72,
            "b": 9,
            "op": "div",
            "symbol": "÷",
            "answer": 8
          },
          {
            "a": 5,
            "b": 7,
            "op": "mul",
            "symbol": "×",
            "answer": 35
          },
          {
            "a": 20,
            "b": 4,
            "op": "div",
            "symbol": "÷",
            "answer": 5
          },
          {
            "a": 6,
            "b": 2,
            "op": "mul",
            "symbol": "×",
            "answer": 12
          },
          {
            "a": 24,
            "b": 4,
            "op": "div",
            "symbol": "÷",
            "answer": 6
          },
          {
            "a": 5,
            "b": 2,
            "op": "mul",
            "symbol": "×",
            "answer": 10
          }
        ]
      }
    },
    "4": {
      "A": {
        "version": 2,
        "operation": "mixed",
        "difficulty": "multidigit",
        "timeLimit": 120,
        "standards": [
          "4.NBT.4",
          "4.NBT.5",
          "4.NBT.6"
        ],
        "problems": [
          {
            "a": 90,
            "b": 5,
            "op": "div",
            "symbol": "÷",
            "answer": 18
          },
          {
            "a": 125,
            "b": 2,
            "op": "mul",
            "symbol": "×",
            "answer": 250
          },
          {
            "a": 818,
            "b": 381,
            "op": "sub",
            "symbol": "−",
            "answer": 437
          },
          {
            "a": 75,
            "b": 5,
            "op": "div",
            "symbol": "÷",
            "answer": 15
          },
          {
            "a": 327,
            "b": 2,
            "op": "mul",
            "symbol": "×",
            "answer": 654
          },
          {
            "a": 528,
            "b": 418,
            "op": "add",
            "symbol": "+",
            "answer": 946
          },
          {
            "a": 963,
            "b": 117,
            "op": "sub",
            "symbol": "−",
            "answer": 846
          },
          {
            "a": 279,
            "b": 3,
            "op": "mul",
            "symbol": "×",
            "answer": 837
          },
          {
            "a": 153,
            "b": 9,
            "op": "div",
            "symbol": "÷",
            "answer": 17
          },
          {
            "a": 338,
            "b": 227,
            "op": "add",
            "symbol": "+",
            "answer": 565
          },
          {
            "a": 91,
            "b": 5,
            "op": "mul",
            "symbol": "×",
            "answer": 455
          },
          {
            "a": 912,
            "b": 105,
            "op": "sub",
            "symbol": "−",
            "answer": 807
          },
          {
            "a": 104,
            "b": 677,
            "op": "add",
            "symbol": "+",
            "answer": 781
          },
          {
            "a": 336,
            "b": 6,
            "op": "div",
            "symbol": "÷",
            "answer": 56
          },
          {
            "a": 754,
            "b": 489,
            "op": "sub",
            "symbol": "−",
            "answer": 265
          },
          {
            "a": 266,
            "b": 518,
            "op": "add",
            "symbol": "+",
            "answer": 784
          },
          {
            "a": 368,
            "b": 8,
            "op": "div",
            "symbol": "÷",
            "answer": 46
          },
          {
            "a": 817,
            "b": 638,
            "op": "sub",
            "symbol": "−",
            "answer": 179
          },
          {
            "a": 699,
            "b": 232,
            "op": "add",
            "symbol": "+",
            "answer": 931
          },
          {
            "a": 95,
            "b": 5,
            "op": "div",
            "symbol": "÷",
            "answer": 19
          },
          {
            "a": 77,
            "b": 9,
            "op": "mul",
            "symbol": "×",
            "answer": 693
          },
          {
            "a": 644,
            "b": 278,
            "op": "add",
            "symbol": "+",
            "answer": 922
          },
          {
            "a": 901,
            "b": 234,
            "op": "sub",
            "symbol": "−",
            "answer": 667
          },
          {
            "a": 19,
            "b": 9,
            "op": "mul",
            "symbol": "×",
            "answer": 171
          },
          {
            "a": 409,
            "b": 392,
            "op": "add",
            "symbol": "+",
            "answer": 801
          }
        ]
      },
      "B": {
        "version": 2,
        "operation": "mixed",
        "difficulty": "multidigit",
        "timeLimit": 120,
        "standards": [
          "4.NBT.4",
          "4.NBT.5",
          "4.NBT.6"
        ],
        "problems": [
          {
            "a": 80,
            "b": 5,
            "op": "div",
            "symbol": "÷",
            "answer": 16
          },
          {
            "a": 159,
            "b": 5,
            "op": "mul",
            "symbol": "×",
            "answer": 795
          },
          {
            "a": 789,
            "b": 595,
            "op": "sub",
            "symbol": "−",
            "answer": 194
          },
          {
            "a": 63,
            "b": 3,
            "op": "div",
            "symbol": "÷",
            "answer": 21
          },
          {
            "a": 189,
            "b": 3,
            "op": "mul",
            "symbol": "×",
            "answer": 567
          },
          {
            "a": 576,
            "b": 381,
            "op": "add",
            "symbol": "+",
            "answer": 957
          },
          {
            "a": 946,
            "b": 393,
            "op": "sub",
            "symbol": "−",
            "answer": 553
          },
          {
            "a": 151,
            "b": 4,
            "op": "mul",
            "symbol": "×",
            "answer": 604
          },
          {
            "a": 603,
            "b": 9,
            "op": "div",
            "symbol": "÷",
            "answer": 67
          },
          {
            "a": 209,
            "b": 256,
            "op": "add",
            "symbol": "+",
            "answer": 465
          },
          {
            "a": 99,
            "b": 6,
            "op": "mul",
            "symbol": "×",
            "answer": 594
          },
          {
            "a": 613,
            "b": 341,
            "op": "sub",
            "symbol": "−",
            "answer": 272
          },
          {
            "a": 161,
            "b": 819,
            "op": "add",
            "symbol": "+",
            "answer": 980
          },
          {
            "a": 225,
            "b": 3,
            "op": "div",
            "symbol": "÷",
            "answer": 75
          },
          {
            "a": 720,
            "b": 444,
            "op": "sub",
            "symbol": "−",
            "answer": 276
          },
          {
            "a": 581,
            "b": 351,
            "op": "add",
            "symbol": "+",
            "answer": 932
          },
          {
            "a": 261,
            "b": 9,
            "op": "div",
            "symbol": "÷",
            "answer": 29
          },
          {
            "a": 660,
            "b": 289,
            "op": "sub",
            "symbol": "−",
            "answer": 371
          },
          {
            "a": 436,
            "b": 376,
            "op": "add",
            "symbol": "+",
            "answer": 812
          },
          {
            "a": 99,
            "b": 3,
            "op": "div",
            "symbol": "÷",
            "answer": 33
          },
          {
            "a": 98,
            "b": 9,
            "op": "mul",
            "symbol": "×",
            "answer": 882
          },
          {
            "a": 466,
            "b": 239,
            "op": "add",
            "symbol": "+",
            "answer": 705
          },
          {
            "a": 301,
            "b": 165,
            "op": "sub",
            "symbol": "−",
            "answer": 136
          },
          {
            "a": 43,
            "b": 6,
            "op": "mul",
            "symbol": "×",
            "answer": 258
          },
          {
            "a": 677,
            "b": 238,
            "op": "add",
            "symbol": "+",
            "answer": 915
          }
        ]
      },
      "C": {
        "version": 2,
        "operation": "mixed",
        "difficulty": "multidigit",
        "timeLimit": 120,
        "standards": [
          "4.NBT.4",
          "4.NBT.5",
          "4.NBT.6"
        ],
        "problems": [
          {
            "a": 54,
            "b": 3,
            "op": "div",
            "symbol": "÷",
            "answer": 18
          },
          {
            "a": 111,
            "b": 6,
            "op": "mul",
            "symbol": "×",
            "answer": 666
          },
          {
            "a": 997,
            "b": 689,
            "op": "sub",
            "symbol": "−",
            "answer": 308
          },
          {
            "a": 69,
            "b": 3,
            "op": "div",
            "symbol": "÷",
            "answer": 23
          },
          {
            "a": 122,
            "b": 5,
            "op": "mul",
            "symbol": "×",
            "answer": 610
          },
          {
            "a": 572,
            "b": 219,
            "op": "add",
            "symbol": "+",
            "answer": 791
          },
          {
            "a": 672,
            "b": 434,
            "op": "sub",
            "symbol": "−",
            "answer": 238
          },
          {
            "a": 124,
            "b": 2,
            "op": "mul",
            "symbol": "×",
            "answer": 248
          },
          {
            "a": 112,
            "b": 7,
            "op": "div",
            "symbol": "÷",
            "answer": 16
          },
          {
            "a": 155,
            "b": 583,
            "op": "add",
            "symbol": "+",
            "answer": 738
          },
          {
            "a": 52,
            "b": 4,
            "op": "mul",
            "symbol": "×",
            "answer": 208
          },
          {
            "a": 332,
            "b": 152,
            "op": "sub",
            "symbol": "−",
            "answer": 180
          },
          {
            "a": 304,
            "b": 318,
            "op": "add",
            "symbol": "+",
            "answer": 622
          },
          {
            "a": 490,
            "b": 5,
            "op": "div",
            "symbol": "÷",
            "answer": 98
          },
          {
            "a": 450,
            "b": 251,
            "op": "sub",
            "symbol": "−",
            "answer": 199
          },
          {
            "a": 297,
            "b": 691,
            "op": "add",
            "symbol": "+",
            "answer": 988
          },
          {
            "a": 480,
            "b": 6,
            "op": "div",
            "symbol": "÷",
            "answer": 80
          },
          {
            "a": 641,
            "b": 159,
            "op": "sub",
            "symbol": "−",
            "answer": 482
          },
          {
            "a": 695,
            "b": 175,
            "op": "add",
            "symbol": "+",
            "answer": 870
          },
          {
            "a": 84,
            "b": 3,
            "op": "div",
            "symbol": "÷",
            "answer": 28
          },
          {
            "a": 47,
            "b": 4,
            "op": "mul",
            "symbol": "×",
            "answer": 188
          },
          {
            "a": 462,
            "b": 239,
            "op": "add",
            "symbol": "+",
            "answer": 701
          },
          {
            "a": 802,
            "b": 215,
            "op": "sub",
            "symbol": "−",
            "answer": 587
          },
          {
            "a": 75,
            "b": 8,
            "op": "mul",
            "symbol": "×",
            "answer": 600
          },
          {
            "a": 297,
            "b": 265,
            "op": "add",
            "symbol": "+",
            "answer": 562
          }
        ]
      }
    },
    "5": {
      "A": {
        "version": 2,
        "operation": "mixed",
        "difficulty": "advanced",
        "timeLimit": 120,
        "standards": [
          "4.NBT.4",
          "5.NBT.5",
          "5.NBT.6"
        ],
        "problems": [
          {
            "a": 4825,
            "b": 669,
            "op": "add",
            "symbol": "+",
            "answer": 5494
          },
          {
            "a": 9207,
            "b": 793,
            "op": "sub",
            "symbol": "−",
            "answer": 8414
          },
          {
            "a": 36,
            "b": 48,
            "op": "mul",
            "symbol": "×",
            "answer": 1728
          },
          {
            "a": 336,
            "b": 42,
            "op": "div",
            "symbol": "÷",
            "answer": 8
          },
          {
            "a": 5490,
            "b": 499,
            "op": "sub",
            "symbol": "−",
            "answer": 4991
          },
          {
            "a": 1377,
            "b": 642,
            "op": "add",
            "symbol": "+",
            "answer": 2019
          },
          {
            "a": 3286,
            "b": 62,
            "op": "div",
            "symbol": "÷",
            "answer": 53
          },
          {
            "a": 4604,
            "b": 989,
            "op": "sub",
            "symbol": "−",
            "answer": 3615
          },
          {
            "a": 78,
            "b": 49,
            "op": "mul",
            "symbol": "×",
            "answer": 3822
          },
          {
            "a": 7469,
            "b": 77,
            "op": "div",
            "symbol": "÷",
            "answer": 97
          },
          {
            "a": 2442,
            "b": 529,
            "op": "sub",
            "symbol": "−",
            "answer": 1913
          },
          {
            "a": 81,
            "b": 56,
            "op": "mul",
            "symbol": "×",
            "answer": 4536
          },
          {
            "a": 5577,
            "b": 194,
            "op": "add",
            "symbol": "+",
            "answer": 5771
          },
          {
            "a": 328,
            "b": 82,
            "op": "div",
            "symbol": "÷",
            "answer": 4
          },
          {
            "a": 7202,
            "b": 761,
            "op": "sub",
            "symbol": "−",
            "answer": 6441
          },
          {
            "a": 2603,
            "b": 787,
            "op": "add",
            "symbol": "+",
            "answer": 3390
          },
          {
            "a": 558,
            "b": 62,
            "op": "div",
            "symbol": "÷",
            "answer": 9
          },
          {
            "a": 28,
            "b": 35,
            "op": "mul",
            "symbol": "×",
            "answer": 980
          },
          {
            "a": 3739,
            "b": 578,
            "op": "add",
            "symbol": "+",
            "answer": 4317
          },
          {
            "a": 6295,
            "b": 399,
            "op": "sub",
            "symbol": "−",
            "answer": 5896
          },
          {
            "a": 29,
            "b": 33,
            "op": "mul",
            "symbol": "×",
            "answer": 957
          },
          {
            "a": 3957,
            "b": 258,
            "op": "add",
            "symbol": "+",
            "answer": 4215
          },
          {
            "a": 2340,
            "b": 36,
            "op": "div",
            "symbol": "÷",
            "answer": 65
          },
          {
            "a": 24,
            "b": 31,
            "op": "mul",
            "symbol": "×",
            "answer": 744
          },
          {
            "a": 5248,
            "b": 893,
            "op": "add",
            "symbol": "+",
            "answer": 6141
          }
        ]
      },
      "B": {
        "version": 2,
        "operation": "mixed",
        "difficulty": "advanced",
        "timeLimit": 120,
        "standards": [
          "4.NBT.4",
          "5.NBT.5",
          "5.NBT.6"
        ],
        "problems": [
          {
            "a": 6717,
            "b": 717,
            "op": "add",
            "symbol": "+",
            "answer": 7434
          },
          {
            "a": 8117,
            "b": 927,
            "op": "sub",
            "symbol": "−",
            "answer": 7190
          },
          {
            "a": 46,
            "b": 23,
            "op": "mul",
            "symbol": "×",
            "answer": 1058
          },
          {
            "a": 369,
            "b": 41,
            "op": "div",
            "symbol": "÷",
            "answer": 9
          },
          {
            "a": 2612,
            "b": 886,
            "op": "sub",
            "symbol": "−",
            "answer": 1726
          },
          {
            "a": 1197,
            "b": 374,
            "op": "add",
            "symbol": "+",
            "answer": 1571
          },
          {
            "a": 4368,
            "b": 48,
            "op": "div",
            "symbol": "÷",
            "answer": 91
          },
          {
            "a": 3105,
            "b": 417,
            "op": "sub",
            "symbol": "−",
            "answer": 2688
          },
          {
            "a": 47,
            "b": 87,
            "op": "mul",
            "symbol": "×",
            "answer": 4089
          },
          {
            "a": 2808,
            "b": 54,
            "op": "div",
            "symbol": "÷",
            "answer": 52
          },
          {
            "a": 4913,
            "b": 534,
            "op": "sub",
            "symbol": "−",
            "answer": 4379
          },
          {
            "a": 75,
            "b": 58,
            "op": "mul",
            "symbol": "×",
            "answer": 4350
          },
          {
            "a": 6293,
            "b": 398,
            "op": "add",
            "symbol": "+",
            "answer": 6691
          },
          {
            "a": 243,
            "b": 27,
            "op": "div",
            "symbol": "÷",
            "answer": 9
          },
          {
            "a": 5050,
            "b": 515,
            "op": "sub",
            "symbol": "−",
            "answer": 4535
          },
          {
            "a": 2875,
            "b": 282,
            "op": "add",
            "symbol": "+",
            "answer": 3157
          },
          {
            "a": 513,
            "b": 57,
            "op": "div",
            "symbol": "÷",
            "answer": 9
          },
          {
            "a": 31,
            "b": 27,
            "op": "mul",
            "symbol": "×",
            "answer": 837
          },
          {
            "a": 1188,
            "b": 864,
            "op": "add",
            "symbol": "+",
            "answer": 2052
          },
          {
            "a": 8113,
            "b": 988,
            "op": "sub",
            "symbol": "−",
            "answer": 7125
          },
          {
            "a": 47,
            "b": 21,
            "op": "mul",
            "symbol": "×",
            "answer": 987
          },
          {
            "a": 6867,
            "b": 678,
            "op": "add",
            "symbol": "+",
            "answer": 7545
          },
          {
            "a": 4828,
            "b": 71,
            "op": "div",
            "symbol": "÷",
            "answer": 68
          },
          {
            "a": 49,
            "b": 16,
            "op": "mul",
            "symbol": "×",
            "answer": 784
          },
          {
            "a": 3646,
            "b": 494,
            "op": "add",
            "symbol": "+",
            "answer": 4140
          }
        ]
      },
      "C": {
        "version": 2,
        "operation": "mixed",
        "difficulty": "advanced",
        "timeLimit": 120,
        "standards": [
          "4.NBT.4",
          "5.NBT.5",
          "5.NBT.6"
        ],
        "problems": [
          {
            "a": 6712,
            "b": 509,
            "op": "add",
            "symbol": "+",
            "answer": 7221
          },
          {
            "a": 2851,
            "b": 794,
            "op": "sub",
            "symbol": "−",
            "answer": 2057
          },
          {
            "a": 69,
            "b": 21,
            "op": "mul",
            "symbol": "×",
            "answer": 1449
          },
          {
            "a": 474,
            "b": 79,
            "op": "div",
            "symbol": "÷",
            "answer": 6
          },
          {
            "a": 2132,
            "b": 973,
            "op": "sub",
            "symbol": "−",
            "answer": 1159
          },
          {
            "a": 6043,
            "b": 579,
            "op": "add",
            "symbol": "+",
            "answer": 6622
          },
          {
            "a": 4234,
            "b": 73,
            "op": "div",
            "symbol": "÷",
            "answer": 58
          },
          {
            "a": 7205,
            "b": 548,
            "op": "sub",
            "symbol": "−",
            "answer": 6657
          },
          {
            "a": 44,
            "b": 52,
            "op": "mul",
            "symbol": "×",
            "answer": 2288
          },
          {
            "a": 5976,
            "b": 83,
            "op": "div",
            "symbol": "÷",
            "answer": 72
          },
          {
            "a": 5663,
            "b": 188,
            "op": "sub",
            "symbol": "−",
            "answer": 5475
          },
          {
            "a": 77,
            "b": 46,
            "op": "mul",
            "symbol": "×",
            "answer": 3542
          },
          {
            "a": 8359,
            "b": 923,
            "op": "add",
            "symbol": "+",
            "answer": 9282
          },
          {
            "a": 136,
            "b": 17,
            "op": "div",
            "symbol": "÷",
            "answer": 8
          },
          {
            "a": 7325,
            "b": 363,
            "op": "sub",
            "symbol": "−",
            "answer": 6962
          },
          {
            "a": 6548,
            "b": 734,
            "op": "add",
            "symbol": "+",
            "answer": 7282
          },
          {
            "a": 252,
            "b": 42,
            "op": "div",
            "symbol": "÷",
            "answer": 6
          },
          {
            "a": 31,
            "b": 21,
            "op": "mul",
            "symbol": "×",
            "answer": 651
          },
          {
            "a": 6984,
            "b": 119,
            "op": "add",
            "symbol": "+",
            "answer": 7103
          },
          {
            "a": 2540,
            "b": 762,
            "op": "sub",
            "symbol": "−",
            "answer": 1778
          },
          {
            "a": 27,
            "b": 15,
            "op": "mul",
            "symbol": "×",
            "answer": 405
          },
          {
            "a": 6809,
            "b": 694,
            "op": "add",
            "symbol": "+",
            "answer": 7503
          },
          {
            "a": 4410,
            "b": 45,
            "op": "div",
            "symbol": "÷",
            "answer": 98
          },
          {
            "a": 25,
            "b": 13,
            "op": "mul",
            "symbol": "×",
            "answer": 325
          },
          {
            "a": 7896,
            "b": 528,
            "op": "add",
            "symbol": "+",
            "answer": 8424
          }
        ]
      }
    },
    "K": {
      "A": {
        "version": 2,
        "operation": "mixed",
        "difficulty": "within5",
        "timeLimit": 120,
        "standards": [
          "K.OA.5"
        ],
        "problems": [
          {
            "a": 2,
            "b": 3,
            "op": "add",
            "symbol": "+",
            "answer": 5
          },
          {
            "a": 4,
            "b": 2,
            "op": "sub",
            "symbol": "−",
            "answer": 2
          },
          {
            "a": 4,
            "b": 1,
            "op": "add",
            "symbol": "+",
            "answer": 5
          },
          {
            "a": 3,
            "b": 3,
            "op": "sub",
            "symbol": "−",
            "answer": 0
          },
          {
            "a": 1,
            "b": 4,
            "op": "add",
            "symbol": "+",
            "answer": 5
          },
          {
            "a": 5,
            "b": 2,
            "op": "sub",
            "symbol": "−",
            "answer": 3
          },
          {
            "a": 0,
            "b": 2,
            "op": "add",
            "symbol": "+",
            "answer": 2
          },
          {
            "a": 4,
            "b": 0,
            "op": "sub",
            "symbol": "−",
            "answer": 4
          },
          {
            "a": 3,
            "b": 0,
            "op": "add",
            "symbol": "+",
            "answer": 3
          },
          {
            "a": 5,
            "b": 4,
            "op": "sub",
            "symbol": "−",
            "answer": 1
          },
          {
            "a": 2,
            "b": 1,
            "op": "add",
            "symbol": "+",
            "answer": 3
          },
          {
            "a": 2,
            "b": 1,
            "op": "sub",
            "symbol": "−",
            "answer": 1
          },
          {
            "a": 1,
            "b": 2,
            "op": "add",
            "symbol": "+",
            "answer": 3
          },
          {
            "a": 4,
            "b": 1,
            "op": "sub",
            "symbol": "−",
            "answer": 3
          },
          {
            "a": 3,
            "b": 2,
            "op": "add",
            "symbol": "+",
            "answer": 5
          },
          {
            "a": 4,
            "b": 4,
            "op": "sub",
            "symbol": "−",
            "answer": 0
          },
          {
            "a": 0,
            "b": 1,
            "op": "add",
            "symbol": "+",
            "answer": 1
          },
          {
            "a": 5,
            "b": 0,
            "op": "sub",
            "symbol": "−",
            "answer": 5
          },
          {
            "a": 1,
            "b": 0,
            "op": "add",
            "symbol": "+",
            "answer": 1
          },
          {
            "a": 5,
            "b": 3,
            "op": "sub",
            "symbol": "−",
            "answer": 2
          },
          {
            "a": 2,
            "b": 2,
            "op": "add",
            "symbol": "+",
            "answer": 4
          },
          {
            "a": 5,
            "b": 1,
            "op": "sub",
            "symbol": "−",
            "answer": 4
          },
          {
            "a": 1,
            "b": 3,
            "op": "add",
            "symbol": "+",
            "answer": 4
          },
          {
            "a": 4,
            "b": 3,
            "op": "sub",
            "symbol": "−",
            "answer": 1
          },
          {
            "a": 4,
            "b": 0,
            "op": "add",
            "symbol": "+",
            "answer": 4
          }
        ]
      },
      "B": {
        "version": 2,
        "operation": "mixed",
        "difficulty": "within5",
        "timeLimit": 120,
        "standards": [
          "K.OA.5"
        ],
        "problems": [
          {
            "a": 3,
            "b": 2,
            "op": "add",
            "symbol": "+",
            "answer": 5
          },
          {
            "a": 4,
            "b": 1,
            "op": "sub",
            "symbol": "−",
            "answer": 3
          },
          {
            "a": 1,
            "b": 1,
            "op": "add",
            "symbol": "+",
            "answer": 2
          },
          {
            "a": 2,
            "b": 0,
            "op": "sub",
            "symbol": "−",
            "answer": 2
          },
          {
            "a": 3,
            "b": 1,
            "op": "add",
            "symbol": "+",
            "answer": 4
          },
          {
            "a": 3,
            "b": 1,
            "op": "sub",
            "symbol": "−",
            "answer": 2
          },
          {
            "a": 5,
            "b": 0,
            "op": "add",
            "symbol": "+",
            "answer": 5
          },
          {
            "a": 5,
            "b": 5,
            "op": "sub",
            "symbol": "−",
            "answer": 0
          },
          {
            "a": 0,
            "b": 4,
            "op": "add",
            "symbol": "+",
            "answer": 4
          },
          {
            "a": 5,
            "b": 3,
            "op": "sub",
            "symbol": "−",
            "answer": 2
          },
          {
            "a": 4,
            "b": 1,
            "op": "add",
            "symbol": "+",
            "answer": 5
          },
          {
            "a": 3,
            "b": 2,
            "op": "sub",
            "symbol": "−",
            "answer": 1
          },
          {
            "a": 2,
            "b": 1,
            "op": "add",
            "symbol": "+",
            "answer": 3
          },
          {
            "a": 5,
            "b": 1,
            "op": "sub",
            "symbol": "−",
            "answer": 4
          },
          {
            "a": 1,
            "b": 3,
            "op": "add",
            "symbol": "+",
            "answer": 4
          },
          {
            "a": 1,
            "b": 1,
            "op": "sub",
            "symbol": "−",
            "answer": 0
          },
          {
            "a": 4,
            "b": 0,
            "op": "add",
            "symbol": "+",
            "answer": 4
          },
          {
            "a": 4,
            "b": 4,
            "op": "sub",
            "symbol": "−",
            "answer": 0
          },
          {
            "a": 0,
            "b": 3,
            "op": "add",
            "symbol": "+",
            "answer": 3
          },
          {
            "a": 4,
            "b": 3,
            "op": "sub",
            "symbol": "−",
            "answer": 1
          },
          {
            "a": 1,
            "b": 4,
            "op": "add",
            "symbol": "+",
            "answer": 5
          },
          {
            "a": 2,
            "b": 1,
            "op": "sub",
            "symbol": "−",
            "answer": 1
          },
          {
            "a": 2,
            "b": 3,
            "op": "add",
            "symbol": "+",
            "answer": 5
          },
          {
            "a": 5,
            "b": 4,
            "op": "sub",
            "symbol": "−",
            "answer": 1
          },
          {
            "a": 1,
            "b": 0,
            "op": "add",
            "symbol": "+",
            "answer": 1
          }
        ]
      },
      "C": {
        "version": 2,
        "operation": "mixed",
        "difficulty": "within5",
        "timeLimit": 120,
        "standards": [
          "K.OA.5"
        ],
        "problems": [
          {
            "a": 2,
            "b": 2,
            "op": "add",
            "symbol": "+",
            "answer": 4
          },
          {
            "a": 4,
            "b": 3,
            "op": "sub",
            "symbol": "−",
            "answer": 1
          },
          {
            "a": 1,
            "b": 2,
            "op": "add",
            "symbol": "+",
            "answer": 3
          },
          {
            "a": 3,
            "b": 0,
            "op": "sub",
            "symbol": "−",
            "answer": 3
          },
          {
            "a": 1,
            "b": 3,
            "op": "add",
            "symbol": "+",
            "answer": 4
          },
          {
            "a": 3,
            "b": 2,
            "op": "sub",
            "symbol": "−",
            "answer": 1
          },
          {
            "a": 0,
            "b": 5,
            "op": "add",
            "symbol": "+",
            "answer": 5
          },
          {
            "a": 2,
            "b": 2,
            "op": "sub",
            "symbol": "−",
            "answer": 0
          },
          {
            "a": 0,
            "b": 3,
            "op": "add",
            "symbol": "+",
            "answer": 3
          },
          {
            "a": 5,
            "b": 1,
            "op": "sub",
            "symbol": "−",
            "answer": 4
          },
          {
            "a": 1,
            "b": 4,
            "op": "add",
            "symbol": "+",
            "answer": 5
          },
          {
            "a": 3,
            "b": 1,
            "op": "sub",
            "symbol": "−",
            "answer": 2
          },
          {
            "a": 1,
            "b": 1,
            "op": "add",
            "symbol": "+",
            "answer": 2
          },
          {
            "a": 5,
            "b": 4,
            "op": "sub",
            "symbol": "−",
            "answer": 1
          },
          {
            "a": 2,
            "b": 3,
            "op": "add",
            "symbol": "+",
            "answer": 5
          },
          {
            "a": 1,
            "b": 0,
            "op": "sub",
            "symbol": "−",
            "answer": 1
          },
          {
            "a": 2,
            "b": 0,
            "op": "add",
            "symbol": "+",
            "answer": 2
          },
          {
            "a": 4,
            "b": 0,
            "op": "sub",
            "symbol": "−",
            "answer": 4
          },
          {
            "a": 0,
            "b": 2,
            "op": "add",
            "symbol": "+",
            "answer": 2
          },
          {
            "a": 4,
            "b": 2,
            "op": "sub",
            "symbol": "−",
            "answer": 2
          },
          {
            "a": 3,
            "b": 1,
            "op": "add",
            "symbol": "+",
            "answer": 4
          },
          {
            "a": 5,
            "b": 2,
            "op": "sub",
            "symbol": "−",
            "answer": 3
          },
          {
            "a": 3,
            "b": 2,
            "op": "add",
            "symbol": "+",
            "answer": 5
          },
          {
            "a": 2,
            "b": 1,
            "op": "sub",
            "symbol": "−",
            "answer": 1
          },
          {
            "a": 5,
            "b": 0,
            "op": "add",
            "symbol": "+",
            "answer": 5
          }
        ]
      }
    }
  },
  "MISSING_NUMBER_PROBES": {
    "1": {
      "A": {
        "version": 2,
        "timeLimit": 120,
        "standards": [
          "1.OA.8"
        ],
        "problems": [
          {
            "display": "__ + 8 = 14",
            "missingPos": "a",
            "answer": 6
          },
          {
            "display": "14 + __ = 18",
            "missingPos": "b",
            "answer": 4
          },
          {
            "display": "12 - __ = 4",
            "missingPos": "b",
            "answer": 8
          },
          {
            "display": "__ - 8 = 5",
            "missingPos": "a",
            "answer": 13
          },
          {
            "display": "__ + 9 = 14",
            "missingPos": "a",
            "answer": 5
          },
          {
            "display": "11 + __ = 16",
            "missingPos": "b",
            "answer": 5
          },
          {
            "display": "__ - 8 = 3",
            "missingPos": "a",
            "answer": 11
          },
          {
            "display": "4 + __ = 12",
            "missingPos": "b",
            "answer": 8
          },
          {
            "display": "17 + __ = 18",
            "missingPos": "b",
            "answer": 1
          },
          {
            "display": "14 - __ = 7",
            "missingPos": "b",
            "answer": 7
          },
          {
            "display": "7 + __ = 12",
            "missingPos": "b",
            "answer": 5
          },
          {
            "display": "__ - 8 = 4",
            "missingPos": "a",
            "answer": 12
          },
          {
            "display": "16 - __ = 8",
            "missingPos": "b",
            "answer": 8
          },
          {
            "display": "__ + 9 = 18",
            "missingPos": "a",
            "answer": 9
          },
          {
            "display": "18 - __ = 9",
            "missingPos": "b",
            "answer": 9
          },
          {
            "display": "__ + 3 = 12",
            "missingPos": "a",
            "answer": 9
          },
          {
            "display": "9 + __ = 11",
            "missingPos": "b",
            "answer": 2
          },
          {
            "display": "__ - 8 = 9",
            "missingPos": "a",
            "answer": 17
          },
          {
            "display": "__ + 4 = 11",
            "missingPos": "a",
            "answer": 7
          },
          {
            "display": "6 + __ = 12",
            "missingPos": "b",
            "answer": 6
          },
          {
            "display": "12 - __ = 6",
            "missingPos": "b",
            "answer": 6
          },
          {
            "display": "__ + 6 = 13",
            "missingPos": "a",
            "answer": 7
          },
          {
            "display": "8 + __ = 12",
            "missingPos": "b",
            "answer": 4
          },
          {
            "display": "12 - __ = 9",
            "missingPos": "b",
            "answer": 3
          },
          {
            "display": "7 + __ = 11",
            "missingPos": "b",
            "answer": 4
          }
        ]
      },
      "B": {
        "version": 2,
        "timeLimit": 120,
        "standards": [
          "1.OA.8"
        ],
        "problems": [
          {
            "display": "__ + 9 = 12",
            "missingPos": "a",
            "answer": 3
          },
          {
            "display": "13 + __ = 16",
            "missingPos": "b",
            "answer": 3
          },
          {
            "display": "13 - __ = 5",
            "missingPos": "b",
            "answer": 8
          },
          {
            "display": "__ - 4 = 7",
            "missingPos": "a",
            "answer": 11
          },
          {
            "display": "__ + 6 = 14",
            "missingPos": "a",
            "answer": 8
          },
          {
            "display": "12 + __ = 13",
            "missingPos": "b",
            "answer": 1
          },
          {
            "display": "__ - 4 = 9",
            "missingPos": "a",
            "answer": 13
          },
          {
            "display": "6 + __ = 13",
            "missingPos": "b",
            "answer": 7
          },
          {
            "display": "14 + __ = 15",
            "missingPos": "b",
            "answer": 1
          },
          {
            "display": "14 - __ = 6",
            "missingPos": "b",
            "answer": 8
          },
          {
            "display": "8 + __ = 17",
            "missingPos": "b",
            "answer": 9
          },
          {
            "display": "__ - 7 = 6",
            "missingPos": "a",
            "answer": 13
          },
          {
            "display": "12 - __ = 5",
            "missingPos": "b",
            "answer": 7
          },
          {
            "display": "__ + 2 = 11",
            "missingPos": "a",
            "answer": 9
          },
          {
            "display": "15 - __ = 9",
            "missingPos": "b",
            "answer": 6
          },
          {
            "display": "__ + 9 = 13",
            "missingPos": "a",
            "answer": 4
          },
          {
            "display": "3 + __ = 12",
            "missingPos": "b",
            "answer": 9
          },
          {
            "display": "__ - 8 = 7",
            "missingPos": "a",
            "answer": 15
          },
          {
            "display": "__ + 8 = 11",
            "missingPos": "a",
            "answer": 3
          },
          {
            "display": "6 + __ = 11",
            "missingPos": "b",
            "answer": 5
          },
          {
            "display": "11 - __ = 9",
            "missingPos": "b",
            "answer": 2
          },
          {
            "display": "__ + 5 = 12",
            "missingPos": "a",
            "answer": 7
          },
          {
            "display": "5 + __ = 11",
            "missingPos": "b",
            "answer": 6
          },
          {
            "display": "11 - __ = 5",
            "missingPos": "b",
            "answer": 6
          },
          {
            "display": "9 + __ = 13",
            "missingPos": "b",
            "answer": 4
          }
        ]
      },
      "C": {
        "version": 2,
        "timeLimit": 120,
        "standards": [
          "1.OA.8"
        ],
        "problems": [
          {
            "display": "__ + 4 = 13",
            "missingPos": "a",
            "answer": 9
          },
          {
            "display": "11 + __ = 18",
            "missingPos": "b",
            "answer": 7
          },
          {
            "display": "11 - __ = 7",
            "missingPos": "b",
            "answer": 4
          },
          {
            "display": "__ - 7 = 7",
            "missingPos": "a",
            "answer": 14
          },
          {
            "display": "__ + 8 = 17",
            "missingPos": "a",
            "answer": 9
          },
          {
            "display": "14 + __ = 19",
            "missingPos": "b",
            "answer": 5
          },
          {
            "display": "__ - 5 = 9",
            "missingPos": "a",
            "answer": 14
          },
          {
            "display": "8 + __ = 11",
            "missingPos": "b",
            "answer": 3
          },
          {
            "display": "16 + __ = 18",
            "missingPos": "b",
            "answer": 2
          },
          {
            "display": "14 - __ = 5",
            "missingPos": "b",
            "answer": 9
          },
          {
            "display": "6 + __ = 14",
            "missingPos": "b",
            "answer": 8
          },
          {
            "display": "__ - 4 = 8",
            "missingPos": "a",
            "answer": 12
          },
          {
            "display": "11 - __ = 8",
            "missingPos": "b",
            "answer": 3
          },
          {
            "display": "__ + 9 = 15",
            "missingPos": "a",
            "answer": 6
          },
          {
            "display": "12 - __ = 8",
            "missingPos": "b",
            "answer": 4
          },
          {
            "display": "__ + 4 = 12",
            "missingPos": "a",
            "answer": 8
          },
          {
            "display": "9 + __ = 14",
            "missingPos": "b",
            "answer": 5
          },
          {
            "display": "__ - 6 = 8",
            "missingPos": "a",
            "answer": 14
          },
          {
            "display": "__ + 8 = 15",
            "missingPos": "a",
            "answer": 7
          },
          {
            "display": "8 + __ = 13",
            "missingPos": "b",
            "answer": 5
          },
          {
            "display": "13 - __ = 9",
            "missingPos": "b",
            "answer": 4
          },
          {
            "display": "__ + 5 = 13",
            "missingPos": "a",
            "answer": 8
          },
          {
            "display": "8 + __ = 14",
            "missingPos": "b",
            "answer": 6
          },
          {
            "display": "13 - __ = 6",
            "missingPos": "b",
            "answer": 7
          },
          {
            "display": "7 + __ = 13",
            "missingPos": "b",
            "answer": 6
          }
        ]
      }
    },
    "2": {
      "A": {
        "version": 2,
        "timeLimit": 120,
        "standards": [
          "2.NBT.5"
        ],
        "problems": [
          {
            "display": "16 + __ = 85",
            "missingPos": "b",
            "answer": 69
          },
          {
            "display": "37 - __ = 12",
            "missingPos": "b",
            "answer": 25
          },
          {
            "display": "18 + __ = 41",
            "missingPos": "b",
            "answer": 23
          },
          {
            "display": "__ - 44 = 44",
            "missingPos": "a",
            "answer": 88
          },
          {
            "display": "13 + __ = 45",
            "missingPos": "b",
            "answer": 32
          },
          {
            "display": "48 - __ = 33",
            "missingPos": "b",
            "answer": 15
          },
          {
            "display": "59 + __ = 76",
            "missingPos": "b",
            "answer": 17
          },
          {
            "display": "__ - 31 = 62",
            "missingPos": "a",
            "answer": 93
          },
          {
            "display": "44 + __ = 80",
            "missingPos": "b",
            "answer": 36
          },
          {
            "display": "__ - 23 = 62",
            "missingPos": "a",
            "answer": 85
          },
          {
            "display": "__ + 38 = 62",
            "missingPos": "a",
            "answer": 24
          },
          {
            "display": "45 - __ = 23",
            "missingPos": "b",
            "answer": 22
          },
          {
            "display": "__ + 22 = 56",
            "missingPos": "a",
            "answer": 34
          },
          {
            "display": "72 - __ = 14",
            "missingPos": "b",
            "answer": 58
          },
          {
            "display": "62 + __ = 98",
            "missingPos": "b",
            "answer": 36
          },
          {
            "display": "__ - 33 = 17",
            "missingPos": "a",
            "answer": 50
          },
          {
            "display": "__ + 31 = 82",
            "missingPos": "a",
            "answer": 51
          },
          {
            "display": "62 - __ = 16",
            "missingPos": "b",
            "answer": 46
          },
          {
            "display": "__ + 33 = 92",
            "missingPos": "a",
            "answer": 59
          },
          {
            "display": "__ - 59 = 13",
            "missingPos": "a",
            "answer": 72
          },
          {
            "display": "41 + __ = 82",
            "missingPos": "b",
            "answer": 41
          },
          {
            "display": "73 - __ = 45",
            "missingPos": "b",
            "answer": 28
          },
          {
            "display": "__ + 19 = 75",
            "missingPos": "a",
            "answer": 56
          },
          {
            "display": "__ - 58 = 17",
            "missingPos": "a",
            "answer": 75
          },
          {
            "display": "__ + 53 = 75",
            "missingPos": "a",
            "answer": 22
          }
        ]
      },
      "B": {
        "version": 2,
        "timeLimit": 120,
        "standards": [
          "2.NBT.5"
        ],
        "problems": [
          {
            "display": "46 + __ = 62",
            "missingPos": "b",
            "answer": 16
          },
          {
            "display": "39 - __ = 28",
            "missingPos": "b",
            "answer": 11
          },
          {
            "display": "19 + __ = 84",
            "missingPos": "b",
            "answer": 65
          },
          {
            "display": "__ - 23 = 56",
            "missingPos": "a",
            "answer": 79
          },
          {
            "display": "77 + __ = 98",
            "missingPos": "b",
            "answer": 21
          },
          {
            "display": "89 - __ = 15",
            "missingPos": "b",
            "answer": 74
          },
          {
            "display": "17 + __ = 61",
            "missingPos": "b",
            "answer": 44
          },
          {
            "display": "__ - 23 = 33",
            "missingPos": "a",
            "answer": 56
          },
          {
            "display": "21 + __ = 90",
            "missingPos": "b",
            "answer": 69
          },
          {
            "display": "__ - 17 = 31",
            "missingPos": "a",
            "answer": 48
          },
          {
            "display": "__ + 38 = 76",
            "missingPos": "a",
            "answer": 38
          },
          {
            "display": "98 - __ = 75",
            "missingPos": "b",
            "answer": 23
          },
          {
            "display": "__ + 12 = 48",
            "missingPos": "a",
            "answer": 36
          },
          {
            "display": "91 - __ = 48",
            "missingPos": "b",
            "answer": 43
          },
          {
            "display": "34 + __ = 89",
            "missingPos": "b",
            "answer": 55
          },
          {
            "display": "__ - 28 = 63",
            "missingPos": "a",
            "answer": 91
          },
          {
            "display": "__ + 41 = 76",
            "missingPos": "a",
            "answer": 35
          },
          {
            "display": "96 - __ = 19",
            "missingPos": "b",
            "answer": 77
          },
          {
            "display": "__ + 19 = 83",
            "missingPos": "a",
            "answer": 64
          },
          {
            "display": "__ - 65 = 17",
            "missingPos": "a",
            "answer": 82
          },
          {
            "display": "64 + __ = 78",
            "missingPos": "b",
            "answer": 14
          },
          {
            "display": "87 - __ = 19",
            "missingPos": "b",
            "answer": 68
          },
          {
            "display": "__ + 32 = 91",
            "missingPos": "a",
            "answer": 59
          },
          {
            "display": "__ - 39 = 34",
            "missingPos": "a",
            "answer": 73
          },
          {
            "display": "__ + 75 = 88",
            "missingPos": "a",
            "answer": 13
          }
        ]
      },
      "C": {
        "version": 2,
        "timeLimit": 120,
        "standards": [
          "2.NBT.5"
        ],
        "problems": [
          {
            "display": "25 + __ = 74",
            "missingPos": "b",
            "answer": 49
          },
          {
            "display": "63 - __ = 21",
            "missingPos": "b",
            "answer": 42
          },
          {
            "display": "35 + __ = 63",
            "missingPos": "b",
            "answer": 28
          },
          {
            "display": "__ - 33 = 23",
            "missingPos": "a",
            "answer": 56
          },
          {
            "display": "33 + __ = 46",
            "missingPos": "b",
            "answer": 13
          },
          {
            "display": "77 - __ = 65",
            "missingPos": "b",
            "answer": 12
          },
          {
            "display": "39 + __ = 88",
            "missingPos": "b",
            "answer": 49
          },
          {
            "display": "__ - 53 = 41",
            "missingPos": "a",
            "answer": 94
          },
          {
            "display": "29 + __ = 84",
            "missingPos": "b",
            "answer": 55
          },
          {
            "display": "__ - 44 = 42",
            "missingPos": "a",
            "answer": 86
          },
          {
            "display": "__ + 25 = 74",
            "missingPos": "a",
            "answer": 49
          },
          {
            "display": "88 - __ = 71",
            "missingPos": "b",
            "answer": 17
          },
          {
            "display": "__ + 61 = 84",
            "missingPos": "a",
            "answer": 23
          },
          {
            "display": "75 - __ = 38",
            "missingPos": "b",
            "answer": 37
          },
          {
            "display": "62 + __ = 99",
            "missingPos": "b",
            "answer": 37
          },
          {
            "display": "__ - 59 = 11",
            "missingPos": "a",
            "answer": 70
          },
          {
            "display": "__ + 63 = 94",
            "missingPos": "a",
            "answer": 31
          },
          {
            "display": "94 - __ = 55",
            "missingPos": "b",
            "answer": 39
          },
          {
            "display": "__ + 28 = 86",
            "missingPos": "a",
            "answer": 58
          },
          {
            "display": "__ - 17 = 75",
            "missingPos": "a",
            "answer": 92
          },
          {
            "display": "34 + __ = 48",
            "missingPos": "b",
            "answer": 14
          },
          {
            "display": "97 - __ = 19",
            "missingPos": "b",
            "answer": 78
          },
          {
            "display": "__ + 48 = 72",
            "missingPos": "a",
            "answer": 24
          },
          {
            "display": "__ - 16 = 14",
            "missingPos": "a",
            "answer": 30
          },
          {
            "display": "__ + 44 = 76",
            "missingPos": "a",
            "answer": 32
          }
        ]
      }
    },
    "K": {
      "A": {
        "version": 2,
        "timeLimit": 120,
        "standards": [
          "K.OA.4",
          "K.OA.5"
        ],
        "problems": [
          {
            "display": "3 - __ = 3",
            "missingPos": "b",
            "answer": 0
          },
          {
            "display": "__ + 1 = 3",
            "missingPos": "a",
            "answer": 2
          },
          {
            "display": "1 - __ = 1",
            "missingPos": "b",
            "answer": 0
          },
          {
            "display": "1 + __ = 10",
            "missingPos": "b",
            "answer": 9
          },
          {
            "display": "1 + __ = 4",
            "missingPos": "b",
            "answer": 3
          },
          {
            "display": "10 - __ = 1",
            "missingPos": "b",
            "answer": 9
          },
          {
            "display": "__ + 5 = 10",
            "missingPos": "a",
            "answer": 5
          },
          {
            "display": "2 + __ = 10",
            "missingPos": "b",
            "answer": 8
          },
          {
            "display": "2 - __ = 1",
            "missingPos": "b",
            "answer": 1
          },
          {
            "display": "4 + __ = 10",
            "missingPos": "b",
            "answer": 6
          },
          {
            "display": "10 - __ = 3",
            "missingPos": "b",
            "answer": 7
          },
          {
            "display": "1 + __ = 2",
            "missingPos": "b",
            "answer": 1
          },
          {
            "display": "__ + 4 = 5",
            "missingPos": "a",
            "answer": 1
          },
          {
            "display": "10 - __ = 2",
            "missingPos": "b",
            "answer": 8
          },
          {
            "display": "__ + 3 = 5",
            "missingPos": "a",
            "answer": 2
          },
          {
            "display": "0 + __ = 3",
            "missingPos": "b",
            "answer": 3
          },
          {
            "display": "3 - __ = 1",
            "missingPos": "b",
            "answer": 2
          },
          {
            "display": "1 + __ = 5",
            "missingPos": "b",
            "answer": 4
          },
          {
            "display": "__ + 0 = 5",
            "missingPos": "a",
            "answer": 5
          },
          {
            "display": "5 - __ = 1",
            "missingPos": "b",
            "answer": 4
          },
          {
            "display": "1 + __ = 1",
            "missingPos": "b",
            "answer": 0
          },
          {
            "display": "__ + 3 = 10",
            "missingPos": "a",
            "answer": 7
          },
          {
            "display": "5 - __ = 2",
            "missingPos": "b",
            "answer": 3
          },
          {
            "display": "__ + 0 = 4",
            "missingPos": "a",
            "answer": 4
          },
          {
            "display": "__ + 4 = 10",
            "missingPos": "a",
            "answer": 6
          }
        ]
      },
      "B": {
        "version": 2,
        "timeLimit": 120,
        "standards": [
          "K.OA.4",
          "K.OA.5"
        ],
        "problems": [
          {
            "display": "2 - __ = 2",
            "missingPos": "b",
            "answer": 0
          },
          {
            "display": "__ + 1 = 4",
            "missingPos": "a",
            "answer": 3
          },
          {
            "display": "4 - __ = 0",
            "missingPos": "b",
            "answer": 4
          },
          {
            "display": "5 + __ = 10",
            "missingPos": "b",
            "answer": 5
          },
          {
            "display": "2 + __ = 5",
            "missingPos": "b",
            "answer": 3
          },
          {
            "display": "10 - __ = 4",
            "missingPos": "b",
            "answer": 6
          },
          {
            "display": "__ + 1 = 10",
            "missingPos": "a",
            "answer": 9
          },
          {
            "display": "6 + __ = 10",
            "missingPos": "b",
            "answer": 4
          },
          {
            "display": "5 - __ = 4",
            "missingPos": "b",
            "answer": 1
          },
          {
            "display": "3 + __ = 10",
            "missingPos": "b",
            "answer": 7
          },
          {
            "display": "10 - __ = 2",
            "missingPos": "b",
            "answer": 8
          },
          {
            "display": "1 + __ = 5",
            "missingPos": "b",
            "answer": 4
          },
          {
            "display": "__ + 2 = 4",
            "missingPos": "a",
            "answer": 2
          },
          {
            "display": "10 - __ = 3",
            "missingPos": "b",
            "answer": 7
          },
          {
            "display": "__ + 3 = 4",
            "missingPos": "a",
            "answer": 1
          },
          {
            "display": "3 + __ = 3",
            "missingPos": "b",
            "answer": 0
          },
          {
            "display": "5 - __ = 3",
            "missingPos": "b",
            "answer": 2
          },
          {
            "display": "3 + __ = 5",
            "missingPos": "b",
            "answer": 2
          },
          {
            "display": "__ + 5 = 5",
            "missingPos": "a",
            "answer": 0
          },
          {
            "display": "4 - __ = 3",
            "missingPos": "b",
            "answer": 1
          },
          {
            "display": "0 + __ = 5",
            "missingPos": "b",
            "answer": 5
          },
          {
            "display": "__ + 4 = 10",
            "missingPos": "a",
            "answer": 6
          },
          {
            "display": "4 - __ = 1",
            "missingPos": "b",
            "answer": 3
          },
          {
            "display": "__ + 0 = 5",
            "missingPos": "a",
            "answer": 5
          },
          {
            "display": "__ + 2 = 10",
            "missingPos": "a",
            "answer": 8
          }
        ]
      },
      "C": {
        "version": 2,
        "timeLimit": 120,
        "standards": [
          "K.OA.4",
          "K.OA.5"
        ],
        "problems": [
          {
            "display": "5 - __ = 5",
            "missingPos": "b",
            "answer": 0
          },
          {
            "display": "__ + 1 = 2",
            "missingPos": "a",
            "answer": 1
          },
          {
            "display": "5 - __ = 0",
            "missingPos": "b",
            "answer": 5
          },
          {
            "display": "3 + __ = 10",
            "missingPos": "b",
            "answer": 7
          },
          {
            "display": "4 + __ = 5",
            "missingPos": "b",
            "answer": 1
          },
          {
            "display": "10 - __ = 5",
            "missingPos": "b",
            "answer": 5
          },
          {
            "display": "__ + 2 = 10",
            "missingPos": "a",
            "answer": 8
          },
          {
            "display": "4 + __ = 10",
            "missingPos": "b",
            "answer": 6
          },
          {
            "display": "3 - __ = 2",
            "missingPos": "b",
            "answer": 1
          },
          {
            "display": "1 + __ = 10",
            "missingPos": "b",
            "answer": 9
          },
          {
            "display": "10 - __ = 4",
            "missingPos": "b",
            "answer": 6
          },
          {
            "display": "1 + __ = 3",
            "missingPos": "b",
            "answer": 2
          },
          {
            "display": "__ + 1 = 5",
            "missingPos": "a",
            "answer": 4
          },
          {
            "display": "10 - __ = 1",
            "missingPos": "b",
            "answer": 9
          },
          {
            "display": "__ + 2 = 5",
            "missingPos": "a",
            "answer": 3
          },
          {
            "display": "2 + __ = 2",
            "missingPos": "b",
            "answer": 0
          },
          {
            "display": "4 - __ = 2",
            "missingPos": "b",
            "answer": 2
          },
          {
            "display": "2 + __ = 4",
            "missingPos": "b",
            "answer": 2
          },
          {
            "display": "__ + 4 = 4",
            "missingPos": "a",
            "answer": 0
          },
          {
            "display": "4 - __ = 1",
            "missingPos": "b",
            "answer": 3
          },
          {
            "display": "0 + __ = 4",
            "missingPos": "b",
            "answer": 4
          },
          {
            "display": "__ + 1 = 10",
            "missingPos": "a",
            "answer": 9
          },
          {
            "display": "5 - __ = 1",
            "missingPos": "b",
            "answer": 4
          },
          {
            "display": "__ + 0 = 3",
            "missingPos": "a",
            "answer": 3
          },
          {
            "display": "__ + 3 = 10",
            "missingPos": "a",
            "answer": 7
          }
        ]
      }
    }
  },
  "QUANTITY_DISCRIMINATION_PROBES": {
    "1": {
      "A": {
        "version": 2,
        "timeLimit": 60,
        "standards": [
          "1.NBT.3"
        ],
        "problems": [
          {
            "left": 59,
            "right": 95,
            "answer": 95
          },
          {
            "left": 46,
            "right": 97,
            "answer": 97
          },
          {
            "left": 94,
            "right": 49,
            "answer": 94
          },
          {
            "left": 22,
            "right": 66,
            "answer": 66
          },
          {
            "left": 14,
            "right": 19,
            "answer": 19
          },
          {
            "left": 74,
            "right": 40,
            "answer": 74
          },
          {
            "left": 21,
            "right": 26,
            "answer": 26
          },
          {
            "left": 85,
            "right": 58,
            "answer": 85
          },
          {
            "left": 81,
            "right": 83,
            "answer": 83
          },
          {
            "left": 15,
            "right": 51,
            "answer": 51
          },
          {
            "left": 68,
            "right": 24,
            "answer": 68
          },
          {
            "left": 21,
            "right": 23,
            "answer": 23
          },
          {
            "left": 28,
            "right": 82,
            "answer": 82
          },
          {
            "left": 42,
            "right": 29,
            "answer": 42
          },
          {
            "left": 76,
            "right": 67,
            "answer": 76
          },
          {
            "left": 63,
            "right": 39,
            "answer": 63
          },
          {
            "left": 79,
            "right": 97,
            "answer": 97
          },
          {
            "left": 38,
            "right": 30,
            "answer": 38
          },
          {
            "left": 44,
            "right": 80,
            "answer": 80
          },
          {
            "left": 12,
            "right": 11,
            "answer": 12
          },
          {
            "left": 68,
            "right": 25,
            "answer": 68
          },
          {
            "left": 40,
            "right": 43,
            "answer": 43
          },
          {
            "left": 64,
            "right": 91,
            "answer": 91
          },
          {
            "left": 82,
            "right": 81,
            "answer": 82
          },
          {
            "left": 58,
            "right": 14,
            "answer": 58
          }
        ]
      },
      "B": {
        "version": 2,
        "timeLimit": 60,
        "standards": [
          "1.NBT.3"
        ],
        "problems": [
          {
            "left": 91,
            "right": 19,
            "answer": 91
          },
          {
            "left": 42,
            "right": 75,
            "answer": 75
          },
          {
            "left": 62,
            "right": 26,
            "answer": 62
          },
          {
            "left": 94,
            "right": 64,
            "answer": 94
          },
          {
            "left": 83,
            "right": 88,
            "answer": 88
          },
          {
            "left": 78,
            "right": 96,
            "answer": 96
          },
          {
            "left": 90,
            "right": 97,
            "answer": 97
          },
          {
            "left": 61,
            "right": 16,
            "answer": 61
          },
          {
            "left": 94,
            "right": 98,
            "answer": 98
          },
          {
            "left": 68,
            "right": 86,
            "answer": 86
          },
          {
            "left": 54,
            "right": 17,
            "answer": 54
          },
          {
            "left": 10,
            "right": 14,
            "answer": 14
          },
          {
            "left": 65,
            "right": 56,
            "answer": 65
          },
          {
            "left": 88,
            "right": 19,
            "answer": 88
          },
          {
            "left": 12,
            "right": 21,
            "answer": 21
          },
          {
            "left": 23,
            "right": 47,
            "answer": 47
          },
          {
            "left": 24,
            "right": 42,
            "answer": 42
          },
          {
            "left": 29,
            "right": 22,
            "answer": 29
          },
          {
            "left": 97,
            "right": 66,
            "answer": 97
          },
          {
            "left": 89,
            "right": 85,
            "answer": 89
          },
          {
            "left": 29,
            "right": 50,
            "answer": 50
          },
          {
            "left": 84,
            "right": 87,
            "answer": 87
          },
          {
            "left": 95,
            "right": 57,
            "answer": 95
          },
          {
            "left": 44,
            "right": 46,
            "answer": 46
          },
          {
            "left": 79,
            "right": 32,
            "answer": 79
          }
        ]
      },
      "C": {
        "version": 2,
        "timeLimit": 60,
        "standards": [
          "1.NBT.3"
        ],
        "problems": [
          {
            "left": 87,
            "right": 78,
            "answer": 87
          },
          {
            "left": 30,
            "right": 90,
            "answer": 90
          },
          {
            "left": 29,
            "right": 92,
            "answer": 92
          },
          {
            "left": 99,
            "right": 38,
            "answer": 99
          },
          {
            "left": 95,
            "right": 91,
            "answer": 95
          },
          {
            "left": 58,
            "right": 27,
            "answer": 58
          },
          {
            "left": 72,
            "right": 73,
            "answer": 73
          },
          {
            "left": 18,
            "right": 81,
            "answer": 81
          },
          {
            "left": 51,
            "right": 52,
            "answer": 52
          },
          {
            "left": 83,
            "right": 38,
            "answer": 83
          },
          {
            "left": 24,
            "right": 99,
            "answer": 99
          },
          {
            "left": 63,
            "right": 66,
            "answer": 66
          },
          {
            "left": 32,
            "right": 23,
            "answer": 32
          },
          {
            "left": 52,
            "right": 13,
            "answer": 52
          },
          {
            "left": 39,
            "right": 93,
            "answer": 93
          },
          {
            "left": 47,
            "right": 96,
            "answer": 96
          },
          {
            "left": 48,
            "right": 84,
            "answer": 84
          },
          {
            "left": 34,
            "right": 30,
            "answer": 34
          },
          {
            "left": 27,
            "right": 74,
            "answer": 74
          },
          {
            "left": 89,
            "right": 88,
            "answer": 89
          },
          {
            "left": 28,
            "right": 54,
            "answer": 54
          },
          {
            "left": 35,
            "right": 30,
            "answer": 35
          },
          {
            "left": 50,
            "right": 12,
            "answer": 50
          },
          {
            "left": 38,
            "right": 33,
            "answer": 38
          },
          {
            "left": 31,
            "right": 86,
            "answer": 86
          }
        ]
      }
    },
    "K": {
      "A": {
        "version": 2,
        "timeLimit": 60,
        "standards": [
          "K.CC.7"
        ],
        "problems": [
          {
            "left": 2,
            "right": 5,
            "answer": 5
          },
          {
            "left": 2,
            "right": 8,
            "answer": 8
          },
          {
            "left": 3,
            "right": 5,
            "answer": 5
          },
          {
            "left": 9,
            "right": 2,
            "answer": 9
          },
          {
            "left": 10,
            "right": 9,
            "answer": 10
          },
          {
            "left": 1,
            "right": 9,
            "answer": 9
          },
          {
            "left": 9,
            "right": 5,
            "answer": 9
          },
          {
            "left": 2,
            "right": 3,
            "answer": 3
          },
          {
            "left": 1,
            "right": 8,
            "answer": 8
          },
          {
            "left": 9,
            "right": 4,
            "answer": 9
          },
          {
            "left": 1,
            "right": 10,
            "answer": 10
          },
          {
            "left": 8,
            "right": 5,
            "answer": 8
          },
          {
            "left": 6,
            "right": 4,
            "answer": 6
          },
          {
            "left": 1,
            "right": 7,
            "answer": 7
          },
          {
            "left": 8,
            "right": 4,
            "answer": 8
          },
          {
            "left": 5,
            "right": 4,
            "answer": 5
          },
          {
            "left": 5,
            "right": 10,
            "answer": 10
          },
          {
            "left": 10,
            "right": 8,
            "answer": 10
          },
          {
            "left": 6,
            "right": 2,
            "answer": 6
          },
          {
            "left": 3,
            "right": 4,
            "answer": 4
          },
          {
            "left": 4,
            "right": 7,
            "answer": 7
          },
          {
            "left": 7,
            "right": 6,
            "answer": 7
          },
          {
            "left": 7,
            "right": 3,
            "answer": 7
          },
          {
            "left": 5,
            "right": 6,
            "answer": 6
          },
          {
            "left": 3,
            "right": 6,
            "answer": 6
          }
        ]
      },
      "B": {
        "version": 2,
        "timeLimit": 60,
        "standards": [
          "K.CC.7"
        ],
        "problems": [
          {
            "left": 6,
            "right": 1,
            "answer": 6
          },
          {
            "left": 10,
            "right": 1,
            "answer": 10
          },
          {
            "left": 5,
            "right": 6,
            "answer": 6
          },
          {
            "left": 4,
            "right": 10,
            "answer": 10
          },
          {
            "left": 4,
            "right": 3,
            "answer": 4
          },
          {
            "left": 3,
            "right": 10,
            "answer": 10
          },
          {
            "left": 9,
            "right": 6,
            "answer": 9
          },
          {
            "left": 1,
            "right": 2,
            "answer": 2
          },
          {
            "left": 2,
            "right": 8,
            "answer": 8
          },
          {
            "left": 8,
            "right": 3,
            "answer": 8
          },
          {
            "left": 9,
            "right": 3,
            "answer": 9
          },
          {
            "left": 4,
            "right": 7,
            "answer": 7
          },
          {
            "left": 9,
            "right": 8,
            "answer": 9
          },
          {
            "left": 2,
            "right": 9,
            "answer": 9
          },
          {
            "left": 7,
            "right": 3,
            "answer": 7
          },
          {
            "left": 7,
            "right": 8,
            "answer": 8
          },
          {
            "left": 7,
            "right": 2,
            "answer": 7
          },
          {
            "left": 4,
            "right": 5,
            "answer": 5
          },
          {
            "left": 7,
            "right": 10,
            "answer": 10
          },
          {
            "left": 7,
            "right": 5,
            "answer": 7
          },
          {
            "left": 5,
            "right": 1,
            "answer": 5
          },
          {
            "left": 1,
            "right": 3,
            "answer": 3
          },
          {
            "left": 5,
            "right": 8,
            "answer": 8
          },
          {
            "left": 2,
            "right": 3,
            "answer": 3
          },
          {
            "left": 4,
            "right": 1,
            "answer": 4
          }
        ]
      },
      "C": {
        "version": 2,
        "timeLimit": 60,
        "standards": [
          "K.CC.7"
        ],
        "problems": [
          {
            "left": 4,
            "right": 1,
            "answer": 4
          },
          {
            "left": 7,
            "right": 1,
            "answer": 7
          },
          {
            "left": 6,
            "right": 8,
            "answer": 8
          },
          {
            "left": 2,
            "right": 10,
            "answer": 10
          },
          {
            "left": 3,
            "right": 1,
            "answer": 3
          },
          {
            "left": 3,
            "right": 9,
            "answer": 9
          },
          {
            "left": 6,
            "right": 10,
            "answer": 10
          },
          {
            "left": 7,
            "right": 6,
            "answer": 7
          },
          {
            "left": 9,
            "right": 1,
            "answer": 9
          },
          {
            "left": 3,
            "right": 6,
            "answer": 6
          },
          {
            "left": 10,
            "right": 3,
            "answer": 10
          },
          {
            "left": 10,
            "right": 7,
            "answer": 10
          },
          {
            "left": 2,
            "right": 4,
            "answer": 4
          },
          {
            "left": 1,
            "right": 8,
            "answer": 8
          },
          {
            "left": 1,
            "right": 5,
            "answer": 5
          },
          {
            "left": 7,
            "right": 5,
            "answer": 7
          },
          {
            "left": 6,
            "right": 2,
            "answer": 6
          },
          {
            "left": 7,
            "right": 9,
            "answer": 9
          },
          {
            "left": 6,
            "right": 1,
            "answer": 6
          },
          {
            "left": 6,
            "right": 4,
            "answer": 6
          },
          {
            "left": 2,
            "right": 5,
            "answer": 5
          },
          {
            "left": 1,
            "right": 2,
            "answer": 2
          },
          {
            "left": 8,
            "right": 4,
            "answer": 8
          },
          {
            "left": 3,
            "right": 5,
            "answer": 5
          },
          {
            "left": 2,
            "right": 7,
            "answer": 7
          }
        ]
      }
    }
  }
});
