"use client";

import { getContract, Address, formatUnits, createPublicClient, http, createWalletClient, custom } from "viem";
import { mainnet } from "viem/chains";
import { usdcAbi } from "./usdcAbi";
import { useState } from "react";

export default function UsdcComponent() {
  const [contractAddress, setContractAddress] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [transferLoading, setTransferLoading] = useState(false);
  const [tokenInfo, setTokenInfo] = useState<{
    name: string;
    symbol: string;
    decimals: number;
    totalSupply: string;
    balance: string;
  } | null>(null);

  const setValue = (setter: any) => (evt: any) => setter(evt.target.value);

  // Функция для подключения public client
  const getPublicClient = () => {
    return createPublicClient({
      chain: mainnet,
      transport: http()
    });
  };

  // Функция для подключения wallet client
  const getWalletClient = () => {
    if (typeof window !== 'undefined' && window.ethereum) {
      return createWalletClient({
        chain: mainnet,
        transport: custom(window.ethereum)
      });
    }
    throw new Error("No wallet found");
  };

  async function getTokenInfo() {
    if (!contractAddress) {
      alert("Please enter contract address");
      return;
    }

    setLoading(true);
    try {
      const publicClient = getPublicClient();
      const contract = getContract({
        address: contractAddress as Address,
        abi: usdcAbi,
        client: publicClient,
      });

      const [name, symbol, decimals, totalSupply] = await Promise.all([
        contract.read.name(),
        contract.read.symbol(),
        contract.read.decimals(),
        contract.read.totalSupply(),
      ]);

      let balance = "Not connected";
      if (walletAddress) {
        try {
          const balanceResult = await contract.read.balanceOf([walletAddress as Address]);
          balance = formatUnits(balanceResult, decimals);
        } catch (err) {
          console.error("Balance check error:", err);
          balance = "Error fetching balance";
        }
      }

      setTokenInfo({
        name,
        symbol,
        decimals,
        totalSupply: formatUnits(totalSupply, decimals),
        balance: balance
      });
    } catch (error) {
      console.error(error);
      alert(`Error: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setLoading(false);
    }
  }

  async function transferTokens() {
  if (!contractAddress) {
    alert("Please enter contract address");
    return;
  }

  setTransferLoading(true);
  try {
    if (typeof window === 'undefined' || !window.ethereum) {
      throw new Error("Please install MetaMask!");
    }

    const accounts = await window.ethereum.request({ 
      method: 'eth_requestAccounts' 
    });
    
    if (!accounts || accounts.length === 0) {
      throw new Error("No accounts found");
    }

    const walletClient = getWalletClient();
    const publicClient = getPublicClient();
    
    const decimals = await publicClient.readContract({
      address: contractAddress as Address,
      abi: usdcAbi,
      functionName: 'decimals',
    });

    const amountInput = prompt("Enter amount to transfer (USDC):");
    if (!amountInput) {
      setTransferLoading(false);
      return;
    }

    const amount = parseFloat(amountInput);
    if (isNaN(amount) || amount <= 0) {
      throw new Error("Invalid amount");
    }

    const amountWithDecimals = BigInt(Math.floor(amount * 10 ** decimals));
    
    const recipient = prompt("Enter recipient address:");
    if (!recipient || !recipient.startsWith('0x')) {
      throw new Error("Invalid recipient address");
    }
    
    const { request } = await publicClient.simulateContract({
      address: contractAddress as Address,
      abi: usdcAbi,
      functionName: 'transfer',
      args: [recipient as Address, amountWithDecimals],
      account: accounts[0] as Address,
    });
    
    const hash = await walletClient.writeContract(request);
    alert(`Transfer initiated! Transaction hash: ${hash}`);
    
    // Обновляем баланс после успешного перевода
    if (walletAddress) {
      setTimeout(() => getTokenInfo(), 2000);
    }
  } catch (error) {
    console.error(error);
    alert(`Transfer failed: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    setTransferLoading(false);
  }
}

  return (
    <div className="card">
      <h2 className="text-xl font-bold mb-4">ERC20 Token (USDC-like) Interaction</h2>
      <label>
        Token Contract Address:
        <input
          placeholder="0x..."
          value={contractAddress}
          onChange={setValue(setContractAddress)}
          className="min-w-[500px]"
        />
      </label>
      <br />
      <label>
        Wallet Address (for balance check):
        <input
          placeholder="0x..."
          value={walletAddress}
          onChange={setValue(setWalletAddress)}
        />
      </label>
      <br />
      <button
        className="px-8 py-2 rounded-md bg-blue-500 text-white hover:bg-blue-600 mr-2 disabled:opacity-50"
        onClick={getTokenInfo}
        disabled={loading || !contractAddress}
      >
        {loading ? "Loading..." : "Get Token Info"}
      </button>
      <button
        className="px-8 py-2 rounded-md bg-yellow-500 text-white hover:bg-yellow-600 disabled:opacity-50"
        onClick={transferTokens}
        disabled={transferLoading || !contractAddress}
      >
        {transferLoading ? "Processing..." : "Transfer Tokens"}
      </button>

      {tokenInfo && (
        <div className="mt-4 p-4 bg-gray-100 rounded">
          <p><strong>Name:</strong> {tokenInfo.name}</p>
          <p><strong>Symbol:</strong> {tokenInfo.symbol}</p>
          <p><strong>Decimals:</strong> {tokenInfo.decimals}</p>
          <p><strong>Total Supply:</strong> {tokenInfo.totalSupply}</p>
          <p><strong>Balance:</strong> {tokenInfo.balance}</p>
        </div>
      )}
    </div>
  );
}