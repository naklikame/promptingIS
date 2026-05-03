"use client";

import { cn } from "@/lib/utils";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";

export interface Character {
  id?: string | number;
  emoji: string;
  name: string;
  online: boolean;
}

export interface MessageDockProps {
  characters?: Character[];
  onMessageSend?: (message: string, character: Character, characterIndex: number) => void;
  onCharacterSelect?: (character: Character, characterIndex: number) => void;
  onDockToggle?: (isExpanded: boolean) => void;
  className?: string;
  expandedWidth?: number;
  position?: "bottom" | "top";
  showMenuButton?: boolean;
  enableAnimations?: boolean;
  animationDuration?: number;
  placeholder?: (characterName: string) => string;
  autoFocus?: boolean;
  closeOnClickOutside?: boolean;
  closeOnEscape?: boolean;
  closeOnSend?: boolean;
}

// Two dummy pad entries so slice(1,-1) exposes all real models
export const AI_MODELS: Character[] = [
  { emoji: "·", name: "_pad", online: false },
  { emoji: "✦", name: "Any AI", online: true },
  { emoji: "C", name: "Claude", online: true },
  { emoji: "G", name: "ChatGPT", online: true },
  { emoji: "◆", name: "Gemini", online: true },
  { emoji: "L", name: "Llama", online: true },
  { emoji: "·", name: "_pad", online: false },
];

