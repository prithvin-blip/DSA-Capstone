import mainCSource from '../../main.c?raw';

export const MAIN_C_SOURCE: string = mainCSource;

export const GCC_COMPILE_COMMAND = 'gcc -std=c11 -Wall -Wextra -pedantic main.c -o bank';

export interface FunctionAnchor {
  id: string;
  name: string;
  signature: string;
  searchToken: string;
  complexity: string;
  role: string;
}

export const C_FUNCTION_ANCHORS: FunctionAnchor[] = [
  {
    id: 'initializeQueue',
    name: 'initializeQueue',
    signature: 'void initializeQueue(CircularQueue *queue)',
    searchToken: 'void initializeQueue(CircularQueue *queue) {',
    complexity: 'O(1)',
    role: 'Sets front = 0, rear = -1, and count = 0 to establish a clean empty circular queue state.',
  },
  {
    id: 'isEmpty',
    name: 'isEmpty',
    signature: 'bool isEmpty(const CircularQueue *queue)',
    searchToken: 'bool isEmpty(const CircularQueue *queue) {',
    complexity: 'O(1)',
    role: 'Returns true when count == 0, guarding dequeue, peek, and display against underflow.',
  },
  {
    id: 'isFull',
    name: 'isFull',
    signature: 'bool isFull(const CircularQueue *queue)',
    searchToken: 'bool isFull(const CircularQueue *queue) {',
    complexity: 'O(1)',
    role: 'Returns true when count == MAX_QUEUE_SIZE (5), preventing overflow before prompting for a name.',
  },
  {
    id: 'enqueue',
    name: 'enqueue',
    signature: 'bool enqueue(CircularQueue *queue, const Customer *customer)',
    searchToken: 'bool enqueue(CircularQueue *queue, const Customer *customer) {',
    complexity: 'O(1)',
    role: 'Checks isFull(), wraps rear via (rear + 1) % MAX_QUEUE_SIZE, stores the Customer struct, and increments count.',
  },
  {
    id: 'dequeue',
    name: 'dequeue',
    signature: 'bool dequeue(CircularQueue *queue, Customer *servedCustomer)',
    searchToken: 'bool dequeue(CircularQueue *queue, Customer *servedCustomer) {',
    complexity: 'O(1)',
    role: 'Checks isEmpty(), copies front Customer, advances front via modulo without shifting, decrements count, and resets front = 0, rear = -1 when count reaches 0.',
  },
  {
    id: 'peek',
    name: 'peek',
    signature: 'bool peek(const CircularQueue *queue, Customer *nextCustomer)',
    searchToken: 'bool peek(const CircularQueue *queue, Customer *nextCustomer) {',
    complexity: 'O(1)',
    role: 'Non-destructively copies the front waiting Customer without altering front, rear, or count.',
  },
  {
    id: 'display',
    name: 'display',
    signature: 'void display(const CircularQueue *queue)',
    searchToken: 'void display(const CircularQueue *queue) {',
    complexity: 'O(n)',
    role: 'Traverses exactly count active items using (front + i) % MAX_QUEUE_SIZE in FIFO order while skipping unused slots.',
  },
  {
    id: 'queueStatus',
    name: 'queueStatus',
    signature: 'void queueStatus(const CircularQueue *queue, int lastServedToken, int nextTokenNumber)',
    searchToken: 'void queueStatus(const CircularQueue *queue, int lastServedToken, int nextTokenNumber) {',
    complexity: 'O(1)',
    role: 'Reports capacity, waiting count, available spaces, next waiting customer via peek(), last served token ("None yet" when -1), and next assignable token.',
  },
  {
    id: 'main',
    name: 'main',
    signature: 'int main(void)',
    searchToken: 'int main(void) {',
    complexity: 'O(1) / loop',
    role: 'Owns CircularQueue, nextTokenNumber (101), and lastServedToken (-1), coordinating the menu loop with EOF-safe input handling.',
  },
];

