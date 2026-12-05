"use client";

import { useEffect, useId, useRef, useState } from "react";
import { children } from "@/lib/children-data";
import {
  createPostData,
  postTypes,
  type PostTypeId,
} from "@/lib/create-post-data";

export type CreatePostVariant = "sidebar" | "composer";

type CreatePostFormState = {
  audienceId: string;
  typeId: PostTypeId;
  description: string;
};

type CreatePostErrors = Partial<Record<"description", string>>;

type Audience = {
  id: string;
  label: string;
  initial: string | null;
  avatarBg: string | null;
  avatarFg: string | null;
};

const audiences: Audience[] = [
  ...children.slice(0, 3).map((child) => ({
    id: child.id,
    label: child.name.split(" ")[0],
    initial: child.initial,
    avatarBg: child.avatarBg,
    avatarFg: child.avatarFg,
  })),
  {
    id: "whole-room",
    label: createPostData.wholeRoomLabel,
    initial: null,
    avatarBg: null,
    avatarFg: null,
  },
];

const initialFormState: CreatePostFormState = {
  audienceId: children[0].id,
  typeId: "meal",
  description: "",
};

const labelClassName =
  "mb-[10px] block text-[12px] font-extrabold tracking-[0.7px] text-[#94887B]";

const pillActiveClassName =
  "border-[1.5px] border-[#3F362E] bg-[#3F362E] text-white";

const pillInactiveClassName =
  "border-[1.5px] border-[#ECE0D0] bg-[#FFFDF9] text-[#6E6359]";

