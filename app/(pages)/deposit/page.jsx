'use client';

import { useState, useEffect } from 'react';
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

export default function Home() {
  const { isConnected } = useAccount();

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
  const [step, setStep] = useState('idle'); // 'idle' | 'approving' | 'depositing' | 'done'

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
        alert('Invest error: ' + (e.shortMessage || e.message));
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
    if (!isConnected) return alert('Connect wallet');
    if (!amount) return alert('Amount enter karo');
    if (!userId) return alert('User ID load nahi hua, thoda wait karo');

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
      alert('Approve error: ' + (e.shortMessage || e.message));
      setStep('idle');
    }
  }

  // ---- Button label logic ----
  const isProcessing =
    approvePending || approveConfirming || investPending || investConfirming;

  let btnLabel = 'Approve & Deposit';
  if (approvePending) btnLabel = 'Confirm Approve in wallet...';
  else if (approveConfirming) btnLabel = 'Approving...';
  else if (investPending) btnLabel = 'Confirm Deposit in wallet...';
  else if (investConfirming) btnLabel = 'Depositing...';
  else if (step === 'done') btnLabel = 'Done ✓';

  const anyError = approveError || investError;

  return (
     <div className="wrap">
      {/* ---- Top bar: Title (left) + Connect (right) ---- */}
      <div className="top-bar">
        <h1 className="page-title">Deposit  dApp</h1>
        <div className="connect-row">
          <ConnectButton />
        </div>
      </div>

      {/* ---- Single Card ---- */}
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
            placeholder="amount (e.g. 100)"
            disabled={isProcessing}
          />
        </div>

        {/* Progress indicator */}
       {step !== 'idle' && (
          <div className="step-progress">
            <span className={`step-badge ${approveDone || step === 'investing' || step === 'done' ? 'step-done' : step === 'approving' ? 'step-active' : ''}`}>
              {approveDone || step === 'investing' || step === 'done' ? '✓' : '1'} Approve
            </span>
            <span className="step-arrow">→</span>
            <span className={`step-badge ${step === 'done' ? 'step-done' : step === 'investing' ? 'step-active' : ''}`}>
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
          <p className="msg ok">✓ Approve &amp; Deposit successful!</p>
        )}

        {/* Errors */}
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
        {/* Token decimals: <span>{decimals}</span> &nbsp;|&nbsp; Network:{' '} */}
        <span>BSC Testnet</span>
      </p>
    </div>
  );
}