import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Info,
  RotateCcw,
  Ticket,
  UserCheck,
} from 'lucide-react';
import {
  BankSessionState,
  MAX_NAME_LENGTH,
  MAX_QUEUE_SIZE,
  NO_SERVED_TOKEN,
  getFifoOrderedEntries,
  isEmpty,
  isFull,
  peek,
} from '../engine/circularQueueEngine';

interface BankApplicationViewProps {
  session: BankSessionState;
  onGenerateToken: (name: string) => void;
  onServeCustomer: () => void;
  onPeekCustomer: () => void;
  onResetQueue: () => void;
}

export function BankApplicationView({
  session,
  onGenerateToken,
  onServeCustomer,
  onPeekCustomer,
  onResetQueue,
}: BankApplicationViewProps) {
  const [customerName, setCustomerName] = useState('');

  const { queue, nextTokenNumber, lastServedToken, lastTrace } = session;
  const waitingCount = queue.count;
  const availableSpaces = MAX_QUEUE_SIZE - waitingCount;
  const queueEmpty = isEmpty(queue);
  const queueFull = isFull(queue);
  const nextCustomer = peek(queue);
  const waitingList = getFifoOrderedEntries(queue);
  const nameTooLong = customerName.length > MAX_NAME_LENGTH;

  function handleIssueToken(e: FormEvent) {
    e.preventDefault();
    onGenerateToken(customerName);
    if (!queueFull && customerName.trim().length > 0 && customerName.length <= MAX_NAME_LENGTH) {
      setCustomerName('');
    }
  }

  function getBannerConfig() {
    switch (lastTrace.kind) {
      case 'enqueue':
        return {
          container: 'bg-emerald-50 border-emerald-200 text-emerald-950',
          label: 'Token Issued',
          icon: <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />,
          message: lastTrace.summary,
        };
      case 'dequeue':
        return {
          container: 'bg-emerald-50 border-emerald-200 text-emerald-950',
          label: 'Customer Served',
          icon: <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />,
          message: lastTrace.summary,
        };
      case 'peek':
        return {
          container: 'bg-[#F1F5F9] border-[#CBD5E1] text-[#0F172A]',
          label: 'Next Customer',
          icon: <Info className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />,
          message: lastTrace.summary,
        };
      case 'overflow':
        return {
          container: 'bg-amber-50 border-amber-200 text-amber-950',
          label: 'Queue Full',
          icon: <AlertCircle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />,
          message: `Queue is full (${MAX_QUEUE_SIZE}/${MAX_QUEUE_SIZE}). Please serve a waiting customer before issuing Token #${nextTokenNumber}.`,
        };
      case 'underflow':
        return {
          container: 'bg-red-50 border-red-200 text-red-950',
          label: 'Queue Empty',
          icon: <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />,
          message: lastTrace.summary,
        };
      case 'invalid':
        return {
          container: 'bg-red-50 border-red-200 text-red-950',
          label: 'Invalid Input',
          icon: <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />,
          message: lastTrace.summary,
        };
      default:
        return null;
    }
  }

  const banner = getBannerConfig();

  return (
    <div className="space-y-4">
      {/* Compact Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] leading-tight">
            Bank Token Management System
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] mt-0.5">
            Sequential tokens from #101 · FIFO counter service · Fixed queue capacity {MAX_QUEUE_SIZE}
          </p>
        </div>

        <button
          type="button"
          onClick={onResetQueue}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#475569] bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Queue
        </button>
      </div>

      {/* Compact 4-Column Horizontal Statistics Row */}
      <section
        aria-label="Queue statistics"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3"
      >
        <div className="bg-white border border-[#E2E8F0] rounded-lg px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="text-[11px] font-medium text-[#64748B]">
            Waiting / Capacity
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="font-mono text-xl font-semibold tabular-nums text-[#0F172A]">
              {waitingCount}
              <span className="text-sm font-normal text-[#64748B]"> / {MAX_QUEUE_SIZE}</span>
            </span>
            <span
              className={`text-[11px] font-medium whitespace-nowrap ${
                queueFull ? 'text-[#D97706]' : queueEmpty ? 'text-[#64748B]' : 'text-[#059669]'
              }`}
            >
              {queueFull ? 'Full' : `${availableSpaces} open`}
            </span>
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-lg px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="text-[11px] font-medium text-[#64748B]">
            Next Customer in Line
          </div>
          <div className="mt-1 flex items-baseline gap-2 min-w-0">
            <span className="font-mono text-xl font-semibold tabular-nums text-[#047857] shrink-0">
              {nextCustomer ? `#${nextCustomer.tokenNumber}` : 'None'}
            </span>
            {nextCustomer && (
              <span className="text-xs text-[#475569] truncate">
                {nextCustomer.customerName}
              </span>
            )}
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-lg px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="text-[11px] font-medium text-[#64748B]">
            Last Served Token
          </div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#0F172A]">
            {lastServedToken === NO_SERVED_TOKEN ? 'None yet' : `#${lastServedToken}`}
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-lg px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="text-[11px] font-medium text-[#64748B]">
            Next Assignable Token
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="font-mono text-xl font-semibold tabular-nums text-[#0F172A]">
              #{nextTokenNumber}
            </span>
            <span className="text-[11px] text-[#64748B] whitespace-nowrap">
              Sequential
            </span>
          </div>
        </div>
      </section>

      {/* Compact Operation Feedback Banner */}
      {banner && (
        <div
          role="status"
          aria-live="polite"
          className={`border rounded-lg px-3.5 py-2.5 flex items-start gap-2.5 text-xs sm:text-sm ${banner.container}`}
        >
          {banner.icon}
          <div className="min-w-0 leading-snug">
            <span className="font-semibold mr-1.5">{banner.label}:</span>
            <span>{banner.message}</span>
          </div>
        </div>
      )}

      {/* Main Responsive 40% / 60% Two-Column Operator Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-5 items-start">
        {/* LEFT COLUMN (~40%): Customer Operations */}
        <section className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
          {/* Issue New Customer Token */}
          <form onSubmit={handleIssueToken} className="space-y-3">
            <div>
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Issue New Customer Token
              </h2>
              <div className="flex items-center justify-between mt-1.5">
                <label
                  htmlFor="bank-customer-name"
                  className="text-xs font-medium text-[#475569]"
                >
                  Customer Name
                </label>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    nameTooLong ? 'text-[#DC2626] font-semibold' : 'text-[#64748B]'
                  }`}
                >
                  {customerName.length} / {MAX_NAME_LENGTH}
                </span>
              </div>
              <input
                id="bank-customer-name"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter customer full name"
                autoComplete="off"
                className={`mt-1 w-full px-3 py-2 text-sm bg-[#F8FAFC] border rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#059669]/25 focus:border-[#059669] ${
                  nameTooLong ? 'border-[#DC2626]' : 'border-[#CBD5E1]'
                }`}
              />
              {nameTooLong && (
                <p className="mt-1 text-xs text-[#DC2626]">
                  Exceeds {MAX_NAME_LENGTH} characters; will be rejected without truncation.
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#059669] hover:bg-[#047857] rounded-lg transition-colors cursor-pointer"
            >
              <Ticket className="w-4 h-4" />
              Generate New Token (#{nextTokenNumber})
            </button>
          </form>

          {/* Counter Desk Actions */}
          <div className="border-t border-[#E2E8F0] pt-3.5 space-y-2">
            <h3 className="text-xs font-semibold text-[#475569]">
              Counter Desk Actions
            </h3>

            <button
              type="button"
              onClick={onServeCustomer}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-sm font-medium text-[#0F172A] bg-[#F1F5F9] hover:bg-[#E2E8F0] border border-[#CBD5E1] rounded-lg transition-colors cursor-pointer"
            >
              <UserCheck className="w-4 h-4 text-[#047857]" />
              Serve Next Customer
            </button>

            <button
              type="button"
              onClick={onPeekCustomer}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-sm font-medium text-[#334155] bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4 text-[#475569]" />
              View Next Customer
            </button>
          </div>

          {/* Compact Remaining Capacity Footer */}
          <div className="border-t border-[#E2E8F0] pt-3 flex items-center justify-between gap-2 text-xs">
            <span className="text-[#64748B]">Remaining Queue Capacity</span>
            <span
              className={`font-mono font-medium tabular-nums ${
                queueFull ? 'text-[#D97706]' : 'text-[#047857]'
              }`}
            >
              {queueFull
                ? '0 slots left (Queue Full)'
                : `${availableSpaces} of ${MAX_QUEUE_SIZE} slots open`}
            </span>
          </div>
        </section>

        {/* RIGHT COLUMN (~60%): Waiting Customer Queue */}
        <section className="lg:col-span-6 bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
            <div>
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Waiting Customer Queue
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                First-In, First-Out (FIFO) service order
              </p>
            </div>
            <span className="font-mono text-xs font-medium tabular-nums text-[#475569] shrink-0">
              {waitingCount} waiting
            </span>
          </div>

          {waitingList.length === 0 ? (
            <div className="min-h-[156px] flex flex-col items-center justify-center text-center px-4 py-6">
              <p className="text-sm font-medium text-[#334155]">
                No customers currently waiting
              </p>
              <p className="text-xs text-[#64748B] mt-1 max-w-sm">
                Enter a customer name and click Generate New Token to issue Token #{nextTokenNumber}.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto mt-1">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[11px] text-[#64748B]">
                    <th className="py-2 pr-3 font-medium w-16">Pos</th>
                    <th className="py-2 px-3 font-medium w-24">Token</th>
                    <th className="py-2 px-3 font-medium">Customer Name</th>
                    <th className="py-2 pl-3 font-medium text-right w-24">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {waitingList.map((entry) => {
                    const isNext = entry.position === 1;
                    return (
                      <tr
                        key={entry.customer.tokenNumber}
                        className={isNext ? 'bg-emerald-50/50' : 'hover:bg-[#F8FAFC]'}
                      >
                        <td className="py-2.5 pr-3 font-mono text-xs tabular-nums text-[#64748B]">
                          #{entry.position}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-sm font-semibold tabular-nums text-[#0F172A]">
                          #{entry.customer.tokenNumber}
                        </td>
                        <td className="py-2.5 px-3 text-[#0F172A] font-medium">
                          {entry.customer.customerName}
                        </td>
                        <td className="py-2.5 pl-3 text-right text-xs font-medium whitespace-nowrap">
                          {isNext ? (
                            <span className="text-[#047857] font-semibold">Next</span>
                          ) : (
                            <span className="text-[#64748B]">Waiting</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
