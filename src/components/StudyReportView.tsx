import { Printer } from 'lucide-react';
import {
  C_FUNCTION_ANCHORS,
  COMPLEXITY_ROWS,
  GCC_COMPILE_COMMAND,
} from '../data/cSourceCode';

export function StudyReportView() {
  return (
    <article className="print-container bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 lg:p-10 max-w-4xl mx-auto">
      {/* Report Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <p className="text-xs font-medium text-[#047857]">
            1BAI303 – Data Structures and Applications · Academic Project Report
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] mt-1.5">
            Bank Token Management System Using Circular Queue
          </h1>
          <p className="text-sm text-[#475569] mt-2 max-w-2xl">
            Complete academic report covering problem definition, objectives, circular queue rationale, system architecture, core algorithms, operations, complexity analysis, and conclusion.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#0F172A] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" />
          Print Report
        </button>
      </div>

      <div className="mt-8 space-y-8 text-[15px] leading-relaxed text-[#334155]">
        {/* 01. Problem Statement */}
        <section>
          <h2 className="text-lg font-semibold text-[#0F172A] mb-2">
            01. Problem Statement
          </h2>
          <p>
            Bank service counters require a fair, deterministic mechanism to issue sequential tokens and serve waiting customers in strict First-In, First-Out (FIFO) arrival order. Given a fixed waiting capacity of <code className="font-mono text-sm text-[#0F172A]">MAX_QUEUE_SIZE = 5</code>, a naive linear array queue wastes vacated front slots and triggers false overflow unless elements are shifted on every deletion. This project solves the problem using a manually implemented circular queue in Standard C11 with sequential token numbering starting from <code className="font-mono text-sm text-[#0F172A]">101</code> and safe console input validation.
          </p>
        </section>

        {/* 02. Objectives */}
        <section>
          <h2 className="text-lg font-semibold text-[#0F172A] mb-2">
            02. Objectives
          </h2>
          <ul className="list-disc list-inside space-y-1.5 text-sm text-[#334155]">
            <li>Implement a fixed-size circular queue manually in Standard C11 using <code className="font-mono text-xs">front</code>, <code className="font-mono text-xs">rear</code>, and <code className="font-mono text-xs">count</code> without STL or external collection libraries.</li>
            <li>Enforce strict FIFO customer service with <code className="font-mono text-xs">O(1)</code> enqueue and dequeue operations and zero array element shifting.</li>
            <li>Maintain sequential, non-reused token numbering starting at <code className="font-mono text-xs">101</code> while tracking the last served token separately from the queue structure.</li>
            <li>Guarantee robust handling of full-queue overflow, empty-queue underflow, circular wrap-around, empty-queue pointer reset, and invalid user input via <code className="font-mono text-xs">fgets()</code> and <code className="font-mono text-xs">strtol()</code>.</li>
          </ul>
        </section>

        {/* 03. Why Circular Queue Was Selected */}
        <section>
          <h2 className="text-lg font-semibold text-[#0F172A] mb-2">
            03. Why Circular Queue Was Selected
          </h2>
          <p className="mb-3">
            A standard linear array queue suffers from <strong>false overflow</strong>: once <code className="font-mono text-sm">rear</code> reaches index <code className="font-mono text-sm">4</code>, new customers cannot be enqueued even if slots <code className="font-mono text-sm">0</code> and <code className="font-mono text-sm">1</code> were already served and freed. Shifting remaining elements left on every deletion restores space but increases deletion time from <code className="font-mono text-sm">O(1)</code> to <code className="font-mono text-sm">O(n)</code>.
          </p>
          <p>
            A <strong>circular queue</strong> connects the end of the fixed array back to index <code className="font-mono text-sm">0</code> using modulo arithmetic (<code className="font-mono text-sm">% MAX_QUEUE_SIZE</code>). Every vacated slot is immediately reusable in constant time, memory stays bounded and contiguous, and FIFO ordering is preserved seamlessly across wrap-around boundaries.
          </p>
        </section>

        {/* 04. System Architecture */}
        <section>
          <h2 className="text-lg font-semibold text-[#0F172A] mb-2">
            04. System Architecture
          </h2>
          <p className="mb-3">
            The C11 program (<code className="font-mono text-sm">main.c</code>, compiled with <code className="font-mono text-xs">{GCC_COMPILE_COMMAND}</code>) separates concerns into four modular layers:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4">
              <div className="font-semibold text-[#0F172A]">Data Structures Layer</div>
              <p className="text-[#475569] mt-1 leading-relaxed">
                Defines <code className="font-mono">Customer</code> (<code className="font-mono">tokenNumber</code>, <code className="font-mono">customerName[50]</code>) and <code className="font-mono">CircularQueue</code> (<code className="font-mono">array[5]</code>, <code className="font-mono">front</code>, <code className="font-mono">rear</code>, <code className="font-mono">count</code>).
              </p>
            </div>
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4">
              <div className="font-semibold text-[#0F172A]">Circular Queue ADT Layer</div>
              <p className="text-[#475569] mt-1 leading-relaxed">
                Implements <code className="font-mono">initializeQueue</code>, <code className="font-mono">isEmpty</code>, <code className="font-mono">isFull</code>, <code className="font-mono">enqueue</code>, <code className="font-mono">dequeue</code>, <code className="font-mono">peek</code>, <code className="font-mono">display</code>, and <code className="font-mono">queueStatus</code> with strict <code className="font-mono">const</code>-correctness.
              </p>
            </div>
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4">
              <div className="font-semibold text-[#0F172A]">Safe Input Validation Layer</div>
              <p className="text-[#475569] mt-1 leading-relaxed">
                Uses <code className="font-mono">fgets()</code> and <code className="font-mono">strtol()</code> to reject non-numeric menu input, blank names, and names exceeding 49 characters without truncation, while handling <code className="font-mono">EOF</code> gracefully.
              </p>
            </div>
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4">
              <div className="font-semibold text-[#0F172A]">Application &amp; Menu Layer</div>
              <p className="text-[#475569] mt-1 leading-relaxed">
                Maintains <code className="font-mono">nextTokenNumber = 101</code> and <code className="font-mono">lastServedToken = -1</code> separately from the queue and orchestrates all six operator menu actions.
              </p>
            </div>
          </div>
        </section>

        {/* 05. Algorithms */}
        <section>
          <h2 className="text-lg font-semibold text-[#0F172A] mb-3">
            05. Core Algorithms
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4">
              <h3 className="font-mono text-sm font-semibold text-[#047857] mb-2">
                Enqueue Algorithm
              </h3>
              <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#334155]">
                <li>Check <code className="font-mono">isFull(queue)</code> (<code className="font-mono">count == MAX_QUEUE_SIZE</code>) before reading customer name; reject if full.</li>
                <li>Advance rear circularly: <code className="font-mono">rear = (rear + 1) % MAX_QUEUE_SIZE</code>.</li>
                <li>Store the complete <code className="font-mono">Customer</code> structure at <code className="font-mono">array[rear]</code>.</li>
                <li>Increment <code className="font-mono">count</code> and increment <code className="font-mono">nextTokenNumber</code> only after insertion succeeds.</li>
              </ol>
            </div>

            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4">
              <h3 className="font-mono text-sm font-semibold text-[#047857] mb-2">
                Dequeue Algorithm
              </h3>
              <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#334155]">
                <li>Check <code className="font-mono">isEmpty(queue)</code> (<code className="font-mono">count == 0</code>); return <code className="font-mono">false</code> on underflow.</li>
                <li>Read the oldest customer from <code className="font-mono">array[front]</code> and update <code className="font-mono">lastServedToken</code>.</li>
                <li>Advance front circularly without shifting: <code className="font-mono">front = (front + 1) % MAX_QUEUE_SIZE</code>.</li>
                <li>Decrement <code className="font-mono">count</code>; if <code className="font-mono">count == 0</code>, reset <code className="font-mono">front = 0</code> and <code className="font-mono">rear = -1</code>.</li>
              </ol>
            </div>
          </div>
          <p className="text-xs text-[#475569] mt-3">
            <strong>FIFO Display Traversal:</strong> Iterates <code className="font-mono">i = 0</code> to <code className="font-mono">count - 1</code>, computing <code className="font-mono">index = (front + i) % MAX_QUEUE_SIZE</code> so only active waiting customers are displayed in arrival order.
          </p>
        </section>

        {/* 06. Operations */}
        <section>
          <h2 className="text-lg font-semibold text-[#0F172A] mb-3">
            06. Queue Operations &amp; Function Interfaces
          </h2>
          <div className="overflow-x-auto border border-[#E2E8F0] rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
                  <th className="py-2.5 px-3.5 font-semibold">Function Signature</th>
                  <th className="py-2.5 px-3.5 font-semibold">Role in Application</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {C_FUNCTION_ANCHORS.map((fn) => (
                  <tr key={fn.id}>
                    <td className="py-2.5 px-3.5 font-mono text-[11.5px] text-[#0F172A] align-top">
                      {fn.signature}
                    </td>
                    <td className="py-2.5 px-3.5 text-[#334155] align-top leading-relaxed">
                      {fn.role}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 07. Time Complexity */}
        <section>
          <h2 className="text-lg font-semibold text-[#0F172A] mb-3">
            07. Time Complexity
          </h2>
          <div className="overflow-x-auto border border-[#E2E8F0] rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569]">
                  <th className="py-2.5 px-3.5 font-semibold">Operation</th>
                  <th className="py-2.5 px-3.5 font-semibold">Time Complexity</th>
                  <th className="py-2.5 px-3.5 font-semibold">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {COMPLEXITY_ROWS.filter((r) => r.time !== '—').map((row) => (
                  <tr key={row.operation}>
                    <td className="py-2.5 px-3.5 font-mono font-medium text-[#0F172A]">
                      {row.operation}
                    </td>
                    <td className="py-2.5 px-3.5 font-mono tabular-nums text-[#047857] font-semibold">
                      {row.time}
                    </td>
                    <td className="py-2.5 px-3.5 text-[#334155]">{row.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 08. Space Complexity */}
        <section>
          <h2 className="text-lg font-semibold text-[#0F172A] mb-2">
            08. Space Complexity
          </h2>
          <p>
            All customer records reside in a single fixed-size array of <code className="font-mono text-sm">MAX_QUEUE_SIZE = 5</code> elements along with three integer state variables (<code className="font-mono text-sm">front</code>, <code className="font-mono text-sm">rear</code>, <code className="font-mono text-sm">count</code>) and two application counters (<code className="font-mono text-sm">nextTokenNumber</code>, <code className="font-mono text-sm">lastServedToken</code>). Every operation requires <code className="font-mono text-sm">O(1)</code> auxiliary space, and overall storage complexity is <code className="font-mono text-sm">O(MAX_QUEUE_SIZE)</code>—strictly constant <code className="font-mono text-sm">O(1)</code> for fixed capacity 5 with zero dynamic heap allocation.
          </p>
        </section>

        {/* 09. Conclusion */}
        <section>
          <h2 className="text-lg font-semibold text-[#0F172A] mb-2">
            09. Conclusion
          </h2>
          <p>
            The Bank Token Management System demonstrates how a manually implemented array-based circular queue solves real-world service-counter scheduling cleanly and efficiently. By combining modulo wrap-around indexing, zero-shift <code className="font-mono text-sm">O(1)</code> insertions and deletions, strict sequential token accounting, and safe line-buffered C11 input validation, the solution eliminates linear-queue space wastage while remaining concise, maintainable, and ready for practical banking counter workflows.
          </p>
        </section>
      </div>
    </article>
  );
}
