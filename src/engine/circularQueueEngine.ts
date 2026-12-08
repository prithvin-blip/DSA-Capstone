export const MAX_QUEUE_SIZE = 5;
export const MAX_NAME_LENGTH = 49;
export const INITIAL_TOKEN_NUMBER = 101;
export const NO_SERVED_TOKEN = -1;

export interface Customer {
  tokenNumber: number;
  customerName: string;
}

export interface MemorySlot {
  index: number;
  occupied: boolean;
  customer: Customer | null;
  ghostCustomer: Customer | null;
}

export interface CircularQueue {
  array: MemorySlot[];
  front: number;
  rear: number;
  count: number;
}

export type ConsoleTone = 'system' | 'input' | 'success' | 'info' | 'warning' | 'error';

export interface ConsoleEntry {
  id: number;
  tone: ConsoleTone;
  text: string;
}

export type OperationKind =
  | 'init'
  | 'enqueue'
  | 'dequeue'
  | 'peek'
  | 'display'
  | 'status'
  | 'overflow'
  | 'underflow'
  | 'invalid'
  | 'exit';

export interface OperationTrace {
  fnName: string;
  kind: OperationKind;
  formula: string;
  summary: string;
  highlightIndex: number | null;
  wrappedAround: boolean;
  resetTriggered: boolean;
}

export interface BankSessionState {
  queue: CircularQueue;
  nextTokenNumber: number;
  lastServedToken: number;
  exited: boolean;
  lastTrace: OperationTrace;
  consoleLog: ConsoleEntry[];
  nextLogId: number;
}

export interface SimulationStep {
  label: string;
  action:
    | { type: 'reset' }
    | { type: 'menu_generate'; name?: string }
    | { type: 'menu_serve' }
    | { type: 'menu_display' }
    | { type: 'menu_peek' }
    | { type: 'menu_status' }
    | { type: 'raw_menu'; rawInput: string };
}

export interface VerificationTestCase {
  id: string;
  code: string;
  title: string;
  category: 'Prescribed Final Test' | 'Edge Case';
  description: string;
  expectedOutcome: string;
  steps: SimulationStep[];
}

/* ============================================================================
 * Core Circular Queue Functions (1:1 parity with main.c)
 * ============================================================================
 */

export function initializeQueue(): CircularQueue {
  const array: MemorySlot[] = [];
  for (let i = 0; i < MAX_QUEUE_SIZE; i++) {
    array.push({
      index: i,
      occupied: false,
      customer: null,
      ghostCustomer: null,
    });
  }
  return {
    array,
    front: 0,
    rear: -1,
    count: 0,
  };
}

export function isEmpty(queue: CircularQueue): boolean {
  return queue.count === 0;
}

export function isFull(queue: CircularQueue): boolean {
  return queue.count === MAX_QUEUE_SIZE;
}

export function peek(queue: CircularQueue): Customer | null {
  if (isEmpty(queue)) {
    return null;
  }
  return queue.array[queue.front].customer;
}

export function getFifoOrderedEntries(
  queue: CircularQueue
): Array<{ position: number; arrayIndex: number; customer: Customer }> {
  const result: Array<{ position: number; arrayIndex: number; customer: Customer }> = [];
  for (let i = 0; i < queue.count; i++) {
    const arrayIndex = (queue.front + i) % MAX_QUEUE_SIZE;
    const customer = queue.array[arrayIndex].customer;
    if (customer) {
      result.push({ position: i + 1, arrayIndex, customer });
    }
  }
  return result;
}

export function createInitialSession(): BankSessionState {
  const queue = initializeQueue();
  return {
    queue,
    nextTokenNumber: INITIAL_TOKEN_NUMBER,
    lastServedToken: NO_SERVED_TOKEN,
    exited: false,
    lastTrace: {
      fnName: 'initializeQueue(&queue)',
      kind: 'init',
      formula: 'front = 0, rear = -1, count = 0',
      summary: 'Queue initialized empty. Next assignable token is #101; lastServedToken is -1 (None yet).',
      highlightIndex: null,
      wrappedAround: false,
      resetTriggered: false,
    },
    consoleLog: [
      {
        id: 1,
        tone: 'system',
        text: '==================================================\n          BANK TOKEN MANAGEMENT SYSTEM\n==================================================\n1. Generate New Customer Token\n2. Serve Next Customer\n3. Display Waiting Queue\n4. View Next Customer\n5. Queue Status\n6. Exit',
      },
      {
        id: 2,
        tone: 'info',
        text: '[Init] initializeQueue(&queue) -> front = 0, rear = -1, count = 0',
      },
    ],
    nextLogId: 3,
  };
}