export function MessageDock({
  characters = AI_MODELS,
  onMessageSend,
  onCharacterSelect,
  onDockToggle,
  className,
  expandedWidth = 400,
  position = "bottom",
  showMenuButton = true,
  enableAnimations = true,
  animationDuration = 1,
  placeholder = (name: string) => `Optimize for ${name}`,
  autoFocus = true,
  closeOnClickOutside = true,
  closeOnEscape = true,
  closeOnSend = true,
}: MessageDockProps) {
  const shouldReduceMotion = useReducedMotion();
  const [expandedCharacter, setExpandedCharacter] = useState<number | null>(null);
  const [messageInput, setMessageInput] = useState("");
  const dockRef = useRef<HTMLDivElement>(null);
  const [collapsedWidth, setCollapsedWidth] = useState(280);
  const [hasInitialized, setHasInitialized] = useState(false);

  useEffect(() => {
    if (dockRef.current && !hasInitialized) {
      const width = dockRef.current.offsetWidth;
      if (width > 0) {
        setCollapsedWidth(width);
        setHasInitialized(true);
      }
    }
  }, [hasInitialized]);

  useEffect(() => {
    if (!closeOnClickOutside) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(event.target as Node)) {
        setExpandedCharacter(null);
        setMessageInput("");
        onDockToggle?.(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [closeOnClickOutside, onDockToggle]);

  const hoverAnimation = shouldReduceMotion
    ? { scale: 1.02 }
    : { scale: 1.05, y: -5, transition: { type: "spring" as const, stiffness: 400, damping: 25 } };

  const handleCharacterClick = (index: number) => {
    const character = characters[index];
    if (expandedCharacter === index) {
      setExpandedCharacter(null);
      setMessageInput("");
      onDockToggle?.(false);
    } else {
      setExpandedCharacter(index);
      onCharacterSelect?.(character, index);
      onDockToggle?.(true);
    }
  };

  const handleSendMessage = () => {
    if (expandedCharacter !== null) {
      const character = characters[expandedCharacter];
      onMessageSend?.(messageInput, character, expandedCharacter);
      setMessageInput("");
      if (closeOnSend) {
        setExpandedCharacter(null);
        onDockToggle?.(false);
      }
    }
  };

  const selectedCharacter = expandedCharacter !== null ? characters[expandedCharacter] : null;
  const isExpanded = expandedCharacter !== null;

  const positionClasses =
    position === "top"
      ? "fixed top-6 left-1/2 -translate-x-1/2 z-50"
      : "fixed bottom-6 left-1/2 -translate-x-1/2 z-50";

  return (
    <motion.div
      ref={dockRef}
      className={cn(positionClasses, className)}
      initial={enableAnimations ? { opacity: 0, y: 80, scale: 0.85 } : false}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 280, damping: 28, mass: 0.9 }}
    >
      <motion.div
        className="rounded-full px-3 py-2"
        style={{
          border: isExpanded
            ? "1px solid rgba(139, 92, 246, 0.45)"
            : "1px solid rgba(139, 92, 246, 0.18)",
          boxShadow: isExpanded
            ? "0 0 28px rgba(124,58,237,0.18), 0 8px 40px rgba(0,0,0,0.65)"
            : "0 4px 24px rgba(0,0,0,0.55), 0 0 0 1px rgba(139,92,246,0.06)",
        }}
        animate={{
          width: isExpanded ? expandedWidth : collapsedWidth,
          background: isExpanded
            ? "rgba(14, 9, 32, 0.98)"
            : "rgba(7, 4, 15, 0.96)",
        }}
        transition={
          enableAnimations
            ? {
                type: "spring",
                stiffness: isExpanded ? 300 : 500,
                damping: isExpanded ? 30 : 35,
                mass: isExpanded ? 0.8 : 0.6,
                background: { duration: 0.18 * animationDuration, ease: "easeInOut" },
              }
            : { duration: 0 }
        }
      >
        <div className="flex items-center gap-1.5 relative">
          {/* Model avatar buttons — slice(1,-1) hides pad entries */}
          {characters.slice(1, -1).map((character, index) => {
            const actualIndex = index + 1;
            const isSelected = expandedCharacter === actualIndex;
            const isShort = character.emoji.length <= 2;

            return (
              <motion.div
                key={character.name + actualIndex}
                className={cn(
                  "relative",
                  isSelected && isExpanded && "absolute left-1.5 top-1/2 -translate-y-1/2 z-20"
                )}
                style={{
                  width: isSelected && isExpanded ? 0 : "auto",
                  minWidth: isSelected && isExpanded ? 0 : "auto",
                  overflow: "visible",
                }}
                animate={{
                  opacity: isExpanded && !isSelected ? 0 : 1,
                  y: isExpanded && !isSelected ? 48 : 0,
                  scale: isExpanded && !isSelected ? 0.8 : 1,
                }}
                transition={{
                  type: "spring",
                  stiffness: 400,
                  damping: 30,
                  delay: isExpanded && !isSelected ? index * 0.04 : 0,
                }}
              >
                <motion.button
                  className={cn(
                    "relative w-9 h-9 rounded-full flex items-center justify-center cursor-pointer border transition-colors duration-150",
                    isSelected && isExpanded
                      ? "border-violet-500/60"
                      : "border-violet-900/50 hover:border-violet-600/60"
                  )}
                  style={{
                    background:
                      isSelected && isExpanded
                        ? "rgba(124, 58, 237, 0.28)"
                        : "rgba(124, 58, 237, 0.07)",
                  }}
                  onClick={() => handleCharacterClick(actualIndex)}
                  whileHover={!isExpanded ? hoverAnimation : { scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  aria-label={`Target ${character.name}`}
                >
                  <span
                    style={{
                      fontWeight: 700,
                      fontSize: isShort
                        ? character.emoji.length === 1
                          ? "16px"
                          : "12px"
                        : "18px",
                      color:
                        isSelected && isExpanded
                          ? "rgba(196, 181, 253, 1)"
                          : "rgba(139, 92, 246, 0.6)",
                      lineHeight: 1,
                      fontFamily: "inherit",
                    }}
                  >
                    {character.emoji}
                  </span>

                  {/* Online dot — violet instead of green */}
                  {character.online && (
                    <motion.div
                      className="absolute bottom-0 right-0 w-2 h-2 rounded-full border-2"
                      style={{ background: "rgba(109,40,217,0.9)", borderColor: "#07040f" }}
                      initial={{ scale: 0 }}
                      animate={{ scale: isExpanded && !isSelected ? 0 : 1 }}
                      transition={{
                        delay: isExpanded
                          ? isSelected
                            ? 0.3
                            : 0
                          : (index + 1) * 0.1 + 0.4,
                        type: "spring",
                        stiffness: 500,
                        damping: 30,
                      }}
                    />
                  )}
                </motion.button>
              </motion.div>
            );
          })}

          {/* Expanded: label + input */}
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                className="absolute z-50"
                style={{ left: 46, right: showMenuButton ? 46 : 8 }}
                initial={{ opacity: 0, x: 16 }}
                animate={{
                  opacity: 1,
                  x: 0,
                  transition: { delay: 0.18, type: "spring", stiffness: 400, damping: 30 },
                }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
              >
                <p
                  style={{
                    fontSize: "9px",
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "rgba(139, 92, 246, 0.75)",
                    marginBottom: 2,
                  }}
                >
                  {selectedCharacter?.name}
                </p>
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSendMessage();
                    if (e.key === "Escape" && closeOnEscape) {
                      setExpandedCharacter(null);
                      setMessageInput("");
                      onDockToggle?.(false);
                    }
                  }}
                  placeholder={placeholder(selectedCharacter?.name ?? "")}
                  className="w-full bg-transparent border-none outline-none text-sm font-medium"
                  style={{
                    color: "rgba(241, 245, 249, 0.88)",
                    caretColor: "rgba(139, 92, 246, 0.9)",
                  }}
                  // eslint-disable-next-line jsx-a11y/no-autofocus
                  autoFocus={autoFocus}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Separator + Menu/Send */}
          {showMenuButton && (
            <>
              <motion.div
                className="w-px h-5 ml-auto flex-shrink-0"
                style={{ background: "rgba(139, 92, 246, 0.18)" }}
                animate={{ opacity: isExpanded ? 0 : 1, scaleY: isExpanded ? 0 : 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />

              <motion.div
                className={cn(
                  "flex items-center justify-center flex-shrink-0 z-20",
                  isExpanded && "absolute right-1.5 top-1/2 -translate-y-1/2"
                )}
              >
                <AnimatePresence mode="wait">
                  {!isExpanded ? (
                    <motion.button
                      key="menu"
                      className="w-9 h-9 flex items-center justify-center cursor-pointer"
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      aria-label="Open model selector"
                      initial={{ opacity: 0, rotate: -90 }}
                      animate={{ opacity: 1, rotate: 0 }}
                      exit={{ opacity: 0, rotate: 90 }}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        style={{ color: "rgba(139, 92, 246, 0.55)" }}
                      >
                        <line x1="3" y1="6" x2="21" y2="6" />
                        <line x1="3" y1="12" x2="21" y2="12" />
                        <line x1="3" y1="18" x2="21" y2="18" />
                      </svg>
                    </motion.button>
                  ) : (
                    <motion.button
                      key="send"
                      onClick={handleSendMessage}
                      className="w-9 h-9 flex items-center justify-center rounded-full cursor-pointer"
                      style={{
                        background: "rgba(124, 58, 237, 0.18)",
                        border: "1px solid rgba(139, 92, 246, 0.4)",
                      }}
                      whileHover={{ scale: 1.1, background: "rgba(124, 58, 237, 0.35)" }}
                      whileTap={{ scale: 0.9 }}
                      initial={{ opacity: 0, scale: 0, rotate: -90 }}
                      animate={{
                        opacity: 1,
                        scale: 1,
                        rotate: 0,
                        transition: { delay: 0.22, type: "spring", stiffness: 400, damping: 30 },
                      }}
                      exit={{
                        opacity: 0,
                        scale: 0,
                        rotate: 90,
                        transition: { duration: 0.1 },
                      }}
                    >
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        style={{ color: "rgba(167, 139, 250, 0.9)" }}
                      >
                        <path d="m22 2-7 20-4-9-9-4z" />
                        <path d="M22 2 11 13" />
                      </svg>
                    </motion.button>
                  )}
                </AnimatePresence>
              </motion.div>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
