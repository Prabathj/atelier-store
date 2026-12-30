"use client";

import Link from "next/link";
import { useRef } from "react";

type MobileMenuProps = {
  links: { href: string; label: string }[];
};

export function MobileMenu({ links }: MobileMenuProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  return (
    <div className="md:hidden">
      <button
        type="button"
        className="btn-icon -ml-3"
        aria-label="Open menu"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" aria-hidden="true">
          <path d="M1 6.5h18M1 13.5h18" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        aria-label="Menu"
        className="h-dvh max-h-none w-full max-w-none bg-canvas text-ink"
      >
        <div className="flex h-bar items-center px-gutter">
          <button type="button" className="btn-icon -ml-3" aria-label="Close menu" onClick={close}>
            <svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" aria-hidden="true">
              <path d="m3 3 14 14M17 3 3 17" />
            </svg>
          </button>
        </div>
        <nav aria-label="Main" className="px-gutter">
          <ul>
            {links.map((link) => (
              <li key={link.href} className="border-b">
                <Link href={link.href} onClick={close} className="block py-5 text-title">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </dialog>
    </div>
  );
}