function appendLogs(
  state: BankSessionState,
  entries: Array<{ tone: ConsoleTone; text: string }>
): { consoleLog: ConsoleEntry[]; nextLogId: number } {
  let id = state.nextLogId;
  const appended: ConsoleEntry[] = entries.map((item) => ({
    id: id++,
    tone: item.tone,
    text: item.text,
  }));
  const combined = [...state.consoleLog, ...appended];
  return {
    consoleLog: combined.slice(-140),
    nextLogId: id,
  };
}

/* ============================================================================
 * Input Validators (Mirroring fgets + strtol rules in main.c)
 * ============================================================================
 */

export type NameValidationResult =
  | { status: 'OK'; cleaned: string }
  | { status: 'TOO_LONG'; length: number }
  | { status: 'INVALID' };

export function validateCustomerName(raw: string): NameValidationResult {
  const stripped = raw.replace(/\r?\n/g, '');
  if (stripped.length > MAX_NAME_LENGTH) {
    return { status: 'TOO_LONG', length: stripped.length };
  }
  const trimmed = stripped.trim();
  if (trimmed.length === 0) {
    return { status: 'INVALID' };
  }
  return { status: 'OK', cleaned: trimmed };
}

export function validateRawMenuChoice(raw: string): { valid: true; choice: number } | { valid: false } {
  const trimmed = raw.trim();
  if (!/^[+-]?\d+$/.test(trimmed)) {
    return { valid: false };
  }
  const parsed = Number.parseInt(trimmed, 10);
  if (Number.isNaN(parsed) || parsed < 1 || parsed > 6) {
    return { valid: false };
  }
  return { valid: true, choice: parsed };
}

/* ============================================================================
 * Application Operations (Exact Option 1 - Option 6 Behavior)
 * ============================================================================
 */

