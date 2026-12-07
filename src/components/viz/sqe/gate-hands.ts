/**
 * Real questions from the SQE experiment (seed 42, held-out half q_0250 to q_0499), shortened for reading.
 * Each entry: [question, top-1 similarity before expansion, effect of rewriting on top-5 retrieval].
 * Effect: 1 = rewriting found a target plain search missed, -1 = rewriting lost a target plain search found, 0 = no change.
 * Each hand is chosen to hold 1 helped and 1 hurt query among 8, so there is something to find. In the full
 * held-out data about 1 search in 10 changed (helped 5.3%, hurt 4.2%).
 */
export type GateQuery = [question: string, score: number, effect: -1 | 0 | 1];

export const GATE_HANDS: GateQuery[][] = [
  [
    [
      "Did I delete the test scripts for the XSRF bug and edge cases?",
      0.64,
      0
    ],
    [
      "What error did I encounter when trying to run the reproduction script using…",
      0.64,
      1
    ],
    [
      "What error did I encounter when I tried to run the reproduction script to…",
      0.71,
      0
    ],
    [
      "Did I verify that the retry mechanism correctly stops after two attempts…",
      0.72,
      0
    ],
    [
      "What were the specific confidence scores and the detected character set when…",
      0.73,
      -1
    ],
    [
      "What content did I find inside the initialization file of the subpackage…",
      0.56,
      0
    ],
    [
      "How did the parser handle a flexible time format in the test suite?",
      0.63,
      0
    ],
    [
      "How did I modify the CLI script to ensure it exits with an error code when…",
      0.75,
      0
    ]
  ],
  [
    [
      "What does the function do when it encounters a zero operand for unary negation?",
      0.57,
      0
    ],
    [
      "How did I verify that the word cloud generation worked correctly for both…",
      0.66,
      1
    ],
    [
      "How did I resolve the issue with the missing token request secret in the…",
      0.73,
      0
    ],
    [
      "How did I investigate the update_destination method in the models file to…",
      0.67,
      0
    ],
    [
      "What did I create to resolve the missing module error?",
      0.63,
      -1
    ],
    [
      "What was the content of the core module I inspected to understand the Parser…",
      0.64,
      0
    ],
    [
      "What script did I create to reproduce the problem with the load balancer…",
      0.66,
      0
    ],
    [
      "What file did I create to test a more complex scenario?",
      0.65,
      0
    ]
  ],
  [
    [
      "How did I verify that the fix for generating unique context identifiers…",
      0.6,
      0
    ],
    [
      "What happened when I tried to run the reproduction script after it failed…",
      0.72,
      1
    ],
    [
      "How did I fix the argument counting logic that was incorrectly using set…",
      0.62,
      0
    ],
    [
      "Did I verify whether the greater-than symbol was present in the Scheme…",
      0.62,
      0
    ],
    [
      "Why did the attempt to refactor the hook manager's write function to handle…",
      0.66,
      -1
    ],
    [
      "What did I look at when investigating how the parser handles NULL values in…",
      0.71,
      0
    ],
    [
      "Did the test for creating the shared directory result in a failure?",
      0.64,
      0
    ],
    [
      "What did I do to the utils file to revert the changes because we were…",
      0.58,
      0
    ]
  ]
];
