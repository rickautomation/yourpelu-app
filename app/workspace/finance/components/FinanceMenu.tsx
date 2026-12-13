"use client";

import {
  FaBoxOpen,
  FaShoppingBag,
  FaHandHoldingUsd,
  FaWater,
} from "react-icons/fa";
import { MdOutlineElectricBolt, MdBalance } from "react-icons/md";
import { RiTeamLine } from "react-icons/ri";
import { FiPieChart } from "react-icons/fi";
import { useNavigation } from "@/app/lib/useNavegation";

export default function FinanceMenu() {
  const { goTo } = useNavigation();

  return (
    <div className="grid grid-cols-2 gap-2 py-4 w-full">
      <button
        onClick={() => goTo("/workspace/finance/staff")}
        className="flex flex-col items-center justify-center px-2 py-6 bg-luminiBrandBlue hover:bg-pink-600/10 border border-pink-600/30 hover:border-pink-500 rounded-2xl w-full h-32 transition-all duration-200 shadow-lg"
      >
        <FaHandHoldingUsd className="w-10 h-10 text-pink-400" />
        <p className="text-base font-semibold text-white mt-2">Ingresos Staff</p>
      </button>

      <button
        onClick={() => goTo("/workspace/finance/supplies")}
        className="flex flex-col items-center justify-center px-2 py-6 bg-luminiBrandBlue hover:bg-pink-600/10 border border-pink-600/30 hover:border-pink-500 rounded-2xl w-full h-32 transition-all duration-200 shadow-lg"
      >
        <FaBoxOpen className="w-10 h-10 text-pink-400" />
        <p className="text-base font-semibold text-white mt-2">Insumos</p>
      </button>

      <button
        onClick={() => goTo("/workspace/finance/products")}
        className="flex flex-col items-center justify-center px-2 py-6 bg-luminiBrandBlue hover:bg-pink-600/10 border border-pink-600/30 hover:border-pink-500 rounded-2xl w-full h-32 transition-all duration-200 shadow-lg"
      >
        <FaShoppingBag className="w-10 h-10 text-pink-400" />
        <p className="text-base font-semibold text-white mt-2">Productos</p>
      </button>

      <button
        onClick={() => goTo("/workspace/finance/basic-services")}
        className="flex flex-col items-center justify-center px-2 py-6 bg-luminiBrandBlue hover:bg-pink-600/10 border border-pink-600/30 hover:border-pink-500 rounded-2xl w-full h-32 transition-all duration-200 shadow-lg"
      >
        <MdOutlineElectricBolt className="w-10 h-10 text-pink-400" />
        <p className="text-base font-semibold text-white mt-2">Servicios básicos</p>
      </button>

      <button
        onClick={() => goTo("/workspace/finance/balance")}
        className="flex flex-col items-center justify-center px-2 py-6 bg-luminiBrandBlue hover:bg-pink-600/10 border border-pink-600/30 hover:border-pink-500 rounded-2xl w-full h-32 col-span-2 transition-all duration-200 shadow-lg"
      >
        <MdBalance className="w-10 h-10 text-pink-400" />
        <p className="text-base font-semibold text-white mt-2">Balance</p>
      </button>
    </div>
  );
}
