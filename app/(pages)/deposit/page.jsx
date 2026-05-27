'use client';

import { useState, useEffect, useCallback } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import {
  useAccount,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from 'wagmi';
import { parseUnits } from 'viem';
import {
  TOKEN_ADDRESS,
  CONTRACT_ADDRESS,
  TOKEN_ABI,
  CONTRACT_ABI,
} from '../components/config';
import './deposit.css';

// ── Toast helper ──────────────────────────────────────────────
function useToast() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'error') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { toasts, addToast, removeToast };
}

// ── Toast UI component ────────────────────────────────────────
function ToastContainer({ toasts, onRemove }) {
  if (!toasts.length) return null;
  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          <span className="toast-icon">
            {t.type === 'error' ? '⚠' : t.type === 'success' ? '✓' : 'ℹ'}
          </span>
          <span className="toast-msg">{t.message}</span>
          <button className="toast-close" onClick={() => onRemove(t.id)}>✕</button>
        </div>
      ))}
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────
export default function Home() {
  const { isConnected } = useAccount();
  const { toasts, addToast, removeToast } = useToast();

  // ---- Token decimals ----
  const { data: decimalsRaw } = useReadContract({
    address: TOKEN_ADDRESS,
    abi: TOKEN_ABI,
    functionName: 'decimals',
  });
  const decimals = decimalsRaw !== undefined ? Number(decimalsRaw) : 18;

  // ---- State ----
  const [amount, setAmount] = useState('');
  const [userId, setUserId] = useState('');
  const [step, setStep] = useState('idle'); // 'idle' | 'approving' | 'investing' | 'done'

  // ---- Fetch userId from profile API ----
  useEffect(() => {
    const token = localStorage.getItem('cpx_token');
    const tokenType = localStorage.getItem('cpx_token_type') || 'Bearer';
    if (!token) return;
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile`, {
      headers: { Authorization: `${tokenType} ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        if (data?.status && data?.data?.basic_info?.id) {
          setUserId(String(data.data.basic_info.id));
        }
      })
      .catch(() => {});
  }, []);

  // ---- Write hooks ----
  const {
    writeContract: writeApprove,
    data: approveHash,
    isPending: approvePending,
    error: approveError,
    reset: resetApprove,
  } = useWriteContract();

  const {
    writeContract: writeInvest,
    data: investHash,
    isPending: investPending,
    error: investError,
    reset: resetInvest,
  } = useWriteContract();

  const { isLoading: approveConfirming, isSuccess: approveDone } =
    useWaitForTransactionReceipt({ hash: approveHash });

  const { isLoading: investConfirming, isSuccess: investDone } =
    useWaitForTransactionReceipt({ hash: investHash });

  // ---- Auto-trigger invest after approve is confirmed ----
  useEffect(() => {
    if (approveDone && step === 'approving') {
      setStep('investing');
      try {
        const amountWei = parseUnits(amount.toString(), decimals);
        writeInvest({
          address: CONTRACT_ADDRESS,
          abi: CONTRACT_ABI,
          functionName: 'invest',
          args: [BigInt(userId), amountWei],
        });
      } catch (e) {
        addToast('Deposit failed: ' + (e.shortMessage || e.message), 'error');
        setStep('idle');
      }
    }
  }, [approveDone]);

  // ---- Mark done when invest confirmed ----
  useEffect(() => {
    if (investDone && step === 'investing') {
      setStep('done');
    }
  }, [investDone]);

  // ---- Main handler ----
  function handleApproveAndInvest() {
    if (!isConnected) {
      addToast('Please connect your wallet to continue.', 'error');
      return;
    }
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      addToast('Please enter a valid deposit amount.', 'error');
      return;
    }
    if (!userId) {
      addToast('User profile is still loading. Please wait a moment and try again.', 'info');
      return;
    }

    resetApprove();
    resetInvest();
    setStep('approving');

    try {
      const amountWei = parseUnits(amount.toString(), decimals);
      writeApprove({
        address: TOKEN_ADDRESS,
        abi: TOKEN_ABI,
        functionName: 'approve',
        args: [CONTRACT_ADDRESS, amountWei],
      });
    } catch (e) {
      addToast('Approval failed: ' + (e.shortMessage || e.message), 'error');
      setStep('idle');
    }
  }

  // ---- Button label logic ----
  const isProcessing =
    approvePending || approveConfirming || investPending || investConfirming;

  let btnLabel = 'Approve & Deposit';
  if (approvePending) btnLabel = 'Confirm Approval in Wallet…';
  else if (approveConfirming) btnLabel = 'Approving…';
  else if (investPending) btnLabel = 'Confirm Deposit in Wallet…';
  else if (investConfirming) btnLabel = 'Depositing…';
  else if (step === 'done') btnLabel = 'Done ✓';

  const anyError = approveError || investError;

  return (
    <div className="wrap">
      {/* ── Toast notifications ── */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      {/* ── Top bar ── */}
      <div className="top-bar">
        <h1 className="page-title">Deposit</h1>
        <div className="connect-row">
          <ConnectButton />
        </div>
      </div>

      {/* ── Single Card ── */}
      <div className="card">
        <h2>
          <span className="num">1</span> Approve &amp; Deposit
        </h2>

        <div className="field">
          <label>Amount</label>
          <input
            type="text"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setStep('idle');
            }}
            placeholder="Enter amount (e.g. 100)"
            disabled={isProcessing}
          />
        </div>

        {/* Progress indicator */}
        {step !== 'idle' && (
          <div className="step-progress">
            <span
              className={`step-badge ${
                approveDone || step === 'investing' || step === 'done'
                  ? 'step-done'
                  : step === 'approving'
                  ? 'step-active'
                  : ''
              }`}
            >
              {approveDone || step === 'investing' || step === 'done' ? '✓' : '1'} Approve
            </span>
            <span className="step-arrow">→</span>
            <span
              className={`step-badge ${
                step === 'done'
                  ? 'step-done'
                  : step === 'investing'
                  ? 'step-active'
                  : ''
              }`}
            >
              {step === 'done' ? '✓' : '2'} Deposit
            </span>
          </div>
        )}

        <button
          className="btn btn-primary"
          onClick={handleApproveAndInvest}
          disabled={isProcessing || step === 'done'}
        >
          {btnLabel}
        </button>

        {/* Tx hashes */}
        {approveHash && (
          <p className="msg tx">Approve Tx: {approveHash}</p>
        )}
        {investHash && (
          <p className="msg tx">Deposit Tx: {investHash}</p>
        )}

        {/* Success */}
        {step === 'done' && (
          <p className="msg ok">✓ Approval &amp; Deposit Successful!</p>
        )}

        {/* Contract errors */}
        {anyError && (
          <p className="msg err">
            {(approveError || investError)?.shortMessage ||
              (approveError || investError)?.message}
          </p>
        )}

        {/* Reset button after done or error */}
        {(step === 'done' || anyError) && (
          <button
            className="btn btn-secondary"
            style={{ marginTop: 8 }}
            onClick={() => {
              setStep('idle');
              setAmount('');
              resetApprove();
              resetInvest();
            }}
          >
            New Transaction
          </button>
        )}
      </div>

      <p className="foot">
        <span>BSC Testnet</span>
      </p>
    </div>
  );
}