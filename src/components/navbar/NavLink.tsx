"use client";
import Link from "next/link";
import React from "react";
import { usePathname } from "next/navigation";
import { NavbarItem } from "@heroui/react";

interface NavLinkProps {
  href: string;
  label: string;
}

export default function NavLink({ href, label }: NavLinkProps) {
  const pathname = usePathname();
  return (
    <NavbarItem 
      isActive={pathname === href} 
      as={Link} 
      href={href}
      className="relative group"
    >
      <span className="relative z-10">{label}</span>
      <span className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-purple-600 to-pink-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
    </NavbarItem>
  );
}
