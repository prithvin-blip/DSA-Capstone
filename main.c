/*
 * ============================================================================
 * Course      : 1BAI303 - Data Structures and Applications (Capstone Project)
 * Project     : Bank Token Management System Using Circular Queue
 * Language    : Standard C (C11)
 * Compile Cmd : gcc -std=c11 -Wall -Wextra -pedantic main.c -o bank
 * ============================================================================
 */

#include <ctype.h>
#include <errno.h>
#include <limits.h>
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* ============================================================================
 * 1. CONSTANTS AND DATA STRUCTURE DEFINITIONS
 * ============================================================================
 */

#define MAX_QUEUE_SIZE 5
#define MAX_NAME_LENGTH 49
#define INITIAL_TOKEN_NUMBER 101
#define NO_SERVED_TOKEN -1

/* Represents a single bank customer waiting in the token queue */
typedef struct {
    int tokenNumber;
    char customerName[MAX_NAME_LENGTH + 1]; /* Up to 49 chars + '\0' */
} Customer;

/* Fixed-size array-based Circular Queue structure */
typedef struct {
    Customer array[MAX_QUEUE_SIZE];
    int front;
    int rear;
    int count;
} CircularQueue;

/* Status codes for safe line-buffered user input */
typedef enum {
    INPUT_OK = 0,
    INPUT_INVALID = 1,
    INPUT_TOO_LONG = 2,
    INPUT_EOF = 3
} InputStatus;

/* ============================================================================
 * 2. FUNCTION PROTOTYPES
 * ============================================================================
 */

/* Core Circular Queue Operations (Required Interface) */
void initializeQueue(CircularQueue *queue);
bool isEmpty(const CircularQueue *queue);
bool isFull(const CircularQueue *queue);
bool enqueue(CircularQueue *queue, const Customer *customer);
bool dequeue(CircularQueue *queue, Customer *servedCustomer);
bool peek(const CircularQueue *queue, Customer *nextCustomer);
void display(const CircularQueue *queue);
void queueStatus(const CircularQueue *queue, int lastServedToken, int nextTokenNumber);

/* Safe Input Handling Helpers */
static void discardRemainingLine(void);
static InputStatus readMenuChoice(int *choice);
static InputStatus readCustomerName(char *nameOut, size_t maxLength);

/* Application & Menu Handlers */
static void printMenu(void);
static bool handleGenerateToken(CircularQueue *queue, int *nextTokenNumber);
static void handleServeCustomer(CircularQueue *queue, int *lastServedToken);
static void handleViewNextCustomer(const CircularQueue *queue);

/* ============================================================================
 * 3. CORE CIRCULAR QUEUE OPERATIONS
 * ============================================================================
 */

/*
 * Initializes the circular queue to an empty state.
 * front = 0, rear = -1, count = 0.
 * Time Complexity: O(1)
 */
void initializeQueue(CircularQueue *queue) {
    queue->front = 0;
    queue->rear = -1;
    queue->count = 0;
}

/*
 * Returns true if no customers are waiting in the queue.
 * Time Complexity: O(1)
 */
bool isEmpty(const CircularQueue *queue) {
    return (queue->count == 0);
}

/*
 * Returns true if the queue has reached MAX_QUEUE_SIZE.
 * Time Complexity: O(1)
 */
bool isFull(const CircularQueue *queue) {
    return (queue->count == MAX_QUEUE_SIZE);
}

/*
 * Inserts a Customer record at the circular rear position.
 * Uses modulo wrap-around: rear = (rear + 1) % MAX_QUEUE_SIZE.
 * Returns false if the queue is full (overflow protection).
 * Time Complexity: O(1)
 */
bool enqueue(CircularQueue *queue, const Customer *customer) {
    if (isFull(queue)) {
        return false;
    }

    queue->rear = (queue->rear + 1) % MAX_QUEUE_SIZE;
    queue->array[queue->rear] = *customer;
    queue->count++;
    return true;
}

