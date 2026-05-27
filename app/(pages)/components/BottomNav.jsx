"use client";
import { FiUser } from "react-icons/fi";
import { FaChartBar, FaWallet } from "react-icons/fa";
import Link from "next/link";
import { usePathname } from "next/navigation";
import "./BottomNav.css";
import { TbHomeDollar } from "react-icons/tb";
import { FaCircleDollarToSlot } from "react-icons/fa6";

const GOLD = "#FFD700";
const MUTED = "rgba(160, 200, 255, 0.5)";

const NAV_ITEMS = [
  { id: "/home",      label: "HOME",      Icon: TbHomeDollar         },
  { id: "/myincome",  label: "MY INCOME", Icon: FaChartBar           },
  { id: "/deposit",   label: "DEPOSIT",   Icon: FaCircleDollarToSlot },
  { id: "/withdraw",  label: "WITHDRAW",  Icon: FaWallet             },
  { id: "/profile",   label: "PROFILE",   Icon: FiUser               },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="lb-bottom-nav">
      {NAV_ITEMS.map(({ id, label, Icon }) => {
        const isActive =
          pathname === id ||
          pathname === `${id}/` ||
          pathname.startsWith(`${id}/`);
        return (
          <Link
            key={id}
            href={id}
            className={`lb-nav-item ${isActive ? "lb-nav-active" : ""}`}
          >
            {/* Active glow ring behind icon */}
            {isActive && <div className="lb-nav-glow" />}

            <Icon size={22} color={isActive ? GOLD : MUTED} />

            <span className="lb-nav-label">{label}</span>

            {/* {isActive && <div className="lb-nav-dot" />} */}
          </Link>
        );
      })}
    </nav>
  );
}