"use client";

import { useState } from "react";
import { ConnectWalletClient, ConnectPublicClient } from "./client";
import { requestAddresses } from "viem/actions";

export default function WalletComponent() {
  const [address, setAddress] = useState<string>("");
  const [balance, setBalance] = useState<bigint>(BigInt(0));
  const [isConnecting, setIsConnecting] = useState(false);

  async function handleClick() {
    if (typeof window === 'undefined' || !window.ethereum) {
      alert("Please install MetaMask!");
      return;
    }

    setIsConnecting(true);
    
    try {
      const walletClient = ConnectWalletClient();
      const publicClient = ConnectPublicClient();
      
      const accounts = await requestAddresses(walletClient);
      
      if (accounts.length === 0) {
        alert("No accounts found. Please unlock your wallet.");
        return;
      }
      
      const connectedAddress = accounts[0];
      const balanceWei = await publicClient.getBalance({ address: connectedAddress });
      
      setAddress(connectedAddress);
      setBalance(balanceWei);
    } catch (error) {
      console.error(error);
      if ((error as {code?: number}).code === 4001) {
        alert("Please approve access to your wallet.");
      } else {
        alert(`Failed to connect: ${error}`);
      }
    } finally {
      setIsConnecting(false);
    }
  }

  return (
    <div className="card">
      <Status address={address} balance={balance} />
      <button 
        className="px-8 py-2 rounded-md flex flex-row items-center justify-center bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-50"
        onClick={handleClick}
        disabled={isConnecting}
      >
        <h1 className="mx-auto">
          {isConnecting ? "Connecting..." : "Connect Wallet"}
        </h1>
      </button>
    </div>
  );
}

function Status({
  address,
  balance,
}: {
  address: string | null;
  balance: bigint;
}) {
  if (!address) {
    return (
      <div className="flex items-center mb-4">
        <div className="border bg-red-600 border-red-600 rounded-full w-3 h-3 mr-2"></div>
        <div>Disconnected</div>
      </div>
    );
  }

  return (
    <div className="flex items-center w-full mb-4">
      <div className="border bg-green-500 border-green-500 rounded-full w-3 h-3 mr-2"></div>
      <div className="text-s md:text-s break-all">
        {address} <br /> 
        <b>Balance:</b> {balance.toString()} <b>Wei</b>
        <br />
        <b>ETH:</b> {(Number(balance) / 1e18).toFixed(6)} ETH
      </div>
    </div>
  );
}