export function executeGenerateToken(
  state: BankSessionState,
  rawName?: string
): BankSessionState {
  if (state.exited) {
    return state;
  }

  /* Strict requirement: Check isFull() BEFORE requesting customer name */
  if (isFull(state.queue)) {
    const logs = appendLogs(state, [
      { tone: 'input', text: 'Enter your choice (1-6): 1' },
      {
        tone: 'warning',
        text: `[Overflow] Queue is full (capacity ${MAX_QUEUE_SIZE}). Cannot issue Token #${state.nextTokenNumber} right now.`,
      },
    ]);
    return {
      ...state,
      ...logs,
      lastTrace: {
        fnName: 'isFull(&queue) -> true',
        kind: 'overflow',
        formula: `count (${state.queue.count}) == MAX_QUEUE_SIZE (${MAX_QUEUE_SIZE}) -> rejected before name prompt`,
        summary: `Queue overflow prevented. nextTokenNumber remains #${state.nextTokenNumber}.`,
        highlightIndex: state.queue.rear,
        wrappedAround: false,
        resetTriggered: false,
      },
    };
  }

  const candidateName = rawName ?? '';
  const validation = validateCustomerName(candidateName);

  if (validation.status === 'TOO_LONG') {
    const logs = appendLogs(state, [
      { tone: 'input', text: 'Enter your choice (1-6): 1' },
      { tone: 'input', text: `Enter customer name (max 49 characters): ${candidateName}` },
      {
        tone: 'error',
        text: `[Error] Customer name exceeds ${MAX_NAME_LENGTH} characters (${validation.length} chars entered). Token not generated.`,
      },
    ]);
    return {
      ...state,
      ...logs,
      lastTrace: {
        fnName: 'readCustomerName() -> INPUT_TOO_LONG',
        kind: 'invalid',
        formula: `strlen(input) = ${validation.length} > ${MAX_NAME_LENGTH} -> rejected without truncation`,
        summary: `Rejected over-length name cleanly. nextTokenNumber stays #${state.nextTokenNumber}.`,
        highlightIndex: null,
        wrappedAround: false,
        resetTriggered: false,
      },
    };
  }

  if (validation.status === 'INVALID') {
    const logs = appendLogs(state, [
      { tone: 'input', text: 'Enter your choice (1-6): 1' },
      { tone: 'input', text: `Enter customer name (max 49 characters): "${candidateName}"` },
      {
        tone: 'error',
        text: '[Error] Customer name cannot be empty or whitespace-only. Token not generated.',
      },
    ]);
    return {
      ...state,
      ...logs,
      lastTrace: {
        fnName: 'readCustomerName() -> INPUT_INVALID',
        kind: 'invalid',
        formula: 'Empty or whitespace-only name rejected',
        summary: `Invalid customer name rejected. nextTokenNumber remains #${state.nextTokenNumber}.`,
        highlightIndex: null,
        wrappedAround: false,
        resetTriggered: false,
      },
    };
  }

  const prevRear = state.queue.rear;
  const newRear = (prevRear + 1) % MAX_QUEUE_SIZE;
  const wrappedAround = prevRear === MAX_QUEUE_SIZE - 1 && newRear === 0;

  const newCustomer: Customer = {
    tokenNumber: state.nextTokenNumber,
    customerName: validation.cleaned,
  };

  const nextArray = state.queue.array.map((slot, idx) =>
    idx === newRear
      ? {
          ...slot,
          occupied: true,
          customer: newCustomer,
          ghostCustomer: null,
        }
      : slot
  );

  const nextQueue: CircularQueue = {
    array: nextArray,
    front: state.queue.front,
    rear: newRear,
    count: state.queue.count + 1,
  };

  const logs = appendLogs(state, [
    { tone: 'input', text: 'Enter your choice (1-6): 1' },
    { tone: 'input', text: `Enter customer name (max 49 characters): ${validation.cleaned}` },
    {
      tone: 'success',
      text: `[Success] Token #${newCustomer.tokenNumber} issued to ${newCustomer.customerName}. (stored at array[${newRear}])`,
    },
  ]);

  return {
    ...state,
    queue: nextQueue,
    nextTokenNumber: state.nextTokenNumber + 1,
    ...logs,
    lastTrace: {
      fnName: `enqueue(&queue, &customer[#${newCustomer.tokenNumber}])`,
      kind: 'enqueue',
      formula: `rear = (${prevRear} + 1) % ${MAX_QUEUE_SIZE} = ${newRear}   |   count = ${nextQueue.count}`,
      summary: wrappedAround
        ? `Modulo wrap-around! rear wrapped from index 4 to index 0. Token #${newCustomer.tokenNumber} stored without shifting.`
        : `Token #${newCustomer.tokenNumber} (${newCustomer.customerName}) inserted at array[${newRear}]. nextTokenNumber incremented to #${state.nextTokenNumber + 1}.`,
      highlightIndex: newRear,
      wrappedAround,
      resetTriggered: false,
    },
  };
}

