import { useState, type FormEvent } from 'react';
import { Minus, Plus, X, Check } from 'lucide-react';

interface BoxOption {
  id: string;
  name: string;
  count: string;
  price: number;
  note: string;
}

const BOX_OPTIONS: BoxOption[] = [
  {
    id: 'classic-4',
    name: 'Signature Melt Quartet',
    count: '4 S’mores Sandwiches',
    price: 28,
    note: 'Baked to order · 70% dark cacao & Madagascar vanilla',
  },
  {
    id: 'tasting-8',
    name: 'Club Tasting Tin',
    count: '8 S’mores Sandwiches',
    price: 52,
    note: 'Includes flaky sea salt finish & warming guide',
  },
];

interface OrderModalProps {
  open: boolean;
  onClose: () => void;
}

export function ReserveBoxModal({ open, onClose }: OrderModalProps) {
  const [selectedId, setSelectedId] = useState<string>(BOX_OPTIONS[0].id);
  const [quantity, setQuantity] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  if (!open) return null;

  const selectedBox = BOX_OPTIONS.find((b) => b.id === selectedId) ?? BOX_OPTIONS[0];
  const total = selectedBox.price * quantity;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const orderNum = `MC-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedRef(orderNum);
  };

  const handleClose = () => {
    setSubmittedRef(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reserve-box-title"
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#201008]/72"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-[460px] bg-[#F5ECDC] text-[#331B10] border border-[#331B10]/15 rounded-2xl p-6 md:p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#8B6244]">
              Daily Small-Batch Drop
            </p>
            <h3
              id="reserve-box-title"
              className="font-editorial-display text-3xl text-[#331B10] mt-1"
            >
              RESERVE YOUR BOX.
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close reservation dialog"
            className="w-9 h-9 rounded-full border border-[#331B10]/18 flex items-center justify-center text-[#331B10] hover:bg-[#331B10] hover:text-[#F5ECDC] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submittedRef ? (
          <div className="mt-6 py-4">
            <div className="w-11 h-11 rounded-full bg-[#331B10] text-[#F5ECDC] flex items-center justify-center mb-4">
              <Check className="w-5 h-5" />
            </div>
            <h4 className="font-editorial-display text-2xl text-[#331B10]">
              RESERVATION CONFIRMED
            </h4>
            <p className="mt-2 text-sm text-[#5F4130] leading-relaxed">
              Order <span className="font-semibold text-[#331B10] tabular-nums">{submittedRef}</span>{' '}
              for {quantity}× {selectedBox.name} (${total}) has been reserved for {name || 'you'}.
              Pickup &amp; warming details were prepared for{' '}
              <span className="font-medium text-[#331B10]">{email}</span>.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-6 w-full rounded-full bg-[#331B10] text-[#F5ECDC] py-3 text-xs font-semibold tracking-[0.1em] uppercase hover:bg-[#4A2817] transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="space-y-2.5">
              {BOX_OPTIONS.map((box) => {
                const active = box.id === selectedId;
                return (
                  <button
                    key={box.id}
                    type="button"
                    onClick={() => setSelectedId(box.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#EAE0CC] border-[#331B10]'
                        : 'bg-transparent border-[#331B10]/18 hover:border-[#331B10]/45'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold text-sm text-[#331B10]">{box.name}</span>
                      <span className="text-sm font-semibold tabular-nums text-[#331B10]">
                        ${box.price}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B4B37] mt-0.5">
                      {box.count} · {box.note}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between py-2 border-y border-[#331B10]/12">
              <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#5F4130]">
                Quantity
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-8 h-8 rounded-full border border-[#331B10]/25 flex items-center justify-center hover:bg-[#331B10] hover:text-[#F5ECDC] transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-sm font-semibold tabular-nums w-5 text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(8, q + 1))}
                  aria-label="Increase quantity"
                  className="w-8 h-8 rounded-full border border-[#331B10]/25 flex items-center justify-center hover:bg-[#331B10] hover:text-[#F5ECDC] transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="reserve-name"
                  className="block text-[11px] font-medium uppercase tracking-[0.1em] text-[#5F4130] mb-1"
                >
                  Full Name
                </label>
                <input
                  id="reserve-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Clara Vance"
                  className="w-full rounded-lg bg-[#FFF9F0] border border-[#331B10]/20 px-3 py-2 text-sm text-[#331B10] placeholder:text-[#331B10]/35 focus:outline-none focus:border-[#331B10]"
                />
              </div>
              <div>
                <label
                  htmlFor="reserve-email"
                  className="block text-[11px] font-medium uppercase tracking-[0.1em] text-[#5F4130] mb-1"
                >
                  Email
                </label>
                <input
                  id="reserve-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="clara@example.com"
                  className="w-full rounded-lg bg-[#FFF9F0] border border-[#331B10]/20 px-3 py-2 text-sm text-[#331B10] placeholder:text-[#331B10]/35 focus:outline-none focus:border-[#331B10]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-[#331B10] text-[#F5ECDC] py-3 text-xs font-semibold tracking-[0.1em] uppercase hover:bg-[#4A2817] transition-colors cursor-pointer tabular-nums"
            >
              Confirm Reservation · ${total}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

interface MemberModalProps {
  open: boolean;
  memberEmail: string | null;
  onSignIn: (email: string) => void;
  onSignOut: () => void;
  onClose: () => void;
}

export function MemberClubModal({
  open,
  memberEmail,
  onSignIn,
  onSignOut,
  onClose,
}: MemberModalProps) {
  const [email, setEmail] = useState('');

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    onSignIn(email.trim());
    setEmail('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="member-club-title"
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#201008]/72"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[410px] bg-[#F5ECDC] text-[#331B10] border border-[#331B10]/15 rounded-2xl p-6 md:p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#8B6244]">
              Melt Club Access
            </p>
            <h3
              id="member-club-title"
              className="font-editorial-display text-3xl text-[#331B10] mt-1"
            >
              {memberEmail ? 'WELCOME BACK.' : 'JOIN THE CLUB.'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close member dialog"
            className="w-9 h-9 rounded-full border border-[#331B10]/18 flex items-center justify-center text-[#331B10] hover:bg-[#331B10] hover:text-[#F5ECDC] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {memberEmail ? (
          <div className="mt-5 space-y-4">
            <p className="text-sm text-[#5F4130] leading-relaxed">
              Signed in as <span className="font-semibold text-[#331B10]">{memberEmail}</span>.
              You have early access to Friday midnight s&apos;mores drops and seasonal tasting
              editions.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-full bg-[#331B10] text-[#F5ECDC] py-2.5 text-xs font-semibold tracking-[0.09em] uppercase hover:bg-[#4A2817] transition-colors cursor-pointer"
              >
                Continue
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="rounded-full border border-[#331B10]/30 text-[#331B10] px-5 py-2.5 text-xs font-medium hover:bg-[#331B10]/8 transition-colors cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <p className="text-sm text-[#5F4130] leading-relaxed">
              Sign in with your email for early batch notifications and member-only reserve boxes.
            </p>
            <div>
              <label
                htmlFor="member-email"
                className="block text-[11px] font-medium uppercase tracking-[0.1em] text-[#5F4130] mb-1"
              >
                Email Address
              </label>
              <input
                id="member-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@meltclub.com"
                className="w-full rounded-lg bg-[#FFF9F0] border border-[#331B10]/20 px-3.5 py-2.5 text-sm text-[#331B10] placeholder:text-[#331B10]/35 focus:outline-none focus:border-[#331B10]"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-full bg-[#331B10] text-[#F5ECDC] py-3 text-xs font-semibold tracking-[0.1em] uppercase hover:bg-[#4A2817] transition-colors cursor-pointer"
            >
              Sign In
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