/*
 * Removes and outputs the oldest Customer from the front position (FIFO).
 * Advances front using modulo arithmetic without shifting any array elements.
 * Resets front = 0 and rear = -1 when the queue becomes empty.
 * Returns false if the queue is empty (underflow protection).
 * Time Complexity: O(1)
 */
bool dequeue(CircularQueue *queue, Customer *servedCustomer) {
    if (isEmpty(queue)) {
        return false;
    }

    *servedCustomer = queue->array[queue->front];
    queue->front = (queue->front + 1) % MAX_QUEUE_SIZE;
    queue->count--;

    if (queue->count == 0) {
        queue->front = 0;
        queue->rear = -1;
    }

    return true;
}

/*
 * Copies the Customer at the front of the queue without removing them.
 * Returns false if the queue is empty.
 * Time Complexity: O(1)
 */
bool peek(const CircularQueue *queue, Customer *nextCustomer) {
    if (isEmpty(queue)) {
        return false;
    }

    *nextCustomer = queue->array[queue->front];
    return true;
}

/*
 * Displays all waiting customers in exact FIFO order.
 * Traverses exactly 'count' elements using (front + i) % MAX_QUEUE_SIZE.
 * Unused array positions are never printed.
 * Time Complexity: O(n), where n = count (bounded by MAX_QUEUE_SIZE).
 */
void display(const CircularQueue *queue) {
    if (isEmpty(queue)) {
        printf("\n[Info] Waiting queue is currently empty.\n");
        return;
    }

    printf("\n+------+-------+---------------------------------------------------+\n");
    printf("| Pos  | Token | Customer Name                                     |\n");
    printf("+------+-------+---------------------------------------------------+\n");

    for (int i = 0; i < queue->count; i++) {
        int index = (queue->front + i) % MAX_QUEUE_SIZE;
        printf("| %-4d | %-5d | %-49s |\n",
               i + 1,
               queue->array[index].tokenNumber,
               queue->array[index].customerName);
    }

    printf("+------+-------+---------------------------------------------------+\n");
    printf("Total waiting customers: %d / %d\n", queue->count, MAX_QUEUE_SIZE);
}

/*
 * Prints a comprehensive summary of the bank queue state.
 * Time Complexity: O(1)
 */
void queueStatus(const CircularQueue *queue, int lastServedToken, int nextTokenNumber) {
    Customer nextCustomer;

    printf("\n------------------ QUEUE STATUS ------------------\n");
    printf("Queue Capacity            : %d\n", MAX_QUEUE_SIZE);
    printf("Waiting Customers         : %d\n", queue->count);
    printf("Available Spaces          : %d\n", MAX_QUEUE_SIZE - queue->count);

    if (peek(queue, &nextCustomer)) {
        printf("Next Waiting Token        : #%d (%s)\n",
               nextCustomer.tokenNumber,
               nextCustomer.customerName);
    } else {
        printf("Next Waiting Token        : None (queue is empty)\n");
    }

    if (lastServedToken == NO_SERVED_TOKEN) {
        printf("Last Served Token         : None yet\n");
    } else {
        printf("Last Served Token         : #%d\n", lastServedToken);
    }

    printf("Next Token to Be Assigned : #%d\n", nextTokenNumber);
    printf("--------------------------------------------------\n");
}

/* ============================================================================
 * 4. SAFE INPUT HANDLING HELPERS
 * ============================================================================
 */

/* Discards remaining unread characters on stdin up to newline or EOF */
static void discardRemainingLine(void) {
    int ch;
    while ((ch = getchar()) != '\n' && ch != EOF) {
        /* Intentionally empty */
    }
}

/*
 * Reads and validates a menu choice in [1, 6] using fgets() and strtol().
 * Rejects empty input, non-numeric text, trailing characters, and out-of-range values.
 */
