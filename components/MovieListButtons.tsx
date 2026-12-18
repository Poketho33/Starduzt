'use client';

import { useEffect, useId, useRef, useState } from "react";
import { type movieSortingOrderTypes, type movieSortingSelectTypes, type OrderField,
    zodMovieSortingSelectTypes, orderFields,
    joinOrder, splitOrder,
} from "@/lib/types/movieSorting";

type SelectProps = {
    alreadySelected: movieSortingSelectTypes[];
    updateOnClick: (changes: { select: movieSortingSelectTypes[] }) => void;
};

export function AddToSelectionButton({ alreadySelected, updateOnClick }: SelectProps) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const menuId = useId();

    // close on outside click or Escape
    useEffect(() => {
        if (!open) return;

        const onPointerDown = (e: PointerEvent) => {
            if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
        };
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setOpen(false);
                triggerRef.current?.focus();
            }
        };

        document.addEventListener("pointerdown", onPointerDown);
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("pointerdown", onPointerDown);
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [open]);

    const toggle = (value: movieSortingSelectTypes) => {
        const isSelected = alreadySelected.includes(value);

        // at least one select value
        if (isSelected && alreadySelected.length === 1) return;

        updateOnClick({
            select: isSelected
                ? alreadySelected.filter((v) => v !== value)
                : [...alreadySelected, value],
        });
    };

    return (
        <div ref={rootRef} className="relative ml-1">
            <button
                ref={triggerRef}
                aria-label="Select shown items"
                aria-expanded={open}
                aria-controls={menuId}
                onClick={() => setOpen((o) => !o)}
                className="size-8 rounded-full leading-none text-2xl
                    transition-colors duration-150 hover:bg-white/15
                    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-400"
            >
                +
            </button>

            {/* Popover */}
            <div
                id={menuId}
                className={`
                    absolute top-full left-0 z-20 w-52 origin-top-left
                    rounded-xl border border-gray-600 bg-background py-1 shadow-xl/40
                    transition-[opacity,scale,visibility] duration-150
                    ${open ? "visible scale-100 opacity-100" : "invisible scale-80 opacity-0"}
                `}
            >

                <div className="flex flex-col gap-0.5 p-1">
                    {zodMovieSortingSelectTypes.map((s) => {
                        const selected = alreadySelected.includes(s);
                        const isLast = selected && alreadySelected.length === 1;

                        return (
                            <button
                                key={s}
                                role="checkbox"
                                aria-checked={selected}
                                aria-disabled={isLast}
                                tabIndex={open ? 0 : -1}
                                onClick={() => toggle(s)}
                                className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-start text-sm
                                    transition-colors duration-150
                                    ${isLast ? "cursor-not-allowed text-gray-400" : "hover:bg-white/10"}
                                `}
                            >
                                <span className="flex size-4 shrink-0 items-center justify-center">
                                    {selected && <CheckIcon />}
                                </span>
                                {s}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

function CheckIcon() {
    return (
        <svg viewBox="0 0 16 16" className="size-4 fill-current" aria-hidden="true">
            <path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.75.75 0 0 1 1.06-1.06L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z" />
        </svg>
    );
}


type OrderProps = {
    initialOrder: movieSortingOrderTypes;
    updateOnClick: (changes: { order: movieSortingOrderTypes }) => void;
};

const FIELD_LABELS: Record<OrderField, string> = {
    seenAt: "seen",
    favoritedAt: "favorited",
    watchlistedAt: "watchlisted",
    title: "title",
};

export function ChangeOrderButton({ initialOrder, updateOnClick } : OrderProps) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const menuId = useId();

    const { field, direction } = splitOrder(initialOrder);

    // close on outside click or Escape
    useEffect(() => {
        if (!open) return;

        const onPointerDown = (e: PointerEvent) => {
            if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
        };
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setOpen(false);
                triggerRef.current?.focus();
            }
        };

        document.addEventListener("pointerdown", onPointerDown);
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("pointerdown", onPointerDown);
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [open]);

    const chooseField = (value: OrderField) => {
        if (value !== field) updateOnClick({ order: joinOrder(value, direction) });
        setOpen(false);
    };

    const flipDirection = () => {
        updateOnClick({ order: joinOrder(field, direction === "desc" ? "asc" : "desc") });
    };

    return (
        <div ref={rootRef} className="relative ml-1">
            <button
                ref={triggerRef}
                type="button"
                aria-label="Select shown items"
                aria-expanded={open}
                aria-controls={menuId}
                onClick={() => setOpen((o) => !o)}
                className="h-6 md:h-8 px-2 bg-secondary rounded-md font-bold leading-none
                    hover:bg-tertiary transition-colors duration-150
                    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-400"
            >
                {FIELD_LABELS[field]}
            </button>

            <button
                aria-label={
                    direction === "desc"
                        ? "Sorted newest first. Switch to oldest first"
                        : "Sorted oldest first. Switch to newest first"
                }
                onClick={flipDirection}
                className="h-8 px-1 rounded-md pl-3"
            > 
                {direction}
            </button>

            {/* Popover */}
            <div
                id={menuId}
                role="radiogroup"
                aria-label="Sort by"
                className={`
                    absolute top-full right-0 z-20 w-52 origin-top-right
                    rounded-xl border border-gray-600 bg-background py-1 shadow-xl/40
                    transition-[opacity,scale,visibility] duration-150
                    ${open ? "visible scale-100 opacity-100" : "invisible scale-80 opacity-0"}
                `}
            >

                <div className="flex flex-col gap-0.5 p-1">
                    {orderFields.map((f) => {
                        const selected = f === field;

                        return (
                            <button
                                key={f} 
                                role="radio"
                                aria-checked={selected}
                                tabIndex={open ? 0 : -1}
                                onClick={() => chooseField(f)}
                                className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-start text-sm
                                    transition-colors duration-150
                                    ${selected ? "cursor-not-allowed text-gray-400" : "hover:bg-white/10"}
                                `}
                            >
                                <span className="flex size-4 shrink-0 items-center justify-center">
                                    {selected && <CheckIcon />}
                                </span>
                                {FIELD_LABELS[f]}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}