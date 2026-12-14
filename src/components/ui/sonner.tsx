"use client"

import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

/**
 * MediDrop light toast theme — soft ice-white surfaces, subtle sky/emerald
 * hairline borders and dark slate text, with clear success/info/warning/error
 * accents.
 *
 * Sonner injects its own unlayered stylesheet at runtime, which outranks
 * Tailwind's layered utilities, so every utility that has to win here carries a
 * trailing `!`.
 *
 * `classNames.toast` holds the shared shape (rounded + shadow) while each
 * `classNames[<type>]` holds the surface — sonner applies exactly one type key
 * per toast, so the two never fight for the same property.
 */
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className="size-4" />
        ),
        info: (
          <InfoIcon className="size-4" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4" />
        ),
        error: (
          <OctagonXIcon className="size-4" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "#ffffff",
          "--normal-text": "#0f172a",
          "--normal-border": "#e2e8f0",
          "--border-radius": "0.75rem",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "rounded-xl! shadow-[0_12px_32px_-18px_rgba(15,23,42,0.45)]!",
          title: "font-semibold!",
          description: "text-slate-500!",
          default: "border-sky-200/70! bg-[#f8fcff]! text-slate-700!",
          success: "border-emerald-200/80! bg-emerald-50! text-emerald-700!",
          info: "border-sky-200/80! bg-sky-50! text-sky-700!",
          warning: "border-amber-200/80! bg-amber-50! text-amber-700!",
          error: "border-rose-200/80! bg-rose-50! text-rose-700!",
          loading: "border-sky-200/80! bg-sky-50! text-sky-700!",
          actionButton: "rounded-md! bg-sky-600! text-white! hover:bg-sky-700!",
          cancelButton: "rounded-md! bg-slate-900/5! text-slate-600!",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