export const COMPLEXITY_ROWS = [
  { operation: 'initializeQueue()', time: 'O(1)', space: 'O(1)', notes: 'Assigns three integer state variables (front, rear, count).' },
  { operation: 'isEmpty()', time: 'O(1)', space: 'O(1)', notes: 'Single comparison: queue->count == 0.' },
  { operation: 'isFull()', time: 'O(1)', space: 'O(1)', notes: 'Single comparison: queue->count == MAX_QUEUE_SIZE.' },
  { operation: 'enqueue()', time: 'O(1)', space: 'O(1)', notes: 'Modulo index calculation + fixed-size struct copy; zero shifting.' },
  { operation: 'dequeue()', time: 'O(1)', space: 'O(1)', notes: 'Direct index read + modulo increment + optional empty reset; zero shifting.' },
  { operation: 'peek()', time: 'O(1)', space: 'O(1)', notes: 'Direct array access at queue->array[queue->front].' },
  { operation: 'display()', time: 'O(n)', space: 'O(1)', notes: 'Iterates exactly count elements (n <= MAX_QUEUE_SIZE = 5).' },
  { operation: 'queueStatus()', time: 'O(1)', space: 'O(1)', notes: 'Constant arithmetic + one O(1) peek() lookup.' },
  { operation: 'Overall Storage', time: '—', space: 'O(MAX_QUEUE_SIZE)', notes: 'Fixed contiguous array of 5 Customer structs (~272 bytes total).' },
];

export const SAMPLE_EXECUTION_TRANSCRIPT = `$ gcc -std=c11 -Wall -Wextra -pedantic main.c -o bank
$ ./bank

==================================================
          BANK TOKEN MANAGEMENT SYSTEM
==================================================
1. Generate New Customer Token
2. Serve Next Customer
3. Display Waiting Queue
4. View Next Customer
5. Queue Status
6. Exit
--------------------------------------------------
Enter your choice (1-6): 1
Enter customer name (max 49 characters): Aarav Sharma

[Success] Token #101 issued to Aarav Sharma.

Enter your choice (1-6): 1
Enter customer name (max 49 characters): Meera Nair
[Success] Token #102 issued to Meera Nair.

Enter your choice (1-6): 1
Enter customer name (max 49 characters): Rohan Verma
[Success] Token #103 issued to Rohan Verma.

Enter your choice (1-6): 1
Enter customer name (max 49 characters): Priya Iyer
[Success] Token #104 issued to Priya Iyer.

Enter your choice (1-6): 1
Enter customer name (max 49 characters): Kabir Rao
[Success] Token #105 issued to Kabir Rao.

Enter your choice (1-6): 1
[Overflow] Queue is full (capacity 5). Cannot issue Token #106 right now.

Enter your choice (1-6): 2
[Served] Now serving Token #101 - Aarav Sharma.

Enter your choice (1-6): 2
[Served] Now serving Token #102 - Meera Nair.

Enter your choice (1-6): 1
Enter customer name (max 49 characters): Ananya Das
[Success] Token #106 issued to Ananya Das.

Enter your choice (1-6): 1
Enter customer name (max 49 characters): Vikram Patel
[Success] Token #107 issued to Vikram Patel.

Enter your choice (1-6): 3

+------+-------+---------------------------------------------------+
| Pos  | Token | Customer Name                                     |
+------+-------+---------------------------------------------------+
| 1    | 103   | Rohan Verma                                       |
| 2    | 104   | Priya Iyer                                        |
| 3    | 105   | Kabir Rao                                         |
| 4    | 106   | Ananya Das                                        |
| 5    | 107   | Vikram Patel                                      |
+------+-------+---------------------------------------------------+
Total waiting customers: 5 / 5

Enter your choice (1-6): 5

------------------ QUEUE STATUS ------------------
Queue Capacity            : 5
Waiting Customers         : 5
Available Spaces          : 0
Next Waiting Token        : #103 (Rohan Verma)
Last Served Token         : #102
Next Token to Be Assigned : #108
--------------------------------------------------

Enter your choice (1-6): 2
[Served] Now serving Token #103 - Rohan Verma.
Enter your choice (1-6): 2
[Served] Now serving Token #104 - Priya Iyer.
Enter your choice (1-6): 2
[Served] Now serving Token #105 - Kabir Rao.
Enter your choice (1-6): 2
[Served] Now serving Token #106 - Ananya Das.
Enter your choice (1-6): 2
[Served] Now serving Token #107 - Vikram Patel.

Enter your choice (1-6): 2
[Underflow] Queue is empty. No customer to serve.

Enter your choice (1-6): 4
[Info] Queue is empty. No customer is waiting.

Enter your choice (1-6): 1
Enter customer name (max 49 characters): Siddharth Menon
[Success] Token #108 issued to Siddharth Menon.

Enter your choice (1-6): 5

------------------ QUEUE STATUS ------------------
Queue Capacity            : 5
Waiting Customers         : 1
Available Spaces          : 4
Next Waiting Token        : #108 (Siddharth Menon)
Last Served Token         : #107
Next Token to Be Assigned : #109
--------------------------------------------------

Enter your choice (1-6): 6
[Exit] Thank you for using the Bank Token Management System. Goodbye!`;
