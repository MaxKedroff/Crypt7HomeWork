"use client";

import { getContract, Address } from "viem";
import { contractAbi } from "./abi";
import { ConnectPublicClient } from "./client";
import { useState } from "react";

export default function TokenComponent() {
  const [contractAddress, setContractAddress] = useState("0xd1E16c5FAd95175B10e619b55A1F83616f44aE0A");
  const [tokenId, setTokenId] = useState("1");
  
  const setValue = (setter: any) => (evt: any) => setter(evt.target.value);

  async function buttonClick() {
    try {
      const publicClient = ConnectPublicClient();
      const checkedAddress = contractAddress as Address;
      
      const contract = getContract({
        address: checkedAddress,
        abi: contractAbi,
        client: publicClient,
      });
      
      console.log("Connected to Contract: ", contract);

      const symbol = await contract.read.symbol();
      const name = await contract.read.name();
      const token_id = BigInt(tokenId);
      const owner = await contract.read.ownerOf([token_id]);

      console.log(`Symbol: ${symbol}\nName: ${name}\n`);
      alert(`Symbol: ${symbol}\nName: ${name}\nOwner of token_id = ${token_id}: ${owner}`);
    } catch (error) {
      alert(`Error: ${error}`);
    }
  }

  return (
    <div className="card">
      <h2 className="text-xl font-bold mb-4">ERC721 Token Info</h2>
      <label>
        Contract Address:
        <input
          placeholder="Smart Contract Instance"
          value={contractAddress}
          onChange={setValue(setContractAddress)}
          className="min-w-[500px]"
        />
      </label>
      <br />
      <label>
        Token Id:
        <input 
          placeholder="1" 
          value={tokenId} 
          onChange={setValue(setTokenId)} 
        />
      </label>
      <br />
      <button
        className="px-8 py-2 rounded-md flex flex-row items-center justify-center bg-purple-500 text-white hover:bg-purple-600"
        onClick={buttonClick}
      >
        <h1 className="text-center">Get Token Info</h1>
      </button>
    </div>
  );
}