"use client";

import { useEffect, useRef, useState } from "react";
import {
  generateInviteCode,
  linkParentData,
  relationships,
  type Relationship,
} from "@/lib/link-parent-data";

type LinkParentFormState = {
  name: string;
  email: string;
  relationship: Relationship;
};

type LinkParentErrors = Partial<Record<"name" | "email", string>>;

const initialFormState: LinkParentFormState = {
  name: "",
  email: "",
  relationship: "Mom",
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const labelClassName =
  "mb-2 block text-[12px] font-extrabold tracking-[0.7px] text-[#94887B]";

const fieldClassName =
  "w-full px-4 py-[13px] text-[15px] text-[#3F362E] bg-white border-[1.5px] border-[#EADFD0] rounded-[14px] outline-none placeholder:text-[#B6A99B] mb-[18px]";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;

  return (
    <p id={id} role="alert" className="-mt-3 mb-[14px] text-[12px] font-bold text-[#D9583C]">
      {message}
    </p>
  );
}

export default function LinkParentModal({ childName }: { childName: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [formState, setFormState] = useState<LinkParentFormState>(initialFormState);
  const [errors, setErrors] = useState<LinkParentErrors>({});
  const [code, setCode] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    nameRef.current?.focus();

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
    setCode(generateInviteCode());
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
  };

  const handleSubmit = () => {
    const nextErrors: LinkParentErrors = {};

    if (!formState.name.trim()) {
      nextErrors.name = linkParentData.requiredMessage;
    }

    if (!formState.email.trim()) {
      nextErrors.email = linkParentData.requiredMessage;
    } else if (!emailPattern.test(formState.email.trim())) {
      nextErrors.email = linkParentData.invalidEmailMessage;
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      closeModal();
    }
  };

  const infoMessage = linkParentData.infoMessage.replace("{childName}", childName);

  return (
    <>
      <button type="button" onClick={openModal} className="flex items-center gap-3 pt-2">
        <span className="w-10 h-10 rounded-full border-[1.5px] border-dashed border-[#D8CBBA] flex items-center justify-center text-[#B0A290] shrink-0">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </span>
        <span className="font-extrabold text-[14.5px] text-[#C5503A]">
          {linkParentData.triggerLabel}
        </span>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center p-10 bg-[rgba(63,54,46,0.45)] overflow-y-auto"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="link-parent-title"
            className="w-full max-w-[480px] bg-[#FBF4EC] border border-[#ECE0D0] rounded-[24px] shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)] overflow-hidden"
          >
            <div className="flex items-center justify-between px-[26px] py-5 border-b border-[#ECE0D0]">
              <div>
                <div
                  id="link-parent-title"
                  className="font-display font-semibold text-[18px] text-[#3F362E]"
                >
                  {linkParentData.title}
                </div>
                <div className="text-[13px] text-[#A89A8B]">
                  {linkParentData.subtitlePrefix} {childName}
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close"
                className="w-[34px] h-[34px] rounded-[10px] bg-[#F0E6D8] text-[#94887B] flex items-center justify-center shrink-0"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="px-[26px] py-[22px]">
              <div className="flex gap-[11px] bg-[#E3ECFB] rounded-[14px] px-4 py-[13px] mb-5">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#4E72C8"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="shrink-0 mt-px"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 16v-4M12 8h.01" />
                </svg>
                <span className="text-[13.5px] text-[#3F5694] leading-[1.45]">
                  {infoMessage}
                </span>
              </div>

              <div>
                <label className={labelClassName} htmlFor="link-parent-name">
                  {linkParentData.nameLabel}
                </label>
                <input
                  ref={nameRef}
                  id="link-parent-name"
                  type="text"
                  value={formState.name}
                  onChange={(event) =>
                    setFormState((current) => ({ ...current, name: event.target.value }))
                  }
                  placeholder={linkParentData.namePlaceholder}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "link-parent-name-error" : undefined}
                  className={fieldClassName}
                />
                <FieldError id="link-parent-name-error" message={errors.name} />
              </div>

              <div>
                <label className={labelClassName} htmlFor="link-parent-email">
                  {linkParentData.emailLabel}
                </label>
                <input
                  id="link-parent-email"
                  type="email"
                  value={formState.email}
                  onChange={(event) =>
                    setFormState((current) => ({ ...current, email: event.target.value }))
                  }
                  placeholder={linkParentData.emailPlaceholder}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "link-parent-email-error" : undefined}
                  className={fieldClassName}
                />
                <FieldError id="link-parent-email-error" message={errors.email} />
              </div>

              <div className="mb-5">
                <div className={`${labelClassName} mb-[10px]`}>{linkParentData.relationshipLabel}</div>
                <div className="flex gap-[9px]">
                  {relationships.map((relationship) => {
                    const isActive = formState.relationship === relationship;
                    return (
                      <button
                        key={relationship}
                        type="button"
                        onClick={() =>
                          setFormState((current) => ({ ...current, relationship }))
                        }
                        className={`flex-1 py-[11px] rounded-full border-[1.5px] font-extrabold text-[14px] cursor-pointer ${
                          isActive
                            ? "border-[#9FB8EC] bg-[#CCD8F4] text-[#4E72C8]"
                            : "border-[#ECE0D0] bg-[#FFFDF9] text-[#6E6359]"
                        }`}
                      >
                        {relationship}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-[#FBF1D6] border-[1.5px] border-dashed border-[#E6D08A] rounded-2xl p-[18px] text-center mb-5">
                <div className="text-[12px] font-extrabold tracking-[0.7px] text-[#A88526] mb-2">
                  {linkParentData.codeLabel}
                </div>
                <div className="font-display font-semibold text-[34px] tracking-[7px] text-[#8A7234]">
                  {code}
                </div>
                <div className="text-[13px] text-[#A88526] mt-[6px]">
                  {linkParentData.codeExpires}
                </div>
              </div>

              <button
                type="button"
                onClick={handleSubmit}
                className="flex items-center justify-center gap-[9px] w-full py-[14px] rounded-[14px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] text-white font-extrabold text-[15.5px] shadow-[0_10px_22px_-8px_rgba(238,129,100,0.7)]"
              >
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m22 2-7 20-4-9-9-4z" />
                  <path d="M22 2 11 13" />
                </svg>
                {linkParentData.submitLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
