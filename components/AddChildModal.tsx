"use client";

import { useEffect, useRef, useState } from "react";
import {
  addChildData,
  isValidDateFormat,
  rooms,
  type Room,
} from "@/lib/add-child-data";
import { createChild, type Child } from "@/lib/children-data";

type AddChildFormState = {
  fullName: string;
  birthDate: string;
  room: Room;
  allergies: string;
  medicalNotes: string;
};

type AddChildErrors = Partial<Record<"fullName" | "birthDate" | "room", string>>;

const initialFormState: AddChildFormState = {
  fullName: "",
  birthDate: "",
  room: "Sun",
  allergies: "",
  medicalNotes: "",
};

const labelClassName =
  "mb-2 block text-[12px] font-extrabold tracking-[0.7px] text-[#94887B]";

const fieldClassName =
  "w-full px-4 py-[13px] text-[15px] text-[#3F362E] bg-white border-[1.5px] border-[#EADFD0] rounded-[14px] outline-none placeholder:text-[#B6A99B]";

const dateFormatPattern = /^\d{2}\/\d{2}\/\d{4}$/;

function validateAddChildForm(formState: AddChildFormState): AddChildErrors {
  const errors: AddChildErrors = {};

  if (!formState.fullName.trim()) {
    errors.fullName = addChildData.requiredMessage;
  }

  if (!formState.birthDate.trim()) {
    errors.birthDate = addChildData.requiredMessage;
  } else if (!dateFormatPattern.test(formState.birthDate)) {
    errors.birthDate = addChildData.dateFormatMessage;
  } else if (!isValidDateFormat(formState.birthDate)) {
    errors.birthDate = addChildData.invalidDateMessage;
  }

  if (!formState.room) {
    errors.room = addChildData.requiredMessage;
  }

  return errors;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;

  return (
    <p
      id={id}
      role="alert"
      className="mt-1 text-[12px] font-bold text-[#D9583C]"
    >
      {message}
    </p>
  );
}

export default function AddChildModal({
  onAddChild,
}: {
  onAddChild: (child: Child) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [formState, setFormState] = useState<AddChildFormState>(initialFormState);
  const [errors, setErrors] = useState<AddChildErrors>({});
  const fullNameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    fullNameRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleSave = () => {
    const nextErrors = validateAddChildForm(formState);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      onAddChild(createChild(formState));
      setFormState(initialFormState);
      setIsOpen(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setErrors({});
          setIsOpen(true);
        }}
        className="flex items-center gap-2 px-[18px] py-[11px] rounded-[14px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] text-white font-extrabold text-[14.5px] shadow-[0_8px_18px_-8px_rgba(238,129,100,0.7)]"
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
        Add child
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[rgba(63,54,46,0.45)]"
          onClick={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-child-title"
            className="w-full max-w-[520px] bg-[#FBF4EC] border border-[#ECE0D0] rounded-[24px] shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)] overflow-hidden"
          >
            <div className="flex items-center justify-between px-[26px] py-5 border-b border-[#ECE0D0]">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-[#94887B] font-bold text-[15px]"
              >
                {addChildData.cancelLabel}
              </button>
              <span
                id="add-child-title"
                className="font-display font-semibold text-[18px] text-[#3F362E]"
              >
                {addChildData.title}
              </span>
              <button
                type="button"
                onClick={handleSave}
                className="text-[#D9583C] font-extrabold text-[15px]"
              >
                {addChildData.saveLabel}
              </button>
            </div>

            <div className="px-[26px] py-6">
              <div className="mb-[18px]">
                <label className={labelClassName} htmlFor="add-child-full-name">
                  {addChildData.fullNameLabel}
                </label>
                <input
                  ref={fullNameRef}
                  id="add-child-full-name"
                  type="text"
                  value={formState.fullName}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      fullName: event.target.value,
                    }))
                  }
                  placeholder={addChildData.fullNamePlaceholder}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={
                    errors.fullName ? "add-child-full-name-error" : undefined
                  }
                  className={fieldClassName}
                />
                <FieldError
                  id="add-child-full-name-error"
                  message={errors.fullName}
                />
              </div>

              <div className="flex gap-[14px] mb-[18px]">
                <div className="flex-1">
                  <label
                    className={labelClassName}
                    htmlFor="add-child-birth-date"
                  >
                    {addChildData.birthDateLabel}
                  </label>
                  <input
                    id="add-child-birth-date"
                    type="text"
                    value={formState.birthDate}
                    onChange={(event) =>
                      setFormState((current) => ({
                        ...current,
                        birthDate: event.target.value,
                      }))
                    }
                    placeholder={addChildData.birthDatePlaceholder}
                    aria-invalid={Boolean(errors.birthDate)}
                    aria-describedby={
                      errors.birthDate ? "add-child-birth-date-error" : undefined
                    }
                    className={fieldClassName}
                  />
                  <FieldError
                    id="add-child-birth-date-error"
                    message={errors.birthDate}
                  />
                </div>

                <div className="relative flex-1">
                  <label className={labelClassName} htmlFor="add-child-room">
                    {addChildData.roomLabel}
                  </label>
                  <select
                    id="add-child-room"
                    value={formState.room}
                    onChange={(event) =>
                      setFormState((current) => ({
                        ...current,
                        room: event.target.value as Room,
                      }))
                    }
                    aria-invalid={Boolean(errors.room)}
                    aria-describedby={
                      errors.room ? "add-child-room-error" : undefined
                    }
                    className={`${fieldClassName} appearance-none pr-10 font-bold cursor-pointer`}
                  >
                    {rooms.map((room) => (
                      <option key={room} value={room}>
                        {room}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#B0A290"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                  <FieldError
                    id="add-child-room-error"
                    message={errors.room}
                  />
                </div>
              </div>

              <div className="mb-[18px]">
                <label className={labelClassName} htmlFor="add-child-allergies">
                  {addChildData.allergiesLabel}
                </label>
                <input
                  id="add-child-allergies"
                  type="text"
                  value={formState.allergies}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      allergies: event.target.value,
                    }))
                  }
                  placeholder={addChildData.allergiesPlaceholder}
                  className={fieldClassName}
                />
              </div>

              <div>
                <label
                  className={labelClassName}
                  htmlFor="add-child-medical-notes"
                >
                  {addChildData.notesLabel}
                </label>
                <textarea
                  id="add-child-medical-notes"
                  value={formState.medicalNotes}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      medicalNotes: event.target.value,
                    }))
                  }
                  placeholder={addChildData.notesPlaceholder}
                  className={`${fieldClassName} min-h-[90px] resize-y leading-[1.5]`}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
