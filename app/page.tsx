import WalletComponent from "./walletComponent";
import TransactionComponent from "./transactionComponent";
import TokenComponent from "./tokenComponent";
import UsdcComponent from "./usdcComponent";

export default function Home() {
  return (
    <main className="min-h-screen">
      <div className="flex flex-col items-center justify-center">
        <WalletComponent />
        <TransactionComponent />
        <TokenComponent />
        <UsdcComponent />
      </div>
    </main>
  );
}