export function executeServeCustomer(state: BankSessionState): BankSessionState {
  if (state.exited) {
    return state;
  }

  if (isEmpty(state.queue)) {
    const logs = appendLogs(state, [
      { tone: 'input', text: 'Enter your choice (1-6): 2' },
      { tone: 'error', text: '[Underflow] Queue is empty. No customer to serve.' },
    ]);
    return {
      ...state,
      ...logs,
      lastTrace: {
        fnName: 'dequeue(&queue, &served) -> false',
        kind: 'underflow',
        formula: 'isEmpty(&queue) -> count == 0 (Underflow)',
        summary: 'Queue is empty. lastServedToken and pointers remain unchanged.',
        highlightIndex: null,
        wrappedAround: false,
        resetTriggered: false,
      },
    };
  }

  const prevFront = state.queue.front;
  const served = state.queue.array[prevFront].customer!;
  const wrappedFront = (prevFront + 1) % MAX_QUEUE_SIZE;
  const nextCount = state.queue.count - 1;
  const wrappedAround = prevFront === MAX_QUEUE_SIZE - 1 && wrappedFront === 0 && nextCount > 0;
  const resetTriggered = nextCount === 0;

  const finalFront = resetTriggered ? 0 : wrappedFront;
  const finalRear = resetTriggered ? -1 : state.queue.rear;

  const nextArray = state.queue.array.map((slot, idx) =>
    idx === prevFront
      ? {
          ...slot,
          occupied: false,
          customer: null,
          ghostCustomer: served,
        }
      : slot
  );

  const nextQueue: CircularQueue = {
    array: nextArray,
    front: finalFront,
    rear: finalRear,
    count: nextCount,
  };

  const logs = appendLogs(state, [
    { tone: 'input', text: 'Enter your choice (1-6): 2' },
    {
      tone: 'success',
      text: `[Served] Now serving Token #${served.tokenNumber} - ${served.customerName}.${
        resetTriggered ? ' (Queue now empty -> reset front = 0, rear = -1)' : ''
      }`,
    },
  ]);

  const formula = resetTriggered
    ? `front = (${prevFront} + 1) % 5 = ${wrappedFront}; count = 0 -> reset front = 0, rear = -1`
    : `front = (${prevFront} + 1) % ${MAX_QUEUE_SIZE} = ${finalFront}   |   count = ${nextCount}`;

  return {
    ...state,
    queue: nextQueue,
    lastServedToken: served.tokenNumber,
    ...logs,
    lastTrace: {
      fnName: `dequeue(&queue, &served[#${served.tokenNumber}])`,
      kind: 'dequeue',
      formula,
      summary: resetTriggered
        ? `Served Token #${served.tokenNumber}. Last element removed: pointers cleanly reset to front = 0, rear = -1 (zero shifting).`
        : wrappedAround
          ? `Served Token #${served.tokenNumber}. front wrapped from index 4 to index 0 without shifting elements.`
          : `Served Token #${served.tokenNumber} from array[${prevFront}] in O(1) without shifting remaining entries.`,
      highlightIndex: prevFront,
      wrappedAround,
      resetTriggered,
    },
  };
}

export function executeDisplayQueue(state: BankSessionState): BankSessionState {
  if (state.exited) {
    return state;
  }

  if (isEmpty(state.queue)) {
    const logs = appendLogs(state, [
      { tone: 'input', text: 'Enter your choice (1-6): 3' },
      { tone: 'info', text: '[Info] Waiting queue is currently empty.' },
    ]);
    return {
      ...state,
      ...logs,
      lastTrace: {
        fnName: 'display(&queue)',
        kind: 'display',
        formula: 'isEmpty(&queue) == true -> 0 elements displayed',
        summary: 'Waiting queue is empty; unused array positions are never printed.',
        highlightIndex: null,
        wrappedAround: false,
        resetTriggered: false,
      },
    };
  }

  const ordered = getFifoOrderedEntries(state.queue);
  const rows = ordered
    .map(
      (entry) =>
        `| ${String(entry.position).padEnd(4)} | ${String(entry.customer.tokenNumber).padEnd(5)} | ${entry.customer.customerName.padEnd(24)} | array[${entry.arrayIndex}] |`
    )
    .join('\n');

  const table = [
    '+------+-------+--------------------------+----------+',
    '| Pos  | Token | Customer Name            | Slot     |',
    '+------+-------+--------------------------+----------+',
    rows,
    '+------+-------+--------------------------+----------+',
    `Total waiting customers: ${state.queue.count} / ${MAX_QUEUE_SIZE}`,
  ].join('\n');

  const logs = appendLogs(state, [
    { tone: 'input', text: 'Enter your choice (1-6): 3' },
    { tone: 'info', text: table },
  ]);

  const tokenList = ordered.map((e) => `#${e.customer.tokenNumber}`).join(' -> ');

  return {
    ...state,
    ...logs,
    lastTrace: {
      fnName: 'display(&queue)',
      kind: 'display',
      formula: `for (i = 0; i < ${state.queue.count}; i++) index = (${state.queue.front} + i) % ${MAX_QUEUE_SIZE}`,
      summary: `FIFO traversal order: ${tokenList}. Unused slots skipped.`,
      highlightIndex: state.queue.front,
      wrappedAround: false,
      resetTriggered: false,
    },
  };
}