export default function CreatePostModal({
  variant = "sidebar",
}: {
  variant?: CreatePostVariant;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [formState, setFormState] = useState<CreatePostFormState>(initialFormState);
  const [errors, setErrors] = useState<CreatePostErrors>({});
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const descriptionErrorId = useId();

  useEffect(() => {
    if (!isOpen) return;

    descriptionRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const openModal = () => {
    setFormState(initialFormState);
    setErrors({});
    setIsOpen(true);
  };

  const handleSubmit = () => {
    const nextErrors: CreatePostErrors = {};

    if (!formState.description.trim()) {
      nextErrors.description = createPostData.requiredMessage;
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      setIsOpen(false);
    }
  };

  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      setIsOpen(false);
    }
  };

  return (
    <>
      {variant === "sidebar" ? (
        <button
          type="button"
          onClick={openModal}
          className="flex items-center justify-center gap-2 w-full p-3 rounded-[14px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] text-white font-extrabold text-[14.5px] shadow-[0_8px_18px_-8px_rgba(238,129,100,0.75)] mb-[18px]"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          {createPostData.triggerSidebarLabel}
        </button>
      ) : (
        <button
          type="button"
          onClick={openModal}
          className="flex w-full items-center gap-[14px] bg-[#FFFDF9] border border-[#ECE0D0] rounded-[18px] px-[18px] py-[14px] mb-6 shadow-[0_4px_14px_-10px_rgba(120,90,60,0.4)] text-left"
        >
          <div className="w-10 h-10 rounded-full bg-[#F2937A] text-white font-display font-semibold text-base flex items-center justify-center shrink-0">
            C
          </div>
          <span className="flex-1 text-[#A89A8B] text-[15px]">
            {createPostData.triggerComposerLabel}
          </span>
          <span className="w-[38px] h-[38px] rounded-xl bg-[#FBE3D8] text-[#E0654A] flex items-center justify-center">
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
          </span>
        </button>
      )}

      {isOpen && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-[rgba(63,54,46,0.45)] p-6"
          onClick={handleBackdropClick}
        >
          <div
            className="flex min-h-full items-center justify-center"
            onClick={handleBackdropClick}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="w-full max-w-[580px] bg-[#FBF4EC] border border-[#ECE0D0] rounded-[24px] shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)] overflow-hidden"
            >
              <div className="flex items-center justify-between px-[26px] py-5 border-b border-[#ECE0D0]">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="text-[#94887B] font-bold text-[15px]"
                >
                  {createPostData.cancelLabel}
                </button>
                <span
                  id={titleId}
                  className="font-display font-semibold text-[18px] text-[#3F362E]"
                >
                  {createPostData.title}
                </span>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="text-[#D9583C] font-extrabold text-[15px]"
                >
                  {createPostData.submitLabel}
                </button>
              </div>

              <div className="px-[26px] py-6">
                <div className={labelClassName}>{createPostData.audienceLabel}</div>
                <div className="flex flex-wrap gap-[9px] mb-[22px]">
                  {audiences.map((audience) => {
                    const isActive = formState.audienceId === audience.id;
                    const pillClassName = audience.initial
                      ? "flex items-center gap-2 rounded-full py-[6px] pl-[6px] pr-3.5 text-[14px] font-bold"
                      : "rounded-full px-4 py-[6px] text-[14px] font-bold";

                    return (
                      <button
                        key={audience.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() =>
                          setFormState((current) => ({
                            ...current,
                            audienceId: audience.id,
                          }))
                        }
                        className={`${pillClassName} ${
                          isActive ? pillActiveClassName : pillInactiveClassName
                        }`}
                      >
                        {audience.initial ? (
                          <span
                            className="w-[26px] h-[26px] rounded-full flex items-center justify-center font-display font-semibold text-[13px]"
                            style={{
                              backgroundColor: audience.avatarBg ?? undefined,
                              color: audience.avatarFg ?? undefined,
                            }}
                          >
                            {audience.initial}
                          </span>
                        ) : null}
                        {audience.label}
                      </button>
                    );
                  })}
                </div>

                <div className={labelClassName}>{createPostData.typeLabel}</div>
                <div className="flex flex-wrap gap-[9px] mb-[22px]">
                  {postTypes.map((type) => {
                    const isActive = formState.typeId === type.id;

                    return (
                      <button
                        key={type.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() =>
                          setFormState((current) => ({
                            ...current,
                            typeId: type.id,
                          }))
                        }
                        className={`rounded-full px-4 py-2 text-[13.5px] font-extrabold ${
                          isActive ? "shadow-[0_0_0_2px_#3F362E]" : ""
                        }`}
                        style={{
                          backgroundColor: type.badgeBg,
                          color: type.badgeFg,
                        }}
                      >
                        {type.label}
                      </button>
                    );
                  })}
                </div>

                <div className="mb-[22px]">
                  <label className={labelClassName} htmlFor={descriptionId}>
                    {createPostData.descriptionLabel}
                  </label>
                  <textarea
                    ref={descriptionRef}
                    id={descriptionId}
                    value={formState.description}
                    onChange={(event) =>
                      setFormState((current) => ({
                        ...current,
                        description: event.target.value,
                      }))
                    }
                    placeholder={createPostData.descriptionPlaceholder}
                    aria-invalid={Boolean(errors.description)}
                    aria-describedby={
                      errors.description ? descriptionErrorId : undefined
                    }
                    className="w-full min-h-[120px] resize-y px-4 py-[14px] text-[15px] leading-[1.5] text-[#3F362E] bg-white border-[1.5px] border-[#EADFD0] rounded-[14px] outline-none placeholder:text-[#B6A99B]"
                  />
                  {errors.description ? (
                    <p
                      id={descriptionErrorId}
                      role="alert"
                      className="mt-1 text-[12px] font-bold text-[#D9583C]"
                    >
                      {errors.description}
                    </p>
                  ) : null}
                </div>

                <div className={labelClassName}>{createPostData.photosLabel}</div>
                <div className="flex gap-3">
                  <div className="w-24 h-24 rounded-[14px] bg-[#F4ECE1] border border-[#ECE0D0] flex items-center justify-center text-[#CBB89F]">
                    <svg
                      width="26"
                      height="26"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                      <circle cx="9" cy="9" r="2" />
                      <path d="m21 15-3.6-3.6a2 2 0 0 0-2.8 0L6 21" />
                    </svg>
                  </div>
                  <button
                    type="button"
                    aria-disabled="true"
                    className="w-24 h-24 rounded-[14px] border-[1.5px] border-dashed border-[#DBCDBA] bg-[#F4ECE1] flex flex-col items-center justify-center gap-[6px] text-[#B0A290]"
                  >
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#C5503A"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                    <span className="text-[12px]">
                      {createPostData.addPhotoLabel}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
