"use client";

import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";

interface ChecklistItem {
  label: string;
  done: boolean;
  href: string;
  points: number;
}

interface Props {
  score: number;
  items: ChecklistItem[];
  title: string;
  stepsLabel: string;
}

export function OnboardingChecklist({ score, items, title, stepsLabel }: Props) {
  return (
    <div className="rounded-xl border bg-card p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="font-semibold text-foreground">{title}</h2>
          <p className="text-sm text-muted-foreground">{stepsLabel}</p>
        </div>
        <div className="text-right">
          <span className="text-3xl font-bold text-foreground">{score}%</span>
        </div>
      </div>

      <div className="w-full h-2 bg-muted/40 rounded-full mb-5 overflow-hidden">
        <div
          className="h-2 rounded-full bg-accent transition-all duration-700"
          style={{ width: `${score}%` }}
        />
      </div>

      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.label}>
            <Link
              href={item.done ? "#" : item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 transition ${
                item.done
                  ? "opacity-60 cursor-default"
                  : "hover:bg-accent/5 cursor-pointer"
              }`}
            >
              {item.done ? (
                <CheckCircle2 size={18} className="text-green-500 shrink-0" />
              ) : (
                <Circle size={18} className="text-muted-foreground shrink-0" />
              )}
              <span className={`flex-1 text-sm ${item.done ? "line-through text-muted-foreground" : "text-foreground"}`}>
                {item.label}
              </span>
              <span className="text-xs text-muted-foreground">+{item.points}%</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
