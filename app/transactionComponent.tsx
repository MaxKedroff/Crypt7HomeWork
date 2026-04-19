"use client";

import { useState } from "react";
import { parseGwei } from "viem";
import { ConnectWalletClient } from "./client";

export default function TransactionComponent() {
  const [amount, setAmount] = useState("");
  const [recipient, setRecipient] = useState("");

  const setValue = (setter: any) => (evt: any) => setter(evt.target.value);

  async function handleClick() {
    try {
      const walletClient = ConnectWalletClient();
      const [address] = await walletClient.getAddresses();
      const hash = await walletClient.sendTransaction({
        account: address,
        to: recipient as `0x${string}`,
        value: parseGwei(amount),
      });
      alert(`Transaction successful. Transaction Hash: ${hash}`);
    } catch (error) {
      alert(`Transaction failed: ${error}`);
    }
  }

  return (
    <div className="card">
      <h2 className="text-xl font-bold mb-4">Send Transaction</h2>
      <label>
        Amount (GWei):
        <input
          placeholder="Amount in GWei"
          value={amount}
          onChange={setValue(setAmount)}
        />
      </label>
      <br />
      <label>
        Recipient:
        <input
          placeholder="0x..."
          value={recipient}
          onChange={setValue(setRecipient)}
        />
      </label>
      <br />
      <button
        className="px-8 py-2 rounded-md flex flex-row items-center justify-center bg-green-500 text-white hover:bg-green-600"
        onClick={handleClick}
      >
        Send Transaction
      </button>
    </div>
  );
}