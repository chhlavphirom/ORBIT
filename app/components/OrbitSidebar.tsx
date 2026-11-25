
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Globe,
  LayoutDashboard,
  Newspaper,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Global Map", href: "/global-map", icon: Globe },
  { name: "Global News", href: "/global-news", icon: Newspaper },
];

export default function OrbitSidebar() {
  const pathname = usePathname();

  return (
    <aside className="orbit-sidebar">
      <div className="orbit-sidebar-brand">
        <div className="orbit-sidebar-logo">
          <Activity size={22} />
        </div>
        <div>
          <h2>ORBIT</h2>
          <span>WORLD INTELLIGENCE</span>
        </div>
      </div>

      <div className="orbit-sidebar-section">
        <span className="orbit-sidebar-label">NAVIGATION</span>

        <nav className="orbit-sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`orbit-sidebar-link ${active ? "active" : ""}`}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="orbit-sidebar-bottom">
        <div className="orbit-sidebar-status">
          <span className="orbit-live-dot" />
          <div>
            <strong>Systems Online</strong>
            <small>Live data connected</small>
          </div>
        </div>
      </div>
    </aside>
  );
}