export function executePeekCustomer(state: BankSessionState): BankSessionState {
  if (state.exited) {
    return state;
  }

  const next = peek(state.queue);
  if (!next) {
    const logs = appendLogs(state, [
      { tone: 'input', text: 'Enter your choice (1-6): 4' },
      { tone: 'info', text: '[Info] Queue is empty. No customer is waiting.' },
    ]);
    return {
      ...state,
      ...logs,
      lastTrace: {
        fnName: 'peek(&queue, &nextCustomer) -> false',
        kind: 'underflow',
        formula: 'isEmpty(&queue) == true -> no front customer',
        summary: 'Queue is empty. Non-destructive peek found no waiting customer.',
        highlightIndex: null,
        wrappedAround: false,
        resetTriggered: false,
      },
    };
  }

  const logs = appendLogs(state, [
    { tone: 'input', text: 'Enter your choice (1-6): 4' },
    {
      tone: 'info',
      text: `[Next] Token #${next.tokenNumber} - ${next.customerName} is next in line.`,
    },
  ]);

  return {
    ...state,
    ...logs,
    lastTrace: {
      fnName: `peek(&queue, &nextCustomer) -> #${next.tokenNumber}`,
      kind: 'peek',
      formula: `nextCustomer = queue->array[${state.queue.front}] (front unchanged)`,
      summary: `Inspected Token #${next.tokenNumber} (${next.customerName}) at array[${state.queue.front}] without modifying queue state.`,
      highlightIndex: state.queue.front,
      wrappedAround: false,
      resetTriggered: false,
    },
  };
}

export function executeQueueStatus(state: BankSessionState): BankSessionState {
  if (state.exited) {
    return state;
  }

  const next = peek(state.queue);
  const nextLine = next
    ? `#${next.tokenNumber} (${next.customerName})`
    : 'None (queue is empty)';
  const lastServedLine =
    state.lastServedToken === NO_SERVED_TOKEN
      ? 'None yet'
      : `#${state.lastServedToken}`;

  const statusBlock = [
    '------------------ QUEUE STATUS ------------------',
    `Queue Capacity            : ${MAX_QUEUE_SIZE}`,
    `Waiting Customers         : ${state.queue.count}`,
    `Available Spaces          : ${MAX_QUEUE_SIZE - state.queue.count}`,
    `Next Waiting Token        : ${nextLine}`,
    `Last Served Token         : ${lastServedLine}`,
    `Next Token to Be Assigned : #${state.nextTokenNumber}`,
    '--------------------------------------------------',
  ].join('\n');

  const logs = appendLogs(state, [
    { tone: 'input', text: 'Enter your choice (1-6): 5' },
    { tone: 'info', text: statusBlock },
  ]);

  return {
    ...state,
    ...logs,
    lastTrace: {
      fnName: `queueStatus(&queue, ${state.lastServedToken}, ${state.nextTokenNumber})`,
      kind: 'status',
      formula: `count = ${state.queue.count}, available = ${MAX_QUEUE_SIZE - state.queue.count}, lastServed = ${lastServedLine}`,
      summary: `Capacity ${MAX_QUEUE_SIZE}, waiting ${state.queue.count}, available ${MAX_QUEUE_SIZE - state.queue.count}, next assignable token #${state.nextTokenNumber}.`,
      highlightIndex: next ? state.queue.front : null,
      wrappedAround: false,
      resetTriggered: false,
    },
  };
}

export function executeExitSession(state: BankSessionState): BankSessionState {
  if (state.exited) {
    return state;
  }

  const logs = appendLogs(state, [
    { tone: 'input', text: 'Enter your choice (1-6): 6' },
    {
      tone: 'system',
      text: '[Exit] Thank you for using the Bank Token Management System. Goodbye!',
    },
  ]);

  return {
    ...state,
    exited: true,
    ...logs,
    lastTrace: {
      fnName: 'return 0;',
      kind: 'exit',
      formula: 'running = false -> clean program exit',
      summary: 'Program exited cleanly. Click "Restart Session" to re-run initializeQueue(&queue).',
      highlightIndex: null,
      wrappedAround: false,
      resetTriggered: false,
    },
  };
}

