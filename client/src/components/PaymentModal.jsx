import { useState, useEffect } from 'react';
import { CreditCard, ShieldCheck, Smartphone, Landmark, X, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';

export default function PaymentModal({
  isOpen,
  onClose,
  registrationId = null,
  foodOrderId = null,
  title,
  referenceCode,
  amount,
  onSuccess,
}) {
  const { showToast } = useAuth();
  const [order, setOrder] = useState(null);
  const [method, setMethod] = useState('UPI (GPay / PhonePe)');
  const [upiId, setUpiId] = useState('student@okaxis');
  const [status, setStatus] = useState('init'); // init | ready | processing | paid | failed
  const [errorMsg, setErrorMsg] = useState('');
  const [paymentResult, setPaymentResult] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setStatus('init');
    setErrorMsg('');
    setPaymentResult(null);

    apiFetch('/api/payments/create-order', {
      method: 'POST',
      body: {
        registration_id: registrationId,
        food_order_id: foodOrderId,
        payment_method: method,
      },
    })
      .then((res) => {
        setOrder(res.order);
        setStatus('ready');
      })
      .catch((err) => {
        setErrorMsg(err.message);
        setStatus('failed');
      });
  }, [isOpen, registrationId, foodOrderId]);

  if (!isOpen) return null;

  const handleConfirmPayment = async () => {
    if (!order) return;
    setStatus('processing');
    setErrorMsg('');
    try {
      const res = await apiFetch('/api/payments/verify', {
        method: 'POST',
        body: {
          gateway_order_id: order.gateway_order_id,
          payment_method: method,
          simulate_gateway_confirm: true,
        },
      });
      setPaymentResult(res.payment);
      setStatus('paid');
      showToast(`Payment confirmed! Transaction ID: ${res.payment.transaction_id}`);
      if (onSuccess) onSuccess(res.payment);
    } catch (err) {
      setErrorMsg(err.message);
      setStatus('failed');
    }
  };

  const handleSimulateFailure = async () => {
    if (!order) return;
    setStatus('processing');
    try {
      await apiFetch('/api/payments/fail', {
        method: 'POST',
        body: {
          gateway_order_id: order.gateway_order_id,
          reason: 'Simulated payment decline by user in Razorpay Test Mode',
        },
      });
      setErrorMsg('Payment declined by gateway. Your registration remains Pending until paid.');
      setStatus('failed');
      showToast('Payment marked as Failed. Status remains Pending.', 'error');
    } catch (err) {
      setErrorMsg(err.message);
      setStatus('failed');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl glass-card border border-white/20 overflow-hidden shadow-2xl">
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 p-5 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-widest text-yellow-300">
              Razorpay Test Mode Gateway
            </div>
            <h3 className="font-display font-bold text-lg text-white">Kingston FESTOBER Checkout</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white"
            aria-label="Close Payment Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-400">Paying For</div>
              <div className="font-bold text-white text-sm">{title}</div>
              {referenceCode && (
                <div className="text-xs font-mono text-amber-300 mt-0.5">Ref: {referenceCode}</div>
              )}
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">Total Amount</div>
              <div className="font-display font-black text-2xl text-yellow-300">
                ₹{Number(order?.amount ?? amount ?? 0).toFixed(0)}
              </div>
            </div>
          </div>

          {status === 'init' && (
            <div className="py-8 text-center text-slate-300 flex flex-col items-center gap-3">
              <Loader2 className="w-7 h-7 animate-spin text-pink-400" />
              <span className="text-sm">Creating secure payment order...</span>
            </div>
          )}

          {status === 'ready' && (
            <>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Select Payment Method
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'UPI (GPay / PhonePe)', short: 'UPI', icon: Smartphone },
                    { label: 'Credit / Debit Card', short: 'Card', icon: CreditCard },
                    { label: 'NetBanking', short: 'NetBank', icon: Landmark },
                  ].map((m) => {
                    const Icon = m.icon;
                    const active = method === m.label;
                    return (
                      <button
                        key={m.label}
                        type="button"
                        onClick={() => setMethod(m.label)}
                        className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition ${
                          active
                            ? 'bg-purple-600/40 border-pink-400 text-white'
                            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <Icon className="w-4 h-4 text-yellow-300" />
                        <span>{m.short}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {method.startsWith('UPI') && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Test UPI ID
                  </label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/15 text-sm text-white focus:outline-none focus:border-pink-400"
                  />
                </div>
              )}

              <div className="text-[11px] text-slate-300 flex items-center gap-2 bg-emerald-500/10 border border-emerald-400/25 rounded-xl p-3">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Order <code className="text-amber-300">{order?.gateway_order_id}</code> verified by HMAC-SHA256. Registration is marked Paid only upon confirmation.
                </span>
              </div>

              <div className="space-y-2.5 pt-1">
                <button
                  onClick={handleConfirmPayment}
                  className="w-full py-3.5 rounded-xl font-extrabold text-sm text-white fest-btn-primary shadow-lg"
                >
                  Confirm &amp; Pay ₹{Number(order?.amount ?? amount ?? 0).toFixed(0)}
                </button>
                <button
                  type="button"
                  onClick={handleSimulateFailure}
                  className="w-full py-2.5 rounded-xl font-semibold text-xs text-rose-200 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 transition"
                >
                  Simulate Declined Payment (Test Failed State)
                </button>
              </div>
            </>
          )}

          {status === 'processing' && (
            <div className="py-8 text-center text-slate-200 flex flex-col items-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-yellow-300" />
              <span className="text-sm font-semibold">Verifying gateway signature...</span>
            </div>
          )}

          {status === 'paid' && paymentResult && (
            <div className="text-center space-y-4 py-3">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-400" />
              </div>
              <div>
                <h4 className="font-display font-bold text-xl text-emerald-300">Payment Successful!</h4>
                <p className="text-xs text-slate-300 mt-1">
                  Transaction ID: <span className="font-mono text-white font-bold">{paymentResult.transaction_id}</span>
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-full py-3 rounded-xl font-bold text-sm fest-btn-secondary text-white"
              >
                Done &amp; Continue
              </button>
            </div>
          )}

          {status === 'failed' && (
            <div className="text-center space-y-4 py-3">
              <div className="w-14 h-14 mx-auto rounded-full bg-rose-500/20 border border-rose-400/50 flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-rose-400" />
              </div>
              <div>
                <h4 className="font-display font-bold text-lg text-rose-300">Payment Failed</h4>
                <p className="text-xs text-slate-300 mt-1">{errorMsg}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setStatus('ready')}
                  className="flex-1 py-2.5 rounded-xl font-bold text-xs fest-btn-primary text-white"
                >
                  Retry Payment
                </button>
                <button
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl font-bold text-xs bg-white/10 text-slate-200"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
