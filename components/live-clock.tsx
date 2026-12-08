"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"

const emptySubscribe = () => () => {}

function formatWibClock(now: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(now)
}

function formatWibDate(now: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now)
}

export function LiveClock({ fallbackDateLabel }: { fallbackDateLabel: string }) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )
  const [now, setNow] = useState<Date | null>(null)
  const { resolvedTheme, setTheme } = useTheme()

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date())
    }, 1000)
    const initial = setTimeout(() => {
      setNow(new Date())
    }, 0)
    return () => {
      clearInterval(timer)
      clearTimeout(initial)
    }
  }, [])

  const clockText = now ? formatWibClock(now) : "--:--:--"
  const dateText = now ? formatWibDate(now) : fallbackDateLabel

  return (
    <div className="flex items-center gap-3">
      <div className="text-right">
        <div className="font-mono text-base font-semibold tracking-tight tabular-nums sm:text-xl">
          {clockText}{" "}
          <span className="text-xs font-normal text-muted-foreground">WIB</span>
        </div>
        <div className="hidden text-xs text-muted-foreground sm:block">
          {dateText}
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Ubah tema tampilan"
        title="Ubah tema (atau tekan tombol D)"
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      >
        {mounted && resolvedTheme === "dark" ? (
          <Sun className="size-4" />
        ) : (
          <Moon className="size-4" />
        )}
      </Button>
    </div>
  )
}