export function executeInvalidMenuChoice(
  state: BankSessionState,
  rawInput: string
): BankSessionState {
  if (state.exited) {
    return state;
  }

  const logs = appendLogs(state, [
    { tone: 'input', text: `Enter your choice (1-6): ${rawInput}` },
    {
      tone: 'error',
      text: '[Error] Invalid menu choice. Please enter a whole number between 1 and 6.',
    },
  ]);

  return {
    ...state,
    ...logs,
    lastTrace: {
      fnName: 'readMenuChoice(&choice) -> INPUT_INVALID',
      kind: 'invalid',
      formula: `strtol("${rawInput.trim()}") failed validation (non-numeric, trailing chars, or outside 1..6)`,
      summary: 'Safe fgets() + strtol() rejected invalid menu input without corrupting stdin.',
      highlightIndex: null,
      wrappedAround: false,
      resetTriggered: false,
    },
  };
}

export function applySimulationStep(
  state: BankSessionState,
  step: SimulationStep
): BankSessionState {
  switch (step.action.type) {
    case 'reset':
      return createInitialSession();
    case 'menu_generate':
      return executeGenerateToken(state, step.action.name);
    case 'menu_serve':
      return executeServeCustomer(state);
    case 'menu_display':
      return executeDisplayQueue(state);
    case 'menu_peek':
      return executePeekCustomer(state);
    case 'menu_status':
      return executeQueueStatus(state);
    case 'raw_menu': {
      const check = validateRawMenuChoice(step.action.rawInput);
      if (!check.valid) {
        return executeInvalidMenuChoice(state, step.action.rawInput);
      }
      if (check.choice === 2) return executeServeCustomer(state);
      if (check.choice === 3) return executeDisplayQueue(state);
      if (check.choice === 4) return executePeekCustomer(state);
      if (check.choice === 5) return executeQueueStatus(state);
      if (check.choice === 6) return executeExitSession(state);
      return executeGenerateToken(state, 'Walk-in Customer');
    }
  }
}

/* ============================================================================
 * Prescribed 101-108 Final Test Sequence & All 9 Edge Cases
 * ============================================================================
 */

export const PRESCRIBED_FINAL_TEST: VerificationTestCase = {
  id: 'final-test-101-108',
  code: 'TC-00',
  title: 'Complete Prescribed Capstone Verification Sequence (Tokens 101–108)',
  category: 'Prescribed Final Test',
  description:
    'Executes the full required sequence: inserts 101–105, verifies overflow rejection of 106 before name entry, serves 101 & 102, wraps around to insert 106 & 107, verifies FIFO order 103–107, drains all elements triggering empty reset, confirms underflow, and verifies next token is #108.',
  expectedOutcome:
    'Display order after wrap-around is 103, 104, 105, 106, 107; after full drain front=0, rear=-1, count=0; final customer receives Token #108 at array[0].',
  steps: [
    { label: 'Reset queue (front=0, rear=-1, count=0)', action: { type: 'reset' } },
    { label: 'Enqueue Token #101 (Aarav Sharma) -> array[0]', action: { type: 'menu_generate', name: 'Aarav Sharma' } },
    { label: 'Enqueue Token #102 (Meera Nair) -> array[1]', action: { type: 'menu_generate', name: 'Meera Nair' } },
    { label: 'Enqueue Token #103 (Rohan Verma) -> array[2]', action: { type: 'menu_generate', name: 'Rohan Verma' } },
    { label: 'Enqueue Token #104 (Priya Iyer) -> array[3]', action: { type: 'menu_generate', name: 'Priya Iyer' } },
    { label: 'Enqueue Token #105 (Kabir Rao) -> array[4]', action: { type: 'menu_generate', name: 'Kabir Rao' } },
    { label: 'Attempt Token #106 when full -> rejected before name prompt', action: { type: 'menu_generate', name: 'Should Not Prompt' } },
    { label: 'Serve Token #101 -> front advances to 1', action: { type: 'menu_serve' } },
    { label: 'Serve Token #102 -> front advances to 2', action: { type: 'menu_serve' } },
    { label: 'Enqueue Token #106 (Ananya Das) -> rear wraps 4 -> 0', action: { type: 'menu_generate', name: 'Ananya Das' } },
    { label: 'Enqueue Token #107 (Vikram Patel) -> rear advances 0 -> 1', action: { type: 'menu_generate', name: 'Vikram Patel' } },
    { label: 'Display Queue -> verify FIFO order 103, 104, 105, 106, 107', action: { type: 'menu_display' } },
    { label: 'Serve Token #103 -> front=3', action: { type: 'menu_serve' } },
    { label: 'Serve Token #104 -> front=4', action: { type: 'menu_serve' } },
    { label: 'Serve Token #105 -> front wraps 4 -> 0', action: { type: 'menu_serve' } },
    { label: 'Serve Token #106 -> front=1', action: { type: 'menu_serve' } },
    { label: 'Serve Token #107 -> count=0 resets front=0, rear=-1', action: { type: 'menu_serve' } },
    { label: 'Serve on empty queue -> verify Underflow', action: { type: 'menu_serve' } },
    { label: 'Enqueue Siddharth Menon -> verify Token #108 at array[0]', action: { type: 'menu_generate', name: 'Siddharth Menon' } },
    { label: 'Queue Status -> verify next=#108, lastServed=#107, nextAssignable=#109', action: { type: 'menu_status' } },
  ],
};

