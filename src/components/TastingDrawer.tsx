import { useState, type FormEvent } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export type DrawerMode = 'order' | 'auth';

interface TastingDrawerProps {
  open: boolean;
  mode: DrawerMode;
  onModeChange: (mode: DrawerMode) => void;
  onClose: () => void;
  memberEmail: string | null;
  onMemberSignIn: (email: string) => void;
  onMemberSignOut: () => void;
}

interface TastingBoxOption {
  id: string;
  name: string;
  subtitle: string;
  price: number;
}

const BOX_OPTIONS: TastingBoxOption[] = [
  {
    id: 'signature-4',
    name: "Signature S'mores 4-Pack",
    subtitle: '4 freshly toasted classic brown-butter & 70% Valrhona stacks',
    price: 28,
  },
  {
    id: 'collectors-8',
    name: "Collector's 8-Pack",
    subtitle: '8 small-batch cookies sealed warm in insulated cream tin',
    price: 52,
  },
  {
    id: 'flight-12',
    name: 'Tasting Flight 12-Pack',
    subtitle: '12 assorted Dark Cacao, Sea-Salt Caramel & Madagascar Vanilla',
    price: 74,
  },
];

export function TastingDrawer({
  open,
  mode,
  onModeChange,
  onClose,
  memberEmail,
  onMemberSignIn,
  onMemberSignOut,
}: TastingDrawerProps) {
  const [selectedBoxId, setSelectedBoxId] = useState<string>(BOX_OPTIONS[0].id);
  const [quantity, setQuantity] = useState<number>(1);
  const [orderEmail, setOrderEmail] = useState<string>('');
  const [orderConfirmedId, setOrderConfirmedId] = useState<string | null>(null);

  const [authEmail, setAuthEmail] = useState<string>('');
  const [authError, setAuthError] = useState<string>('');

  const selectedBox = BOX_OPTIONS.find((b) => b.id === selectedBoxId) || BOX_OPTIONS[0];
  const subtotal = selectedBox.price * quantity;

  const handleReserveSubmit = (e: FormEvent) => {
    e.preventDefault();
    const email = (orderEmail || memberEmail || '').trim();
    if (!email || !email.includes('@')) return;
    const code = `MC-${Math.floor(1040 + Math.random() * 8900)}`;
    setOrderConfirmedId(code);
  };

  const handleAuthSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = authEmail.trim();
    if (!cleaned || !cleaned.includes('@')) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    setAuthError('');
    onMemberSignIn(cleaned);
    setAuthEmail('');
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="MELT CLUB Reservation and Membership"
          className="fixed inset-0 z-50 flex justify-end"
        >
          {/* Scrim (no backdrop-blur over WebGL canvas) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#1B0E08]/60"
          />

          {/* Editorial slide-over panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[440px] h-full bg-[#F5ECDC] text-[#331B10] border-l border-[#331B10]/15 flex flex-col justify-between overflow-y-auto"
          >
            <div>
              {/* Drawer top header */}
              <div className="px-7 py-6 border-b border-[#331B10]/12 flex items-center justify-between">
                <div>
                  <span className="font-editorial-display text-xl tracking-[0.06em] text-[#331B10]">
                    MELT CLUB
                  </span>
                  <p className="text-[12px] text-[#6D4D3A] mt-0.5">
                    Daily Morning Batch · Freshly Sealed
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close drawer"
                  className="w-9 h-9 rounded-full border border-[#331B10]/20 flex items-center justify-center text-[#331B10] hover:bg-[#331B10] hover:text-[#F5ECDC] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Clean segmented switcher */}
              <div className="px-7 pt-6">
                <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#E8DBC4]">
                  <button
                    type="button"
                    onClick={() => onModeChange('order')}
                    className={`py-2 text-[12px] font-semibold tracking-[0.04em] rounded-full transition-colors cursor-pointer ${
                      mode === 'order'
                        ? 'bg-[#331B10] text-[#F5ECDC]'
                        : 'text-[#5C3B28] hover:text-[#331B10]'
                    }`}
                  >
                    Reserve Box
                  </button>
                  <button
                    type="button"
                    onClick={() => onModeChange('auth')}
                    className={`py-2 text-[12px] font-semibold tracking-[0.04em] rounded-full transition-colors cursor-pointer ${
                      mode === 'auth'
                        ? 'bg-[#331B10] text-[#F5ECDC]'
                        : 'text-[#5C3B28] hover:text-[#331B10]'
                    }`}
                  >
                    Member Club
                  </button>
                </div>
              </div>

              {mode === 'order' ? (
                <div className="px-7 py-6">
                  {orderConfirmedId ? (
                    <div className="py-8 space-y-5">
                      <div className="w-11 h-11 rounded-full bg-[#331B10] text-[#F5ECDC] flex items-center justify-center">
                        <Check className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#8B6244]">
                          Reservation Confirmed
                        </p>
                        <h3 className="font-editorial-display text-3xl text-[#331B10] mt-1">
                          ORDER #{orderConfirmedId}
                        </h3>
                        <p className="text-[14px] text-[#5F4130] mt-2 leading-relaxed">
                          We&apos;ve reserved {quantity} × {selectedBox.name} from tomorrow&apos;s
                          morning bake. Your dispatch confirmation has been sent to{' '}
                          <span className="font-medium text-[#331B10]">
                            {orderEmail || memberEmail}
                          </span>
                          .
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setOrderConfirmedId(null)}
                        className="rounded-full border border-[#331B10]/30 px-5 py-2.5 text-[12px] font-semibold tracking-[0.06em] uppercase text-[#331B10] hover:bg-[#331B10] hover:text-[#F5ECDC] transition-colors cursor-pointer"
                      >
                        Modify Reservation
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleReserveSubmit} className="space-y-6">
                      <div className="space-y-2.5">
                        <label className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#7B563E]">
                          Select Tasting Box
                        </label>
                        {BOX_OPTIONS.map((box) => {
                          const active = box.id === selectedBoxId;
                          return (
                            <button
                              key={box.id}
                              type="button"
                              onClick={() => setSelectedBoxId(box.id)}
                              className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#EFE3CE] border-[#331B10]'
                                  : 'bg-transparent border-[#331B10]/15 hover:border-[#331B10]/40'
                              }`}
                            >
                              <div className="flex items-baseline justify-between gap-4">
                                <span className="font-semibold text-[14.5px] text-[#331B10]">
                                  {box.name}
                                </span>
                                <span className="text-[14px] font-semibold tabular-nums text-[#331B10]">
                                  ${box.price}
                                </span>
                              </div>
                              <p className="text-[12.5px] text-[#6B4A37] mt-1 leading-snug">
                                {box.subtitle}
                              </p>
                            </button>
                          );
                        })}
                      </div>

                      {/* Quantity stepper & live subtotal */}
                      <div className="flex items-center justify-between pt-1 pb-2 border-y border-[#331B10]/12 py-4">
                        <span className="text-[13px] font-medium text-[#5C3B28]">Quantity</span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                            aria-label="Decrease quantity"
                            className="w-8 h-8 rounded-full border border-[#331B10]/25 flex items-center justify-center text-[#331B10] hover:bg-[#331B10] hover:text-[#F5ECDC] transition-colors cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center font-semibold text-[15px] tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQuantity((q) => Math.min(8, q + 1))}
                            aria-label="Increase quantity"
                            className="w-8 h-8 rounded-full border border-[#331B10]/25 flex items-center justify-center text-[#331B10] hover:bg-[#331B10] hover:text-[#F5ECDC] transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="melt-order-email"
                          className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#7B563E] mb-2"
                        >
                          Dispatch Email
                        </label>
                        <input
                          id="melt-order-email"
                          type="email"
                          required
                          placeholder="you@example.com"
                          value={orderEmail || memberEmail || ''}
                          onChange={(e) => setOrderEmail(e.target.value)}
                          className="w-full rounded-xl bg-[#FAF4E8] border border-[#331B10]/20 px-4 py-3 text-[14px] text-[#331B10] placeholder:text-[#8C6D58] focus:outline-2 focus:outline-[#331B10]"
                        />
                      </div>

                      <div className="flex items-baseline justify-between text-[15px]">
                        <span className="text-[#5C3B28]">Estimated Total</span>
                        <span className="font-semibold text-lg tabular-nums text-[#331B10]">
                          ${subtotal}.00
                        </span>
                      </div>

                      <button
                        type="submit"
                        className="w-full rounded-full bg-[#331B10] text-[#F5ECDC] py-3.5 text-[12.5px] font-semibold tracking-[0.09em] uppercase hover:bg-[#4B2918] transition-colors cursor-pointer"
                      >
                        Confirm Reservation
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                <div className="px-7 py-6 space-y-6">
                  {memberEmail ? (
                    <div className="space-y-5 py-4">
                      <div>
                        <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#8B6244]">
                          Active Membership
                        </p>
                        <h3 className="font-editorial-display text-3xl text-[#331B10] mt-1">
                          WELCOME BACK.
                        </h3>
                        <p className="text-[14px] text-[#5F4130] mt-2 leading-relaxed">
                          Signed in as <span className="font-semibold text-[#331B10]">{memberEmail}</span>.
                          You receive 30-minute early access to every morning small-batch cookie drop.
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onModeChange('order')}
                          className="rounded-full bg-[#331B10] text-[#F5ECDC] px-6 py-2.5 text-[12px] font-semibold tracking-[0.07em] uppercase hover:bg-[#4B2918] transition-colors cursor-pointer"
                        >
                          Reserve Morning Box
                        </button>
                        <button
                          type="button"
                          onClick={onMemberSignOut}
                          className="rounded-full border border-[#331B10]/30 px-5 py-2.5 text-[12px] font-medium text-[#331B10] hover:bg-[#331B10]/10 transition-colors cursor-pointer"
                        >
                          Sign Out
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleAuthSubmit} className="space-y-5">
                      <div>
                        <h3 className="font-editorial-display text-3xl text-[#331B10]">
                          JOIN MELT CLUB.
                        </h3>
                        <p className="text-[14px] text-[#5F4130] mt-2 leading-relaxed">
                          Sign in with your email for early access to limited Valrhona dark cacao
                          and toasted vanilla bean drops.
                        </p>
                      </div>

                      <div>
                        <label
                          htmlFor="melt-auth-email"
                          className="block text-[11px] font-semibold tracking-[0.16em] uppercase text-[#7B563E] mb-2"
                        >
                          Member Email
                        </label>
                        <input
                          id="melt-auth-email"
                          type="email"
                          required
                          placeholder="member@meltclub.com"
                          value={authEmail}
                          onChange={(e) => setAuthEmail(e.target.value)}
                          className="w-full rounded-xl bg-[#FAF4E8] border border-[#331B10]/20 px-4 py-3 text-[14px] text-[#331B10] placeholder:text-[#8C6D58] focus:outline-2 focus:outline-[#331B10]"
                        />
                        {authError && (
                          <p className="text-[12.5px] text-[#9E2A1C] mt-1.5">{authError}</p>
                        )}
                      </div>

                      <button
                        type="submit"
                        className="w-full rounded-full bg-[#331B10] text-[#F5ECDC] py-3.5 text-[12.5px] font-semibold tracking-[0.09em] uppercase hover:bg-[#4B2918] transition-colors cursor-pointer"
                      >
                        Sign In to Club
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>

            <div className="px-7 py-5 border-t border-[#331B10]/10 text-[11.5px] text-[#7A5944]">
              70% Single-Origin Cacao · Brown-Butter Dough · Madagascar Vanilla Bean
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
