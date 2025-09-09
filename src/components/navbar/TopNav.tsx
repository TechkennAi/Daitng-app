"use client";
import { Navbar, NavbarBrand, NavbarContent, Button, NavbarMenu, NavbarMenuItem, NavbarMenuToggle, Avatar, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/react";
import Link from "next/link";
import React, { useState, useEffect, memo, useCallback } from "react";
import { HiSparkles, HiChatBubbleLeftRight, HiBell, HiCog6Tooth, HiSun, HiMoon, HiChatBubbleLeftEllipsis } from "react-icons/hi2";
import { GiMilitaryFort } from "react-icons/gi";
import { FaMedal } from "react-icons/fa";
import { useSession, signOut } from "next-auth/react";
import { useProfile } from "@/contexts/ProfileContext";
import NavLink from "./NavLink";

function TopNav() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: session, status } = useSession();
  const { profile } = useProfile();
  
  // Get the main photo from profile photos
  const mainPhoto = profile?.photos?.find(photo => photo.isMain);
  const profileImageSrc = mainPhoto?.url || session?.user?.image || undefined;



  const authenticatedMenuItems = [
    { label: "Feed", href: "/feed" },
    { label: "Browse Personnel", href: "/members" },
    { label: "Military Hub", href: "/military-hub" },
    { label: "Connections", href: "/matches" },
    { label: "Messages", href: "/messages" },
    { label: "My Profile", href: "/my-profile" },
    { label: "Settings", href: "/settings" },
  ];

  const unauthenticatedMenuItems = [
    { label: "Browse Personnel", href: "/members" },
    { label: "Connections", href: "/matches" },
    { label: "Messages", href: "/messages" },
    { label: "Sign In", href: "/login" },
    { label: "Join Now", href: "/register" },
  ];

  const menuItems = session ? authenticatedMenuItems : unauthenticatedMenuItems;

  const handleSignOut = useCallback(() => {
    signOut({ callbackUrl: '/' });
  }, []);

  return (
    <Navbar
      onMenuOpenChange={setIsMenuOpen}
      maxWidth="full"
      className="bg-white border-b border-gray-200 shadow-lg"
      classNames={{
        wrapper: "px-6 py-2",
        item: [
          "text-lg",
          "font-medium",
          "text-slate-700",
          "hover:text-purple-600",
          "transition-colors",
          "duration-300",
          "data-[active=true]:text-purple-600",
          "data-[active=true]:font-semibold",
        ],
      }}
    >
      <NavbarContent justify="start" className="sm:hidden">
        <NavbarMenuToggle
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          className="text-green-700"
        />
      </NavbarContent>
      
      <NavbarContent justify="start" className="hidden sm:flex">
        <NavbarBrand>
          <Link href="/" className="flex items-center gap-2 group hover:scale-105 transition-all duration-300 cursor-pointer">
            <div className="relative">
              <GiMilitaryFort size={40} className="text-green-700 group-hover:text-green-800 transition-colors duration-300" />
              <FaMedal size={16} className="absolute -top-1 -right-1 text-yellow-500 animate-pulse" />
            </div>
            <div className="font-bold text-3xl flex items-center">
              <span className="bg-gradient-to-r from-green-700 via-yellow-600 to-green-700 bg-clip-text text-transparent group-hover:from-green-800 group-hover:via-yellow-700 group-hover:to-green-800 transition-all duration-300">
                African Uniform Dating
              </span>
            </div>
          </Link>
        </NavbarBrand>
      </NavbarContent>
      
      <NavbarContent justify="end" className="sm:hidden">
        {session ? (
          <div className="flex items-center gap-3">
            <Link href="/messages" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <HiChatBubbleLeftRight className="w-6 h-6 text-green-700" />
            </Link>
            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <HiBell className="w-6 h-6 text-green-700" />
            </button>
          </div>
        ) : (
          <NavbarBrand>
            <Link href="/" className="flex items-center gap-2 group hover:scale-105 transition-all duration-300 cursor-pointer">
              <div className="relative">
                <GiMilitaryFort size={32} className="text-green-700 group-hover:text-green-800 transition-colors duration-300" />
                <FaMedal size={12} className="absolute -top-1 -right-1 text-yellow-500 animate-pulse" />
              </div>
              <div className="font-bold text-2xl flex items-center">
                <span className="bg-gradient-to-r from-green-700 via-yellow-600 to-green-700 bg-clip-text text-transparent group-hover:from-green-800 group-hover:via-yellow-700 group-hover:to-green-800 transition-all duration-300">
                  AUD
                </span>
              </div>
            </Link>
          </NavbarBrand>
        )}
      </NavbarContent>
      <NavbarContent justify="center" className="hidden sm:flex">
        <NavLink href="/feed" label="Feed" />
        <NavLink href="/members" label="Browse Personnel" />
        <NavLink href="/military-hub" label="Military Hub" />
        <NavLink href="/matches" label="Connections" />
        <NavLink href="/messages" label="Messages" />
      </NavbarContent>
      <NavbarContent justify="end" className="hidden sm:flex">
        {session ? (
          <div className="flex items-center gap-2">
            {/* Settings Dropdown */}
            <Dropdown placement="bottom-end">
              <DropdownTrigger>
                <Button
                  isIconOnly
                  variant="light"
                  className="text-green-700 hover:bg-green-50"
                >
                  <HiCog6Tooth className="w-5 h-5" />
                </Button>
              </DropdownTrigger>
              <DropdownMenu aria-label="Settings" variant="flat">
                <DropdownItem key="settings" as={Link} href="/settings" startContent={<HiCog6Tooth className="w-4 h-4" />}>
                  Settings
                </DropdownItem>
                <DropdownItem key="dark-mode" startContent={<HiSun className="w-4 h-4" />}>
                  Dark Mode
                </DropdownItem>
                <DropdownItem key="customer-care" as={Link} href="/settings" startContent={<HiChatBubbleLeftEllipsis className="w-4 h-4" />}>
                  Customer Care
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
            
            {/* Profile Dropdown */}
            <Dropdown placement="bottom-end">
              <DropdownTrigger>
                <Avatar
                  isBordered
                  as="button"
                  className="transition-transform"
                  color="secondary"
                  name={session.user?.name || 'User'}
                  size="sm"
                  src={profileImageSrc}
                />
              </DropdownTrigger>
              <DropdownMenu aria-label="Profile Actions" variant="flat">
                <DropdownItem key="user-info" className="h-14 gap-2">
                  <p className="font-semibold">Signed in as</p>
                  <p className="font-semibold">{session.user?.email}</p>
                </DropdownItem>
                <DropdownItem key="dashboard" as={Link} href="/">
                  Dashboard
                </DropdownItem>
                <DropdownItem key="my-profile" as={Link} href="/my-profile">
                  My Profile
                </DropdownItem>
                <DropdownItem key="logout" color="danger" onClick={handleSignOut}>
                  Sign Out
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </div>
        ) : (
          <>
            <Button
              as={Link}
              href="/login"
              variant="light"
              className="text-slate-700 hover:text-purple-600 font-medium transition-colors duration-300"
            >
              Sign In
            </Button>
            <Button
              as={Link}
              href="/register"
              className="bg-gradient-to-r from-green-700 to-yellow-600 text-white font-medium px-6 py-2 rounded-full hover:shadow-lg hover:scale-105 transition-all duration-300"
            >
              Join Now
            </Button>
          </>
        )}
      </NavbarContent>
      <NavbarMenu className="bg-white">
        {menuItems.map((item, index) => (
          <NavbarMenuItem key={`${item.label}-${index}`}>
            <Link
              className={`w-full text-lg font-medium transition-colors duration-300 ${
                item.label === "Join Now"
                  ? "text-green-700 font-bold"
                  : "text-slate-700 hover:text-green-700"
              }`}
              href={item.href}
              onClick={() => setIsMenuOpen(false)}
            >
              {item.label}
            </Link>
          </NavbarMenuItem>
        ))}
        {session && (
          <NavbarMenuItem>
            <button
              onClick={() => {
                setIsMenuOpen(false);
                handleSignOut();
              }}
              className="w-full text-left text-lg font-medium text-red-600 hover:text-red-700 transition-colors duration-300"
            >
              Sign Out
            </button>
          </NavbarMenuItem>
        )}
      </NavbarMenu>
    </Navbar>
  );
}

export default memo(TopNav);