export const EDGE_CASE_TESTS: VerificationTestCase[] = [
  {
    id: 'edge-empty-serve',
    code: 'TC-01',
    title: 'Serve From Empty Queue (Underflow)',
    category: 'Edge Case',
    description: 'Attempts Option 2 (Serve Next Customer) immediately after initialization when count == 0.',
    expectedOutcome: 'dequeue() returns false, prints Underflow error, lastServedToken remains -1 ("None yet").',
    steps: [
      { label: 'Reset queue', action: { type: 'reset' } },
      { label: 'Serve on empty queue', action: { type: 'menu_serve' } },
      { label: 'Verify Queue Status', action: { type: 'menu_status' } },
    ],
  },
  {
    id: 'edge-empty-peek',
    code: 'TC-02',
    title: 'View Next Customer When Empty',
    category: 'Edge Case',
    description: 'Calls Option 4 (View Next Customer / peek) while the circular queue has zero waiting customers.',
    expectedOutcome: 'peek() returns false and prints an empty-queue notice without touching pointers.',
    steps: [
      { label: 'Reset queue', action: { type: 'reset' } },
      { label: 'Peek empty queue', action: { type: 'menu_peek' } },
    ],
  },
  {
    id: 'edge-full-overflow',
    code: 'TC-03',
    title: 'Full Queue Overflow & Token Preservation',
    category: 'Edge Case',
    description: 'Fills all 5 slots (101–105), then invokes Option 1 again to confirm overflow rejection prior to name input.',
    expectedOutcome: 'isFull() rejects insertion immediately; nextTokenNumber remains #106 (never skipped).',
    steps: [
      { label: 'Reset queue', action: { type: 'reset' } },
      { label: 'Enqueue #101', action: { type: 'menu_generate', name: 'Aarav Sharma' } },
      { label: 'Enqueue #102', action: { type: 'menu_generate', name: 'Meera Nair' } },
      { label: 'Enqueue #103', action: { type: 'menu_generate', name: 'Rohan Verma' } },
      { label: 'Enqueue #104', action: { type: 'menu_generate', name: 'Priya Iyer' } },
      { label: 'Enqueue #105', action: { type: 'menu_generate', name: 'Kabir Rao' } },
      { label: 'Attempt 6th insert (Overflow)', action: { type: 'menu_generate', name: 'Extra Customer' } },
      { label: 'Check Queue Status (nextTokenNumber stays #106)', action: { type: 'menu_status' } },
    ],
  },
  {
    id: 'edge-invalid-names',
    code: 'TC-04',
    title: 'Invalid Customer Names (Blank, Whitespace, >49 Chars)',
    category: 'Edge Case',
    description: 'Tests empty string, spaces-only string, and a 55-character name exceeding the 49-character cap without silent truncation.',
    expectedOutcome: 'All three invalid inputs are rejected cleanly; nextTokenNumber stays #101.',
    steps: [
      { label: 'Reset queue', action: { type: 'reset' } },
      { label: 'Reject empty name', action: { type: 'menu_generate', name: '' } },
      { label: 'Reject whitespace-only name', action: { type: 'menu_generate', name: '     ' } },
      {
        label: 'Reject 55-char name without truncating',
        action: {
          type: 'menu_generate',
          name: 'Alexandria Bartholomeus Christopher Maximilian Sterling',
        },
      },
      { label: 'Accept valid spaced name -> Token #101', action: { type: 'menu_generate', name: 'Devika Sundaram' } },
    ],
  },
  {
    id: 'edge-invalid-menu',
    code: 'TC-05',
    title: 'Invalid Menu Choices (Non-Numeric, Trailing Text, Out of Range)',
    category: 'Edge Case',
    description: 'Feeds "abc", "1abc", "0", and "9" into the fgets() + strtol() menu parser.',
    expectedOutcome: 'Every invalid choice prints a clear error message with zero buffer corruption or infinite loops.',
    steps: [
      { label: 'Reset queue', action: { type: 'reset' } },
      { label: 'Enter "abc"', action: { type: 'raw_menu', rawInput: 'abc' } },
      { label: 'Enter "1abc"', action: { type: 'raw_menu', rawInput: '1abc' } },
      { label: 'Enter "0"', action: { type: 'raw_menu', rawInput: '0' } },
      { label: 'Enter "9"', action: { type: 'raw_menu', rawInput: '9' } },
    ],
  },
  {
    id: 'edge-wrap-around',
    code: 'TC-06',
    title: 'Circular Wrap-Around & FIFO Order Verification',
    category: 'Edge Case',
    description: 'Fills 0..4, serves 2 from front (vacating indices 0 & 1 without shifting), inserts 2 new tokens wrapping rear to 0 & 1.',
    expectedOutcome: 'front=2, rear=1, count=5; display() prints 103, 104, 105, 106, 107 in strict FIFO order.',
    steps: [
      { label: 'Reset queue', action: { type: 'reset' } },
      { label: 'Enqueue #101', action: { type: 'menu_generate', name: 'Aarav Sharma' } },
      { label: 'Enqueue #102', action: { type: 'menu_generate', name: 'Meera Nair' } },
      { label: 'Enqueue #103', action: { type: 'menu_generate', name: 'Rohan Verma' } },
      { label: 'Enqueue #104', action: { type: 'menu_generate', name: 'Priya Iyer' } },
      { label: 'Enqueue #105', action: { type: 'menu_generate', name: 'Kabir Rao' } },
      { label: 'Serve #101', action: { type: 'menu_serve' } },
      { label: 'Serve #102', action: { type: 'menu_serve' } },
      { label: 'Wrap-around Enqueue #106 -> array[0]', action: { type: 'menu_generate', name: 'Ananya Das' } },
      { label: 'Wrap-around Enqueue #107 -> array[1]', action: { type: 'menu_generate', name: 'Vikram Patel' } },
      { label: 'Display FIFO order (103..107)', action: { type: 'menu_display' } },
    ],
  },
  {
    id: 'edge-empty-reset-reuse',
    code: 'TC-07',
    title: 'Empty Queue Reset & Non-Reused Sequential Token',
    category: 'Edge Case',
    description: 'Inserts 2 customers, serves both until count == 0 (resetting front=0, rear=-1), then adds a new customer.',
    expectedOutcome: 'Pointers reset cleanly to front=0, rear=-1; new customer gets Token #103 (never #101) at array[0].',
    steps: [
      { label: 'Reset queue', action: { type: 'reset' } },
      { label: 'Enqueue #101', action: { type: 'menu_generate', name: 'Nikhil Rao' } },
      { label: 'Enqueue #102', action: { type: 'menu_generate', name: 'Tara Sen' } },
      { label: 'Serve #101', action: { type: 'menu_serve' } },
      { label: 'Serve #102 -> resets front=0, rear=-1', action: { type: 'menu_serve' } },
      { label: 'Enqueue post-reset customer -> Token #103 at array[0]', action: { type: 'menu_generate', name: 'Ishaan Verma' } },
      { label: 'Check Queue Status', action: { type: 'menu_status' } },
    ],
  },
];