static InputStatus readMenuChoice(int *choice) {
    char buffer[64];
    char *start = NULL;
    char *endptr = NULL;
    long parsedValue = 0;

    if (fgets(buffer, (int)sizeof(buffer), stdin) == NULL) {
        return INPUT_EOF;
    }

    if (strchr(buffer, '\n') == NULL && !feof(stdin)) {
        discardRemainingLine();
        return INPUT_INVALID;
    }

    start = buffer;
    while (*start != '\0' && isspace((unsigned char)*start)) {
        start++;
    }

    if (*start == '\0') {
        return INPUT_INVALID;
    }

    errno = 0;
    parsedValue = strtol(start, &endptr, 10);

    if (endptr == start) {
        return INPUT_INVALID;
    }

    while (*endptr != '\0' && isspace((unsigned char)*endptr)) {
        endptr++;
    }

    if (*endptr != '\0') {
        return INPUT_INVALID;
    }

    if (errno == ERANGE || parsedValue < 1L || parsedValue > 6L) {
        return INPUT_INVALID;
    }

    *choice = (int)parsedValue;
    return INPUT_OK;
}

/*
 * Reads a customer name using fgets().
 * - Allows spaces between words.
 * - Rejects empty or whitespace-only names.
 * - Rejects names longer than MAX_NAME_LENGTH (49) without silent truncation.
 * - Discards excess characters cleanly and handles EOF safely.
 */
static InputStatus readCustomerName(char *nameOut, size_t maxLength) {
    /* Space for 49 chars + optional '\r' + '\n' + '\0' */
    char buffer[MAX_NAME_LENGTH + 3];
    size_t len = 0;
    size_t startIdx = 0;
    size_t endIdx = 0;
    size_t trimmedLen = 0;

    if (fgets(buffer, (int)sizeof(buffer), stdin) == NULL) {
        return INPUT_EOF;
    }

    /* If newline was not captured and we are not at EOF, input exceeded buffer */
    if (strchr(buffer, '\n') == NULL && !feof(stdin)) {
        discardRemainingLine();
        return INPUT_TOO_LONG;
    }

    /* Remove trailing newline and carriage return characters */
    len = strlen(buffer);
    while (len > 0 && (buffer[len - 1] == '\n' || buffer[len - 1] == '\r')) {
        buffer[len - 1] = '\0';
        len--;
    }

    /* Strictly reject inputs exceeding 49 characters instead of truncating */
    if (len > maxLength) {
        return INPUT_TOO_LONG;
    }

    /* Trim leading spaces */
    while (startIdx < len && isspace((unsigned char)buffer[startIdx])) {
        startIdx++;
    }

    /* Reject empty or whitespace-only names */
    if (startIdx == len) {
        return INPUT_INVALID;
    }

    /* Trim trailing spaces while preserving spaces between words */
    endIdx = len - 1;
    while (endIdx > startIdx && isspace((unsigned char)buffer[endIdx])) {
        endIdx--;
    }

    trimmedLen = endIdx - startIdx + 1;
    memcpy(nameOut, buffer + startIdx, trimmedLen);
    nameOut[trimmedLen] = '\0';

    return INPUT_OK;
}

/* ============================================================================
 * 5. APPLICATION LOGIC AND MENU HANDLING
 * ============================================================================
 */

static void printMenu(void) {
    printf("\n==================================================\n");
    printf("          BANK TOKEN MANAGEMENT SYSTEM\n");
    printf("==================================================\n");
    printf("1. Generate New Customer Token\n");
    printf("2. Serve Next Customer\n");
    printf("3. Display Waiting Queue\n");
    printf("4. View Next Customer\n");
    printf("5. Queue Status\n");
    printf("6. Exit\n");
    printf("--------------------------------------------------\n");
    printf("Enter your choice (1-6): ");
}

/*
 * Handles Option 1: Generate New Customer Token.
 * Checks isFull() BEFORE requesting the customer name.
 * Increments nextTokenNumber ONLY after enqueue() returns true.
 * Returns false if EOF is encountered so main() can exit cleanly.
 */
