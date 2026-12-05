import {
  Wallet,
  LogOut,
  UserRound
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  const navigate = useNavigate();

  function handleLogout() {
    logout();

    navigate("/login", {
      replace: true
    });
  }

  return (
    <header className="border-b border-slate-200 bg-white shadow-sm">

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-blue-600 p-2.5 text-white">
            <Wallet size={26} />
          </div>

          <div>

            <h1 className="text-lg font-bold text-slate-900">
              Smart Expense Tracker
            </h1>

            <p className="text-xs text-slate-500">
              Personal Finance Dashboard
            </p>

          </div>

        </div>

        <div className="flex items-center gap-4">

          <div className="flex items-center gap-2">

            <UserRound
              size={20}
              className="text-slate-500"
            />

            <div>

              <p className="text-sm font-medium">
                {user?.name}
              </p>

              <p className="text-xs text-slate-500">
                Base currency: {user?.baseCurrency}
              </p>

            </div>

          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            <LogOut size={16} />
            Logout
          </button>

        </div>

      </div>

    </header>
  );
}