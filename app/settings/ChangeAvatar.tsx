'use client';

import { CrossSVG } from "@/components/commonSVG";
import { uploadAvatar } from "../actions/avatar";
import { useCallback, useEffect, useId, useState, type ChangeEvent, type DragEvent } from "react";
import Cropper, { type Area } from "react-easy-crop";
import "react-easy-crop/react-easy-crop.css";
import { useQueryClient } from "@tanstack/react-query";
import { useTRPC } from '@/trpc/client';

type Props = {
    goBack: () => void;
    outputSize?: number;
};

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_INPUT_BYTES = 15 * 1024 * 1024; // 15 MB max

export default function AvatarUploader({ goBack, outputSize = 512 }: Props) {
    const trpc = useTRPC();
    const queryClient = useQueryClient();

    const inputId = useId();
    const [dragging, setDragging] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [src, setSrc] = useState<string | null>(null);
    
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [rotation, setRotation] = useState(0);
    const [pixels, setPixels] = useState<Area | null>(null);

    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // free the preview URL when it changes or the component unmounts
    useEffect(() => {
        return () => {
            if (src) URL.revokeObjectURL(src);
        };
    }, [src]);

    const clear = () => {
        setFile(null);
        setSrc(null);
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        setRotation(0);
        setPixels(null);
    };

    const acceptFile = (picked: File | undefined) => {
        if (pending) return;
        if (!picked) return;
        if (!ACCEPTED_TYPES.includes(picked.type)) return setError("Please choose a JPG, PNG or WebP image.");
        if (picked.size > MAX_INPUT_BYTES) return setError("That image is larger than 15 MB.");
        setError(null);
        clear();
        setFile(picked);
        setSrc(URL.createObjectURL(picked));
    };

    const onPick = (e: ChangeEvent<HTMLInputElement>) => {
        const picked = e.target.files?.[0];
        e.target.value = "";
        acceptFile(picked);
    };

    const onDrop = (e: DragEvent<HTMLElement>) => {
        e.preventDefault();
        setDragging(false);
        acceptFile(e.dataTransfer.files[0]);
    };

    // pixel coordinates are relative to the original image, which is what drawImage needs
    const onCropComplete = useCallback((_area: Area, areaPixels: Area) => {
        setPixels(areaPixels);
    }, []);

    const save = async () => {
        if (!file || !pixels) return;
        setPending(true);
        setError(null);
        try {
            const blob = await cropAndEncode(file, pixels, rotation, outputSize);
            const ext = blob.type === "image/webp" ? "webp" : "jpg";
            const formData = new FormData();
            formData.append("avatar", new File([blob], `avatar.${ext}`, { type: blob.type }));
            await uploadAvatar(formData);

            // tell all client sessions to refetch
            queryClient.invalidateQueries({ queryKey: trpc.user.getUser.queryKey() });
            
            clear();
            goBack();
        } catch {
            setError("Upload failed. Please try again.");
        } finally {
            setPending(false);
        }
    };

    return (
        <div 
            className={`size-full shadow-md text-foreground rounded-xl border-2 p-4 ${dragging ? "border-foreground" : "border-gray-600"} flex flex-col items-center justify-center gap-3`}
            // drop image zone
            onDragOver={(e) => e.preventDefault()}
            onDragEnter={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={(e) => {
                // ignore leave events fired when moving over a child element
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
            }}
            onDrop={onDrop}
        >
            <button type="button" aria-label="Close" 
                className="size-9 stroke-foreground stroke-2 shadow-md fill-none bg-secondary p-2 rounded-lg absolute top-0 right-0 m-4 transition-colors duration-150 hover:bg-secondary/70" 
                onClick={goBack}
            >
                <CrossSVG />
            </button>

            {!src ? (
                <div className="flex flex-col gap-4 items-center">
                    <label
                        htmlFor={inputId}
                        className="cursor-pointer rounded-md bg-secondary px-3 py-1.5 text-sm font-bold 
                            transition-colors duration-150 hover:bg-secondary/75"
                    >
                        Choose image
                    </label>
                    <p className="text-sm text-gray-400 max-w-5/10 text-center">*Avatars must be JPEG, PNG or WebP, and should not exceed 15 MB. Avatars are compressed and cropped when saved. Previous avatars are not saved.</p>
                </div>
            ) : (
                <div className="h-full py-8">
                    <div className="relative h-9/10 aspect-square overflow-hidden rounded-md bg-black">
                        <Cropper
                            image={src}
                            crop={crop}
                            zoom={zoom}
                            rotation={rotation}
                            aspect={1}
                            objectFit="cover"
                            disableAutomaticStylesInjection
                            cropShape="round"
                            showGrid={false}
                            minZoom={1}
                            maxZoom={4}
                            onCropChange={setCrop}
                            onZoomChange={setZoom}
                            onRotationChange={setRotation}
                            onCropComplete={onCropComplete}
                        />
                    </div>

                    <div className="flex justify-between py-4">
                        <div className="flex flex-col gap-2">
                            <label className="flex items-center gap-3 text-sm accent-secondary">
                                Zoom
                                <input
                                    type="range"
                                    min={1}
                                    max={4}
                                    step={0.01}
                                    value={zoom}
                                    onChange={(e) => setZoom(Number(e.target.value))}
                                />
                            </label>
                            <label className="flex items-center gap-3 text-sm accent-secondary">
                                Rotation
                                <input
                                    type="range"
                                    min={0}
                                    max={360}
                                    step={1}
                                    value={rotation}
                                    onChange={(e) => setRotation(Number(e.target.value))}
                                />
                            </label>
                        </div>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={save}
                                disabled={pending || !pixels}
                                className="rounded-md bg-secondary px-3 py-1.5 text-sm font-bold
                                    transition-colors duration-150 hover:bg-secondary/75 disabled:opacity-50"
                            >
                                {pending ? "Saving…" : "Save"}
                            </button>
                            <button
                                type="button"
                                onClick={clear}
                                disabled={pending}
                                className="rounded-md px-3 py-1.5 text-sm transition-colors duration-150
                                    hover:bg-white/10 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                    </div>

                    </div>
                </div>
            )}

            <input
                id={inputId}
                type="file"
                accept={ACCEPTED_TYPES.join(",")}
                onChange={onPick}
                className="sr-only"
            />

            {error && (
                <p role="alert" className="text-sm text-red-400">
                    {error}
                </p>
            )}
        </div>
    );
}



function getRotatedBoundingBox(width: number, height: number, rotRad: number) {
    const cos = Math.abs(Math.cos(rotRad));
    const sin = Math.abs(Math.sin(rotRad));
    return {
        width: width * cos + height * sin,
        height: width * sin + height * cos,
    };
}

// generated by LLM, seems to work nicely, but should recheck later
async function cropAndEncode(file: File, area: Area, rotationDeg: number, size: number, ): Promise<Blob> {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });

    try {
        const rotRad = rotationDeg * Math.PI / 180;
        const box = getRotatedBoundingBox(bitmap.width, bitmap.height, rotRad);

        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas is not available");

        ctx.imageSmoothingQuality = "high";
        ctx.scale(size / area.width, size / area.height);
        ctx.translate(-area.x, -area.y);
        ctx.translate(box.width / 2, box.height / 2);
        ctx.rotate(rotRad);
        ctx.translate(-bitmap.width / 2, -bitmap.height / 2);
        ctx.drawImage(bitmap, 0, 0);

        const encode = (type: string, quality: number) =>
            new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

        const webp = await encode("image/webp", 0.9);
        if (webp && webp.type === "image/webp") return webp;

        const jpeg = await encode("image/jpeg", 0.9);
        if (!jpeg) throw new Error("Could not encode image");
        return jpeg;
    } finally {
        bitmap.close();
    }
}