static bool handleGenerateToken(CircularQueue *queue, int *nextTokenNumber) {
    Customer newCustomer;
    InputStatus status;

    if (isFull(queue)) {
        printf("\n[Overflow] Queue is full (capacity %d). Cannot issue Token #%d right now.\n",
               MAX_QUEUE_SIZE, *nextTokenNumber);
        return true;
    }

    printf("Enter customer name (max %d characters): ", MAX_NAME_LENGTH);
    status = readCustomerName(newCustomer.customerName, MAX_NAME_LENGTH);

    if (status == INPUT_EOF) {
        printf("\n[Info] End of input detected. Exiting safely.\n");
        return false;
    }

    if (status == INPUT_TOO_LONG) {
        printf("\n[Error] Customer name exceeds %d characters. Token not generated.\n",
               MAX_NAME_LENGTH);
        return true;
    }

    if (status == INPUT_INVALID) {
        printf("\n[Error] Customer name cannot be empty or whitespace-only. Token not generated.\n");
        return true;
    }

    newCustomer.tokenNumber = *nextTokenNumber;

    if (enqueue(queue, &newCustomer)) {
        printf("\n[Success] Token #%d issued to %s.\n",
               newCustomer.tokenNumber,
               newCustomer.customerName);
        (*nextTokenNumber)++;
    } else {
        printf("\n[Error] Failed to enqueue customer. Token counter unchanged.\n");
    }

    return true;
}

/*
 * Handles Option 2: Serve Next Customer.
 * Updates lastServedToken ONLY after dequeue() returns true.
 */
static void handleServeCustomer(CircularQueue *queue, int *lastServedToken) {
    Customer servedCustomer;

    if (dequeue(queue, &servedCustomer)) {
        *lastServedToken = servedCustomer.tokenNumber;
        printf("\n[Served] Now serving Token #%d - %s.\n",
               servedCustomer.tokenNumber,
               servedCustomer.customerName);
    } else {
        printf("\n[Underflow] Queue is empty. No customer to serve.\n");
    }
}

/*
 * Handles Option 4: View Next Customer without modifying the queue.
 */
static void handleViewNextCustomer(const CircularQueue *queue) {
    Customer nextCustomer;

    if (peek(queue, &nextCustomer)) {
        printf("\n[Next] Token #%d - %s is next in line.\n",
               nextCustomer.tokenNumber,
               nextCustomer.customerName);
    } else {
        printf("\n[Info] Queue is empty. No customer is waiting.\n");
    }
}

/* ============================================================================
 * 6. MAIN ENTRY POINT
 * ============================================================================
 */

int main(void) {
    CircularQueue queue;
    int nextTokenNumber = INITIAL_TOKEN_NUMBER;
    int lastServedToken = NO_SERVED_TOKEN;
    int choice = 0;
    bool running = true;

    initializeQueue(&queue);

    while (running) {
        InputStatus status;

        printMenu();
        status = readMenuChoice(&choice);

        if (status == INPUT_EOF) {
            printf("\n[Info] End of input detected. Exiting Bank Token Management System.\n");
            break;
        }

        if (status != INPUT_OK) {
            printf("\n[Error] Invalid menu choice. Please enter a whole number between 1 and 6.\n");
            continue;
        }

        switch (choice) {
            case 1:
                if (!handleGenerateToken(&queue, &nextTokenNumber)) {
                    running = false;
                }
                break;

            case 2:
                handleServeCustomer(&queue, &lastServedToken);
                break;

            case 3:
                display(&queue);
                break;

            case 4:
                handleViewNextCustomer(&queue);
                break;

            case 5:
                queueStatus(&queue, lastServedToken, nextTokenNumber);
                break;

            case 6:
                printf("\n[Exit] Thank you for using the Bank Token Management System. Goodbye!\n");
                running = false;
                break;

            default:
                printf("\n[Error] Invalid menu choice. Please enter a number between 1 and 6.\n");
                break;
        }
    }

    return 0;
}
