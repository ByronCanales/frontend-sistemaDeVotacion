import { useState, useEffect } from "react";
import {
  createPublicClient,
  createWalletClient,
  getContract,
  http,
  custom,
} from "viem";
import { hardhat } from "viem/chains";
import contractData from "./contract-address.json";
import contractJson from "../abi/Counter.json";

const abi = contractJson.abi;

export default function CounterApp() {
  const [count, setCount] = useState(0);
  const [counterRead, setCounterRead] = useState(null);
  const [counterWrite, setCounterWrite] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    async function setup() {
      if (!window.ethereum) {
        alert("Por favor instala MetaMask");
        return;
      }

      // 🟢 1. Solicita acceso a MetaMask
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      const [address] = accounts;

      // 🟢 2. Crea los clientes Viem
      const publicClient = createPublicClient({
        chain: hardhat,
        transport: http(),
      });

      const walletClient = createWalletClient({
        account: address,
        chain: hardhat,
        transport: custom(window.ethereum),
      });

      // 🟢 3. Crea contratos separados para leer y escribir
      const readContract = getContract({
        address: contractData.address,
        abi,
        client: publicClient,
      });

      const writeContract = getContract({
        address: contractData.address,
        abi,
        client: walletClient,
      });

      // 🟢 4. Lee valor inicial
      const value = await readContract.read.x();
      setCount(Number(value));

      // 🟢 5. Guarda los contratos y marca conectado
      setCounterRead(readContract);
      setCounterWrite(writeContract);
      setConnected(true);
    }

    setup();
  }, []);

  if (!connected) return <div>Conectando...</div>;

  // 🟢 6. Interfaz
  return (
    <div style={{ textAlign: "center", marginTop: "2rem" }}>
      <h1>Counter: {count}</h1>
      <button
        onClick={async () => {
          await counterWrite.write.inc();
          const newValue = await counterRead.read.x();
          setCount(Number(newValue));
        }}
      >
        Incrementar
      </button>
    </div>
  );
}
